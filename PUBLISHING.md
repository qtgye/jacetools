# Publishing Guide for @jacetools

This guide covers how to publish tools under the **@jacetools** npm namespace.

## Prerequisites

Before publishing to npm, ensure:

1. **npm Account**: Create a free account at [npmjs.com](https://www.npmjs.com)
2. **Namespace Setup**: Create the `@jacetools` scope (do this once)
   ```bash
   npm set scope @jacetools
   npm adduser --scope=@jacetools
   # Login with your npm credentials
   ```
3. **Local Authentication**: 
   ```bash
   npm login
   # Enter your npm username and password
   ```

## Package Structure Checklist

Before publishing any tool, verify:

- ✅ `package.json` has correct `"name"`: `@jacetools/tool-name`
- ✅ `"version"` is set (e.g., `1.0.0`)
- ✅ `"description"` is clear and concise
- ✅ `"main"` points to compiled JavaScript: `./dist/src/index.js`
- ✅ `"types"` points to type definitions: `./dist/src/index.d.ts`
- ✅ `"bin"` is configured for CLI tools
- ✅ `"files"` field explicitly lists what to publish:
  ```json
  "files": ["dist", "README.md", "LICENSE"]
  ```
- ✅ `README.md` exists in the package folder with:
  - Brief description
  - Installation instructions
  - Usage examples
  - Features and options
- ✅ `LICENSE` file exists (copy from monorepo root if needed)

## Build & Test Before Publishing

Always test the package before publishing:

```bash
# 1. Build the package
npm run build -w packages/my-tool

# 2. Test the built CLI
node packages/my-tool/dist/bin/cli.js --help

# 3. Dry-run package (shows what will be published)
cd packages/my-tool
npm pack --dry-run

# 4. Create actual package for testing (creates .tgz file)
npm pack
# This creates my-tool-1.0.0.tgz

# 5. Test installing from the .tgz file (simulates npm install)
npm install -g ./my-tool-1.0.0.tgz
my-tool --help

# 6. Clean up after testing
npm uninstall -g my-tool
rm my-tool-1.0.0.tgz
```

## Publishing Steps

### Step 1: Prepare Your Package

```bash
# From monorepo root, build your tool
npm run build -w packages/my-tool

# Verify no uncommitted changes
git status
```

### Step 2: Verify package.json

```bash
cd packages/my-tool

# Check what will be published
npm pack --dry-run

# Example output should show only:
# - dist/ files (JavaScript + types)
# - README.md
# - package.json
# - LICENSE (optional)
```

### Step 3: Publish to npm

```bash
# Option A: From the package directory
cd packages/my-tool
npm publish --access public

# Option B: From monorepo root using workspaces
npm publish --workspace packages/my-tool --access public
```

### Step 4: Verify Publication

After publishing, verify it worked:

```bash
# Check npm registry
npm view @jacetools/my-tool

# Test installing from npm (in a different directory!)
mkdir /tmp/test-install
cd /tmp/test-install
npm install @jacetools/my-tool
npx @jacetools/my-tool --help

# Or test with npx directly
npx @jacetools/my-tool --help
```

## Publishing Checklist

Before hitting the publish button:

- [ ] All code builds without errors: `npm run build`
- [ ] No TypeScript errors: `tsc --noEmit`
- [ ] Linting passes (if configured)
- [ ] Tests pass (if any exist)
- [ ] README.md is complete and accurate
- [ ] package.json has correct `name` with `@jacetools/` scope
- [ ] `"files"` field excludes source TypeScript, test files, and node_modules
- [ ] Bin script has correct shebang: `#!/usr/bin/env node`
- [ ] No secrets, API keys, or credentials in code
- [ ] No hardcoded paths (use relative or user-provided paths)
- [ ] Security review passed: No vulnerabilities or unsafe operations
- [ ] Version number is incremented (follows semver)

## Versioning Strategy

Follow [Semantic Versioning](https://semver.org/):

- **MAJOR** (1.0.0 → 2.0.0): Breaking changes
- **MINOR** (1.0.0 → 1.1.0): New features, backward compatible
- **PATCH** (1.0.0 → 1.0.1): Bug fixes only

```bash
# Update version in package.json manually or use npm version
npm version patch   # 1.0.0 → 1.0.1
npm version minor   # 1.0.0 → 1.1.0
npm version major   # 1.0.0 → 2.0.0
```

## Updating a Published Package

To publish a new version:

1. Make your changes
2. Update version in package.json
3. Build: `npm run build`
4. Test locally
5. Commit to git
6. Publish: `npm publish --access public`

## Monorepo vs Individual Packages

**Important distinction:**

- **Root package** (`@jacetools/monorepo`): Marked as `"private": true`, never published
  - Used for development and coordination only
  - Contains workspaces configuration
  
- **Tool packages** (`@jacetools/copy-sorter`, `@jacetools/my-new-tool`, etc.): Published individually
  - Each has its own version
  - Each can be published and updated independently
  - Users install only the tools they need

## Common Issues

### "You must be logged in to publish"
```bash
npm login
npm whoami  # Verify login
```

### "403 Forbidden"
Likely causes:
- Not authenticated: Run `npm login`
- Package name conflict: Check npmjs.com
- Version already published: Increment version number

### "Package tarball size is too big"
The package is likely including source files or node_modules:
- Verify `"files"` field in package.json
- Check `.npmignore` (better: use `"files"` field)
- Run `npm pack --dry-run` to see what's included

### "Cannot find module after npm install"
Common cause: `dist/` folder not built before publishing
- Run `npm run build` before publishing
- Verify build output exists in `dist/`

## Unpublishing (Emergency Only)

If you need to unpublish (rarely needed):

```bash
# Unpublish a specific version
npm unpublish @jacetools/my-tool@1.0.0

# Unpublish entire package (only within 72 hours of publish)
npm unpublish @jacetools/my-tool
```

⚠️ Unpublishing can break dependent projects. Prefer publishing a patched version instead.

## Security Considerations

Before publishing:

- ✅ Run `npm audit` - check for vulnerabilities
- ✅ No hardcoded credentials in code or git history
- ✅ Validate all user input (paths, arguments)
- ✅ Use safe file operations (avoid path traversal)
- ✅ No dangerous shell operations (spawn, exec, etc.)
- ✅ Review published tarball: `npm pack --dry-run`

See [SECURITY.md](./SECURITY.md) for detailed security information.

## References

- [npm Publishing Documentation](https://docs.npmjs.com/getting-started/publishing-npm-packages)
- [Scoped Packages](https://docs.npmjs.com/about/scoped-packages)
- [package.json Reference](https://docs.npmjs.com/cli/v8/configuring-npm/package-json)
- [Semantic Versioning](https://semver.org/)
