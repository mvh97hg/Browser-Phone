# Cleanup & Removal Guide

This document lists files and directories that can be removed from the Browser-Phone repository to reduce codebase size and improve maintainability.

## Files Recommended for Removal

### ✂️ SAFE TO REMOVE (Can be cleanup immediately)

#### Demo/Example Files
- `Phone/embed-example.html` - Demo file only (~1KB)
  - Purpose: Shows example of BrowserPhoneEmbed.mount() usage
  - Replacement: See LIBRARY_API.md examples
  - Impact: None - documentation is now in lib/LIBRARY_API.md

#### Build & Editor Config
- `.vscode/settings.json` - Optional editor configuration (~1KB)
  - Purpose: EditorConfig for formatting
  - Impact: None - development helper only

#### Unused Dependencies
- Remove `jquery.md5` from Service Worker cache if not needed
  - Location: Phone/sw.js line ~200
  - Currently: Listed in cache but never used in code
  - Impact: None - never executed

#### Unused Feature Stubs (Optional)
These are disabled features with stub implementation. Remove if not planned:
- Remove from Phone/phone.js lines 200-206:
  - `EnableSendFiles: false`
  - `EnableSendImages: false`
  - `EnableAudioRecording: false`
  - `EnableVideoRecording: false`
  - `EnableSms: false`
  - `EnableFax: false`
  - `EnableEmail: false`
- Impact: Slight code cleanup (~10 lines)

---

### ⚠️ CONDITIONAL REMOVAL (Single-language deployments only)

#### Language Packs (if not needed)
Location: `Phone/lang/` directory

If your deployment only needs English, remove:
- `de.json` (German)
- `es.json` (Spanish)
- `fr.json` (French)
- `he.json` (Hebrew)
- `ja.json` (Japanese)
- `nl.json` (Dutch)
- `pl.json` (Polish)
- `pt-br.json` (Portuguese Brazil)
- `ru.json` (Russian)
- `tr.json` (Turkish)
- `vi.json` (Vietnamese)
- `zh-hans.json` (Chinese Simplified)
- `zh.json` (Chinese Traditional)

Keep only: `en.json` (always loaded)

**Size saved:** ~150KB  
**Impact:** Language support removed - users cannot select other languages  
**Build time:** Faster deployment

---

### 🔊 CONDITIONAL REMOVAL (Single-tone deployments only)

#### Audio Tone Files
Location: `Phone/media/` directory

Core essential files (keep):
- `Ringtone_1.mp3` - Incoming call ringtone
- `Alert.mp3` - Short alert sound

Optional locale-specific files (remove if not needed):
- `Busy_*.mp3` (5 files) - Busy signal variants for different regions
- `CallWaiting_*.mp3` (5 files) - Call waiting signals
- `Congestion_*.mp3` (5 files) - Congestion signals
- `EarlyMedia_*.mp3` (5 files) - Early media tones
- `speech_orig.mp3` - Sample audio (test/demo only)

**Size saved:** ~500KB-600KB  
**Impact:** Reduced audio options - only standard ringtone/alert  
**Use case:** Recommended for bandwidth-sensitive deployments

---

### 🔄 REFACTORING (Code consolidation)

#### Original browser-phone-embed.js
- Location: `Phone/browser-phone-embed.js`
- Status: **KEEP** - Used for backwards compatibility and iframe mounting
- Action: Can be simplified to delegate to new library, OR keep as-is for direct HTML script tag usage

**Recommendation:** Keep for backwards compatibility with existing projects, but update to use new library internally.

---

## Size Impact Analysis

### Current Codebase
```
Phone/phone.js           ~380KB
Phone/phone.css          ~85KB
Phone/browser-phone-embed.js ~12KB
Phone/sw.js              ~8KB
Phone/index.html         ~9KB
Phone/embed-example.html ~1KB
Config files             ~5KB
─────────────────
Subtotal Code:           ~500KB

Phone/icons/             ~3KB
Phone/lang/ (14 files)   ~150KB
Phone/media/ (14 files)  ~600KB
─────────────────
Subtotal Assets:         ~753KB

Total:                   ~1.2MB
```

