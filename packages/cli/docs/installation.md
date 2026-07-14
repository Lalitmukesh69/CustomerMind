# Installation Guide

This document describes the prerequisites, installation flows, and configuration rules for the CustomerMind CLI installer.

## Prerequisites

Before running the installer, ensure your environment meets these conditions:

### System Requirements
*   **Operating System**: Windows 10+, macOS 12+, or modern Linux distributions (Ubuntu, Fedora, Debian).
*   **Node.js**: Version 20.0.0 or higher is required.
*   **Git**: Git command line utility installed and configured.

### Package Managers
The installer supports execution and discovery via:
*   `npm` (built-in with Node)
*   `pnpm` (optional)
*   `bun` (optional)

---

## Standard Installation Flow

Execute the installer inside your project's root folder:

```bash
npx create-customermind
```

The installer runs a sequence of steps:
1.  **System Check**: Scans for Node.js version, Git presence, and active AI editors or agents.
2.  **Interactive Prompts**: 
    *   Asks for the target directory (defaults to current directory).
    *   Asks which AI environments to write configs for (Claude Code, Cursor, OpenClaw, Continue.dev).
3.  **Files Deployment**: Copies the CustomerMind Skill files, knowledge base markdown files, docs, and samples.
4.  **Integration Setup**: Writes the corresponding configuration files (like `.cursorrules`, `CLAUDE.md`, `.continue/config.json`) in the project directory.
5.  **State Save**: Writes `.customermind.json` containing metadata, file checksums, and configuration state.

---

## File Registry & Target Directories

During installation, the following files are written relative to the project directory:

| Path | Type | Description |
| :--- | :--- | :--- |
| `skill/system_prompt.md` | Skill File | The primary system prompt instructing the AI on persona and behavior. |
| `skill/reasoning_rules.md` | Skill File | Guidelines for structured cognitive reasoning. |
| `skill/guardrails.md` | Skill File | Output restrictions and style filters. |
| `skill/output_contract.md` | Skill File | Schema and content output rules. |
| `knowledge/*.md` | Knowledge File | The 15 domain knowledge markdown books on copywriting and psychology. |
| `docs/*.md` | Documentation | Architecture documents and developer guides. |
| `examples/` | Examples | Sample folders containing input/output benchmarks. |
| `.customermind.json` | Configuration | CLI installer metadata tracking file versions, hashes, and backup logs. |

---

## Safe Installation Rules

To protect your files, the installer strictly implements the following rules:
*   **No Silent Overwrites**: If a file already exists in the target folder, the installer prompts for confirmation before overwriting.
*   **Backups**: Overwritten files are backed up automatically to `.customermind/backups/<timestamp>/`.
*   **Transactional Rollback**: If the copy process fails for any file (e.g. disk full, permission denied), the installer immediately halts, deletes any newly created files, restores previous files from backups, and resets to the original state.
