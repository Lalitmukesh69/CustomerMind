# Contributing Guide

Thank you for contributing to CustomerMind CLI! This guide outlines the conventions and workflows for open-source maintainers.

---

## Code Quality Standards

*   **TypeScript**: Write clear types. Avoid `any` where possible.
*   **ESM**: The CLI targets Node.js ESM. Always include file extensions (e.g. `import { logger } from './logger/index.js'`) in your TypeScript import paths.
*   **ESLint & Prettier**: Code formatting and linting rules are enforced. Run format and lint checks before pushing:
    ```bash
    npm run format
    npm run lint
    ```

---

## Testing Requirements

Every new feature or bug fix must include corresponding tests:
*   Add unit tests for helper modules (e.g. in `tests/filesystem.test.ts`).
*   Ensure that no files are modified on the developer's system during tests (always target a test sandbox directory).
*   Run tests locally:
    ```bash
    npm run test
    ```

---

## Git Commit Guidelines

The project uses **Semantic Release** to automate version bumps and NPM releases based on commit messages. All commit messages must follow the **Conventional Commits** specification:

*   `feat: add support for new AI editor` (triggers a **minor** version bump)
*   `fix: resolve folder permission write error` (triggers a **patch** version bump)
*   `docs: update quickstart instructions` (triggers no release)
*   `chore: update dependencies` (triggers no release)

To specify breaking changes, append a `!` or add `BREAKING CHANGE:` in the footer:
*   `feat!: overhaul filesystem backup schema` (triggers a **major** version bump)

---

## Release Pipeline

When code is merged into the `main` branch:
1.  **CI Pipeline**: GitHub Actions runs lints, type checks, and tests on Windows, macOS, and Linux.
2.  **Release Process**: If tests pass, Semantic Release will:
    *   Inspect git logs to determine version bump.
    *   Generate a new release tag and changelog.
    *   Publish the updated package to npm registry.
    *   Create a release note on GitHub.