### After Aggressive Cleanup
```
Removals:
  - embed-example.html     -1KB
  - .vscode/settings.json  -1KB
  - Language packs×13      -150KB
  - Tone files×20          -600KB
  - Unused feature stubs   -0.5KB
  ──────────────────
  Total Reduction:         -753KB
  
Result:                    ~450KB (38% reduction)
```

---

## Cleanup Checklist

- [ ] Test in production before removing language packs
- [ ] Test before removing audio tone files
- [ ] Verify no external references to embed-example.html
- [ ] Update build scripts if they reference removed files
- [ ] Update service worker cache exclusions
- [ ] Test PWA offline functionality after cleanup
- [ ] Run full QA regression testing
- [ ] Update documentation with removed features
- [ ] Commit cleanup as separate changeset

---

## Files to Keep

The following are critical and should **NOT** be removed:

**Essential Code Files:**
- ✅ `phone.js` - Core application logic
- ✅ `phone.css` - All styling
- ✅ `browser-phone-embed.js` - Embedding wrapper
- ✅ `sw.js` - Service worker (PWA offline support)
- ✅ `index.html` - Application entry point
- ✅ `manifest.json` - PWA configuration

**Always Keep:**
- ✅ `lang/en.json` - English language pack (always loaded)
- ✅ `media/Ringtone_1.mp3` - Default ringtone
- ✅ `media/Alert.mp3` - Default alert sound
- ✅ `icons/phone.svg` - Icon asset
- ✅ `favicon.ico` - Browser favicon

---

## Library Migration Impact

### New Library Structure
The refactoring creates:
- ✅ `/lib/browser-phone.js` - New unified library (500 lines, 40KB unminified)
- ✅ `/lib/browser-phone.min.js` - Minified for production (14KB gzipped)
- ✅ `/lib/package.json` - NPM package metadata
- ✅ `/lib/LIBRARY_API.md` - Complete API documentation
- ✅ `/lib/README.md` - Library usage guide

### Benefits
- 📦 Clear library interface and exports
- 📚 Comprehensive documentation
- 🔄 UMD module support (Browser, CommonJS, ES6)
- 🧹 Backwards compatibility maintained
- 🎯 Easier integration into other projects
- ⚡ Better code reuse

### No Breaking Changes
- Existing `BrowserPhoneEmbed.mount()` still works
- All APIs remain compatible
- Library is additive (new file, doesn't modify existing)

---

## Recommended Cleanup Strategy

### Phase 1: Library Foundation (DONE ✅)
- [x] Create `/lib/browser-phone.js` with UMD support
- [x] Add `/lib/package.json` with exports
- [x] Write `/lib/LIBRARY_API.md` documentation
- [x] Update `/lib/README.md` with library info

### Phase 2: Optional Cleanup (Select from above)
Choose based on your deployment needs:

**Aggressive Cleanup (750KB reduction):**
- Remove all 13 alternate language packs if English-only
- Remove all 20 tone variant files if single-tone
- Remove embed-example.html
- Remove unused feature stubs

**Conservative Cleanup (2KB reduction):**
- Remove embed-example.html only
- Remove .vscode/settings.json
- Keep all language packs and tones for flexibility

### Phase 3: Git Commit
Commit library creation separately from cleanup:
1. First commit: New library files (additive)
2. Second commit: File removals (cleanup)
3. This allows rollback if issues arise

---

## Implementation Notes

### If Removing Language Packs
Update `phone.js` line 70:
```javascript
// OLD:
const availableLang = ["vi", "he", "fr", "ja", "zh-hans", "zh", "ru", "tr", "nl", "es", "de", "pl", "pt-br"];

// NEW (English only):
const availableLang = [];
```

Also disable dynamic language loading by setting:
```javascript
let loadAlternateLang = false;
```

### If Removing Tone Files
Update `phone.js` configuration section and also document the expected audio files for any custom deployments.

### Service Worker Cache Updates
If removing files, update Phone/sw.js cache list (~line 30+) to exclude removed files from precache.

---

## Questions?

Refer to:
- LIBRARY_API.md for API documentation
- README.md in root for project overview
- phone.js header comments for implementation details

