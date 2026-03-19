#!/usr/bin/env node
/**
 * Build Single-File Distribution
 * 
 * This script concatenates embedded-ui-data.js and browser-phone.js
 * to create a single file that contains everything needed.
 * 
 * Steps:
 * 1. Read embedded-ui-data.js
 * 2. Read browser-phone.js
 * 3. Concatenate them (UI data first, then library)
 * 4. Write to browser-phone.combined.js
 * 
 * Usage: node lib/scripts/build-single-file.js
 */

const fs = require('fs');
const path = require('path');

const outputDir = path.join(__dirname, '../');
const embeddedUIFile = path.join(outputDir, 'embedded-ui-data.js');
const browserPhoneFile = path.join(outputDir, 'browser-phone.js');
const combinedFile = path.join(outputDir, 'browser-phone.combined.js');

console.log('Building single-file distribution...');

// Read embedded UI data
let embeddedUIContent = '';
try {
    embeddedUIContent = fs.readFileSync(embeddedUIFile, 'utf8');
    console.log(`✓ Loaded embedded-ui-data.js (${embeddedUIContent.length} bytes)`);
} catch (e) {
    console.warn(`⚠ Warning: Could not load embedded-ui-data.js - ${e.message}`);
    console.warn('  Create it by running: npm run build:embedded');
}

// Read browser-phone.js
let browserPhoneContent = '';
try {
    browserPhoneContent = fs.readFileSync(browserPhoneFile, 'utf8');
    console.log(`✓ Loaded browser-phone.js (${browserPhoneContent.length} bytes)`);
} catch (e) {
    console.error(`✗ Error: Could not load browser-phone.js - ${e.message}`);
    process.exit(1);
}

// Combine: embedded UI must load before library code checks for it
// Wrap embedded UI to ensure __BrowserPhoneEmbeddedUI is available as global
const wrappedEmbeddedUI = embeddedUIContent;

// Combine files
const combined = wrappedEmbeddedUI + '\n\n' + browserPhoneContent;

// Write combined file
try {
    fs.writeFileSync(combinedFile, combined, 'utf8');
    console.log(`\n✓ Combined files: ${combinedFile}`);
    console.log(`  Total size: ${combined.length} bytes`);
    console.log(`✓ Ready for minification: npm run build:min`);
} catch (e) {
    console.error(`✗ Error writing combined file: ${e.message}`);
    process.exit(1);
}
