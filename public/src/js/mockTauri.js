
/**
 * Mock Tauri API for browser-based development.
 * Enabled only with ?preview=1 in the URL.
 */

(function () {
    "use strict";

    const previewEnabled =
        new URLSearchParams(window.location.search)
            .get("preview") === "1";

    // Never override the real native Tauri API.
    if (window.__TAURI__ || !previewEnabled) {
        return;
    }

    console.info("[Preview] Initialising mock Tauri API");

    const listeners = new Map();
    const settings = {};

    function emit(eventName, payload) {
        const callbacks = listeners.get(eventName);

        if (!callbacks) return;

        for (const callback of callbacks) {
            callback({
                event: eventName,
                payload: payload
            });
        }
    }

    async function listen(eventName, callback) {
        if (!listeners.has(eventName)) {
            listeners.set(eventName, new Set());
        }

        listeners.get(eventName).add(callback);

        return () => {
            listeners.get(eventName)?.delete(callback);
        };
    }

    async function invoke(command, args = {}) {
        console.debug("[Preview] invoke:", command, args);

        switch (command) {

            case "build_features":
                return {
                    online: false,
                    devSupporter: false,
                    meterAnchor: false
                };

            case "get_app_version":
                return "0.1.0-preview";

            case "get_settings":
                return { ...settings };

            case "update_settings":
                settings[args.key] = args.value;
                return null;

            case "clear_settings":
                Object.keys(settings).forEach(
                    key => delete settings[key]
                );
                return null;

            case "get_available_devices":
                return [];

            case "get_fight_history":
                return [];

            case "get_personal_bests":
                return [];

            case "list_monitors":
                return [];

            case "get_hotkey_status":
                return {};

            case "is_capture_suspended":
            case "is_admin":
            case "overlay_lock_supported":
            case "compositor_resize_supported":
                return false;

            case "main_window_ready":
            case "tool_window_ready":
            case "resize_window":
            case "start_drag":
            case "start_tool_drag":
            case "set_language":
            case "log_from_ui":
                return null;

            default:
                console.warn(
                    "[Preview] Unimplemented command:",
                    command
                );
                return null;
        }
    }

    window.__TAURI__ = {
        core: {
            invoke
        },

        event: {
            listen
        },

        opener: {
            open: async () => {
                console.info("[Preview] External opening disabled");
            }
        },

        window: {
            getCurrentWindow: () => ({
                label: "main"
            })
        }
    };

    // Development utilities accessible from the browser console.
    window.A2_PREVIEW = {
        enabled: true,
        emit,
        invoke,
        settings
    };

    console.info("[Preview] Mock Tauri API ready");

})();
