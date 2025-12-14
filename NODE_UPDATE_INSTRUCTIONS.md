# Node.js Update Instructions

## Current Status

Your project requires **Node.js v20.19.4 or higher**, but you currently have **v20.10.0**.

## Why This Matters

React Native 0.81.5 and Metro bundler require Node.js >= 20.19.4. Using an older version can cause:
- Build failures
- Runtime errors
- Compatibility issues with development tools

## How to Update Node.js

### Option 1: Direct Download (Recommended)
1. Visit [nodejs.org](https://nodejs.org/)
2. Download the **LTS (Long Term Support)** version
3. Run the installer and follow the prompts
4. Restart your terminal/IDE

### Option 2: Using nvm (Node Version Manager)
If you have nvm installed:
```bash
nvm install 20.19.4
nvm use 20.19.4
```

### Option 3: Using Chocolatey (Windows)
```powershell
choco upgrade nodejs
```

## After Updating

1. **Verify the version:**
   ```bash
   node -v
   ```
   Should show v20.19.4 or higher

2. **Clean and reinstall dependencies:**
   ```bash
   Remove-Item -Recurse -Force node_modules
   Remove-Item -Force package-lock.json
   npm install
   ```

3. **Restart your Expo development server:**
   ```bash
   npm start
   ```

## What Was Fixed

✅ Added `engines` field to `package.json` to document Node.js requirement
✅ Created `check-node-version.js` script to verify Node.js version before installation
✅ Updated `README.md` with correct Node.js version requirement
✅ Cleaned `node_modules` and `package-lock.json` for fresh installation

## Note

The `preinstall` script in `package.json` will automatically check your Node.js version before installing dependencies. If your version is too old, it will show an error message with instructions.






