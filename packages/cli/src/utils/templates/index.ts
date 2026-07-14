import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, readdirSync, statSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Returns the absolute path to the templates directory in the package.
 */
export function getTemplatesPath(): string {
  // dist/utils/templates/index.js -> dist/utils/templates -> dist/utils -> dist -> packages/cli/
  return join(__dirname, '..', '..', '..', 'templates');
}

/**
 * Checks if templates exist in the package.
 */
export function templatesExist(): boolean {
  return existsSync(getTemplatesPath());
}

export interface TemplateFile {
  relativePath: string; // Relative to the template category folder (e.g. skill, knowledge)
  absolutePath: string;
}

/**
 * Recursively lists all files in a subdirectory of the templates folder.
 * E.g. getTemplateFiles('skill') returns all skill template files.
 */
export function getTemplateFiles(category: 'skill' | 'knowledge' | 'docs' | 'examples'): TemplateFile[] {
  const categoryPath = join(getTemplatesPath(), category);
  if (!existsSync(categoryPath)) {
    return [];
  }

  const results: TemplateFile[] = [];

  function traverse(currentPath: string, relativeDir = '') {
    const files = readdirSync(currentPath);
    for (const file of files) {
      const absPath = join(currentPath, file);
      const relPath = relativeDir ? join(relativeDir, file) : file;
      const stat = statSync(absPath);

      if (stat.isDirectory()) {
        traverse(absPath, relPath);
      } else {
        results.push({
          relativePath: relPath.replace(/\\/g, '/'), // Use forward slashes for consistency
          absolutePath: absPath
        });
      }
    }
  }

  traverse(categoryPath);
  return results;
}
