import { createDefaultConfig, saveConfig, configExists } from '../../utils/config/index.js';
import { logger } from '../../utils/logger/index.js';
import { existsSync, mkdirSync } from 'fs';
import { resolve } from 'path';

/**
 * Initializes a new CustomerMind project configuration.
 */
export async function initCommand(targetPath?: string): Promise<void> {
  const destDir = resolve(targetPath || process.cwd());
  logger.verbose(`Initializing CustomerMind configuration at: ${destDir}`);

  if (!existsSync(destDir)) {
    try {
      mkdirSync(destDir, { recursive: true });
    } catch (err) {
      logger.error(`Failed to create target directory: ${destDir}`, err);
      return;
    }
  }

  if (configExists(destDir)) {
    logger.warn(`CustomerMind configuration already exists in: ${destDir}`);
    return;
  }

  try {
    const config = createDefaultConfig();
    saveConfig(destDir, config);
    logger.success(`Initialized CustomerMind configuration (.customermind.json) at: ${destDir}`);
  } catch (err) {
    logger.error('Failed to initialize CustomerMind configuration', err);
  }
}
