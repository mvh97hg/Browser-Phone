/**
 * Browser Phone Library - Configuration Profiles
 * 
 * Predefined configuration profiles for common deployment scenarios.
 * Use these as templates for your own configurations.
 * 
 * @version 1.0.0
 * @license GNU Affero General Public License v3.0
 */

const PhoneConfigProfiles = {

    /**
     * Minimal Configuration
     * Bare minimum settings for a basic phone widget
     */
    minimal: {
        phoneUrl: 'phone/index.html',
        floating: true,
        mountOptions: {
            title: 'Phone',
            showStatus: true
        },
        config: {
            Language: 'en'
        }
    },

    /**
     * Standard Floating Widget
     * Professional floating widget for web applications
     */
    standardFloating: {
        phoneUrl: 'phone/index.html',
        floating: true,
        width: '300px',
        height: '500px',
        startCollapsed: true,
        expandOnIncomingCall: true,
        title: 'Browser Phone',
        showStatus: true,
        config: {
            Language: 'en',
            WebSocketPort: 5066,
            wssServer: 'sip.example.com',
            ServerPath: 'ws',
            UseWebSockets: true,
            AuthenticationPassword: '',
            AutoAnswerIncomingCalls: false,
            SessionTimerExpires: 120
        }
    },

    /**
     * Standard Inline Embedding
     * Phone embedded directly in page layout
     */
    standardInline: {
        phoneUrl: 'phone/index.html',
        floating: false,
        container: '#phone-container',
        width: '400px',
        height: '600px',
        showStatus: true,
        title: 'Browser Phone',
        config: {
            Language: 'en',
            WebSocketPort: 5066,
            wssServer: 'sip.example.com',
            ServerPath: 'ws',
            UseWebSockets: true
        }
    },

    /**
     * Contact Center Configuration
     * Configuration optimized for contact center/call center environments
     */
    contactCenter: {
        phoneUrl: 'phone/index.html',
        floating: false,
        container: '#phone-panel',
        width: '100%',
        height: '800px',
        showStatus: true,
        title: 'Contact Center Phone',
        config: {
            Language: 'en',
            WebSocketPort: 5066,
            wssServer: 'sip.company.com',
            ServerPath: 'ws',
            UseWebSockets: true,
            
            // Enable all features for contact center
            EnableRecordAllCalls: true,
            EnableScreenShare: true,
            EnableCallTransfer: true,
            EnableConference: true,
            EnableCallRecording: true,
            
            // Behavior settings
            AutoAnswerIncomingCalls: false,
            CallHistoryLines: 100,
            SessionTimerExpires: 300,
            
            // UI customization
            HideSettingsButton: false,
            ContactRowClickMode: 'call'
        }
    },

    /**
     * Enterprise Configuration
     * Full-featured enterprise deployment with security
     */
    enterprise: {
        phoneUrl: 'phone/index.html',
        floating: false,
        container: '#phone-widget',
        width: '450px',
        height: '700px',
        title: 'Enterprise Phone System',
        showStatus: true,
        expandOnIncomingCall: true,
        config: {
            Language: 'en',
            
            // Server settings with security
            WebSocketPort: 5066,
            wssServer: 'sip.enterprise.com',
            ServerPath: 'ws',
            UseWebSockets: true,
            UseDTLSMediaEncryption: true,
            
            // Fail-safe settings
            TransportReconnectionAttempts: 999,
            TransportReconnectionTimeout: 3000,
            TransportConnectionTimeout: 15000,
            
            // Feature enablement
            EnableRecordAllCalls: true,
            EnableScreenShare: true,
            EnableCallTransfer: true,
            EnableConference: true,
            EnableVideoCall: true,
            EnableCallRecording: true,
            EnableSIPMessaging: true,
            
            // Default behaviors
            AutoAnswerIncomingCalls: false,
            DefaultCallRecording: 'ask',
            SessionTimerExpires: 300,
            RegisterExpires: 600,
            
            // UI settings
            HideSettingsButton: true,
            HideRecordAllCallsButton: false,
            ContactRowClickMode: 'call',
            
            // Security/Compliance
            DisallowAnonymousCalls: true,
            RequireSIPAuthentication: true
        }
    },

    /**
     * Healthcare Configuration
     * HIPAA-compliant configuration for healthcare environments
     */
    healthcare: {
        phoneUrl: 'phone/index.html',
        floating: false,
        container: '#healthcare-phone',
        width: '400px',
        height: '600px',
        title: 'Medical Phone System',
        showStatus: true,
        config: {
            Language: 'en',
            
            // Secure connection required
            WebSocketPort: 5066,
            wssServer: 'sip.healthcare.provider.com',
            ServerPath: 'ws',
            UseWebSockets: true,
            UseDTLSMediaEncryption: true,
            
            // Feature enablement
            EnableRecordAllCalls: true,
            EnableCallRecording: true,
            EnableVideoCall: false,  // May disable for compliance
            EnableScreenShare: true,
            EnableCallTransfer: true,
            
            // Compliance settings
            DefaultCallRecording: 'always',  // Always record
            CallHistoryLines: 200,
            SessionTimerExpires: 300,
            
            // UI restrictions for compliance
            HideSettingsButton: false,
            HideRecordAllCallsButton: true,
            ContactRowClickMode: 'call'
        }
    },

    /**
     * Mobile/Responsive Configuration
     * Optimized for mobile and responsive web applications
     */
    mobileResponsive: {
        phoneUrl: 'phone/index.html',
        floating: true,
        width: '100vw',
        height: '100vh',
        startCollapsed: false,
        title: 'Mobile Phone',
        config: {
            Language: 'en',
            WebSocketPort: 5066,
            wssServer: 'sip.example.com',
            ServerPath: 'ws',
            UseWebSockets: true,
            
            // Mobile optimizations
            EnableVideoCall: true,
            EnableScreenShare: false,
            SessionTimerExpires: 180,
            
            // Responsive settings
            HideSettingsButton: true,
            CompactMode: true
        }
    },

    /**
     * Development/Testing Configuration
     * Settings for development and testing environments
     */
    development: {
        phoneUrl: 'phone/index.html',
        floating: true,
        width: '350px',
        height: '550px',
        title: 'Dev Phone',
        config: {
            Language: 'en',
            WebSocketPort: 5066,
            wssServer: 'localhost',
            ServerPath: 'ws',
            UseWebSockets: true,
            
            // Enable all features for testing
            EnableRecordAllCalls: true,
            EnableVideoCall: true,
            EnableScreenShare: true,
            EnableCallTransfer: true,
            EnableConference: true,
            EnableCallRecording: true,
            
            // Debug settings
            HideSettingsButton: false,
            ShowDebugConsole: true,
            LogLevel: 'debug'
        }
    },

    /**
     * Multi-Tenant SaaS Configuration
     * For SaaS applications serving multiple customers
     */
    saas: function(tenantId, tenantConfig) {
        return {
            phoneUrl: 'phone/index.html',
            floating: true,
            width: '320px',
            height: '520px',
            startCollapsed: true,
            expandOnIncomingCall: true,
            title: tenantConfig.companyName + ' Phone',
            config: {
                Language: tenantConfig.language || 'en',
                WebSocketPort: tenantConfig.port || 5066,
                wssServer: tenantConfig.sipServer,
                ServerPath: 'ws',
                UseWebSockets: true,
                
                // Tenant-specific settings
                TenantID: tenantId,
                CompanyName: tenantConfig.companyName,
                
                // Feature enablement per tenant
                EnableRecordAllCalls: tenantConfig.enableRecording || false,
                EnableVideoCall: tenantConfig.enableVideo || true,
                EnableScreenShare: tenantConfig.enableScreenShare || false,
                
                // Branding
                AccentColor: tenantConfig.accentColor || '#667eea',
                LogoURL: tenantConfig.logoUrl,
                
                SessionTimerExpires: 300
            }
        };
    },

    /**
     * Advanced Custom Configuration
     * Complete configuration with all possible options
     */
    complete: {
        // Mounting options
        phoneUrl: 'phone/index.html',
        floating: true,
        container: null,
        width: '320px',
        height: '520px',
        title: 'Browser Phone',
        
        // Widget behavior
        showStatus: true,
        startCollapsed: true,
        expandOnIncomingCall: true,
        
        // Event callbacks
        onStatusChange: function(status) {
            console.log('Status changed:', status);
            // Handle status updates
        },
        
        onCallEvent: function(event) {
            console.log('Call event:', event);
            switch (event.phase) {
                case 'incoming':
                    console.log('Incoming call from:', event.buddyId);
                    break;
                case 'answered':
                    console.log('Call answered');
                    break;
                case 'ended':
                    console.log('Call ended:', event.reasonText);
                    break;
            }
        },
        
        // Phone application configuration
        config: {
            // Language & Localization
            Language: 'en',
            
            // Server connection
            WebSocketPort: 5066,
            wssServer: 'sip.example.com',
            ServerPath: 'ws',
            UseWebSockets: true,
            
            // Security
            UseDTLSMediaEncryption: true,
            RequireSIPAuthentication: true,
            DisallowAnonymousCalls: false,
            
            // Transport settings
            TransportConnectionTimeout: 15000,
            TransportReconnectionTimeout: 3000,
            TransportReconnectionAttempts: 999,
            KeepAliveInterval: 30000,
            
            // Session management
            SessionTimerExpires: 120,
            RegisterExpires: 600,
            
            // Feature flags
            EnableVideoCall: true,
            EnableScreenShare: true,
            EnableCallTransfer: true,
            EnableConference: true,
            EnableRecordAllCalls: true,
            EnableCallRecording: true,
            EnableSIPMessaging: true,
            EnableXMPPMessaging: false,
            EnableSendFiles: false,
            EnableSendImages: false,
            EnableAudioRecording: false,
            EnableVideoRecording: false,
            EnableSms: false,
            EnableFax: false,
            EnableEmail: false,
            
            // Behavior
            AutoAnswerIncomingCalls: false,
            DefaultCallRecording: 'ask',  // 'ask', 'always', 'never'
            CallHistoryLines: 100,
            ContactRowClickMode: 'call',  // 'call' or 'edit'
            
            // UI customization
            HideSettingsButton: false,
            HideRecordAllCallsButton: false,
            CompactMode: false,
            DarkMode: 'auto',  // 'auto', 'light', 'dark'
            Theme: 'default',
            AccentColor: '#667eea',
            
            // Advanced settings
            BandwidthSettings: {
                VideoBandwidth: 'default',  // 'low', 'medium', 'high', 'default'
                AudioBandwidth: 'default'
            },
            
            LogLevel: 'info',  // 'debug', 'info', 'warn', 'error'
            ShowDebugConsole: false
        }
    }
};

