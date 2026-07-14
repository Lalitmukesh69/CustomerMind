# Technical Architecture

This document details the architectural design and structural patterns used in the CustomerMind CLI installer.

---

## 1. CLI Entry Point & Routing

The entry point of the application is located at [src/index.ts](file:///c:/Users/testadmin/Desktop/CustomerMind/packages/cli/src/index.ts).

It acts as the primary controller:
1.  **Binary Name Detection**: It inspects `process.argv[1]` to see if it was invoked via `create-customermind` or `create_customermind`. If so, it routes execution directly to the `install` command.
2.  **Command Routing**: If run via `customermind`, it delegates command parsing and options validation to `commander` which invokes the specific command module in `src/commands/`.

```mermaid
graph TD
    A[CLI Invocation] --> B{Command Name?}
    B -->|create-customermind| C[Install Command]
    B -->|customermind| D[Commander CLI Router]
    D -->|install| C
    D -->|init| E[Init Command]
    D -->|uninstall| F[Uninstall Command]
    D -->|update| G[Update Command]
    D -->|verify| H[Verify Command]
    D -->|doctor| I[Doctor Command]
```

---

## 2. File Transaction Engine

To prevent workspace pollution or corrupt states, filesystem writes are executed within a **transactional wrapper** in [utils/filesystem](file:///c:/Users/testadmin/Desktop/CustomerMind/packages/cli/src/utils/filesystem/index.ts).

### Key Mechanics:
1.  **Action Logging**: Every copy or write operation is recorded in a transaction ledger (`FileAction` array).
2.  **Backups**: If the destination file already exists, it is copied to `.customermind/backups/<timestamp>/` and logged as an `update` action before being overwritten. If it does not exist, it is logged as a `create` action.
3.  **Automatic Rollback**: If an error is caught during file copying (e.g. disk write failure), the installer executes a rollback:
    *   Deletes all files created during the transaction.
    *   Restores all files overwritten from their backup copies.
    *   Deletes temporary folders.

---

## 3. Environment Config Mapping

When the installer configures AI tools, it generates configurations tailormade to each framework's specifications:

*   **Claude Code**: Generates `CLAUDE.md` in the project root. This instructs Claude's system prompt loader to read rules from `skill/system_prompt.md` and read the knowledge files.
*   **Cursor**: Generates `.cursorrules` in the project root containing direct guidelines and instructions to read skill rules and reference knowledge directories.
*   **Continue.dev**:
    *   Generates a custom prompt template `.continue/prompts/customermind.prompt` wrapping the skill system prompt.
    *   Reads and updates `.continue/config.json` to append the `/customermind` slash command.
*   **OpenClaw**: Generates a skill registry folder `skills/customermind` and writes `SKILL.md` containing OpenClaw YAML metadata and skill definitions.

---

## 4. Verification Checksums

To verify installation integrity:
*   During installation, the CLI calculates the size and **SHA-256 hash** of each copied file and records them in `.customermind.json`.
*   During `customermind verify`, the CLI reads `.customermind.json`, recalculates the actual size and hash of all files, and highlights missing, modified, or corrupted files.
*   During `customermind update`, the CLI uses these logs to identify modified files, backing them up safely before copying the newer templates.
*   During `customermind uninstall`, the CLI uses these logs to ensure only CustomerMind files are deleted, restoring the backups of any user files that were overwritten.
