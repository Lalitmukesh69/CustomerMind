# Quick Start Guide

Once you have installed CustomerMind in your project workspace using `npx create-customermind`, follow these quick instructions to activate the skill in your preferred AI tools.

---

## 1. Claude Code Integration

Claude Code automatically detects `CLAUDE.md` in the project root.

### Usage
1.  Open terminal in your project directory.
2.  Start Claude Code:
    ```bash
    claude
    ```
3.  Claude Code will load the rules defined in `CLAUDE.md`. You can verify by asking:
    > "What are your core instructions for CustomerMind?"
4.  Claude will reference the `skill/system_prompt.md` and `knowledge/` folder.

---

## 2. Cursor Integration

Cursor reads `.cursorrules` in your project root to customize its chat and composer behavior.

### Usage
1.  Open the folder in Cursor.
2.  Open the Chat panel (`Ctrl+L` or `Cmd+L`) or Composer (`Ctrl+I` or `Cmd+I`).
3.  Type a prompt to write copy:
    > "Draft a landing page headline for a project management tool using JTBD frameworks."
4.  Cursor will automatically format and write the copy according to CustomerMind's guidelines and guardrails.

---

## 3. Continue.dev Integration

Continue.dev supports custom slash commands and prompts. The installer creates a `.continue/prompts/customermind.prompt` file and configures `.continue/config.json`.

### Usage
1.  Open your project in VS Code or JetBrains with the Continue extension active.
2.  In the Continue chat input, type `/customermind` or select it from the slash command list.
3.  Highlight your copy or input text and run the command.
4.  Continue will execute the prompt, loading the CustomerMind system prompt context.

---

## 4. OpenClaw Integration

The installer creates a custom skill folder at `skills/customermind` containing `SKILL.md`.

### Usage
1.  Verify the skill directory is present at `<workspace>/skills/customermind`.
2.  Start or restart your OpenClaw gateway:
    ```bash
    openclaw gateway restart
    ```
3.  OpenClaw will load the skill. The agent will now have access to CustomerMind copywriting and customer psychology tools.
4.  You can ask the agent:
    > "Analyze our product spec using pain intelligence and compile an opportunity scorecard."
