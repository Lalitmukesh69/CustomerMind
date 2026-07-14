# Developer Guide

This guide details how to set up, build, test, and modify the CustomerMind CLI installer code.

## Development Setup

Clone the repository and install dependencies in the `packages/cli` folder:

```bash
cd packages/cli
npm install
```

---

## Build Scripts

The package uses TypeScript and targets ESM (ECMAScript Modules).

### Build CLI
Compiles TypeScript files into JavaScript in the `./dist` folder:
```bash
npm run build
```

### Watch Compilation
Compiles on changes:
```bash
npx tsc --watch
```

### Format Code
Runs Prettier to format source code:
```bash
npm run format
```

---

## Running Locally

To run the local compiled CLI against a sandbox folder without installing globally, use `node`:

```bash
# Run install
node ./bin/index.js install

# Run doctor
node ./bin/index.js doctor

# Run verify
node ./bin/index.js verify
```

Alternatively, you can link the binary globally during development:
```bash
npm link
# Now you can run `customermind` directly
customermind doctor
```

To unlink:
```bash
npm unlink -g create-customermind
```

---

## Testing

The project uses **Vitest** for testing.

### Run Tests
```bash
npm run test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

Test files are located in `packages/cli/tests/`:
*   `detectors.test.ts`: Validates operating system, package manager, and AI environment discovery.
*   `filesystem.test.ts`: Validates the transactional copy, overwrite confirmation, backup, and rollback mechanics.
*   `install.test.ts`: Verifies end-to-end command pipelines in a virtual sandbox filesystem.
