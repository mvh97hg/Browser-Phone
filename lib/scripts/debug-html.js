const fs = require('fs');

console.log('Checking embedded UI HTML...\n');

// Check embedded-ui-data.js
const embeddedFile = 'embedded-ui-data.js';
const embedded = fs.readFileSync(embeddedFile, 'utf8');

const match = embedded.match(/data:text\/html;base64,([A-Za-z0-9+/=]+)/);
if (match) {
  const b64 = match[1];
  console.log('✓ Data URI found in embedded-ui-data.js');
  console.log('✓ Base64 length:', b64.length);
  
  // Decode and check
  const buffer = Buffer.from(b64, 'base64');
  const decoded = buffer.toString('utf8');
  
  const decodedSize = decoded.length;
  
  console.log('✓ Decoded HTML size:', decodedSize, 'bytes\n');
  console.log('--- Decoded HTML Start (first 500 chars) ---');
  console.log(decoded.substring(0, 500));
  console.log('--- Decoded HTML End (last 300 chars) ---');
  console.log(decoded.substring(decodedSize - 300));
  console.log('---\n');
  
  // Check for key elements
  if (embedded.includes('page-wrapper')) {
    console.log('✓ page-wrapper element found');
  } else {
    console.log('✗ page-wrapper element NOT found');
  }
  
  if (decoded.includes('<!DOCTYPE html>')) {
    console.log('✓ DOCTYPE declaration found');
  } else {
    console.log('✗ DOCTYPE missing');
  }
  
  if (decoded.includes('<body>')) {
    console.log('✓ Body tag found');
  } else {
    console.log('✗ Body tag missing');
  }
  
} else {
  console.log('✗ No data URI found in embedded-ui-data.js!');
}

// Check combined file
console.log('\n' + '='.repeat(60));
console.log('Checking browser-phone.combined.js...\n');

const combinedFile = 'browser-phone.combined.js';
const combined = fs.readFileSync(combinedFile, 'utf8');

const combinedMatch = combined.match(/data:text\/html;base64,([A-Za-z0-9+/=]+)/);
if (combinedMatch) {
  console.log('✓ Data URI found in combined file');
  console.log('✓ Base64 length:', combinedMatch[1].length);
} else {
  console.log('✗ No data URI in combined file!');
}

// Check minified file
console.log('\n' + '='.repeat(60));
console.log('Checking browser-phone.min.js...\n');

const minFile = 'browser-phone.min.js';
const minified = fs.readFileSync(minFile, 'utf8');

if (minified.includes('data:text/html;base64,')) {
  // Find and show snippet
  const idx = minified.indexOf('data:text/html;base64,');
  const snippet = minified.substring(idx, idx + 150);
  console.log('✓ Data URI found in minified file');
  console.log('✓ Snippet:', snippet);
} else {
  console.log('✗ No data URI in minified file!');
}

console.log('\n' + '='.repeat(60));
console.log('Summary:');
console.log('If embedded UI is blank, check:');
console.log('1. Data URI is present in all 3 files (above)');
console.log('2. HTML DOCTYPE and body tags exist');
console.log('3. Browser console for JavaScript errors');
console.log('4. iframe is actually loading the data URI');
console.log('='.repeat(60));
