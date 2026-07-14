import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { installCommand } from '../src/commands/install/index.js';
import { uninstallCommand } from '../src/commands/uninstall/index.js';
import { loadConfig } from '../src/utils/config/index.js';
import { existsSync, mkdirSync, rmSync } from 'fs';
import { resolve, join } from 'path';

describe('Installation Integration', () => {
  const sandboxDir = resolve('./test-install-sandbox');
  let originalCwd: () => string;

  beforeEach(() => {
    if (!existsSync(sandboxDir)) {
      mkdirSync(sandboxDir, { recursive: true });
    }
    originalCwd = process.cwd;
    process.cwd = () => sandboxDir;
  });

  afterEach(() => {
    process.cwd = originalCwd;
    if (existsSync(sandboxDir)) {
      try {
        rmSync(sandboxDir, { recursive: true, force: true });
      } catch {
        // Ignore sandbox cleanup errors
      }
    }
  });

  it('should run installation and uninstallation pipelines successfully', async () => {
    // Mock stdout/stderr and process.exit to run tests cleanly
    const consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const processExitSpy = vi.spyOn(process, 'exit').mockImplementation((code) => {
      throw new Error(`process.exit called with code ${code}`);
    });

    try {
      // Run install (yes=true, non-interactive)
      await installCommand({ yes: true });
    } catch (err: any) {
      // Allow process.exit mock throw to pass if it succeeded
      if (!err.message.includes('process.exit called with code 0') && !err.message.includes('process.exit called with code undefined')) {
        throw err;
      }
    }

    // Verify files copied correctly
    expect(existsSync(join(sandboxDir, '.customermind.json'))).toBe(true);
    expect(existsSync(join(sandboxDir, 'skill/system_prompt.md'))).toBe(true);
    expect(existsSync(join(sandboxDir, 'knowledge/01_customer_psychology.md'))).toBe(true);
    expect(existsSync(join(sandboxDir, 'docs/user_guide.md'))).toBe(true);

    const config = loadConfig(sandboxDir);
    expect(config).toBeDefined();
    expect(config?.version).toBe('1.0.0');
    expect(config?.files.length).toBeGreaterThan(0);

    try {
      // Run uninstall (yes=true, non-interactive)
      await uninstallCommand({ yes: true });
    } catch (err: any) {
      if (!err.message.includes('process.exit called with code 0') && !err.message.includes('process.exit called with code undefined')) {
        throw err;
      }
    }

    // Verify files are cleaned up
    expect(existsSync(join(sandboxDir, '.customermind.json'))).toBe(false);
    expect(existsSync(join(sandboxDir, 'skill'))).toBe(false);
    expect(existsSync(join(sandboxDir, 'knowledge'))).toBe(false);
    expect(existsSync(join(sandboxDir, 'docs'))).toBe(false);
    expect(existsSync(join(sandboxDir, 'examples'))).toBe(false);

    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
    processExitSpy.mockRestore();
  });
});