/**
 * Helper function to merge configurations
 * 
 * @param {Object} baseConfig - Base configuration
 * @param {Object} overrides - Settings to override
 * @returns {Object} Merged configuration
 */
function mergeConfig(baseConfig, overrides) {
    return {
        ...baseConfig,
        ...overrides,
        config: {
            ...baseConfig.config,
            ...(overrides.config || {})
        }
    };
}

/**
 * Helper function to validate configuration
 * 
 * @param {Object} config - Configuration to validate
 * @returns {Object} { valid: boolean, errors: [] }
 */
function validateConfig(config) {
    const errors = [];
    
    if (!config.phoneUrl) {
        errors.push('phoneUrl is required');
    }
    
    if (config.floating === false && !config.container) {
        errors.push('container is required when floating is false');
    }
    
    if (config.config && config.config.wssServer && !config.config.WebSocketPort) {
        errors.push('WebSocketPort should be specified if wssServer is set');
    }
    
    return {
        valid: errors.length === 0,
        errors: errors
    };
}

/**
 * Helper function to create custom configuration
 * 
 * @param {Object} options - Custom options
 * @returns {Object} Configuration object
 */
function createCustomConfig(options) {
    const config = PhoneConfigProfiles.complete;
    return mergeConfig(config, options);
}

// ============================================================================
// EXAMPLE USAGE
// ============================================================================
/*

// 1. Use a predefined profile
const phone1 = BrowserPhone.mount(PhoneConfigProfiles.standardFloating);

// 2. Use a predefined profile with overrides
const customConfig = mergeConfig(PhoneConfigProfiles.standardFloating, {
    width: '400px',
    height: '600px'
});
const phone2 = BrowserPhone.mount(customConfig);

// 3. Use SaaS multi-tenant configuration
const tenantPhone = BrowserPhone.mount(
    PhoneConfigProfiles.saas('tenant-123', {
        companyName: 'Acme Corp',
        sipServer: 'sip.acme.example.com',
        language: 'es',
        enableRecording: true
    })
);

// 4. Validate configuration before use
const config = PhoneConfigProfiles.enterprise;
const validation = validateConfig(config);
if (validation.valid) {
    const phone = BrowserPhone.mount(config);
} else {
    console.error('Invalid configuration:', validation.errors);
}

*/
