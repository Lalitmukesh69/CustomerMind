# CustomerMind CLI Installer

A production-grade, interactive command-line installer and manager for the **CustomerMind** AI Skill.

CustomerMind is an advanced customer psychology, pain point intelligence, and copywriting framework designed to integrate with leading AI editors and agent frameworks.

## Quick Start

You can run the installer in your project directory with a single command:

```bash
npx create-customermind
```

This interactive CLI will guide you to:
1. Detect system environments (Node.js, Git, package managers).
2. Detect supported AI environments (Claude Code, Cursor, OpenClaw, Continue.dev).
3. Copy the CustomerMind Skill files, knowledge base, documentation, and samples.
4. Automatically generate configuration files (`CLAUDE.md`, `.cursorrules`, `.continue/config.json`, or OpenClaw skill structure) to activate the skill in your project.

---

## Installation Options

To run non-interactively (e.g. in CI or scripting) with default options:

```bash
npx create-customermind --yes
```

To enable debug logging:

```bash
npx create-customermind --verbose
```

---

## Commands

Once installed locally or globally, you can invoke the CLI using `customermind` (or `npx customermind`):

### `install`
Runs the interactive installation wizard.
```bash
customermind install [-y | --yes] [--verbose]
```

### `verify`
Validates the local installation health, verifying file sizes and SHA-256 hashes against the initial installation registry.
```bash
customermind verify
```

### `doctor`
Runs system diagnostics to troubleshoot issues with Node.js version, Git repository status, package managers, and AI tool setups.
```bash
customermind doctor
```

### `update`
Safely updates CustomerMind files to the latest version fetched from the GitHub Releases API. Backs up existing files to `.customermind/backups/` and rolls back changes if the update fails.
```bash
customermind update
```

### `init`
Creates an empty `.customermind.json` configuration file in the target folder without installing skill files.
```bash
customermind init [path]
```

### `uninstall`
Safely removes all CustomerMind files, and restores any original files that were backed up during installation or update.
```bash
customermind uninstall
```

---

## Documentation

For more in-depth guides, see the following:
* [Installation Guide](./docs/installation.md) — Prerequisites, system requirements, and manual configuration details.
* [Quick Start](./docs/quickstart.md) — Quick integrations with Cursor, Claude Code, Continue.dev, and OpenClaw.
* [Troubleshooting](./docs/troubleshooting.md) — Diagnose and solve common installation errors.
* [Architecture](./docs/architecture.md) — Technical details of the installer's file transaction engine and rollbacks.
* [Developer Guide](./docs/developer.md) — Build, run, and test the CLI locally.
* [Contributing Guide](./docs/contributing.md) — Guidelines for open-source maintainers.
