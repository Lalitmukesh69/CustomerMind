import { Command } from 'commander';
import { installCommand } from './commands/install/index.js';
import { initCommand } from './commands/init/index.js';
import { uninstallCommand } from './commands/uninstall/index.js';
import { updateCommand } from './commands/update/index.js';
import { verifyCommand } from './commands/verify/index.js';
import { doctorCommand } from './commands/doctor/index.js';
import { analyzeCommand } from './commands/analyze/index.js';

const program = new Command();

program
  .name('customermind')
  .description('CustomerMind CLI - Professional installer and manager for CustomerMind AI Skill')
  .version('1.0.0');

program
  .command('init')
  .description('Initialize CustomerMind configuration in the workspace')
  .argument('[path]', 'path to initialize')
  .action(async (path) => {
    await initCommand(path);
  });

program
  .command('install')
  .description('Install CustomerMind Skill and configurations')
  .option('-y, --yes', 'Skip interactive prompts and install with defaults')
  .option('--verbose', 'Show detailed debug logs')
  .action(async (options) => {
    await installCommand(options);
  });

program
  .command('uninstall')
  .description('Uninstall CustomerMind and restore backups')
  .option('-y, --yes', 'Skip confirmation prompts')
  .option('--verbose', 'Show detailed debug logs')
  .action(async (options) => {
    await uninstallCommand(options);
  });

program
  .command('update')
  .description('Update CustomerMind files to latest version')
  .option('-y, --yes', 'Skip confirmation prompts')
  .option('--verbose', 'Show detailed debug logs')
  .action(async (options) => {
    await updateCommand(options);
  });

program
  .command('verify')
  .description('Verify CustomerMind installation integrity')
  .option('--verbose', 'Show detailed debug logs')
  .action(async (options) => {
    await verifyCommand(options);
  });

program
  .command('doctor')
  .description('Run system diagnostics and verify compatibility')
  .option('--verbose', 'Show detailed debug logs')
  .action(async (options) => {
    await doctorCommand(options);
  });

program
  .command('analyze <topic>')
  .description('Automatically gather Reddit intelligence and perform analysis')
  .option('--posts <count>', 'Number of posts to fetch (50, 100, 150, 200, 300, 400)', '100')
  .option('--subreddits <list>', 'Comma-separated subreddits to crawl')
  .option('--time <period>', 'Time range (hour, day, week, month, year, all)', 'all')
  .option('--sort <method>', 'Sort method (relevance, hot, top, new, comments)', 'relevance')
  .option('--min-score <score>', 'Minimum post score', '0')
  .action(async (topic, options) => {
    await analyzeCommand(topic, options);
  });

// Handle default command execution (running npx create-customermind or customermind with no subcommands)
const args = process.argv.slice(2);
const firstArg = args[0];
const knownCommands = ['init', 'install', 'uninstall', 'update', 'verify', 'doctor', 'analyze', 'help', '-h', '--help', '-V', '--version'];

const isCreateCommand = process.argv[1] && (
  process.argv[1].includes('create-customermind') || 
  process.argv[1].includes('create_customermind')
);

if (isCreateCommand || !firstArg || (!knownCommands.includes(firstArg) && !firstArg.startsWith('-'))) {
  const yes = args.includes('--yes') || args.includes('-y');
  const verbose = args.includes('--verbose');
  await installCommand({ yes, verbose });
} else {
  program.parse(process.argv);
}

