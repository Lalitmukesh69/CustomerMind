import pc from 'picocolors';
import { resolve, join } from 'path';
import { existsSync, writeFileSync, unlinkSync } from 'fs';
import semver from 'semver';
import { detectEnvironment } from '../../utils/detectors/index.js';
import { loadConfig } from '../../utils/config/index.js';
import { logger } from '../../utils/logger/index.js';

export async function doctorCommand(options: { verbose?: boolean } = {}): Promise<void> {
  if (options.verbose) {
    logger.setVerbose(true);
  }

  const targetPath = resolve(process.cwd());
  console.log(pc.cyan(pc.bold('\n⚕ CustomerMind System Doctor ⚕')));
  console.log(pc.gray('Diagnosing system configuration and compatibility...\n'));

  const env = detectEnvironment();
  const recommendations: string[] = [];
  let errorCount = 0;
  let warnCount = 0;

  // Helper printer
  function printCheck(name: string, status: 'ok' | 'warn' | 'error', detail: string) {
    let icon = pc.green('✔');
    if (status === 'warn') {
      icon = pc.yellow('⚠');
      warnCount++;
    } else if (status === 'error') {
      icon = pc.red('✖');
      errorCount++;
    }
    console.log(`${icon} ${pc.bold(name.padEnd(20))} : ${detail}`);
  }

  // 1. Check OS
  printCheck('Operating System', 'ok', env.os);

  // 2. Check Node version (Node >= 20.0.0 required)
  const nodeVersion = env.node.version || '0.0.0';
  const cleanNodeVer = semver.clean(nodeVersion.replace('v', '')) || nodeVersion;
  const isNodeCompatible = semver.satisfies(cleanNodeVer, '>=20.0.0');
  if (isNodeCompatible) {
    printCheck('Node.js Version', 'ok', nodeVersion);
  } else {
    printCheck('Node.js Version', 'error', `${nodeVersion} (Minimum required is >=20.0.0)`);
    recommendations.push(`Upgrade Node.js to version 20 or higher. Current: ${nodeVersion}`);
  }

  // 3. Check Git
  if (env.git.installed) {
    printCheck('Git Version', 'ok', env.git.version || 'Installed');
    if (env.git.isRepo) {
      printCheck('Git Repository', 'ok', 'Current directory is a Git repository');
    } else {
      printCheck('Git Repository', 'warn', 'Current directory is not a Git repository');
      recommendations.push('Initialize a Git repository using "git init" (recommended for Claude Code and Cursor tracking).');
    }
  } else {
    printCheck('Git Installed', 'warn', 'Not found');
    recommendations.push('Install Git (https://git-scm.com/) to enable version control and integration.');
  }

  // 4. Check Package Managers
  const pms: string[] = [];
  if (env.packageManagers.npm.installed) pms.push(`npm (${env.packageManagers.npm.version})`);
  if (env.packageManagers.pnpm.installed) pms.push(`pnpm (${env.packageManagers.pnpm.version})`);
  if (env.packageManagers.bun.installed) pms.push(`bun (${env.packageManagers.bun.version})`);
  
  if (pms.length > 0) {
    printCheck('Package Managers', 'ok', pms.join(', '));
  } else {
    printCheck('Package Managers', 'error', 'None found (npm, pnpm, or bun required)');
    recommendations.push('Ensure npm, pnpm, or bun is installed and added to your system PATH.');
  }

  // 5. Check AI environments
  const aiTools: string[] = [];
  if (env.aiEnvironments.claudeCode.installed) aiTools.push('Claude Code');
  if (env.aiEnvironments.cursor.installed) aiTools.push('Cursor');
  if (env.aiEnvironments.openClaw.installed) aiTools.push('OpenClaw');
  if (env.aiEnvironments.continue.installed) aiTools.push('Continue.dev');

  if (aiTools.length > 0) {
    printCheck('AI Environments', 'ok', `Detected: ${aiTools.join(', ')}`);
  } else {
    printCheck('AI Environments', 'warn', 'None detected on your system');
    recommendations.push('Install Claude Code, Cursor, OpenClaw, or Continue.dev to leverage the CustomerMind Skill.');
  }

  // 6. Write permission test
  const tempTestFile = join(targetPath, `.customermind-permission-test-${Date.now()}`);
  try {
    writeFileSync(tempTestFile, 'test', 'utf-8');
    unlinkSync(tempTestFile);
    printCheck('Write Permissions', 'ok', 'Write access verified');
  } catch {
    printCheck('Write Permissions', 'error', 'Failed to write to current directory');
    recommendations.push(`Grant write permissions for the current workspace directory: ${targetPath}`);
  }

  // 7. Check CustomerMind installation config
  const config = loadConfig(targetPath);
  if (config) {
    printCheck('CustomerMind Config', 'ok', `Installed (Version: v${config.version})`);
  } else {
    const isConfigPresent = existsSync(join(targetPath, '.customermind.json'));
    if (isConfigPresent) {
      printCheck('CustomerMind Config', 'error', 'Configuration file .customermind.json is corrupted');
      recommendations.push('The .customermind.json file is corrupted. Re-run installation with "customermind install --yes" to fix.');
    } else {
      printCheck('CustomerMind Config', 'warn', 'Not installed in this directory');
      recommendations.push('Run "npx create-customermind" or "customermind install" to install CustomerMind in this workspace.');
    }
  }

  // Output Recommendations
  console.log('\n' + pc.gray('--- Diagnostic Summary ---'));
  console.log(`Errors:   ${errorCount === 0 ? pc.green('0') : pc.red(errorCount)}`);
  console.log(`Warnings: ${warnCount === 0 ? pc.green('0') : pc.yellow(warnCount)}`);

  if (recommendations.length > 0) {
    console.log(pc.cyan('\n📋 Recommendations:'));
    recommendations.forEach((rec, idx) => {
      console.log(`  ${idx + 1}. ${rec}`);
    });
  } else {
    console.log(pc.green('\n✨ Your system is in perfect shape! No issues found.'));
  }
  console.log(pc.gray('--------------------------\n'));

  if (errorCount > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}
