import { copyFileSync, mkdirSync, writeFileSync, unlinkSync, existsSync, readFileSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { createHash } from 'crypto';

export interface FileAction {
  type: 'create' | 'update';
  relativePath: string; // Relative to target directory
  absolutePath: string;
  backupPath?: string;
}

export class FileTransaction {
  private actions: FileAction[] = [];
  private backupDir: string;
  private targetDir: string;

  constructor(targetDir: string) {
    this.targetDir = targetDir;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    this.backupDir = join(targetDir, '.customermind', 'backups', timestamp);
  }

  getBackupDir(): string {
    return this.backupDir;
  }

  getActions(): FileAction[] {
    return this.actions;
  }

  /**
   * Copies a file from source to destination.
   * If destination file exists, it backs it up first.
   */
  copyFile(srcAbsPath: string, destAbsPath: string, relativePath: string): void {
    const destDir = dirname(destAbsPath);
    if (!existsSync(destDir)) {
      mkdirSync(destDir, { recursive: true });
    }

    if (existsSync(destAbsPath)) {
      // Create backup directory if not exists
      if (!existsSync(this.backupDir)) {
        mkdirSync(this.backupDir, { recursive: true });
      }

      const backupAbsPath = join(this.backupDir, relativePath);
      const backupFileDir = dirname(backupAbsPath);
      if (!existsSync(backupFileDir)) {
        mkdirSync(backupFileDir, { recursive: true });
      }

      copyFileSync(destAbsPath, backupAbsPath);
      this.actions.push({
        type: 'update',
        relativePath,
        absolutePath: destAbsPath,
        backupPath: backupAbsPath
      });
    } else {
      this.actions.push({
        type: 'create',
        relativePath,
        absolutePath: destAbsPath
      });
    }

    copyFileSync(srcAbsPath, destAbsPath);
  }

  /**
   * Writes content to a file.
   * If destination file exists, it backs it up first.
   */
  writeFile(destAbsPath: string, content: string, relativePath: string): void {
    const destDir = dirname(destAbsPath);
    if (!existsSync(destDir)) {
      mkdirSync(destDir, { recursive: true });
    }

    if (existsSync(destAbsPath)) {
      if (!existsSync(this.backupDir)) {
        mkdirSync(this.backupDir, { recursive: true });
      }

      const backupAbsPath = join(this.backupDir, relativePath);
      const backupFileDir = dirname(backupAbsPath);
      if (!existsSync(backupFileDir)) {
        mkdirSync(backupFileDir, { recursive: true });
      }

      copyFileSync(destAbsPath, backupAbsPath);
      this.actions.push({
        type: 'update',
        relativePath,
        absolutePath: destAbsPath,
        backupPath: backupAbsPath
      });
    } else {
      this.actions.push({
        type: 'create',
        relativePath,
        absolutePath: destAbsPath
      });
    }

    writeFileSync(destAbsPath, content, 'utf-8');
  }

  /**
   * Rolls back all operations tracked in this transaction.
   */
  rollback(): void {
    // Rollback in reverse order to ensure proper restoration
    for (let i = this.actions.length - 1; i >= 0; i--) {
      const action = this.actions[i];
      if (action.type === 'create') {
        if (existsSync(action.absolutePath)) {
          try {
            unlinkSync(action.absolutePath);
          } catch {
            // Ignore rollback deletions of temporary/already-deleted files
          }
        }
      } else if (action.type === 'update' && action.backupPath) {
        if (existsSync(action.backupPath)) {
          const destDir = dirname(action.absolutePath);
          if (!existsSync(destDir)) {
            mkdirSync(destDir, { recursive: true });
          }
          copyFileSync(action.backupPath, action.absolutePath);
        }
      }
    }
  }
}

/**
 * Calculates the SHA-256 hash of a file.
 */
export function getFileHash(filePath: string): string {
  if (!existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  const content = readFileSync(filePath);
  return createHash('sha256').update(content).digest('hex');
}

/**
 * Gets the size of a file in bytes.
 */
export function getFileSize(filePath: string): number {
  if (!existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  const stat = statSync(filePath);
  return stat.size;
}
