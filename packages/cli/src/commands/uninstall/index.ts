import { intro, outro, confirm, isCancel, cancel } from '@clack/prompts';
import pc from 'picocolors';
import { resolve, join, dirname } from 'path';
import { existsSync, unlinkSync, copyFileSync, readdirSync, rmSync, statSync } from 'fs';
import { loadConfig, getConfigPath } from '../../utils/config/index.js';
import { logger } from '../../utils/logger/index.js';
import { createSpinner } from '../../utils/spinner/index.js';

function handleCancel(value: unknown) {
  if (isCancel(value)) {
    cancel('Uninstallation cancelled by user.');
    process.exit(0);
  }
}

function removeEmptyDirs(dir: string, baseDir: string) {
  if (!existsSync(dir) || dir === baseDir) return;
  try {
    const files = readdirSync(dir);
    if (files.length === 0) {
      rmSync(dir, { recursive: true, force: true });
      removeEmptyDirs(dirname(dir), baseDir);
    }
  } catch {
    // Ignore folder cleanup errors
  }
}

export async function uninstallCommand(options: { yes?: boolean; verbose?: boolean } = {}): Promise<void> {
  if (options.verbose) {
    logger.setVerbose(true);
  }

  const targetPath = resolve(process.cwd());
  intro(pc.red(pc.bold('CustomerMind Uninstaller')));

  const config = loadConfig(targetPath);
  if (!config) {
    logger.error(`No CustomerMind installation found in: ${targetPath}`);
    logger.info('Make sure you run this command in the directory where CustomerMind is installed.');
    outro(pc.red('Uninstallation failed.'));
    process.exit(1);
  }

  if (!options.yes) {
    const proceed = await confirm({
      message: `Are you sure you want to uninstall CustomerMind (v${config.version}) from this directory?`,
      active: 'Yes, uninstall',
      inactive: 'No, cancel'
    });
    handleCancel(proceed);
    if (!proceed) {
      outro(pc.yellow('Uninstallation cancelled.'));
      return;
    }
  }

  const spinner = createSpinner();
  spinner.start('Uninstalling CustomerMind...');

  try {
    // 1. Sort backups by timestamp (newest first) to restore the latest state
    const sortedBackups = [...(config.backups || [])].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    const restoredFiles: string[] = [];
    const deletedFiles: string[] = [];

    // 2. Process all registered files
    for (const fileMeta of config.files) {
      const fileAbsPath = join(targetPath, fileMeta.path);
      if (!existsSync(fileAbsPath)) {
        continue;
      }

      // Check if there is a backup for this file
      let backupFound = false;
      for (const backup of sortedBackups) {
        if (backup.files.includes(fileMeta.path)) {
          const backupAbsPath = join(
            targetPath,
            '.customermind',
            'backups',
            backup.timestamp.replace(/[:.]/g, '-'),
            fileMeta.path
          );

          if (existsSync(backupAbsPath)) {
            // Restore backup
            const destDir = dirname(fileAbsPath);
            rmSync(fileAbsPath, { force: true });
            copyFileSync(backupAbsPath, fileAbsPath);
            restoredFiles.push(fileMeta.path);
            backupFound = true;
            break;
          }
        }
      }

      if (!backupFound) {
        // No backup, simply delete
        rmSync(fileAbsPath, { force: true });
        deletedFiles.push(fileMeta.path);
        // Clean up empty parent directories
        removeEmptyDirs(dirname(fileAbsPath), targetPath);
      }
    }

    // 3. Remove .customermind directory (backups and configuration)
    const customermindDir = join(targetPath, '.customermind');
    if (existsSync(customermindDir)) {
      rmSync(customermindDir, { recursive: true, force: true });
    }

    const configPath = getConfigPath(targetPath);
    if (existsSync(configPath)) {
      rmSync(configPath, { force: true });
    }

    spinner.stop('Uninstallation completed successfully.');

    console.log(pc.green('\n✨ Uninstallation Complete!'));
    if (deletedFiles.length > 0) {
      logger.info(`Removed ${deletedFiles.length} files.`);
      logger.verbose(`Removed files:\n${deletedFiles.map(f => `  - ${f}`).join('\n')}`);
    }
    if (restoredFiles.length > 0) {
      logger.success(`Restored ${restoredFiles.length} original files from backup.`);
      logger.verbose(`Restored files:\n${restoredFiles.map(f => `  - ${f}`).join('\n')}`);
    }

    outro(pc.green('Success!'));

  } catch (err) {
    spinner.stop('Uninstallation failed!', 1);
    logger.error('Failed to complete uninstallation', err);
    outro(pc.red('Uninstallation failed.'));
    process.exit(1);
  }
}
