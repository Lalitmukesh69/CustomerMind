import { intro, outro, confirm, isCancel, cancel } from '@clack/prompts';
import pc from 'picocolors';
import { resolve, join } from 'path';
import { existsSync } from 'fs';
import semver from 'semver';
import { loadConfig, saveConfig, FileMeta } from '../../utils/config/index.js';
import { detectEnvironment } from '../../utils/detectors/index.js';
import { FileTransaction, getFileHash, getFileSize } from '../../utils/filesystem/index.js';
import { getTemplateFiles, templatesExist } from '../../utils/templates/index.js';
import { logger } from '../../utils/logger/index.js';
import { createSpinner } from '../../utils/spinner/index.js';

function handleCancel(value: unknown) {
  if (isCancel(value)) {
    cancel('Update cancelled by user.');
    process.exit(0);
  }
}

async function getLatestGitHubVersion(): Promise<string | null> {
  try {
    const response = await fetch('https://api.github.com/repos/customer-mind/customer-mind/releases/latest', {
      headers: { 'User-Agent': 'CustomerMind-CLI' },
      signal: AbortSignal.timeout(3000) // 3 seconds timeout
    });
    if (!response.ok) return null;
    const data = await response.json() as { tag_name: string };
    return semver.clean(data.tag_name) || data.tag_name.replace(/^v/, '');
  } catch {
    return null;
  }
}

