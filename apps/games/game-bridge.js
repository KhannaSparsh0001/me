/**
 * Shared Game State & Audio Bridge for apps/games/
 * Persists game state to localStorage and notifies parent desktop via postMessage
 * for future Google Sign-In cloud sync (docs/google-save.md).
 */
(function (global) {
    'use strict';

    var STORAGE_PREFIX = 'sparsh_game_save_';

    function saveState(gameId, state) {
        if (!gameId) return false;
        var envelope = {
            gameId: gameId,
            version: 1,
            updatedAt: Date.now(),
            state: state
        };
        try {
            global.localStorage.setItem(STORAGE_PREFIX + gameId, JSON.stringify(envelope));
        } catch (e) { /* ignore storage quota */ }

        try {
            if (global.parent && global.parent !== global) {
                global.parent.postMessage({
                    type: 'SPARSH_SAVE_STATE',
                    gameId: gameId,
                    state: envelope
                }, global.location.origin);
            }
        } catch (e) { /* ignore cross-origin */ }
        return true;
    }

    function loadState(gameId) {
        if (!gameId) return null;
        try {
            var raw = global.localStorage.getItem(STORAGE_PREFIX + gameId);
            if (!raw) return null;
            var parsed = JSON.parse(raw);
            return parsed && parsed.state !== undefined ? parsed.state : parsed;
        } catch (e) {
            return null;
        }
    }

    function clearState(gameId) {
        if (!gameId) return;
        try {
            global.localStorage.removeItem(STORAGE_PREFIX + gameId);
        } catch (e) { /* ignore */ }
    }

    function requestCloudState(gameId, callback) {
        if (!gameId || typeof callback !== 'function') return;
        var local = loadState(gameId);
        callback(local);

        try {
            if (global.parent && global.parent !== global) {
                var handler = function (ev) {
                    if (ev.origin !== global.location.origin) return;
                    if (ev.data && ev.data.type === 'SPARSH_STATE_LOADED' && ev.data.gameId === gameId) {
                        global.removeEventListener('message', handler);
                        if (ev.data.state && ev.data.state.state !== undefined) {
                            callback(ev.data.state.state);
                        }
                    }
                };
                global.addEventListener('message', handler);
                global.parent.postMessage({
                    type: 'SPARSH_LOAD_STATE',
                    gameId: gameId
                }, global.location.origin);
            }
        } catch (e) { /* ignore */ }
    }

    function playSound(type) {
        try {
            if (global.parent && global.parent.SystemAPI && typeof global.parent.SystemAPI.playSound === 'function') {
                global.parent.SystemAPI.playSound(type);
            }
        } catch (e) { /* ignore */ }
    }

    global.GameBridge = {
        saveState: saveState,
        loadState: loadState,
        clearState: clearState,
        requestCloudState: requestCloudState,
        playSound: playSound
    };
})(typeof window !== 'undefined' ? window : globalThis);
