import { intro, outro, select, text, confirm, multiselect, isCancel, cancel } from '@clack/prompts';
import pc from 'picocolors';
import { resolve, join } from 'path';
import { existsSync, mkdirSync, readFileSync } from 'fs';
import { detectEnvironment } from '../../utils/detectors/index.js';
import { getTemplateFiles, templatesExist } from '../../utils/templates/index.js';
import { FileTransaction, getFileHash, getFileSize } from '../../utils/filesystem/index.js';
import { saveConfig, createDefaultConfig, loadConfig, configExists } from '../../utils/config/index.js';
import { logger } from '../../utils/logger/index.js';
import { createSpinner } from '../../utils/spinner/index.js';

function handleCancel(value: unknown) {
  if (isCancel(value)) {
    cancel('Installation cancelled by user.');
    process.exit(0);
  }
}

export async function installCommand(options: { yes?: boolean; verbose?: boolean } = {}): Promise<void> {
  if (options.verbose) {
    logger.setVerbose(true);
  }

  intro(pc.cyan(pc.bold('CustomerMind CLI Installer')));

  // 1. Detect environment
  const env = detectEnvironment();
  logger.verbose(`Detected OS: ${env.os}`);
  logger.verbose(`Node version: ${env.node.version}`);

  // Print detection summary
  console.log(pc.gray('--- System Detection ---'));
  console.log(`Node.js:   ${env.node.installed ? pc.green(env.node.version) : pc.red('Not Found')}`);
  console.log(`Git:       ${env.git.installed ? pc.green(env.git.version) : pc.red('Not Found')} ${env.git.isRepo ? pc.gray('(Git repository detected)') : ''}`);
  console.log(`npm:       ${env.packageManagers.npm.installed ? pc.green('Available') : pc.red('Not Found')}`);
  console.log(`pnpm:      ${env.packageManagers.pnpm.installed ? pc.green('Available') : pc.gray('Not Installed')}`);
  console.log(`bun:       ${env.packageManagers.bun.installed ? pc.green('Available') : pc.gray('Not Installed')}`);

  console.log(pc.gray('\n--- AI Environments ---'));
  console.log(`Claude Code:  ${env.aiEnvironments.claudeCode.installed ? pc.green('Detected') : pc.gray('Not Detected')}`);
  console.log(`Cursor:       ${env.aiEnvironments.cursor.installed ? pc.green('Detected') : pc.gray('Not Detected')}`);
  console.log(`OpenClaw:     ${env.aiEnvironments.openClaw.installed ? pc.green('Detected') : pc.gray('Not Detected')}`);
  console.log(`Continue.dev: ${env.aiEnvironments.continue.installed ? pc.green('Detected') : pc.gray('Not Detected')}`);
  console.log(pc.gray('------------------------\n'));

  // 2. Validate template files availability
  if (!templatesExist()) {
    logger.error('Templates directory not found in the package. Ensure CustomerMind is built correctly.');
    outro(pc.red('Installation failed.'));
    process.exit(1);
  }

  // 3. Ask where to install
  let targetPath = process.cwd();
  if (!options.yes) {
    const response = await text({
      message: 'Where would you like to install the CustomerMind Skill?',
      placeholder: process.cwd(),
      defaultValue: process.cwd(),
      validate(value) {
        if (value.trim() === '') return 'Path cannot be empty';
        return undefined;
      }
    });
    handleCancel(response);
    targetPath = resolve(response as string);
  } else {
    logger.info(`Installing in current directory: ${targetPath}`);
  }

  // Check write permissions
  try {
    if (!existsSync(targetPath)) {
      mkdirSync(targetPath, { recursive: true });
    }
  } catch (err) {
    logger.error(`Cannot create or write to path: ${targetPath}. Please check permissions.`);
    outro(pc.red('Installation failed.'));
    process.exit(1);
  }

  // 4. Select environments to configure
  let selectedEnvs: string[] = [];
  if (!options.yes) {
    const preselected: string[] = [];
    if (env.aiEnvironments.claudeCode.installed) preselected.push('claudeCode');
    if (env.aiEnvironments.cursor.installed) preselected.push('cursor');
    if (env.aiEnvironments.openClaw.installed) preselected.push('openClaw');
    if (env.aiEnvironments.continue.installed) preselected.push('continue');

    const envResponse = await multiselect({
      message: 'Select AI environments to configure CustomerMind for:',
      options: [
        { value: 'claudeCode', label: 'Claude Code (CLAUDE.md)' },
        { value: 'cursor', label: 'Cursor (.cursorrules)' },
        { value: 'openClaw', label: 'OpenClaw (skills/customermind)' },
        { value: 'continue', label: 'Continue.dev (.continue/config.json)' }
      ],
      initialValues: preselected,
      required: false
    });
    handleCancel(envResponse);
    selectedEnvs = envResponse as string[];
  } else {
    // Non-interactive auto-selection
    if (env.aiEnvironments.claudeCode.installed) selectedEnvs.push('claudeCode');
    if (env.aiEnvironments.cursor.installed) selectedEnvs.push('cursor');
    if (env.aiEnvironments.openClaw.installed) selectedEnvs.push('openClaw');
    if (env.aiEnvironments.continue.installed) selectedEnvs.push('continue');
    logger.info(`Auto-configuring environments: ${selectedEnvs.join(', ') || 'none'}`);
  }

  const configureClaude = selectedEnvs.includes('claudeCode');
  const configureCursor = selectedEnvs.includes('cursor');
  const configureOpenClaw = selectedEnvs.includes('openClaw');
  const configureContinue = selectedEnvs.includes('continue');

  // Check if CustomerMind is already installed
  const existingConfig = loadConfig(targetPath);
  if (existingConfig && !options.yes) {
    const overwrite = await confirm({
      message: `CustomerMind (v${existingConfig.version}) is already installed here. Reinstall and overwrite existing files?`,
      active: 'Yes, reinstall',
      inactive: 'No, cancel'
    });
    handleCancel(overwrite);
    if (!overwrite) {
      outro(pc.yellow('Installation cancelled.'));
      return;
    }
  }

  // 5. Start installation transaction
  const tx = new FileTransaction(targetPath);
  const spinner = createSpinner();
  spinner.start('Installing CustomerMind files...');

  try {
    const copiedFiles: { path: string; size: number; hash: string }[] = [];

    const categories: ('skill' | 'knowledge' | 'docs' | 'examples')[] = [
      'skill',
      'knowledge',
      'docs',
      'examples'
    ];

    for (const cat of categories) {
      spinner.message(`Copying ${cat} files...`);
      const files = getTemplateFiles(cat);
      
      for (const file of files) {
        const destRelPath = `${cat}/${file.relativePath}`;
        const destAbsPath = join(targetPath, destRelPath);
        
        tx.copyFile(file.absolutePath, destAbsPath, destRelPath);
        
        copiedFiles.push({
          path: destRelPath,
          size: getFileSize(destAbsPath),
          hash: getFileHash(destAbsPath)
        });
      }
    }

    // 6. Configure AI environments
    if (configureClaude) {
      spinner.message('Configuring Claude Code...');
      const claudeContent = `# CustomerMind - Claude Code Configuration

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
`;
      tx.writeFile(join(targetPath, 'CLAUDE.md'), claudeContent, 'CLAUDE.md');
      copiedFiles.push({
        path: 'CLAUDE.md',
        size: getFileSize(join(targetPath, 'CLAUDE.md')),
        hash: getFileHash(join(targetPath, 'CLAUDE.md'))
      });
    }

    if (configureCursor) {
      spinner.message('Configuring Cursor...');
      const cursorContent = `# CustomerMind - Cursor Rules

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
`;
      tx.writeFile(join(targetPath, '.cursorrules'), cursorContent, '.cursorrules');
      copiedFiles.push({
        path: '.cursorrules',
        size: getFileSize(join(targetPath, '.cursorrules')),
        hash: getFileHash(join(targetPath, '.cursorrules'))
      });
    }

    if (configureContinue) {
      spinner.message('Configuring Continue.dev...');
      // Write custom prompt file
      const promptContent = `---
name: customermind
description: Analyze copy or apply CustomerMind Skill
---
You are CustomerMind. Refer to rules in skill/system_prompt.md and follow them strictly.
`;
      const continuePromptPath = '.continue/prompts/customermind.prompt';
      tx.writeFile(join(targetPath, continuePromptPath), promptContent, continuePromptPath);
      copiedFiles.push({
        path: continuePromptPath,
        size: getFileSize(join(targetPath, continuePromptPath)),
        hash: getFileHash(join(targetPath, continuePromptPath))
      });

      // Write config.json helper in .continue/
      const continueConfigPath = '.continue/config.json';
      let localContinueConfig = {
        systemPrompt: 'You are CustomerMind. Refer to rules in skill/system_prompt.md and follow them strictly.',
        slashCommands: [
          {
            name: 'customermind',
            description: 'Apply CustomerMind guidelines to copy',
            prompt: 'Apply CustomerMind guidelines to the selected code/text. Refer to skill/system_prompt.md and knowledge base files.'
          }
        ]
      };
      
      const configAbsPath = join(targetPath, continueConfigPath);
      if (existsSync(configAbsPath)) {
        try {
          const fileData = readFileSync(configAbsPath, 'utf-8');
          const parsed = JSON.parse(fileData);
          parsed.systemPrompt = localContinueConfig.systemPrompt;
          parsed.slashCommands = parsed.slashCommands || [];
          if (!parsed.slashCommands.some((c: any) => c.name === 'customermind')) {
            parsed.slashCommands.push(localContinueConfig.slashCommands[0]);
          }
          localContinueConfig = parsed;
        } catch {
          // If parse fails, overwrite with default
        }
      }

      tx.writeFile(configAbsPath, JSON.stringify(localContinueConfig, null, 2), continueConfigPath);
      copiedFiles.push({
        path: continueConfigPath,
        size: getFileSize(configAbsPath),
        hash: getFileHash(configAbsPath)
      });
    }

    if (configureOpenClaw) {
      spinner.message('Configuring OpenClaw...');
      const openclawSkillPath = 'skills/customermind/SKILL.md';
      const openclawSkillContent = `---
name: customermind
description: Customer psychology and copywriting specialist skill
---
# CustomerMind Skill

This skill guides the AI to analyze customer psychology, identify pain points, and write high-converting copy.

## Instructions
- Core System Prompt: [system_prompt.md](../../skill/system_prompt.md)
- Reasoning Rules: [reasoning_rules.md](../../skill/reasoning_rules.md)
- Guardrails: [guardrails.md](../../skill/guardrails.md)
- Output Contract: [output_contract.md](../../skill/output_contract.md)

## Knowledge Base
Refer to files under \`knowledge/\` directory relative to the project root.
`;
      tx.writeFile(join(targetPath, openclawSkillPath), openclawSkillContent, openclawSkillPath);
      copiedFiles.push({
        path: openclawSkillPath,
        size: getFileSize(join(targetPath, openclawSkillPath)),
        hash: getFileHash(join(targetPath, openclawSkillPath))
      });
    }

    // 7. Write/update CLI config file
    spinner.message('Writing CustomerMind configuration...');
    const installerVersion = '1.0.0'; // Hardcoded CLI version
    const newConfig = createDefaultConfig(installerVersion);
    newConfig.environments = {
      claudeCode: configureClaude,
      cursor: configureCursor,
      openClaw: configureOpenClaw,
      continue: configureContinue
    };
    newConfig.files = copiedFiles;
    
    // Add backups to config if there were updates
    const backups = tx.getActions().filter(a => a.type === 'update');
    if (backups.length > 0) {
      newConfig.backups.push({
        timestamp: new Date().toISOString(),
        files: backups.map(b => b.relativePath)
      });
    }

    // Save final config using the transactional write
    const configRelPath = '.customermind.json';
    tx.writeFile(
      join(targetPath, configRelPath),
      JSON.stringify(newConfig, null, 2),
      configRelPath
    );

    spinner.stop('CustomerMind installed successfully!');

    console.log(pc.green('\n🎉 Installation Complete!'));
    console.log(`Path: ${pc.cyan(targetPath)}`);
    console.log(`Version: ${pc.cyan(installerVersion)}`);
    if (selectedEnvs.length > 0) {
      console.log(`Environments configured: ${pc.cyan(selectedEnvs.join(', '))}`);
    }
    console.log('\nYou can now start using CustomerMind with your configured AI environments.');
    console.log(`Run ${pc.yellow('customermind verify')} inside the directory to check health.`);
    outro(pc.green('Success!'));

  } catch (err) {
    spinner.stop('Installation failed!', 1);
    logger.error('An error occurred during installation. Rolling back changes...', err);
    try {
      tx.rollback();
      logger.success('Rollback completed. All modified/created files reverted.');
    } catch (rollErr) {
      logger.error('Failed to rollback cleanly', rollErr);
    }
    outro(pc.red('Installation failed.'));
    process.exit(1);
  }
}
