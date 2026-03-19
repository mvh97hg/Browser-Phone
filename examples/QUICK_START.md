# 📞 Browser Phone Library - Complete Examples & Testing Guide

Comprehensive examples, configuration profiles, and test suite for the Browser Phone library (browser-phone.js).

**Current Version:** 1.0.0 | **App Version:** 0.3.34

---

## 📂 Files Overview

| File | Type | Purpose | Size |
|------|------|---------|------|
| `demo.html` | Interactive App | Full-featured demo with controls | 2,500 LOC |
| `config-profiles.js` | Configuration | 10 predefined config profiles | 500 LOC |
| `test-suite.html` | Test Framework | 30+ automated tests | 800 LOC |
| `README.md` | Documentation | Complete examples guide | 500 LOC |

---

## 🚀 Quick Start

### 1️⃣ First Time? Start Here

**Open the interactive demo:**
```bash
# In your browser:
open examples/demo.html
```

This gives you:
- ✅ Visual example of all features
- ✅ Working controls to test functionality
- ✅ Event monitoring in real-time
- ✅ Code examples you can copy

---

### 2️⃣ Use a Configuration Profile

**Choose a profile that matches your use case:**

```javascript
// Load library
<script src="lib/browser-phone.js"></script>
<script src="examples/config-profiles.js"></script>

// Mount using a profile
var phone = BrowserPhone.mount(PhoneConfigProfiles.standardFloating);
```

**Available profiles:**
- `minimal` - Bare minimum setup
- `standardFloating` - Professional floating widget (⭐ Recommended)
- `standardInline` - Phone in page layout
- `contactCenter` - Contact center optimized
- `enterprise` - Full-featured with security
- `healthcare` - HIPAA-compliant
- `mobileResponsive` - Mobile-optimized
- `development` - Debug-enabled for testing
- `saas()` - Multi-tenant SaaS
- `complete` - Reference with all options

---

### 3️⃣ Validate Configuration

**Before mounting, validate your config:**

```javascript
const config = PhoneConfigProfiles.standardFloating;
const validation = validateConfig(config);

if (validation.valid) {
    var phone = BrowserPhone.mount(config);
} else {
    console.error('Invalid config:', validation.errors);
}
```

---

### 4️⃣ Run Automated Tests

**Test the library:**
```bash
# In your browser:
open examples/test-suite.html

# Then click:
- "Run All Tests" - Full test suite (30+ tests)
- "Basic Tests" - Check library is loaded
- "Config Tests" - Validate profiles
- "API Tests" - Check API methods
```

---

## 📖 Usage Examples

### Example 1: Simple Floating Widget

```html
<script src="lib/browser-phone.js"></script>
<script src="examples/config-profiles.js"></script>

<script>
  var phone = BrowserPhone.mount(PhoneConfigProfiles.standardFloating);
</script>
```

**Result:** Floating phone button in bottom-right corner

---

### Example 2: Inline Embedding in Container

```html
<div id="phone-widget"></div>

<script src="lib/browser-phone.js"></script>
<script src="examples/config-profiles.js"></script>

<script>
  var phone = BrowserPhone.mount(PhoneConfigProfiles.standardInline);
</script>
```

**Result:** Phone embedded in the container

---

### Example 3: Contact Center Setup

```javascript
var phone = BrowserPhone.mount(PhoneConfigProfiles.contactCenter);

// Control via API
phone.expand();
phone.setStatus(true, 'Available');

// Listen to events
phone.onStatusChange = function(status) {
    updateDashboard(status.registered);
};
```

**Result:** Full-featured contact center phone

---

### Example 4: Custom Configuration

```javascript
// Start with a profile
var config = PhoneConfigProfiles.standardFloating;

// Customize it
config.width = '400px';
config.height = '600px';
config.config.Language = 'es';
config.config.wssServer = 'sip.mycompany.com';
config.config.WebSocketPort = 5066;

// Validate and mount
var validation = validateConfig(config);
if (validation.valid) {
    var phone = BrowserPhone.mount(config);
}
```

---

### Example 5: Event Handling

