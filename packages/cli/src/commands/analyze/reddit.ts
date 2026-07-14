import fs from 'fs';
import path from 'path';
import { logger } from '../../utils/logger/index.js';

export interface RedditCrawlerOptions {
  posts: number;
  subreddits?: string;
  time: string;
  sort: string;
  minScore: number;
}

export interface RedditPost {
  id: string;
  title: string;
  body: string;
  author: string;
  score: number;
  subreddit: string;
  permalink: string;
  createdUtc: number;
  comments: RedditComment[];
}

export interface RedditComment {
  id: string;
  author: string;
  body: string;
  score: number;
  createdUtc: number;
  replies?: RedditComment[];
}

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 CustomerMind/2.0';
const CACHE_DIR = path.join(process.cwd(), '.customermind', 'cache');

// Ensure cache directory exists
if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
}

function getCachePath(subreddit: string, postId: string): string {
  return path.join(CACHE_DIR, `reddit_${subreddit.toLowerCase()}_${postId}.json`);
}

async function fetchWithRetry(url: string, retries = 3, delay = 1000): Promise<any> {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT }
      });

      if (response.status === 429) {
        logger.verbose(`Reddit rate limit hit (429). Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2;
        continue;
      }

      if (!response.ok) {
        throw new Error(`Reddit API returned status ${response.status}`);
      }

      return await response.json();
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

/**
 * Searches for relevant subreddits based on keyword search
 */
async function discoverSubreddits(query: string): Promise<string[]> {
  logger.verbose(`Discovering relevant subreddits for query: "${query}"`);
  try {
    const url = `https://www.reddit.com/subreddits/search.json?q=${encodeURIComponent(query)}&limit=5`;
    const data = await fetchWithRetry(url);
    const subreddits = data?.data?.children?.map((child: any) => child.data.display_name) || [];
    return subreddits;
  } catch (err) {
    logger.verbose(`Subreddit discovery failed (${(err as Error).message}), using default tech subreddits.`);
    return ['saas', 'startups', 'programming', 'webdev'];
  }
}

/**
 * Recursively parses comment tree from Reddit JSON structure
 */
function parseComments(commentsData: any): RedditComment[] {
  if (!commentsData || !commentsData.data || !commentsData.data.children) return [];
  
  return commentsData.data.children
    .filter((child: any) => child.kind === 't1')
    .map((child: any) => {
      const data = child.data;
      
      // Filter out deleted/spam comments
      if (data.body === '[deleted]' || data.body === '[removed]' || !data.body) {
        return null;
      }
      
      const comment: RedditComment = {
        id: data.id,
        author: data.author || 'unknown',
        body: data.body,
        score: data.score || 0,
        createdUtc: data.created_utc || 0
      };

      if (data.replies && data.replies.data && data.replies.data.children) {
        comment.replies = parseComments(data.replies);
      }

      return comment;
    })
    .filter(Boolean) as RedditComment[];
}

/**
 * Normalizes comment tree into a flat array of formatted strings
 */
function flattenComments(comments: RedditComment[], depth = 0): string[] {
  let flat: string[] = [];
  for (const c of comments) {
    flat.push(`${'  '.repeat(depth)}- "${c.body}" (Score: ${c.score}, Author: ${c.author})`);
    if (c.replies) {
      flat.push(...flattenComments(c.replies, depth + 1));
    }
  }
  return flat;
}

/**
 * Gathers Reddit intelligence for a given topic
 */
