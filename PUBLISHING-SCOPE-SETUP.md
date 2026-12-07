# Setting Up @jacetools Scope on npm

## The Issue

Publishing a scoped package (`@jacetools/copy-sorter`) requires the scope to exist on npm first.

```
npm error code E404
404 Not Found - Scope not found
```

## Solution: Create the @jacetools Scope

### ⭐ Recommended: Create via npm Web UI

This is the most reliable method:

**Steps:**

1. **Go to npm website**: https://www.npmjs.com/

2. **Log in** with your npm account

3. **Click your profile icon** (top right corner - your avatar/initial in a circle)

4. **Select "Organizations"** from the dropdown menu

5. **Click "Create an organization"** button

6. **Enter organization name**: `jacetools`
   - This creates the `@jacetools` scope

7. **Choose scope type**:
   - Select **"Public"** ✓ Recommended (Free for public packages)
   - Private requires a paid plan

8. **Click "Create"**

9. **Done!** The `@jacetools` scope now exists on your account

### Then Publish Your Package

Once the scope is created on npm, publish:

```bash
cd packages/copy-sorter
npm publish --access public
```

## Alternative: Publish Directly

You can also try publishing directly - npm might prompt you to create the scope:

```bash
cd packages/copy-sorter
npm publish --access public

# If npm says scope doesn't exist, it may provide
# a link to create it. Create the scope via web UI,
# then try publishing again.
```

## Verify Publication

After publishing, verify everything worked:

```bash
# Check the package on npm
npm view @jacetools/copy-sorter

# Should show package details like:
# @jacetools/copy-sorter@1.0.0
# Latest version: 1.0.0
# ...

# Test running via npx
npx @jacetools/copy-sorter --help

# Or install globally
npm install -g @jacetools/copy-sorter
copy-sorter --help
```

## Scope Permissions

Once your scope is created:

| Level | Action | Who Can Do It |
|-------|--------|---------------|
| Owner | Create/delete packages | You (owner) |
| Owner | Manage team members | You (owner) |
| Owner | Change access levels | You (owner) |
| Member | Publish packages | You + invited members |
| Public | Install packages | Anyone (if public access) |

## Adding Team Members (Optional)

To let others publish packages under `@jacetools`:

```bash
# Add a team member with read-write access
npm access grant read-write @jacetools:developers <username>

# View team members
npm access ls-members @jacetools
```

## Troubleshooting

### "Organization already exists"
- Scope already created for this user
- Try publishing directly: `npm publish --access public`

### "Package name already registered"
- Someone else has that scope
- Check: https://www.npmjs.com/@jacetools
- Choose different scope name if needed

### "Insufficient permissions"
- Verify you're logged in with the right account
- Run: `npm whoami`
- If wrong account, run: `npm logout` then `npm login`

## Scope vs Package Naming

| Item | Format | Example |
|------|--------|---------|
| Scope | `@organizationname` | `@jacetools` |
| Package | `@scope/package-name` | `@jacetools/copy-sorter` |
| Unscoped | (no @) | `lodash`, `express` |

## Free Account Limits

**Free npm accounts can:**
- ✅ Create scopes/organizations
- ✅ Publish unlimited public packages
- ✅ Share packages with team members

**Requires paid plan:**
- ❌ Private packages (cost: ~$7/month)

Since `@jacetools/copy-sorter` is public, **no payment needed!**

## References

- [npm Scoped Packages](https://docs.npmjs.com/about/scoped-packages)
- [npm Organizations](https://docs.npmjs.com/organizations)
- [Publishing Scoped Packages](https://docs.npmjs.com/creating-and-publishing-scoped-public-packages)