```javascript
var phone = BrowserPhone.mount({
    phoneUrl: 'phone/index.html',
    floating: true,
    
    // Status changes (registration)
    onStatusChange: function(status) {
        console.log('Online:', status.registered);
        console.log('Status:', status.text);
        
        // Update UI
        if (status.registered) {
            showAvailableIndicator();
        } else {
            showOfflineIndicator();
        }
    },
    
    // Call events
    onCallEvent: function(event) {
        switch(event.phase) {
            case 'incoming':
                console.log('Call from:', event.buddyId);
                phone.expand(); // Auto-show widget
                playRingtone();
                break;
            case 'answered':
                console.log('Call answered');
                startCallTimer();
                break;
            case 'ended':
                console.log('Call ended:', event.reasonText);
                stopCallTimer();
                break;
        }
    }
});
```

---

### Example 6: Multi-Tenant SaaS

```javascript
// Configuration function for each tenant
function getTenantPhone(tenantId) {
    const config = PhoneConfigProfiles.saas(tenantId, {
        companyName: 'Acme Corp',
        sipServer: 'sip.acme.example.com',
        language: 'en',
        enableRecording: true,
        accentColor: '#667eea'
    });
    
    return BrowserPhone.mount(config);
}

// Use for each tenant
var tenantPhone = getTenantPhone('tenant-123');
```

---

## 🎯 Configuration Categories

### Server Settings
```javascript
config: {
    WebSocketPort: 5066,              // SIP server port
    wssServer: 'sip.example.com',     // SIP server domain
    ServerPath: 'ws',                 // WebSocket path
    UseWebSockets: true               // Enable WebSocket
}
```

### Security
```javascript
config: {
    UseDTLSMediaEncryption: true,     // Encrypt media
    RequireSIPAuthentication: true,   // Require auth
    DisallowAnonymousCalls: false     // Block anonymous
}
```

### Features
```javascript
config: {
    EnableVideoCall: true,            // Video support
    EnableScreenShare: true,          // Screen sharing
    EnableCallTransfer: true,         // Call transfer
    EnableConference: true,           // 3-way conference
    EnableRecordAllCalls: true,       // Recording
    EnableSIPMessaging: true          // Text messaging
}
```

### UI & Appearance
```javascript
config: {
    HideSettingsButton: false,        // Hide settings
    DarkMode: 'auto',                 // Theme
    AccentColor: '#667eea',           // Primary color
    Language: 'en'                    // Language
}
```

---

## 🧪 Testing

### Run Automated Test Suite

Open `test-suite.html` in your browser and click test buttons:

**Basic Functionality Tests** (5 tests)
- Library loading
- Method availability
- Version info

**Configuration Tests** (8 tests)
- Profile validation
- Config merging
- Helper functions

**API Tests** (5 tests)
- Constants availability
- Utility functions
- Status indicators

**Mount Tests** (3 tests)
- Configuration validation
- Mode-specific requirements

**Callback Tests** (3 tests)
- Event callback acceptance
- Parameter validation

---

## 🔧 Helper Functions

### validateConfig()
```javascript
const validation = validateConfig(config);
if (!validation.valid) {
    console.error(validation.errors);
}
```

### mergeConfig()
```javascript
const merged = mergeConfig(baseConfig, {
    width: '400px',
    config: { Language: 'es' }
});
```

### createCustomConfig()
```javascript
const custom = createCustomConfig({
    floating: true,
    width: '350px'
});
```

---

## 📚 API Reference

### Mount Options
```javascript
BrowserPhone.mount({
    phoneUrl: 'phone/index.html',     // Required
    floating: true,                   // true/false
    container: '#phone-div',          // For inline mode
    width: '300px',                   // Default: 250px
    height: '500px',                  // Default: 425px
    title: 'Browser Phone',           // Accessibility
    showStatus: true,                 // Show indicator
    startCollapsed: true,             // Floating only
    expandOnIncomingCall: true,       // Auto-expand
    onStatusChange: function() {},    // Callback
    onCallEvent: function() {},       // Callback
    config: {}                        // Phone config
})
```

### Instance Methods
```javascript
phone.expand()              // Show widget
phone.collapse()            // Hide widget
phone.toggle()              // Toggle visibility
phone.setStatus(online, text)
phone.isCollapsed()         // Check state
phone.destroy()             // Remove & cleanup
```

