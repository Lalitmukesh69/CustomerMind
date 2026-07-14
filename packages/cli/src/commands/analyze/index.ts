import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { logger } from '../../utils/logger/index.js';
import { createSpinner } from '../../utils/spinner/index.js';
import { gatherRedditIntelligence, formatRedditIntelligence } from './reddit.js';
import { analyzeWithLLM } from './llm.js';
import { parseMarkdownReport } from './parser.js';
import { generatePDFReport } from './pdf.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to recursively copy directories
function copyDirSync(src: string, dest: string) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Resilient helper to locate templates folder
function getTemplatesDir(): string {
  const paths = [
    path.join(__dirname, '..', '..', '..', 'templates'), // From src/commands/analyze/ or dist/commands/analyze/
    path.join(__dirname, '..', '..', 'templates'),      // Fallback
    path.join(process.cwd(), 'packages', 'cli', 'templates'), // Fallback repo root
    path.join(process.cwd(), 'templates') // Fallback installed location
  ];

  for (const p of paths) {
    if (fs.existsSync(p)) {
      return p;
    }
  }
  
  throw new Error('Templates directory not found. Please reinstall CustomerMind CLI.');
}

// Helper to resolve project root dynamically
function getProjectRoot(): string {
  let dir = process.cwd();
  while (true) {
    if (fs.existsSync(path.join(dir, '.customermind.json')) || fs.existsSync(path.join(dir, 'research', 'raw'))) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return process.cwd();
}

async function proceedWithAnalysis(topic: string, rawIntelligence: string, topicSlug: string, spinner: any): Promise<void> {
  const projectRoot = getProjectRoot();

  // 3. Find System Prompt
  let systemPromptPath = path.join(projectRoot, 'skill', 'system_prompt.md');
  if (!fs.existsSync(systemPromptPath)) {
    try {
      const templatesDir = getTemplatesDir();
      systemPromptPath = path.join(templatesDir, 'skill', 'system_prompt.md');
    } catch {
      logger.error('Failed to locate system prompt (skill/system_prompt.md)');
      return;
    }
  }

  // 4. Run LLM Analysis
  spinner.start('Running three-stage analytical pipeline in LLM...');
  const llmResult = await analyzeWithLLM(rawIntelligence, systemPromptPath);
  
  if (llmResult.error) {
    spinner.stop('Failed analysis.', 1);
    logger.error(llmResult.error);
    return;
  }
  spinner.stop('Analysis complete.');

  // 5. Write Markdown Report
  const reportsDir = path.join(projectRoot, 'research', 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  
  const reportFilePath = path.join(reportsDir, `${topicSlug}_report.md`);
  fs.writeFileSync(reportFilePath, llmResult.content, 'utf-8');
  logger.success(`CustomerMind intelligence report saved to: ${reportFilePath}`);

  // 6. Parse Markdown Report into structured JSON
  spinner.start('Parsing intelligence report into structured dashboard data...');
  let dashboardData;
  try {
    dashboardData = parseMarkdownReport(llmResult.content, topic);
    spinner.stop('Parsed successfully.');
  } catch (err) {
    spinner.stop('Failed parsing.', 1);
    logger.error('Failed to parse Markdown report into dashboard JSON', err);
    return;
  }

  // 7. Write Dashboard files
  const dashboardDir = path.join(projectRoot, 'reports', 'dashboard');
  const dashboardAssetsDir = path.join(dashboardDir, 'assets');
  
  if (!fs.existsSync(dashboardDir)) {
    fs.mkdirSync(dashboardDir, { recursive: true });
  }
  if (!fs.existsSync(dashboardAssetsDir)) {
    fs.mkdirSync(dashboardAssetsDir, { recursive: true });
  }

  // Save data.json
  const dataJsonPath = path.join(dashboardDir, 'data.json');
  fs.writeFileSync(dataJsonPath, JSON.stringify(dashboardData, null, 2), 'utf-8');
  logger.success(`Dashboard JSON database saved to: ${dataJsonPath}`);

  // Copy template dashboard files
  try {
    const templatesDir = getTemplatesDir();
    const templateDashboardDir = path.join(templatesDir, 'dashboard');
    
    if (!fs.existsSync(templateDashboardDir)) {
      throw new Error(`Dashboard template folder not found in: ${templateDashboardDir}`);
    }

    logger.verbose('Copying dashboard HTML and assets...');
    
    // Copy assets folder
    const templateAssets = path.join(templateDashboardDir, 'assets');
    if (fs.existsSync(templateAssets)) {
      copyDirSync(templateAssets, dashboardAssetsDir);
    }

    // Copy and Inject data into index.html
    const templateHtmlPath = path.join(templateDashboardDir, 'index.html');
    let html = fs.readFileSync(templateHtmlPath, 'utf-8');
    
    // Inject CUSTOMERMIND_DATA right before </head> for offline fallback
    const injectionScript = `<script>window.CUSTOMERMIND_DATA = ${JSON.stringify(dashboardData)};</script>\n</head>`;
    html = html.replace('</head>', injectionScript);

    const destHtmlPath = path.join(dashboardDir, 'index.html');
    fs.writeFileSync(destHtmlPath, html, 'utf-8');
    logger.success(`Interactive dashboard generated successfully at: ${destHtmlPath}`);

  } catch (err) {
    logger.error('Failed to copy dashboard templates', err);
  }

  // 8. Generate PDF report
  spinner.start('Compiling PDF report document...');
  try {
    const pdfOutputPath = path.join(dashboardDir, 'report.pdf');
    await generatePDFReport(dashboardData, pdfOutputPath);
    spinner.stop('PDF generated successfully.');
    logger.success(`PDF report generated successfully at: ${pdfOutputPath}`);
  } catch (err) {
    spinner.stop('Failed PDF generation.', 1);
    logger.error('Failed to generate PDF report', err);
  }

  logger.info('\n=========================================');
  logger.success('CustomerMind Analysis Completed Successfully!');
  logger.info(`- Raw Database: research/raw/${topicSlug}_input.txt`);
  logger.info(`- MD Report   : research/reports/${topicSlug}_report.md`);
  logger.info(`- JSON Data   : reports/dashboard/data.json`);
  logger.info(`- PDF Report  : reports/dashboard/report.pdf`);
  logger.info(`- Dashboard   : reports/dashboard/index.html`);
  logger.info('=========================================\n');
}

export async function analyzeCommand(topic: string, cmdOptions: any): Promise<void> {
  const options = {
    posts: parseInt(cmdOptions.posts, 10) || 100,
    subreddits: cmdOptions.subreddits,
    time: cmdOptions.time || 'all',
    sort: cmdOptions.sort || 'relevance',
    minScore: parseInt(cmdOptions.minScore, 10) || 0
  };

  logger.info(`Starting CustomerMind Analysis for topic: "${topic}"`);

  const spinner = createSpinner();
  const topicSlug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const projectRoot = getProjectRoot();

  // 1. Gather Reddit Intelligence
  spinner.start('Crawling Reddit discussions...');
  let posts;
  try {
    posts = await gatherRedditIntelligence(topic, options);
    spinner.stop('Done crawling Reddit.');
  } catch (err) {
    spinner.stop('Failed crawling Reddit.', 1);
    logger.error('Failed to crawl Reddit discussions', err);
    return;
  }

  if (posts.length === 0) {
    logger.warn('No relevant Reddit discussions found matching the topic and criteria (possibly due to API rate-limits/403).');
    
    // Check for local raw file fallback
    const localFallbackMap: Record<string, string> = {
      'ai writing tools': 'scenario1_input.txt',
      'cursor ai': 'scenario2_input.txt',
      'notion': 'scenario3_input.txt',
      'supabase': 'scenario4_input.txt',
      'email marketing': 'scenario5_input.txt',
      'salesforce': 'scenario6_input.txt',
      'zoom': 'scenario7_input.txt',
      'slack': 'scenario8_input.txt',
      'figma': 'scenario9_input.txt',
      'jira': 'scenario10_input.txt'
    };

    const cleanTopic = topic.toLowerCase().trim();
    const fallbackFileName = localFallbackMap[cleanTopic] || `${topicSlug}_input.txt`;
    const fallbackPath = path.join(projectRoot, 'research', 'raw', fallbackFileName);

    if (fs.existsSync(fallbackPath)) {
      logger.info(`Found local raw intelligence file: ${fallbackPath}. Loading from disk...`);
      const rawContent = fs.readFileSync(fallbackPath, 'utf-8');
      
      // Proceed with LLM Analysis using the local content
      await proceedWithAnalysis(topic, rawContent, topicSlug, spinner);
    } else {
      logger.error(`No local fallback file found on disk at: ${fallbackPath}. Please configure API credentials or ensure internet connectivity.`);
    }
    return;
  }

  // 2. Format raw input & write raw file
  const rawIntelligence = formatRedditIntelligence(posts);
  const rawDir = path.join(projectRoot, 'research', 'raw');
  if (!fs.existsSync(rawDir)) {
    fs.mkdirSync(rawDir, { recursive: true });
  }
  
  const rawFilePath = path.join(rawDir, `${topicSlug}_input.txt`);
  fs.writeFileSync(rawFilePath, rawIntelligence, 'utf-8');
  logger.success(`Raw community intelligence database saved to: ${rawFilePath}`);

  // Proceed with normal pipeline
  await proceedWithAnalysis(topic, rawIntelligence, topicSlug, spinner);
}
