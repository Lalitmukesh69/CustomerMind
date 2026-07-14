import { resolve, join } from 'path';
import { existsSync, accessSync, constants } from 'fs';
import pc from 'picocolors';
import { loadConfig } from '../../utils/config/index.js';
import { getFileHash, getFileSize } from '../../utils/filesystem/index.js';
import { logger } from '../../utils/logger/index.js';

export interface VerifyIssue {
  type: 'missing' | 'modified' | 'permission' | 'config';
  file: string;
  message: string;
}

export async function verifyCommand(options: { verbose?: boolean } = {}): Promise<void> {
  if (options.verbose) {
    logger.setVerbose(true);
  }

  const targetPath = resolve(process.cwd());
  logger.info(`Verifying CustomerMind installation in: ${targetPath}`);

  const config = loadConfig(targetPath);
  if (!config) {
    logger.error('Verification failed: CustomerMind is not installed in this directory.');
    logger.info('Please run in an installed directory or install CustomerMind first.');
    process.exit(1);
  }

  console.log(pc.gray(`Installed Version: v${config.version}`));
  console.log(pc.gray(`Installed At:      ${config.installedAt}\n`));

  const issues: VerifyIssue[] = [];
  let checkedFilesCount = 0;

  // 1. Validate permissions
  try {
    accessSync(targetPath, constants.R_OK | constants.W_OK);
    logger.verbose('Target directory read/write permissions: OK');
  } catch {
    issues.push({
      type: 'permission',
      file: '.',
      message: 'Insufficient read/write permissions on the installation directory'
    });
  }

  // 2. Validate registered files integrity
  console.log(pc.cyan('Checking file integrity...'));
  for (const fileMeta of config.files) {
    const fileAbsPath = join(targetPath, fileMeta.path);
    checkedFilesCount++;

    if (!existsSync(fileAbsPath)) {
      issues.push({
        type: 'missing',
        file: fileMeta.path,
        message: `File is missing: ${fileMeta.path}`
      });
      continue;
    }

    try {
      const actualSize = getFileSize(fileAbsPath);
      const actualHash = getFileHash(fileAbsPath);

      if (actualSize !== fileMeta.size) {
        issues.push({
          type: 'modified',
          file: fileMeta.path,
          message: `File size mismatch: ${fileMeta.path} (expected ${fileMeta.size} bytes, got ${actualSize} bytes)`
        });
      } else if (fileMeta.hash && actualHash !== fileMeta.hash) {
        issues.push({
          type: 'modified',
          file: fileMeta.path,
          message: `File content mismatch (hash changed): ${fileMeta.path}`
        });
      }
    } catch (err) {
      issues.push({
        type: 'permission',
        file: fileMeta.path,
        message: `Error reading file: ${fileMeta.path} (${err instanceof Error ? err.message : String(err)})`
      });
    }
  }

  // 3. Verify environment files configuration
  console.log(pc.cyan('Verifying environment integration...'));
  const envConfigs = [
    { key: 'claudeCode', file: 'CLAUDE.md', name: 'Claude Code' },
    { key: 'cursor', file: '.cursorrules', name: 'Cursor' },
    { key: 'continue', file: '.continue/prompts/customermind.prompt', name: 'Continue.dev prompt' },
    { key: 'continue', file: '.continue/config.json', name: 'Continue.dev config' },
    { key: 'openClaw', file: 'skills/customermind/SKILL.md', name: 'OpenClaw skill' }
  ];

  for (const item of envConfigs) {
    const isConfigured = (config.environments as any)[item.key];
    if (isConfigured) {
      const fileAbsPath = join(targetPath, item.file);
      if (!existsSync(fileAbsPath)) {
        issues.push({
          type: 'config',
          file: item.file,
          message: `Integrated environment "${item.name}" file is missing: ${item.file}`
        });
      }
    }
  }

  // 4. Output verification results
  console.log('\n' + pc.gray('--- Verification Report ---'));
  console.log(`Files Checked: ${checkedFilesCount}`);

  if (issues.length === 0) {
    logger.success('All files and configurations verified successfully! The installation is healthy.');
    console.log(pc.gray('---------------------------\n'));
    process.exit(0);
  } else {
    logger.warn(`Found ${issues.length} issues during verification.`);
    console.log(pc.gray('---------------------------\n'));

    for (const issue of issues) {
      const color = issue.type === 'missing' ? pc.red : pc.yellow;
      console.log(`${color(`[${issue.type.toUpperCase()}]`)} ${issue.message}`);
    }

    console.log(pc.yellow('\nTo fix missing or modified files, run:'));
    console.log(pc.cyan('  customermind install --yes'));
    process.exit(1);
  }
}
