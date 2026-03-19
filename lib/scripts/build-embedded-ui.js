#!/usr/bin/env node
/**
 * Build Embedded UI Data URI
 * 
 * This script bundles the entire Phone UI (HTML, CSS, JS, icons, and language packs)
 * into a single data URI that can be embedded in browser-phone.min.js
 * 
 * Output: lib/embedded-ui-data.js
 * 
 * Usage: node lib/scripts/build-embedded-ui.js
 */

const fs = require('fs');
const path = require('path');

// Determine paths
const phoneDir = path.join(__dirname, '../../Phone');
const outputDir = path.join(__dirname, '../');
const outputFile = path.join(outputDir, 'embedded-ui-data.js');

// Helper function to read file
function readFile(filePath) {
    try {
        return fs.readFileSync(filePath, 'utf8');
    } catch (e) {
        console.error(`Error reading file: ${filePath}`, e.message);
        return null;
    }
}

// Helper function to read binary file and encode as base64
function readFileBase64(filePath) {
    try {
        return fs.readFileSync(filePath).toString('base64');
    } catch (e) {
        console.error(`Error reading file: ${filePath}`, e.message);
        return null;
    }
}

// Helper to read all JSON language files
function loadLanguagePacks() {
    const langDir = path.join(phoneDir, 'lang');
    const langPacks = {};
    
    try {
        const files = fs.readdirSync(langDir);
        files.forEach(file => {
            if (file.endsWith('.json')) {
                const langCode = file.replace('.json', '');
                const content = readFile(path.join(langDir, file));
                if (content) {
                    langPacks[langCode] = JSON.parse(content);
                }
            }
        });
    } catch (e) {
        console.error(`Error reading language packs from ${langDir}:`, e.message);
    }
    
    return langPacks;
}

// Helper to load svg icon
function loadIcon() {
    const iconPath = path.join(phoneDir, 'icons', 'phone.svg');
    const svgContent = readFile(iconPath);
    
    if (!svgContent) {
        console.warn('Warning: Could not load phone.svg icon');
        // Return fallback icon
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M3 5c0-1.1.9-2 2-2h3.15a1 1 0 0 1 .97.757l.468 2.34a1 1 0 0 1-.996 1.217H5a1 1 0 0 0-1 1v1.868A8.003 8.003 0 0 0 15.132 20H17a1 1 0 0 0 1-1v-1.615a1 1 0 0 1 1.217-.996l2.34.468A1 1 0 0 1 21.757 17.97V21a2 2 0 0 1-2 2h-1C9.716 23 3 16.284 3 8V5Z"/></svg>';
    }
    
    return svgContent;
}

