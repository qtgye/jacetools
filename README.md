# JaceTools Monorepo

A collection of command-line utilities published under the **@jacetools** npm namespace.

## Available Tools

- **[@jacetools/copy-sorter](./packages/copy-sorter)** - Copy and sort files into year-month folders based on file metadata

## Quick Start

### Running Tools via npx (For Users - No Installation)

No installation needed! Run any JaceTools utility directly from npm:

```bash
npx @jacetools/copy-sorter [sourceFolder] [targetFolder]
```

This works **only after the package is published to npm**. If you don't provide arguments, the tool will interactively prompt you for them.

### Local Development (For Developers - Requires Setup)

For developers working on this monorepo, you need to install and build locally first:

```bash
# Install all dependencies (required once)
npm install

# Then run any tool - builds automatically and runs!
npm run copy-sorter [sourceFolder] [targetFolder]

# Or just build once, then run repeatedly without rebuild
npm run build
npm run copy-sorter:start [sourceFolder] [targetFolder]
```

**Key difference**: Local development requires `npm install` and `npm run build` before you can run anything. The npx method only works after publishing to npm.

**Important**: Arguments are passed through correctly, so paths like `/Users/jace/_temp/sorted` or `~/Photos` work as expected—they're not appended to the project path.

#### Available npm Scripts for copy-sorter

- `npm run copy-sorter [args]` - Build and run copy-sorter (builds automatically on each run)
- `npm run copy-sorter:build` - Build copy-sorter package only
- `npm run copy-sorter:start [args]` - Run the already-built CLI (no rebuild)

## Project Structure

```
jace-tools/
├── package.json              # Monorepo root with npm workspaces
├── tsconfig.json             # Shared TypeScript configuration
├── packages/                 # Individual tool packages
│   ├── copy-sorter/          # CLI tool for sorting files
│   │   ├── src/              # TypeScript source code
│   │   ├── bin/              # CLI entry points
│   │   ├── dist/             # Compiled JavaScript (after build)
│   │   └── package.json      # Tool-specific package config
│   └── [future-tools]/
└── node_modules/             # Shared dependencies
```

## Adding a New Tool

This monorepo makes it easy to add new tools to the **@jacetools** namespace. Follow this guide:

### Step 1: Create Package Structure

```bash
mkdir -p packages/my-new-tool/{src,bin}
```

### Step 2: Create package.json

Create `packages/my-new-tool/package.json`:

```json
{
  "name": "@jacetools/my-new-tool",
  "version": "1.0.0",
  "description": "Description of your tool",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "bin": {
    "my-new-tool": "./bin/cli.js"
  },
  "scripts": {
    "build": "tsc",
    "dev": "ts-node bin/cli.ts"
  },
  "dependencies": {
    "commander": "^11.1.0",
    "chalk": "^5.3.0"
  }
}
```

**Key settings:**
- `name`: Must be `@jacetools/my-new-tool` to publish under the namespace
- `main`: Points to compiled JavaScript in dist/
- `bin`: Maps the command name to your CLI entry point
- `scripts.build`: Compiles TypeScript to JavaScript
- `scripts.dev`: Development mode using ts-node

### Step 3: Create TypeScript Config

Create `packages/my-new-tool/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "."
  },
  "include": ["src", "bin"],
  "exclude": ["node_modules", "dist"]
}
```

### Step 4: Implement Your Tool

**`packages/my-new-tool/src/index.ts`** - Main logic:

```typescript
export class MyTool {
  async run(options: any): Promise<void> {
    // Your implementation here
  }
}
```

**`packages/my-new-tool/bin/cli.ts`** - CLI entry point:

```typescript
#!/usr/bin/env node

import { Command } from "commander";
import chalk from "chalk";
import { MyTool } from "../src/index.js";

const program = new Command();

program
  .name("my-new-tool")
  .description("Description of your tool")
  .version("1.0.0")
  .argument("[arg]", "An argument")
  .option("-v, --verbose", "Show detailed output")
  .action(async (arg, options) => {
    try {
      const tool = new MyTool();
      await tool.run({ arg, ...options });
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

program.parseAsync(process.argv);
```

