import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { FileTransaction, getFileHash, getFileSize } from '../src/utils/filesystem/index.js';
import { existsSync, writeFileSync, mkdirSync, readFileSync, rmSync } from 'fs';
import { join, resolve } from 'path';

describe('FileTransaction', () => {
  const testDir = resolve('./test-fs-sandbox');

  beforeEach(() => {
    if (!existsSync(testDir)) {
      mkdirSync(testDir, { recursive: true });
    }
  });

  afterEach(() => {
    if (existsSync(testDir)) {
      try {
        rmSync(testDir, { recursive: true, force: true });
      } catch {
        // Ignore directory cleanup errors
      }
    }
  });

  it('should copy files and track creation', () => {
    const src = join(testDir, 'src.txt');
    const dest = join(testDir, 'dest.txt');
    writeFileSync(src, 'hello world', 'utf-8');

    const tx = new FileTransaction(testDir);
    tx.copyFile(src, dest, 'dest.txt');

    expect(existsSync(dest)).toBe(true);
    expect(readFileSync(dest, 'utf-8')).toBe('hello world');
    expect(tx.getActions()).toHaveLength(1);
    expect(tx.getActions()[0].type).toBe('create');
  });

  it('should rollback file creation', () => {
    const src = join(testDir, 'src.txt');
    const dest = join(testDir, 'dest.txt');
    writeFileSync(src, 'hello world', 'utf-8');

    const tx = new FileTransaction(testDir);
    tx.copyFile(src, dest, 'dest.txt');
    expect(existsSync(dest)).toBe(true);

    tx.rollback();
    expect(existsSync(dest)).toBe(false);
  });

  it('should backup and rollback overwritten files', () => {
    const src = join(testDir, 'src.txt');
    const dest = join(testDir, 'dest.txt');
    
    writeFileSync(src, 'new version', 'utf-8');
    writeFileSync(dest, 'original version', 'utf-8');

    const tx = new FileTransaction(testDir);
    tx.copyFile(src, dest, 'dest.txt');

    expect(readFileSync(dest, 'utf-8')).toBe('new version');
    expect(tx.getActions()[0].type).toBe('update');
    expect(tx.getActions()[0].backupPath).toBeDefined();

    tx.rollback();
    expect(readFileSync(dest, 'utf-8')).toBe('original version');
  });

  it('should calculate size and hashes correctly', () => {
    const file = join(testDir, 'hash-test.txt');
    const content = 'CustomerMind Copywriting Intelligence';
    writeFileSync(file, content, 'utf-8');

    const size = getFileSize(file);
    const hash = getFileHash(file);

    expect(size).toBe(Buffer.byteLength(content));
    expect(hash).toBeDefined();
    expect(hash.length).toBe(64); // SHA-256 is 64 chars hex
  });
});