// Main build function
function buildEmbeddedUI() {
    console.log('Building embedded UI data...');
    
    // Read core files
    const indexHTML = readFile(path.join(phoneDir, 'index.html'));
    const phoneCSS = readFile(path.join(phoneDir, 'phone.css'));
    const phoneJS = readFile(path.join(phoneDir, 'phone.js'));
    const swJS = readFile(path.join(phoneDir, 'sw.js'));
    const offlineHTML = readFile(path.join(phoneDir, 'offline.html'));
    const manifest = readFile(path.join(phoneDir, 'manifest.json'));
    const phoneIcon = loadIcon();
    
    // Load language packs
    const langPacks = loadLanguagePacks();
    
    // Check if critical files loaded
    if (!indexHTML || !phoneCSS || !phoneJS) {
        console.error('Critical files missing!');
        process.exit(1);
    }
    
    console.log(`✓ Loaded index.html (${indexHTML.length} chars)`);
    console.log(`✓ Loaded phone.css (${phoneCSS.length} chars)`);
    console.log(`✓ Loaded phone.js (${phoneJS.length} chars)`);
    console.log(`✓ Loaded sw.js (${swJS ? swJS.length : 0} chars)`);
    console.log(`✓ Loaded manifest.json (${manifest ? manifest.length : 0} chars)`);
    console.log(`✓ Loaded ${Object.keys(langPacks).length} language packs`);
    
    // Create embedded HTML document
    // This HTML will be loaded inside an iframe via data URI
    let embeddedHTML = `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no"/>
    <meta name="HandheldFriendly" content="true">
    <meta name="format-detection" content="telephone=no"/>
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-capable" content="yes"/>
    <meta name="theme-color" media="(prefers-color-scheme: light)" content="#f6f6f6">
    <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#292929">
    <title>Browser Phone</title>
    
    <!-- Embedded Icon (as data URI) -->
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${Buffer.from(phoneIcon).toString('base64')}">
    <link rel="apple-touch-icon" type="image/svg+xml" href="data:image/svg+xml;base64,${Buffer.from(phoneIcon).toString('base64')}">
    
    <!-- External dependencies from CDN -->
    <link rel="stylesheet" type="text/css" href="https://dtd6jl0d42sve.cloudfront.net/lib/Normalize/normalize-v8.0.1.css"/>
    <link rel="stylesheet" type="text/css" href="https://dtd6jl0d42sve.cloudfront.net/lib/fonts/font_roboto/roboto.css"/>
    <link rel="stylesheet" type="text/css" href="https://dtd6jl0d42sve.cloudfront.net/lib/fonts/font_awesome/css/font-awesome.min.css"/>
    <link rel="stylesheet" type="text/css" href="https://dtd6jl0d42sve.cloudfront.net/lib/jquery/jquery-ui-1.13.2.min.css"/>
    <link rel="stylesheet" type="text/css" href="https://dtd6jl0d42sve.cloudfront.net/lib/Croppie/Croppie-2.6.4/croppie.css"/>
    
    <!-- Embedded CSS -->
    <style>
${phoneCSS}
    </style>
    
    <!-- Configure phone options before loading phone.js -->
    <script type="text/javascript">
        var embeddedPhoneOptions = {};
        var phoneOptions = {
            loadAlternateLang: false,
            Language: "en",
            AppMode: "embed"
        };
        
        // Language packs embedded as global variable
        window.__BrowserPhoneLangPacks = ${JSON.stringify(langPacks)};
        window.__BrowserPhoneManifest = ${manifest ? manifest : '{}'};
    </script>
    
    <!-- Manifest -->
    <link rel="manifest" type="application/manifest+json" href="data:application/manifest+json,${encodeURIComponent(manifest || '{}')}" />
</head>
<body>
    <div id="page-wrapper"></div>
    
    <!-- Main Phone Script (embedded) -->
    <script type="text/javascript">
${phoneJS}
    </script>
    
    <!-- Service Worker Registration -->
    <script type="text/javascript">
        // Service Worker is not registered in embedded mode
        // If needed, parent library can register it
        console.log('Browser Phone UI loaded in embedded mode');
    </script>
</body>
</html>`;

    // Calculate sizes
    const uncompressedSize = embeddedHTML.length;
    
    // Create data URI (text/html)
    const dataURI = 'data:text/html;base64,' + Buffer.from(embeddedHTML).toString('base64');
    const dataURISize = dataURI.length;
    
    console.log(`\nEmbedded HTML size: ${uncompressedSize} bytes`);
    console.log(`Data URI size: ${dataURISize} bytes`);
    
    // Create JavaScript module
    const jsModule = `/**
 * ============================================================================
 *                    EMBEDDED UI DATA (Auto-generated)
 * ============================================================================
 * 
 * This file is auto-generated by build-embedded-ui.js
 * It contains the entire Phone UI as a data URI that can be embedded
 * directly in the minified library without requiring external files.
 * 
 * DO NOT EDIT MANUALLY - regenerate by running:
 *   npm run build:embedded
 * 
 * ============================================================================
 */

(function(global) {
    'use strict';

    /**
     * Embedded Phone UI data URI
     * Contains complete HTML, CSS, JS, icons, and language packs
     * 
     * Size: ${dataURISize} bytes (uncompressed HTML: ${uncompressedSize} bytes)
     * Languages included: ${Object.keys(langPacks).join(', ')}
     */
    var EMBEDDED_PHONE_UI_DATA_URI = '${dataURI}';

    // Export for use in browser-phone.js
    if (typeof module === 'object' && typeof module.exports === 'object') {
        module.exports = EMBEDDED_PHONE_UI_DATA_URI;
    } else if (typeof define === 'function' && define.amd) {
        define([], function() { return EMBEDDED_PHONE_UI_DATA_URI; });
    } else {
        global.__BrowserPhoneEmbeddedUI = EMBEDDED_PHONE_UI_DATA_URI;
    }
})(typeof window !== 'undefined' ? window : global);
`;

    // Write output file
    try {
        fs.writeFileSync(outputFile, jsModule, 'utf8');
        console.log(`\n✓ Successfully generated: ${outputFile}`);
        console.log(`✓ Data URI is ready to be embedded in browser-phone.min.js`);
        console.log(`✓ To use embedded UI, set phoneUrl to null or 'embedded' in mount options`);
    } catch (e) {
        console.error(`Error writing output file: ${outputFile}`, e.message);
        process.exit(1);
    }
}

// Run build
buildEmbeddedUI();
