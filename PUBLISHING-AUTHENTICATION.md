# npm Publishing Authentication Setup

## Current Issue

Publishing to npm requires 2FA (Two-Factor Authentication) or a granular access token with the `2fa bypass` permission enabled.

```
npm error code E403
npm error 403 Forbidden - Two-factor authentication or granular 
access token with bypass 2fa enabled is required to publish packages.
```

## Solution: Use Granular Access Token

This is the recommended approach for local development and CI/CD pipelines.

### Step 1: Create Token at npmjs.com

1. Visit: https://www.npmjs.com/settings/~/tokens/new

2. Click **"Generate New Token"** → **"Granular Access Token"**

3. Configure the token:
   - **Token name**: `jacetools-publisher` (or any name you prefer)
   - **Expiration**: Choose 90 days, 1 year, or no expiration
   - **Permissions**: Select one:
     - Option A (Recommended): **Automation**
     - Option B: **Read and Publish**
   - **Package access**: Select **"@jacetools/copy-sorter"**
   - **Organization access**: Leave as "No organization access" (unless using orgs)

4. Click **"Create Token"**

5. **Copy the token** (you'll only see it once!)

### Step 2: Store Token in ~/.npmrc

Add the token to your npm configuration file:

```bash
# Option A: Use echo command
echo "//registry.npmjs.org/:_authToken=npm_YOUR_VERY_LONG_TOKEN_HERE" >> ~/.npmrc

# Option B: Edit manually
nano ~/.npmrc
# Then add this line:
# //registry.npmjs.org/:_authToken=npm_YOUR_VERY_LONG_TOKEN_HERE
```

**Example:**
```
//registry.npmjs.org/:_authToken=npm_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Step 3: Verify Setup

```bash
# Check that token is set
npm whoami
# Should show your npm username

# Check token is in .npmrc
cat ~/.npmrc | grep authToken
```

### Step 4: Publish Package

```bash
# Navigate to package directory
cd packages/copy-sorter

# Publish with public access
npm publish --access public

# Or publish from monorepo root
npm publish --workspace packages/copy-sorter --access public
```

### Step 5: Verify Publication

```bash
# Check it's on npm
npm view @jacetools/copy-sorter

# Test installing it
npx @jacetools/copy-sorter --help
```

## Token Security

⚠️ **Important:**
- **Never** commit `.npmrc` to git (it's already in `.gitignore`)
- **Never** share your token
- Tokens stored in `~/.npmrc` are for your local machine only
- For CI/CD pipelines, use GitHub Secrets or similar

## Alternative: Interactive 2FA

If you prefer entering 2FA codes each time:

```bash
npm login
# Enter username, password, and 2FA code when prompted

npm publish --access public
# May prompt for 2FA code again
```

This works if your npm account has "auth-only" 2FA (not "auth-and-write").

## Troubleshooting

### "Invalid authentication"
- Token may have expired
- Token may be for wrong scope
- Check `.npmrc` has correct token format

### "403 Forbidden"
- Token doesn't have publish permission
- Create new token with "Read and Publish" or "Automation" permissions
- Ensure token is added to `.npmrc`

### "Package access denied"
- Token is scoped to different package
- Create new token selecting this specific package

## References

- [npm Granular Access Tokens](https://docs.npmjs.com/creating-and-viewing-access-tokens#creating-granular-access-tokens)
- [npm Security Best Practices](https://docs.npmjs.com/getting-started/working_with_tokens)
- [npm Two-Factor Authentication](https://docs.npmjs.com/about/two-factor-authentication)
