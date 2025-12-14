#!/usr/bin/env node

const requiredVersion = '20.19.4';
const currentVersion = process.version.replace('v', '');

function compareVersions(v1, v2) {
  const parts1 = v1.split('.').map(Number);
  const parts2 = v2.split('.').map(Number);
  
  for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
    const part1 = parts1[i] || 0;
    const part2 = parts2[i] || 0;
    if (part1 > part2) return 1;
    if (part1 < part2) return -1;
  }
  return 0;
}

if (compareVersions(currentVersion, requiredVersion) < 0) {
  console.warn(`\n⚠️  Node.js version mismatch!`);
  console.warn(`   Current: v${currentVersion}`);
  console.warn(`   Required: >= v${requiredVersion}`);
  console.warn(`\n📥 Please update Node.js:`);
  console.warn(`   1. Visit https://nodejs.org/`);
  console.warn(`   2. Download and install the latest LTS version`);
  console.warn(`   3. Restart your terminal and run: npm install`);
  console.warn(`\n   See NODE_UPDATE_INSTRUCTIONS.md for detailed steps.\n`);
  // Don't exit with error - just warn
} else {
  console.log(`✅ Node.js version is compatible (v${currentVersion})`);
}

