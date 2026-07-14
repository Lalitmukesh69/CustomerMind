import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

export interface FileMeta {
  path: string; // Path relative to the installation root
  size: number;
  hash?: string;
}

export interface BackupMeta {
  timestamp: string;
  files: string[];
}

export interface CustomerMindConfig {
  version: string;
  installedAt: string;
  updatedAt?: string;
  environments: {
    claudeCode: boolean;
    cursor: boolean;
    openClaw: boolean;
    continue: boolean;
  };
  files: FileMeta[];
  backups: BackupMeta[];
}

const CONFIG_FILENAME = '.customermind.json';

export function getConfigPath(dir: string): string {
  return join(dir, CONFIG_FILENAME);
}

export function configExists(dir: string): boolean {
  return existsSync(getConfigPath(dir));
}

export function loadConfig(dir: string): CustomerMindConfig | null {
  const path = getConfigPath(dir);
  if (!existsSync(path)) return null;
  try {
    const data = readFileSync(path, 'utf-8');
    return JSON.parse(data) as CustomerMindConfig;
  } catch {
    return null;
  }
}

export function saveConfig(dir: string, config: CustomerMindConfig): void {
  const path = getConfigPath(dir);
  writeFileSync(path, JSON.stringify(config, null, 2), 'utf-8');
}

export function createDefaultConfig(version = '1.0.0'): CustomerMindConfig {
  return {
    version,
    installedAt: new Date().toISOString(),
    environments: {
      claudeCode: false,
      cursor: false,
      openClaw: false,
      continue: false
    },
    files: [],
    backups: []
  };
}
