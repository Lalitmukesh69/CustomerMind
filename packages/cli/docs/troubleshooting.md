# Troubleshooting Guide

This guide helps you resolve common issues when using or installing CustomerMind.

---

## 1. Diagnostics with `doctor`

If you encounter issues during installation or usage, run the system doctor to diagnose the health of your environment:

```bash
npx create-customermind doctor
```

or if installed:

```bash
customermind doctor
```

The doctor command will check:
*   Node.js version compatibility.
*   Git command availability and repository status.
*   Active package managers (npm, pnpm, bun).
*   AI environment paths and integrations.
*   Folder read/write permissions.

---

## 2. Common Issues & Solutions

### Issue: "Node.js version is incompatible"
*   **Symptom**: The doctor tool reports a red `✖` for Node.js version, or the command fails on launch.
*   **Reason**: CustomerMind CLI requires Node.js v20.0.0 or higher.
*   **Solution**: Upgrade Node.js using NVM (Node Version Manager) or by downloading the latest LTS from [nodejs.org](https://nodejs.org/).
    ```bash
    nvm install 20
    nvm use 20
    ```

### Issue: "Permission Denied / Write Errors"
*   **Symptom**: Installer reports errors while copying files or writing configuration.
*   **Reason**: Your terminal does not have write permissions to the target folder.
*   **Solution**: Run the terminal as Administrator (Windows) or use `sudo` (macOS/Linux), or choose a folder where you have full write access (e.g. your home directory or workspace folder).

### Issue: "Git Repository Not Found" (Warning)
*   **Symptom**: Installer displays a yellow warning that the current folder is not a Git repo.
*   **Reason**: Some AI tools (like Claude Code) rely on Git tracking to identify files.
*   **Solution**: Run `git init` in your project folder before installing CustomerMind:
    ```bash
    git init
    ```

### Issue: "Cursor does not follow .cursorrules"
*   **Symptom**: You installed Cursor rules, but the AI is not following them.
*   **Reason**: Cursor might be ignoring the `.cursorrules` file if it is not in the active workspace root, or if you have conflicting rules configured globally.
*   **Solution**: 
    1.  Ensure `.cursorrules` is at the very root of the folder opened in Cursor.
    2.  Check Cursor Settings -> General -> Rules for AI, and make sure there are no conflicting global rules.

---

## 3. Verify Local Installation

You can check the local integrity of your installation files at any time:

```bash
customermind verify
```

If files are reported as missing or modified, you can restore them by running:

```bash
customermind install --yes
```
This will reinstall the missing/modified templates without prompting you.