### Step 5: Add README

Create `packages/my-new-tool/README.md` with:
- Tool description
- Installation instructions
- Usage examples
- Features list

### Step 6: Build and Test

```bash
# Install dependencies (npm handles workspaces automatically)
npm install

# Build all packages
npm run build

# Test your new tool
node packages/my-new-tool/dist/bin/cli.js --help

# Or in development mode
npm run -w packages/my-new-tool dev -- --help
```

### Step 7: Publishing (When Ready)

```bash
# Publish your tool to npm under @jacetools namespace
npm publish --workspace packages/my-new-tool --access public
```

After publishing, users can run:
```bash
npx @jacetools/my-new-tool [arguments]
```

## Development Commands

### Global Commands (Root Level)

```bash
# Build all packages
npm run build

# Build a specific package
npm run build -w packages/copy-sorter
```

### Tool-Specific Commands

#### copy-sorter

```bash
# Run copy-sorter from monorepo root (builds automatically)
npm run copy-sorter [sourceFolder] [targetFolder]

# Build only copy-sorter
npm run copy-sorter:build

# Run the already-built CLI (no rebuild on each run)
npm run copy-sorter:start [sourceFolder] [targetFolder]

# Full command (alternative)
npm run -w packages/copy-sorter start [sourceFolder] [targetFolder]
```

### Adding Scripts for New Tools

When you add a new tool, add shortcuts to the root `package.json`:

```json
{
  "scripts": {
    "my-tool": "npm run my-tool:build && npm run my-tool:start --",
    "my-tool:build": "npm run build -w packages/my-tool",
    "my-tool:start": "node packages/my-tool/dist/bin/cli.js"
  }
}
```

This gives users convenient shortcuts: `npm run my-tool [args]` builds and runs!

## Shared Dependencies

All tools share the same:
- **TypeScript configuration** (`tsconfig.json`)
- **Dev dependencies** (TypeScript, ts-node, @types/node)
- **Common libraries** (commander, chalk) - add new shared deps to root `package.json`

This keeps the monorepo lightweight and ensures consistency across all tools.

## npm Workspaces

This monorepo uses npm workspaces. Key benefits:

- 📦 Shared `node_modules` - saves disk space
- 🔗 Easy cross-package dependencies
- 🏗️ Single `npm install` installs all packages
- 📄 Unified management with `npm run -w` commands

## Publishing Strategy

Each tool is published independently to npm:

```bash
# Publish copy-sorter
npm publish --workspace packages/copy-sorter --access public

# Publish another tool
npm publish --workspace packages/my-new-tool --access public

# Users then run either via npx
npx @jacetools/copy-sorter
npx @jacetools/my-new-tool
```

## Common Issues

### TypeScript errors during build
- Ensure all imports use `.js` extensions (ESM style)
- Check that your tsconfig.json extends the root tsconfig
- Verify types are installed (e.g., `@types/node`)

### CLI not executable
- Ensure `bin/cli.ts` has the shebang: `#!/usr/bin/env node`
- After build, the compiled `bin/cli.js` should also have it

### Module resolution issues
- Use `import ... from "module.js"` with `.js` extensions for ESM
- Set `"module": "ESNext"` and `"moduleResolution": "node"` in tsconfig

## Resources

- [npm Workspaces Documentation](https://docs.npmjs.com/cli/v8/using-npm/workspaces)
- [TypeScript Configuration](https://www.typescriptlang.org/tsconfig)
- [Commander.js CLI Library](https://github.com/tj/commander.js)
- [Chalk Terminal Colors](https://github.com/chalk/chalk)

## For Maintainers

Publishing guides and internal documentation are located in the **workspace repository** (private):

- **NPM-PUBLISHING-GUIDE.md** - Step-by-step instructions for publishing to npm
- **GITHUB-SETUP-CHECKLIST.md** - Pre-release verification checklist (50+ items)
- **SECURITY-REVIEW.md** - Security audit findings and fixes
- **READY-FOR-PUBLISH.md** - Final pre-publication verification

These guides are for developers and maintainers. End users should refer to individual package README.md files.

## License

MIT
