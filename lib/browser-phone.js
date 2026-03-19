/**
 * ============================================================================
 *                        Browser Phone Library
 * ============================================================================
 * 
 * A fully-featured WebRTC SIP phone library for embedding in web applications
 * Provides both standalone phone and embedded widget mounting capabilities
 * 
 * @license GNU Affero General Public License v3.0
 * @copyright 2020-2026 Conrad de Wet & Contributors
 * @version 0.3.34
 * @repository https://github.com/mvh97hg/Browser-Phone
 * 
 * ============================================================================
 */

(function(global, factory) {
    'use strict';

    // Universal Module Definition (UMD) pattern
    if (typeof module === 'object' && typeof module.exports === 'object') {
        // Node.js / CommonJS
        module.exports = factory(global);
    } else if (typeof define === 'function' && define.amd) {
        // AMD (Require.js)
        define([], function() { return factory(global); });
    } else {
        // Browser globals
        global.BrowserPhone = factory(global);
    }
}(typeof window !== 'undefined' ? window : global, function(global) {
    'use strict';

    // ========================================================================
    // VERSION & CONSTANTS
    // ========================================================================
    
    var VERSION = '0.3.34';
    var LIBRARY_VERSION = '1.0.0';
    
    var PHONE_MODES = {
        STANDALONE: 'standalone',
        EMBEDDED: 'embed',
        FLOATING: 'floating',
        INLINE: 'inline'
    };

    var STATUS_COLORS = {
        ONLINE: '#22c55e',
        OFFLINE: '#9ca3af',
        CONNECTING: '#f59e0b'
    };

    /**
     * Check if embedded UI data URI is available
     * This will be populated by the build process when concatenating embedded-ui-data.js
     * @type {string|null}
     */
    var EMBEDDED_PHONE_UI_DATA_URI = (typeof __BrowserPhoneEmbeddedUI !== 'undefined') ? __BrowserPhoneEmbeddedUI : null;

    // ========================================================================
    // UTILITY FUNCTIONS
    // ========================================================================

    /**
     * Safely clone an object using JSON serialization
     * @param {*} obj - Object to clone
     * @returns {*} Cloned object or empty object if cloning fails
     */
    function safeClone(obj) {
        try {
            return JSON.parse(JSON.stringify(obj || {}));
        } catch (e) {
            console.warn('BrowserPhone: Failed to clone object', e);
            return {};
        }
    }

    /**
     * Create a status indicator dot element
     * @param {string} [color] - CSS color value
     * @returns {HTMLElement} Status dot element
     */
    function createStatusDot(color) {
        var dot = document.createElement('span');
        dot.style.cssText = 'width:10px;height:10px;border-radius:50%;background:' + 
                           (color || STATUS_COLORS.OFFLINE) + 
                           ';display:inline-block;';
        return dot;
    }

    /**
     * Build iframe URL with encoded configuration
     * @param {string} baseUrl - Base URL to the phone application
     * @param {Object} config - Configuration object
     * @param {string} [mode] - Phone mode (embed/floating/inline)
     * @returns {string} URL with encoded configuration
     */
    function buildIframeUrl(baseUrl, config, mode) {
        // Check if embedded UI should be used
        var isEmbeddedRequest = !baseUrl || baseUrl === 'embedded' || baseUrl === 'phone/index.html';
        var useEmbeddedUI = isEmbeddedRequest && EMBEDDED_PHONE_UI_DATA_URI;
        var urlToUse = useEmbeddedUI ? EMBEDDED_PHONE_UI_DATA_URI : baseUrl;

        var cfg = safeClone(config);
        cfg.AppMode = mode || PHONE_MODES.EMBEDDED;
        if (cfg.Language === undefined) cfg.Language = 'en';
        if (cfg.welcomeScreen === undefined) cfg.welcomeScreen = '';
        cfg.HideSettingsButton = true;
        cfg.HideRecordAllCallsButton = true;
        if (cfg.ContactRowClickMode === undefined) cfg.ContactRowClickMode = 'call';
        
        var encoded = encodeURIComponent(JSON.stringify(cfg));
        
        // For data URIs, use hash fragment (#) instead of query params (?)
        // because data URIs don't support query parameters
        var separator = useEmbeddedUI ? '#' : '?';
        if (!useEmbeddedUI && urlToUse.indexOf('?') > -1) {
            separator = '&';
        }
        
        return urlToUse + separator + 'bpConfig=' + encoded;
    }

    /**
     * Apply status to UI elements
     * @param {Object} statusRefs - References to status UI elements
     * @param {Object} payload - Status payload { registered: boolean, text: string }
     */
    function applyStatus(statusRefs, payload) {
        var online = !!(payload && payload.registered);
        var text = (payload && payload.text) ? payload.text : (online ? 'Online' : 'Offline');
        var color = online ? STATUS_COLORS.ONLINE : STATUS_COLORS.OFFLINE;

        if (statusRefs.launcherDot) statusRefs.launcherDot.style.background = color;
        if (statusRefs.headerDot) statusRefs.headerDot.style.background = color;
        if (statusRefs.headerText) statusRefs.headerText.textContent = text;
    }

    /**
     * Normalize makeCall arguments for backwards/overload support.
     *
     * Supported signatures:
     *  - makeCall(number)
     *  - makeCall(number, extraHeaders)
     *  - makeCall(number, extraHeaders, callType)
     *  - makeCall(number, options)
     *
     * @param {Array<string>|Object|string|null} extraHeadersOrOptions
     * @param {string} [callType]
     * @returns {{callType: string, callerName: string|null, extraHeaders: Array<string>|null, autoExpand: boolean}}
     */
    function normalizeMakeCallArgs(extraHeadersOrOptions, callType) {
        var normalized = {
            callType: 'audio',
            callerName: null,
            extraHeaders: null,
            autoExpand: true
        };

        if (Array.isArray(extraHeadersOrOptions)) {
            normalized.extraHeaders = extraHeadersOrOptions;
            normalized.callType = callType || 'audio';
            return normalized;
        }

        if (typeof extraHeadersOrOptions === 'string') {
            normalized.callType = extraHeadersOrOptions || 'audio';
            return normalized;
        }

        if (extraHeadersOrOptions && typeof extraHeadersOrOptions === 'object') {
            normalized.callType = extraHeadersOrOptions.callType || 'audio';
            normalized.callerName = extraHeadersOrOptions.callerName || null;
            normalized.extraHeaders = extraHeadersOrOptions.extraHeaders || null;
            normalized.autoExpand = (extraHeadersOrOptions.autoExpand !== false);
            return normalized;
        }

        return normalized;
    }

    // ========================================================================
    // MOUNT CONFIGURATION BUILDER
    // ========================================================================

    /**
     * Build complete mount configuration with defaults
     * @param {Object} options - User-provided options
     * @returns {Object} Complete configuration object
     */
    function normalizeMountConfig(options) {
        var opts = options || {};
        return {
            phoneUrl: opts.phoneUrl || 'phone/index.html',
            config: safeClone(opts.config || {}),
            width: opts.width || '250px',
            height: opts.height || '425px',
            floating: (opts.floating !== undefined) ? !!opts.floating : !opts.container,
            container: opts.container || null,
            title: opts.title || 'Browser Phone',
            showStatus: opts.showStatus !== false,
            startCollapsed: opts.startCollapsed !== false,
            expandOnIncomingCall: opts.expandOnIncomingCall !== false,
            onStatusChange: opts.onStatusChange || null,
            onCallEvent: opts.onCallEvent || null,
            soundUrl: opts.soundUrl || null,
            autoConnect: opts.autoConnect !== false,
            userAgent: opts.userAgent || null
        };
    }

    // ========================================================================
    // MOUNT IMPLEMENTATIONS
    // ========================================================================

    /**
     * Mount phone in inline mode (embedded in existing container)
     * @param {HTMLElement} container - Container to mount into
     * @param {Object} mountConfig - Mount configuration
     * @returns {Object} Mount instance with control methods
     */
    function mountInline(container, mountConfig) {
        if (!container) {
            throw new Error('BrowserPhone.mount: container element not found');
        }

        var root = document.createElement('div');
        root.className = 'bp-embed-root';
        root.style.cssText = 'display:flex;flex-direction:column;align-items:flex-start;';

        var statusWrap = document.createElement('div');
        statusWrap.style.cssText = 'display:flex;align-items:center;gap:8px;font:600 12px/1.2 Roboto,Arial,sans-serif;color:#1a1a1a;margin-bottom:8px;';
        
        var statusDot = createStatusDot();
        var statusText = document.createElement('span');
        statusText.textContent = 'Offline';
        
        statusWrap.appendChild(statusDot);
        statusWrap.appendChild(statusText);
        
        if (mountConfig.showStatus !== false) {
            root.appendChild(statusWrap);
        }

        var frame = document.createElement('iframe');
        frame.className = 'bp-embed-frame';
        frame.src = buildIframeUrl(mountConfig.phoneUrl, mountConfig.config, PHONE_MODES.EMBEDDED);
        frame.style.cssText = 'width:' + mountConfig.width + ';height:' + mountConfig.height + ';border:0;display:block;';
        frame.setAttribute('allow', 'microphone; camera; autoplay');
        frame.setAttribute('title', mountConfig.title);
        frame.setAttribute('sandbox', 'allow-same-origin allow-scripts allow-forms allow-popups allow-presentation');
        
        root.appendChild(frame);
        container.innerHTML = '';
        container.appendChild(root);

        return {
            root: root,
            frame: frame,
            statusRefs: {
                launcherDot: null,
                headerDot: statusDot,
                headerText: statusText
            },
            expand: function() { /* No-op for inline */ },
            collapse: function() { /* No-op for inline */ },
            isCollapsed: function() { return false; }
        };
    }

    /**
     * Mount phone in floating widget mode
     * @param {Object} mountConfig - Mount configuration
     * @returns {Object} Mount instance with control methods
     */
    function mountFloating(mountConfig) {
        var root = document.createElement('div');
        root.className = 'bp-float-root';
        root.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483000;font-family:Roboto,Arial,sans-serif;display:flex;align-items:flex-end;gap:10px;';

        var launcher = document.createElement('button');
        launcher.type = 'button';
        launcher.className = 'bp-float-launcher';
        launcher.style.cssText = 'width:56px;height:56px;border:none;border-radius:50%;cursor:pointer;background:#1f6feb;color:#fff;box-shadow:0 10px 24px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;position:relative;';
        launcher.setAttribute('aria-label', 'Toggle phone widget');
        launcher.innerHTML = '<span style="font-size:22px;line-height:1">☎</span>';

        var launcherDot = createStatusDot();
        launcherDot.style.cssText += 'position:absolute;right:6px;bottom:6px;border:2px solid #fff;';
        launcher.appendChild(launcherDot);

        var panel = document.createElement('div');
        panel.className = 'bp-float-panel';
        panel.style.cssText = 'width:' + mountConfig.width + ';height:' + mountConfig.height + ';background:#fff;border:1px solid #d1d5db;border-radius:14px;box-shadow:0 16px 36px rgba(0,0,0,.28);overflow:hidden;display:none;';

        var frame = document.createElement('iframe');
        frame.className = 'bp-embed-frame';
        frame.src = buildIframeUrl(mountConfig.phoneUrl, mountConfig.config, PHONE_MODES.FLOATING);
        frame.style.cssText = 'width:100%;height:100%;border:0;display:block;';
        frame.setAttribute('allow', 'microphone; camera; autoplay');
        frame.setAttribute('title', mountConfig.title);
        frame.setAttribute('sandbox', 'allow-same-origin allow-scripts allow-forms allow-popups allow-presentation');

        panel.appendChild(frame);
        root.appendChild(panel);
        root.appendChild(launcher);
        document.body.appendChild(root);

        var collapsed = (mountConfig.startCollapsed !== false);
        
        function sync() {
            panel.style.display = collapsed ? 'none' : 'block';
            launcher.style.display = 'flex';
        }
        
        function expand() {
            collapsed = false;
            sync();
        }
        
        function collapse() {
            collapsed = true;
            sync();
        }

        launcher.addEventListener('click', function() {
            if (collapsed) expand();
            else collapse();
        });
        
        sync();

        return {
            root: root,
            frame: frame,
            statusRefs: {
                launcherDot: launcherDot,
                headerDot: null,
                headerText: null
            },
            expand: expand,
            collapse: collapse,
            isCollapsed: function() { return collapsed; }
        };
    }

    // ========================================================================
    // PUBLIC API - EMBED MODULE
    // ========================================================================

    /**
     * Mount the Browser Phone application
     * 
     * @param {Object} options - Mount options
     * @param {string} [options.phoneUrl='index.html'] - URL to phone application
     * @param {Object} [options.config={}] - Phone configuration object
     * @param {string|HTMLElement} [options.container] - Container for inline mount
     * @param {boolean} [options.floating=true] - Use floating widget (default if no container)
     * @param {string} [options.width='250px'] - Frame width
     * @param {string} [options.height='425px'] - Frame height
     * @param {string} [options.title='Browser Phone'] - Frame title
     * @param {boolean} [options.showStatus=true] - Show status indicator
     * @param {boolean} [options.startCollapsed=true] - Start floating widget collapsed
     * @param {boolean} [options.expandOnIncomingCall=true] - Auto-expand on incoming call
     * @param {Function} [options.onStatusChange] - Callback for status changes
     * @param {Function} [options.onCallEvent] - Callback for call events
     * 
     * @returns {Object} Mount instance with control methods:
     *   - iframe: The iframe element
     *   - expand(): Expand floating widget
     *   - collapse(): Collapse floating widget
     *   - toggle(): Toggle floating widget visibility
     *   - destroy(): Unmount the phone
     *   - setStatus(online, text): Update status indicator
     * 
     * @throws {Error} If container element not found (inline mode)
     * 
     * @example
     * // Floating widget
     * var phone = BrowserPhone.mount({
     *     phoneUrl: '/phone/index.html',
     *     config: { Language: 'en' }
     * });
     * 
     * @example
     * // Inline embedding
     * var phone = BrowserPhone.mount({
     *     container: '#phone-container',
     *     phoneUrl: '/phone/index.html',
     *     width: '400px',
     *     height: '600px'
     * });
     */
    var activeMountedInstance = null;

    function mount(options) {
        var config = normalizeMountConfig(options);
        var mountObj;

        try {
            if (config.floating) {
                mountObj = mountFloating(config);
            } else {
                var container = (typeof config.container === 'string') 
                    ? document.querySelector(config.container) 
                    : config.container;
                mountObj = mountInline(container, config);
            }
        } catch (e) {
            console.error('BrowserPhone.mount failed:', e);
            throw e;
        }

        var messageHandler = null;
        
        function setupMessageListener() {
            if (messageHandler) return;
            
            messageHandler = function(event) {
                if (event.source !== mountObj.frame.contentWindow) return;
                var payload = event.data || {};

                // Handle status updates
                if (payload.type === 'browser-phone-status') {
                    applyStatus(mountObj.statusRefs, payload);
                    if (typeof config.onStatusChange === 'function') {
                        try {
                            config.onStatusChange(payload);
                        } catch (e) {
                            console.error('BrowserPhone: onStatusChange callback error:', e);
                        }
                    }
                    return;
                }

                // Handle call events
                if (payload.type === 'browser-phone-call') {
                    var callPayload = payload.payload || {};
                    
                    // Auto-expand on incoming call
                    if (callPayload.phase === 'incoming' && 
                        typeof mountObj.isCollapsed === 'function' && 
                        mountObj.isCollapsed() &&
                        config.expandOnIncomingCall !== false) {
                        if (typeof mountObj.expand === 'function') {
                            mountObj.expand();
                        }
                    }
                    
                    if (typeof config.onCallEvent === 'function') {
                        try {
                            config.onCallEvent(callPayload);
                        } catch (e) {
                            console.error('BrowserPhone: onCallEvent callback error:', e);
                        }
                    }
                }
            };

            window.addEventListener('message', messageHandler);
        }

        // Setup message listener on iframe load
        mountObj.frame.addEventListener('load', setupMessageListener);
        setupMessageListener();

        // Public API
        var instance = {
            version: VERSION,
            libraryVersion: LIBRARY_VERSION,
            
            /**
             * Programmatically initiate an outbound call from the embedded widget.
             * 
             * @param {string} numberToDial - The phone number to dial
             * @param {Array<string>|Object|string} [extraHeadersOrOptions] - Extra SIP headers array,
             *        call type string, or full options object.
             * @param {string} [callType='audio'] - Call type when second arg is headers array.
             * @returns {boolean} True if call was initiated, false otherwise
             * 
             * @example
             * // Simple audio call
             * phone.makeCall('5551234567');
             *
             * @example
             * // Audio call with SIP headers
             * phone.makeCall('5551234567', ['X-Ticket-ID: #12345', 'X-Agent: hungmv']);
             * 
             * @example
             * // Video call with headers
             * phone.makeCall('5551234567', ['X-Ticket-ID: #12345'], 'video');
             */
            makeCall: function(numberToDial, extraHeadersOrOptions, callType) {
                var callOptions = normalizeMakeCallArgs(extraHeadersOrOptions, callType);
                
                try {
                    // Validate number
                    if (!numberToDial || numberToDial.toString().trim() === '') {
                        console.warn('BrowserPhone.makeCall: No number to dial');
                        return false;
                    }
                    
                    // Post message to phone iframe to make the call
                    if (mountObj.frame && mountObj.frame.contentWindow) {
                        var callMessage = {
                            action: 'makeCall',
                            data: {
                                numberToDial: numberToDial.toString().trim(),
                                callType: callOptions.callType,
                                callerName: callOptions.callerName,
                                extraHeaders: callOptions.extraHeaders,
                                autoExpand: callOptions.autoExpand
                            }
                        };
                        
                        mountObj.frame.contentWindow.postMessage(callMessage, '*');
                        
                        // Auto-expand widget on floating mode
                        if (callOptions.autoExpand && config.floating && typeof mountObj.expand === 'function') {
                            setTimeout(function() { mountObj.expand(); }, 100);
                        }
                        
                        return true;
                    } else {
                        console.warn('BrowserPhone.makeCall: Phone iframe not available');
                        return false;
                    }
                } catch (e) {
                    console.error('BrowserPhone.makeCall failed:', e);
                    return false;
                }
            },

            /**
             * Backwards-compatible alias.
             */
            clickToCall: function(numberToDial, options) {
                return this.makeCall(numberToDial, options || {});
            },
            
            /**
             * Get the iframe element
             */
            get iframe() {
                return mountObj.frame;
            },

            /**
             * Expand floating widget or inline container
             */
            expand: function() {
                if (typeof mountObj.expand === 'function') {
                    mountObj.expand();
                }
            },

            /**
             * Collapse floating widget or inline container
             */
            collapse: function() {
                if (typeof mountObj.collapse === 'function') {
                    mountObj.collapse();
                }
            },

            /**
             * Toggle visibility of floating widget
             */
            toggle: function() {
                if (typeof mountObj.isCollapsed === 'function' && mountObj.isCollapsed()) {
                    if (typeof mountObj.expand === 'function') mountObj.expand();
                } else {
                    if (typeof mountObj.collapse === 'function') mountObj.collapse();
                }
            },

            /**
             * Unmount the phone and clean up
             */
            destroy: function() {
                if (messageHandler) {
                    window.removeEventListener('message', messageHandler);
                    messageHandler = null;
                }
                if (mountObj.root && mountObj.root.parentNode) {
                    mountObj.root.parentNode.removeChild(mountObj.root);
                }
                if (activeMountedInstance === instance) {
                    activeMountedInstance = null;
                }
            },

            /**
             * Update the status indicator
             * @param {boolean} online - Online status
             * @param {string} [text] - Status text to display
             */
            setStatus: function(online, text) {
                applyStatus(mountObj.statusRefs, {
                    registered: !!online,
                    text: text || (online ? 'Online' : 'Offline')
                });
            },

            /**
             * Check if widget is currently collapsed
             */
            isCollapsed: function() {
                if (typeof mountObj.isCollapsed === 'function') {
                    return mountObj.isCollapsed();
                }
                return false;
            }
        };

        activeMountedInstance = instance;
        return instance;
    }

    // ========================================================================
    // PUBLIC API - MAIN MODULE
    // ========================================================================

    var BrowserPhoneAPI = {
        // Version information
        VERSION: VERSION,
        LIBRARY_VERSION: LIBRARY_VERSION,
        
        // Constants
        PHONE_MODES: PHONE_MODES,
        STATUS_COLORS: STATUS_COLORS,

        // Main mounting function
        mount: mount,

        /**
         * Global makeCall helper using the latest mounted widget instance.
         * This enables usage like:
         *   var phone = BrowserPhone;
         *   phone.makeCall('123456789', ['X-Ticket-ID: #12345'], 'video');
         */
        makeCall: function(numberToDial, extraHeadersOrOptions, callType) {
            if (!activeMountedInstance || typeof activeMountedInstance.makeCall !== 'function') {
                console.warn('BrowserPhone.makeCall: No active mounted instance. Call BrowserPhone.mount(...) first.');
                return false;
            }
            return activeMountedInstance.makeCall(numberToDial, extraHeadersOrOptions, callType);
        },

        // Utility exports
        utils: {
            safeClone: safeClone,
            createStatusDot: createStatusDot,
            buildIframeUrl: buildIframeUrl,
            applyStatus: applyStatus,
            normalizeMountConfig: normalizeMountConfig
        },

        /**
         * Get library information
         */
        getInfo: function() {
            return {
                name: 'Browser Phone',
                version: VERSION,
                libraryVersion: LIBRARY_VERSION,
                description: 'WebRTC SIP phone library for web applications',
                repository: 'https://github.com/InnovateAsterisk/Browser-Phone',
                license: 'GNU Affero General Public License v3.0'
            };
        },

        /**
         * Initialize library (for future use with additional setup)
         */
        init: function(globalConfig) {
            if (globalConfig && typeof globalConfig === 'object') {
                if (globalConfig.debug) {
                    console.log('BrowserPhone initialized', BrowserPhoneAPI.getInfo());
                }
            }
            return BrowserPhoneAPI;
        }
    };

    // Backwards compatibility: expose BrowserPhoneEmbed
    BrowserPhoneAPI.BrowserPhoneEmbed = {
        mount: mount,
        makeCall: function(numberToDial, extraHeadersOrOptions, callType) {
            return BrowserPhoneAPI.makeCall(numberToDial, extraHeadersOrOptions, callType);
        }
    };

    return BrowserPhoneAPI;
}));
