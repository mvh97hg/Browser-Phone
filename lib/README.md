# Browser Phone Library

Browser Phone is now available as a modular library for embedding WebRTC SIP phone functionality into web applications.

## Library Files

### Core Library
- **`browser-phone.js`** - Main library file with complete UMD (Universal Module Definition) support
  - Size: ~40KB unminified 
  - All mounting and embedding functionality
  - Full API with callbacks and control methods
  - Backwards compatibility with BrowserPhoneEmbed

- **`browser-phone.min.js`** - Minified production version
  - Size: ~14KB gzipped
  - Ready for production deployment
  - Use in `<script>` tags for browsers

### Documentation
- **`LIBRARY_API.md`** - Complete API reference with examples
  - Installation instructions
  - API methods and properties
  - Event callbacks
  - Configuration options
  - Usage examples
  - Troubleshooting

- **`package.json`** - NPM package metadata
  - Library version and metadata
  - Export definitions
  - Dependency declarations
  - Feature descriptions

## Quick Start

### Browser Global
```html
<script src="lib/browser-phone.js"></script>
<script>
  BrowserPhone.mount({
    phoneUrl: 'phone/index.html',
    floating: true
  });
</script>
```

### CommonJS/npm
```javascript
const BrowserPhone = require('browser-phone');
BrowserPhone.mount({ phoneUrl: 'phone/index.html' });
```

### ES6 Module
```javascript
import BrowserPhone from 'browser-phone';
BrowserPhone.mount({ phoneUrl: 'phone/index.html' });
```

## Mounting Modes

### Floating Widget
- Compact floating button in bottom-right corner
- Auto-expands on incoming calls
- User can collapse/expand
- Default when no container specified

### Inline Embedding
- Embed directly in page container
- Full control over sizing and placement
- Persistent status indicator
- Specify `container` option

## Features

✅ WebRTC audio/video calling  
✅ SIP protocol support  
✅ Multiple embedding modes  
✅ Status indicators  
✅ Event callbacks  
✅ Configuration provisioning  
✅ Full internationalization (i18n)  
✅ Progressive Web App (PWA)  
✅ Cross-origin compatible  
✅ UMD module format  

## External Dependencies

The phone application uses these libraries (loaded from CDN by default):

- **SIP.js v0.20.0** - SIP/WebRTC protocol library (CRITICAL)
- **jQuery 3.6.1** - DOM manipulation and utilities
- **jQuery UI 1.13.2** - UI widgets and animations
- **Chart.js 2.7.2** - Call statistics visualization
- **Fabric.js 2.4.6** - Canvas drawing for shared whiteboard
- **Moment.js 2.24.0** - Date and time formatting
- **Croppie 2.6.4** - Image cropping functionality
- **Font Awesome 4.7** - Icon fonts
- **Roboto Font** - Typography
- **normalize.css 8.0.1** - CSS reset

See phone application documentation for full dependency list and offline setup instructions.

## CORS Configuration

If hosting the phone application from a different domain than the embedding page, you'll need to configure CORS:

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

## API Documentation

See **`LIBRARY_API.md`** for complete API reference including:
- Mount configuration options
- Instance methods (expand, collapse, toggle, destroy, setStatus)
- Event callbacks (onStatusChange, onCallEvent)  
- Utility functions
- Code examples

## Version Info

- **Library Version:** 1.0.0
- **App Version:** 0.3.34
- **License:** GNU Affero General Public License v3.0
- **Repository:** https://github.com/InnovateAsterisk/Browser-Phone

## Support

For issues and questions:
- **Bug Reports:** https://github.com/InnovateAsterisk/Browser-Phone/issues
- **Documentation:** See LIBRARY_API.md in this folder
- **License:** See LICENSE file in repository root