export async function gatherRedditIntelligence(topic: string, options: RedditCrawlerOptions): Promise<RedditPost[]> {
  logger.info(`Gathering Reddit intelligence for: "${topic}"...`);
  
  let targetSubreddits: string[] = [];
  if (options.subreddits) {
    targetSubreddits = options.subreddits.split(',').map(s => s.trim().toLowerCase());
  } else {
    targetSubreddits = await discoverSubreddits(topic);
    if (targetSubreddits.length === 0) {
      targetSubreddits = ['saas', 'startups', 'programming'];
    }
  }
  
  logger.info(`Target subreddits: ${targetSubreddits.join(', ')}`);
  
  const postsPerSubreddit = Math.max(5, Math.ceil(options.posts / targetSubreddits.length));
  const posts: RedditPost[] = [];

  for (const sub of targetSubreddits) {
    logger.info(`Searching r/${sub} for "${topic}"...`);
    try {
      const searchUrl = `https://www.reddit.com/r/${sub}/search.json?q=${encodeURIComponent(topic)}&restrict_sr=1&sort=${options.sort}&t=${options.time}&limit=${postsPerSubreddit}`;
      const searchResult = await fetchWithRetry(searchUrl);
      
      const children = searchResult?.data?.children || [];
      logger.verbose(`Found ${children.length} posts in r/${sub}`);

      for (const child of children) {
        if (posts.length >= options.posts) break;
        
        const pData = child.data;
        if (pData.score < options.minScore) continue;
        if (pData.selftext === '[deleted]' || pData.selftext === '[removed]') continue;

        const postId = pData.id;
        const cacheFile = getCachePath(sub, postId);

        // Check cache first
        if (fs.existsSync(cacheFile)) {
          logger.verbose(`Loading post ${postId} from cache...`);
          try {
            const cachedPost = JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
            posts.push(cachedPost);
            continue;
          } catch {
            logger.verbose(`Failed to parse cache file ${cacheFile}, refetching...`);
          }
        }

        // Fetch comments and full post details
        logger.verbose(`Fetching comments for post: ${pData.title} (ID: ${postId})`);
        try {
          const detailsUrl = `https://www.reddit.com/r/${sub}/comments/${postId}.json`;
          const detailsResult = await fetchWithRetry(detailsUrl);
          
          // First element is the post info, second is comments listing
          const postInfo = detailsResult[0]?.data?.children[0]?.data;
          const commentsData = detailsResult[1];

          if (!postInfo) continue;

          const comments = parseComments(commentsData);

          const fullPost: RedditPost = {
            id: postId,
            title: postInfo.title,
            body: postInfo.selftext || '',
            author: postInfo.author || 'unknown',
            score: postInfo.score || 0,
            subreddit: sub,
            permalink: `https://reddit.com${postInfo.permalink}`,
            createdUtc: postInfo.created_utc || 0,
            comments
          };

          // Cache the post
          fs.writeFileSync(cacheFile, JSON.stringify(fullPost, null, 2), 'utf-8');
          posts.push(fullPost);
        } catch (postErr) {
          logger.warn(`Failed to fetch comments for post ID ${postId}: ${(postErr as Error).message}`);
        }
      }
    } catch (subErr) {
      logger.warn(`Failed to crawl subreddit r/${sub}: ${(subErr as Error).message}`);
    }
  }

  logger.success(`Reddit intelligence gathering completed! Collected ${posts.length} posts.`);
  return posts;
}

/**
 * Merges and formats Reddit posts into a clean text document
 */
export function formatRedditIntelligence(posts: RedditPost[]): string {
  let doc = `# CustomerMind Raw Reddit Intelligence Database\n\n`;
  doc += `Total Collected Posts: ${posts.length}\n`;
  doc += `Extraction Timestamp: ${new Date().toISOString()}\n\n`;

  for (const post of posts) {
    doc += `--- \n`;
    doc += `## Post: ${post.title}\n`;
    doc += `- **Subreddit:** r/${post.subreddit}\n`;
    doc += `- **Author:** u/${post.author}\n`;
    doc += `- **Score:** ${post.score}\n`;
    doc += `- **URL:** ${post.permalink}\n\n`;
    
    if (post.body.trim()) {
      doc += `### Body:\n${post.body}\n\n`;
    }
    
    if (post.comments.length > 0) {
      doc += `### Comments:\n`;
      const flat = flattenComments(post.comments);
      doc += flat.join('\n') + '\n\n';
    }
  }

  return doc;
}