---

## 💡 Best Practices

1. **Always validate** before mounting
   ```javascript
   const validation = validateConfig(config);
   if (!validation.valid) throw new Error(validation.errors[0]);
   ```

2. **Use profiles** as starting points
   ```javascript
   const config = mergeConfig(PhoneConfigProfiles.standard, customOverrides);
   ```

3. **Handle errors** gracefully
   ```javascript
   try {
       var phone = BrowserPhone.mount(config);
   } catch(e) {
       console.error('Mount failed:', e);
   }
   ```

4. **Use callbacks** for integration
   ```javascript
   onStatusChange: function(status) { /* update UI */ }
   onCallEvent: function(event) { /* handle call */ }
   ```

5. **Secure credentials**
   - Never hardcode passwords in client code
   - Use provisioning endpoints to deliver credentials
   - Use HTTPS for all connections

6. **Test configurations** before production
   ```javascript
   // Run test suite first
   open examples/test-suite.html
   
   // Then test with your SIP server
   // Monitor browser console for errors
   ```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Phone won't connect | Check WebSocket port, SIP server domain, and CORS headers |
| Events not firing | Verify callback functions are defined and don't throw errors |
| Configuration errors | Run validateConfig() to find issues |
| Slow performance | Check browser console for errors, test with lighter profiles |
| CORS errors | Configure CORS headers on SIP server or use proxy |

---

## 📋 Checklist for Production

- [ ] Review all configuration options in `complete` profile
- [ ] Choose appropriate profile for your use case
- [ ] Validate configuration with validateConfig()
- [ ] Test with your SIP server
- [ ] Implement error handling
- [ ] Set up proper logging and monitoring
- [ ] Test in target browsers
- [ ] Configure CORS headers
- [ ] Use HTTPS for all connections
- [ ] Implement event callbacks for integration
- [ ] Run test suite to verify functionality
- [ ] Deploy minified version of library
- [ ] Monitor production for errors

---

## 🔗 Related Documentation

| Document | Purpose |
|----------|---------|
| `lib/LIBRARY_API.md` | Complete API reference |
| `lib/README.md` | Library usage guide |
| `lib/package.json` | NPM package info |
| `CLEANUP_GUIDE.md` | Optional code cleanup |
| `REFACTORING_SUMMARY.md` | What was refactored |
| `FILE_REFERENCE.md` | File structure guide |

---

## 📦 File Structure

```
Browser-Phone/
├── examples/                    # ← YOU ARE HERE
│   ├── demo.html               # Interactive demo
│   ├── config-profiles.js      # Config profiles
│   ├── test-suite.html         # Test framework
│   └── README.md               # Guide
│
├── lib/
│   ├── browser-phone.js        # Main library
│   ├── LIBRARY_API.md          # API documentation
│   └── package.json            # NPM metadata
│
├── Phone/
│   ├── phone.js                # Phone application
│   ├── phone.css               # Styling
│   └── ...
│
└── [Documentation files]
```

---

## 🎓 Learning Path

1. **Start with demo.html**
   - See all features in action
   - Click controls to test
   - Read code examples

2. **Learn config profiles**
   - See 10 different configurations
   - Understand use cases
   - Learn best practices

3. **Run test suite**
   - Validate library functionality
   - Understand API surface
   - Test in your environment

4. **Read full documentation**
   - `lib/LIBRARY_API.md` for complete reference
   - `examples/README.md` for detailed guides
   - Code comments for implementation details

5. **Build your project**
   - Use appropriate profile
   - Customize as needed
   - Test thoroughly

---

## 🤝 Contributing

To improve these examples:

1. Test with different SIP servers
2. Add new use case profiles
3. Expand test coverage
4. Improve documentation
5. Report issues and suggestions

---

## 📞 Support

- **Questions?** See documentation links above
- **Issues?** Check troubleshooting section
- **Need help?** Review example code patterns
- **Bug reports?** Check test suite for issues

---

## 📄 License

GNU Affero General Public License v3.0

---

**Last Updated:** March 19, 2026  
**Library Version:** 1.0.0  
**App Version:** 0.3.34
