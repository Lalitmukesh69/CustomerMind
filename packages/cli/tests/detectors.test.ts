import { describe, it, expect } from 'vitest';
import { detectEnvironment } from '../src/utils/detectors/index.js';

describe('detectEnvironment', () => {
  it('should return system environment info with expected structure', () => {
    const env = detectEnvironment();
    
    expect(env).toHaveProperty('os');
    expect(env).toHaveProperty('node');
    expect(env.node).toHaveProperty('installed');
    expect(env.node).toHaveProperty('version');
    
    expect(env).toHaveProperty('git');
    expect(env.git).toHaveProperty('installed');
    expect(env.git).toHaveProperty('isRepo');

    expect(env).toHaveProperty('packageManagers');
    expect(env.packageManagers).toHaveProperty('npm');
    expect(env.packageManagers).toHaveProperty('pnpm');
    expect(env.packageManagers).toHaveProperty('bun');

    expect(env).toHaveProperty('aiEnvironments');
    expect(env.aiEnvironments).toHaveProperty('claudeCode');
    expect(env.aiEnvironments).toHaveProperty('cursor');
    expect(env.aiEnvironments).toHaveProperty('openClaw');
    expect(env.aiEnvironments).toHaveProperty('continue');
  });
});