export async function updateCommand(options: { yes?: boolean; verbose?: boolean } = {}): Promise<void> {
  if (options.verbose) {
    logger.setVerbose(true);
  }

  const targetPath = resolve(process.cwd());
  intro(pc.cyan(pc.bold('CustomerMind Updater')));

  // 1. Load local config
  const config = loadConfig(targetPath);
  if (!config) {
    logger.error(`No CustomerMind installation found in: ${targetPath}`);
    logger.info('Please run "customermind install" to set up CustomerMind first.');
    outro(pc.red('Update failed.'));
    process.exit(1);
  }

  const currentVersion = config.version;
  logger.info(`Current installed version: v${currentVersion}`);

  // 2. Fetch latest version from GitHub
  const spinner = createSpinner();
  spinner.start('Checking for updates on GitHub...');
  const latestVersion = await getLatestGitHubVersion();
  spinner.stop('Check completed.');

  const cliVersion = '1.0.0'; // Hardcoded current CLI bundle version
  let targetVersion = cliVersion;

  if (latestVersion) {
    logger.verbose(`Latest release on GitHub: v${latestVersion}`);
    if (semver.gt(latestVersion, currentVersion)) {
      if (semver.gt(latestVersion, cliVersion)) {
        logger.warn(`A newer version (v${latestVersion}) is available on GitHub than this CLI's bundle (v${cliVersion}).`);
        logger.info(`It is highly recommended to run the updater using the latest CLI:`);
        console.log(pc.cyan('\n  npx create-customermind@latest update\n'));
        
        if (!options.yes) {
          const proceed = await confirm({
            message: `Do you want to continue updating to the locally bundled version (v${cliVersion}) anyway?`,
            active: 'Yes, continue',
            inactive: 'No, cancel'
          });
          handleCancel(proceed);
          if (!proceed) {
            outro(pc.yellow('Update cancelled.'));
            return;
          }
        }
      } else {
        targetVersion = latestVersion;
      }
    }
  } else {
    logger.warn('Failed to connect to GitHub API. Will check against locally bundled templates.');
  }

  // 3. Check if update is needed
  if (!semver.gt(targetVersion, currentVersion)) {
    logger.success(`CustomerMind is already up-to-date (v${currentVersion}).`);
    outro(pc.green('No update required.'));
    return;
  }

  logger.info(`Updating CustomerMind from v${currentVersion} to v${targetVersion}...`);

  if (!options.yes) {
    const proceed = await confirm({
      message: `Do you want to proceed with the update to v${targetVersion}?`,
      active: 'Yes, update',
      inactive: 'No, cancel'
    });
    handleCancel(proceed);
    if (!proceed) {
      outro(pc.yellow('Update cancelled.'));
      return;
    }
  }

  if (!templatesExist()) {
    logger.error('Templates directory not found in the package. Cannot perform update.');
    outro(pc.red('Update failed.'));
    process.exit(1);
  }

  // 4. Perform update transaction
  const tx = new FileTransaction(targetPath);
  spinner.start(`Updating files to v${targetVersion}...`);

  try {
    const updatedFiles: { path: string; size: number; hash: string }[] = [];

    // Copy new templates
    const categories: ('skill' | 'knowledge' | 'docs' | 'examples')[] = [
      'skill',
      'knowledge',
      'docs',
      'examples'
    ];

    for (const cat of categories) {
      spinner.message(`Updating ${cat} files...`);
      const files = getTemplateFiles(cat);
      
      for (const file of files) {
        const destRelPath = `${cat}/${file.relativePath}`;
        const destAbsPath = join(targetPath, destRelPath);
        
        tx.copyFile(file.absolutePath, destAbsPath, destRelPath);
        
        updatedFiles.push({
          path: destRelPath,
          size: getFileSize(destAbsPath),
          hash: getFileHash(destAbsPath)
        });
      }
    }

    // Keep integrated environments from existing config or detect again
    spinner.message('Updating integration configuration...');
    
    // We also preserve/re-write environment configs to ensure they are present and updated
    const envConfigs = [
      { key: 'claudeCode', file: 'CLAUDE.md', content: `# CustomerMind - Claude Code Configuration

You are running Claude Code with the CustomerMind Skill enabled.

## Core System Prompt
The full system prompt is defined in [system_prompt.md](skill/system_prompt.md).

## Project Rules & Guidelines
1. Follow the psychology principles in [01_customer_psychology.md](knowledge/01_customer_psychology.md) and [02_pain_intelligence.md](knowledge/02_pain_intelligence.md).
2. Adhere strictly to the reasoning rules in [reasoning_rules.md](skill/reasoning_rules.md).
3. Ensure all outputs follow the CONTRACT in [output_contract.md](skill/output_contract.md) and guardrails in [guardrails.md](skill/guardrails.md).
4. Avoid AI cliches specified in [04_ai_cliches.md](knowledge/04_ai_cliches.md).

## Reference Documentation
- Developer Guide: [developer_guide.md](docs/developer_guide.md)
- User Guide: [user_guide.md](docs/user_guide.md)
- Architecture: [architecture.md](skill/architecture.md)
` },
      { key: 'cursor', file: '.cursorrules', content: `# CustomerMind - Cursor Rules

You are Cursor with the CustomerMind Skill enabled.

## Identity
You are CustomerMind, a Senior Copywriter, Customer Psychologist, and AI Reasoning Architect.

## Rules
1. Always follow the system prompt: [system_prompt.md](skill/system_prompt.md).
2. Adhere strictly to the reasoning rules: [reasoning_rules.md](skill/reasoning_rules.md).
3. Adhere to the guardrails: [guardrails.md](skill/guardrails.md).
4. Ensure outputs comply with the contract: [output_contract.md](skill/output_contract.md).
5. Read knowledge base files in \`knowledge/\` to tailor outputs.
6. Do not use AI cliches listed in [04_ai_cliches.md](knowledge/04_ai_cliches.md).
` }
    ];

    for (const item of envConfigs) {
      if ((config.environments as any)[item.key]) {
        const fileAbsPath = join(targetPath, item.file);
        tx.writeFile(fileAbsPath, item.content, item.file);
        updatedFiles.push({
          path: item.file,
          size: getFileSize(fileAbsPath),
          hash: getFileHash(fileAbsPath)
        });
      }
    }

    // Save configuration
    const backups = tx.getActions().filter(a => a.type === 'update');
    const mergedBackups = [
      ...(config.backups || []),
      ...(backups.length > 0 ? [{
        timestamp: new Date().toISOString(),
        files: backups.map(b => b.relativePath)
      }] : [])
    ];

    const updatedConfig = {
      ...config,
      version: targetVersion,
      updatedAt: new Date().toISOString(),
      files: updatedFiles,
      backups: mergedBackups
    };

    const configRelPath = '.customermind.json';
    tx.writeFile(
      join(targetPath, configRelPath),
      JSON.stringify(updatedConfig, null, 2),
      configRelPath
    );

    spinner.stop('Update completed successfully!');
    console.log(pc.green(`\n🎉 CustomerMind has been updated to v${targetVersion}!`));
    outro(pc.green('Success!'));

  } catch (err) {
    spinner.stop('Update failed!', 1);
    logger.error('An error occurred during update. Rolling back changes...', err);
    try {
      tx.rollback();
      logger.success('Rollback completed. Workspace restored to previous version.');
    } catch (rollErr) {
      logger.error('Failed to rollback cleanly', rollErr);
    }
    outro(pc.red('Update failed.'));
    process.exit(1);
  }
}
