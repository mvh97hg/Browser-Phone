(function(global){
    "use strict";

    function safeClone(obj){
        try {
            return JSON.parse(JSON.stringify(obj || {}));
        } catch(e){
            return {};
        }
    }

    function createStatusDot(){
        var dot = document.createElement("span");
        dot.style.cssText = "width:10px;height:10px;border-radius:50%;background:#9ca3af;display:inline-block;";
        return dot;
    }

    function buildIframeUrl(baseUrl, config){
        var cfg = safeClone(config);
        cfg.AppMode = "embed";
        if(cfg.Language === undefined) cfg.Language = "en";
        if(cfg.welcomeScreen === undefined) cfg.welcomeScreen = "";
        cfg.HideSettingsButton = true;
        cfg.HideRecordAllCallsButton = true;
        if(cfg.ContactRowClickMode === undefined) cfg.ContactRowClickMode = "call";
        var encoded = encodeURIComponent(JSON.stringify(cfg));
        var separator = baseUrl.indexOf("?") > -1 ? "&" : "?";
        return baseUrl + separator + "bpConfig=" + encoded;
    }

    function applyStatus(statusRefs, payload){
        var online = !!(payload && payload.registered);
        var text = (payload && payload.text) ? payload.text : (online ? "Online" : "Offline");
        var color = online ? "#22c55e" : "#9ca3af";

        if(statusRefs.launcherDot) statusRefs.launcherDot.style.background = color;
        if(statusRefs.headerDot) statusRefs.headerDot.style.background = color;
        if(statusRefs.headerText) statusRefs.headerText.textContent = text;
    }

    function mountInline(container, phoneUrl, phoneConfig, frameWidth, frameHeight, opts){
        var root = document.createElement("div");
        root.className = "bp-embed-root";
        root.style.cssText = "display:flex;flex-direction:column;align-items:flex-start;";

        var statusWrap = document.createElement("div");
        statusWrap.style.cssText = "display:flex;align-items:center;gap:8px;font:600 12px/1.2 Roboto,Arial,sans-serif;color:#1a1a1a;margin-bottom:8px;";
        var statusDot = createStatusDot();
        var statusText = document.createElement("span");
        statusText.textContent = "Offline";
        statusWrap.appendChild(statusDot);
        statusWrap.appendChild(statusText);
        if(opts.showStatus !== false){
            root.appendChild(statusWrap);
        }

        var frame = document.createElement("iframe");
        frame.className = "bp-embed-frame";
        frame.src = buildIframeUrl(phoneUrl, phoneConfig);
        frame.style.cssText = "width:" + frameWidth + ";height:" + frameHeight + ";border:0;display:block;";
        frame.setAttribute("allow", "microphone; camera; autoplay");
        frame.setAttribute("title", opts.title || "Browser Phone");
        root.appendChild(frame);

        container.innerHTML = "";
        container.appendChild(root);

        return {
            root: root,
            frame: frame,
            statusRefs: {
                launcherDot: null,
                headerDot: statusDot,
                headerText: statusText
            },
            expand: function(){},
            collapse: function(){},
            isCollapsed: function(){ return false; }
        };
    }

    function mountFloating(phoneUrl, phoneConfig, frameWidth, frameHeight, opts){
        var root = document.createElement("div");
        root.className = "bp-float-root";
        root.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:2147483000;font-family:Roboto,Arial,sans-serif;display:flex;align-items:flex-end;gap:10px;";

        var launcher = document.createElement("button");
        launcher.type = "button";
        launcher.className = "bp-float-launcher";
        launcher.style.cssText = "width:56px;height:56px;border:none;border-radius:50%;cursor:pointer;background:#1f6feb;color:#fff;box-shadow:0 10px 24px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;position:relative;";
        launcher.setAttribute("aria-label", "Toggle phone widget");
        launcher.innerHTML = "<span style=\"font-size:22px;line-height:1\">\u260E</span>";

        var launcherDot = createStatusDot();
        launcherDot.style.cssText += "position:absolute;right:6px;bottom:6px;border:2px solid #fff;";
        launcher.appendChild(launcherDot);

        var panel = document.createElement("div");
        panel.className = "bp-float-panel";
        panel.style.cssText = "width:" + frameWidth + ";height:" + frameHeight + ";background:#fff;border:1px solid #d1d5db;border-radius:14px;box-shadow:0 16px 36px rgba(0,0,0,.28);overflow:hidden;display:none;";

        var frame = document.createElement("iframe");
        frame.className = "bp-embed-frame";
        frame.src = buildIframeUrl(phoneUrl, phoneConfig);
        frame.style.cssText = "width:100%;height:100%;border:0;display:block;";
        frame.setAttribute("allow", "microphone; camera; autoplay");
        frame.setAttribute("title", opts.title || "Browser Phone");

        panel.appendChild(frame);
        root.appendChild(panel);
        root.appendChild(launcher);
        document.body.appendChild(root);

        var collapsed = (opts.startCollapsed !== false);
        function sync(){
            panel.style.display = collapsed ? "none" : "block";
            launcher.style.display = "flex";
        }
        function expand(){
            collapsed = false;
            sync();
        }
        function collapse(){
            collapsed = true;
            sync();
        }

        launcher.addEventListener("click", function(){
            if(collapsed) expand();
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
            isCollapsed: function(){ return collapsed; }
        };
    }

    function mount(options){
        var opts = options || {};
        var phoneUrl = opts.phoneUrl || "index.html";
        var phoneConfig = safeClone(opts.config || {});
        var frameWidth = opts.width || "250px";
        var frameHeight = opts.height || "425px";

        var floating = (opts.floating !== undefined) ? !!opts.floating : !opts.container;
        var mountObj;
        if(floating){
            mountObj = mountFloating(phoneUrl, phoneConfig, frameWidth, frameHeight, opts);
        } else {
            var container = (typeof opts.container === "string") ? document.querySelector(opts.container) : opts.container;
            if(!container){
                throw new Error("BrowserPhoneEmbed: container not found.");
            }
            mountObj = mountInline(container, phoneUrl, phoneConfig, frameWidth, frameHeight, opts);
        }

        function onMessage(event){
            if(event.source !== mountObj.frame.contentWindow) return;
            var payload = event.data || {};

            if(payload.type === "browser-phone-status"){
                applyStatus(mountObj.statusRefs, payload);
                if(typeof opts.onStatusChange === "function"){
                    opts.onStatusChange(payload);
                }
                return;
            }

            if(payload.type === "browser-phone-call"){
                var callPayload = payload.payload || {};
                if(callPayload.phase === "incoming" && mountObj.isCollapsed && mountObj.isCollapsed()){
                    if(opts.expandOnIncomingCall !== false && typeof mountObj.expand === "function"){
                        mountObj.expand();
                    }
                }
                if(typeof opts.onCallEvent === "function"){
                    opts.onCallEvent(callPayload);
                }
            }
        }

        window.addEventListener("message", onMessage);

        return {
            iframe: mountObj.frame,
            expand: function(){
                if(typeof mountObj.expand === "function") mountObj.expand();
            },
            collapse: function(){
                if(typeof mountObj.collapse === "function") mountObj.collapse();
            },
            toggle: function(){
                if(typeof mountObj.isCollapsed === "function" && mountObj.isCollapsed()){
                    if(typeof mountObj.expand === "function") mountObj.expand();
                } else {
                    if(typeof mountObj.collapse === "function") mountObj.collapse();
                }
            },
            destroy: function(){
                window.removeEventListener("message", onMessage);
                if(mountObj.root && mountObj.root.parentNode){
                    mountObj.root.parentNode.removeChild(mountObj.root);
                }
            },
            setStatus: function(online, text){
                applyStatus(mountObj.statusRefs, { registered: !!online, text: text || (online ? "Online" : "Offline") });
            }
        };
    }

    global.BrowserPhoneEmbed = {
        mount: mount
    };
})(window);
