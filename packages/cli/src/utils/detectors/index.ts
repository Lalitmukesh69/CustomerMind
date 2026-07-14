import { execSync } from 'child_process';
import { existsSync } from 'fs';
import { join } from 'path';
import { homedir, platform } from 'os';

export interface DetectionResult {
  installed: boolean;
  version?: string;
}

export interface GitDetectionResult extends DetectionResult {
  isRepo: boolean;
}

export interface EnvironmentInfo {
  os: string;
  node: DetectionResult;
  git: GitDetectionResult;
  packageManagers: {
    npm: DetectionResult;
    pnpm: DetectionResult;
    bun: DetectionResult;
  };
  aiEnvironments: {
    claudeCode: DetectionResult;
    cursor: DetectionResult;
    openClaw: DetectionResult;
    continue: DetectionResult;
  };
}

function checkCommand(cmd: string, args: string[] = ['--version']): DetectionResult {
  try {
    const output = execSync(`${cmd} ${args.join(' ')}`, { stdio: 'pipe', timeout: 2000 })
      .toString()
      .trim();
    // Match version numbers, e.g. "1.2.3" or "v1.2.3"
    const versionMatch = output.match(/v?\d+\.\d+\.\d+/);
    return {
      installed: true,
      version: versionMatch ? versionMatch[0] : output.split('\n')[0]
    };
  } catch {
    return { installed: false };
  }
}

function checkGit(): GitDetectionResult {
  const cmdCheck = checkCommand('git');
  if (!cmdCheck.installed) {
    return { installed: false, isRepo: false };
  }

  try {
    execSync('git rev-parse --is-inside-work-tree', { stdio: 'pipe', timeout: 1000 });
    return {
      installed: true,
      version: cmdCheck.version,
      isRepo: true
    };
  } catch {
    return {
      installed: true,
      version: cmdCheck.version,
      isRepo: false
    };
  }
}

function checkCursor(): DetectionResult {
  const cmdCheck = checkCommand('cursor');
  if (cmdCheck.installed) {
    return cmdCheck;
  }

  // Fallback: Check standard OS configuration folders
  const home = homedir();
  const paths: string[] = [];
  const currentPlatform = platform();

  if (currentPlatform === 'win32') {
    paths.push(
      join(process.env.APPDATA || '', 'Cursor'),
      join(process.env.LOCALAPPDATA || '', 'Programs', 'cursor'),
      join(home, '.cursor')
    );
  } else if (currentPlatform === 'darwin') {
    paths.push(
      join(home, 'Library/Application Support/Cursor'),
      '/Applications/Cursor.app',
      join(home, '.cursor')
    );
  } else {
    paths.push(
      join(home, '.config/Cursor'),
      join(home, '.cursor')
    );
  }

  const installed = paths.some(p => existsSync(p));
  return { installed };
}

function checkClaudeCode(): DetectionResult {
  const cmdCheck = checkCommand('claude', ['--version']);
  if (cmdCheck.installed) {
    return cmdCheck;
  }

  // Fallback to checking ~/.claude configuration folder
  const claudeDir = join(homedir(), '.claude');
  return { installed: existsSync(claudeDir) };
}

function checkOpenClaw(): DetectionResult {
  const cmdCheck = checkCommand('openclaw', ['--version']);
  if (cmdCheck.installed) {
    return cmdCheck;
  }

  // Fallback to checking ~/.openclaw
  const openclawDir = join(homedir(), '.openclaw');
  return { installed: existsSync(openclawDir) };
}

function checkContinue(): DetectionResult {
  // Check ~/.continue folder which is the global config directory for Continue
  const continueDir = join(homedir(), '.continue');
  return { installed: existsSync(continueDir) };
}

export function detectEnvironment(): EnvironmentInfo {
  return {
    os: `${platform()} (${process.arch})`,
    node: {
      installed: true,
      version: process.version
    },
    git: checkGit(),
    packageManagers: {
      npm: checkCommand('npm'),
      pnpm: checkCommand('pnpm'),
      bun: checkCommand('bun')
    },
    aiEnvironments: {
      claudeCode: checkClaudeCode(),
      cursor: checkCursor(),
      openClaw: checkOpenClaw(),
      continue: checkContinue()
    }
  };
}
