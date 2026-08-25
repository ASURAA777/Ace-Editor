(function () {
    'use strict';

    // ── Dimensions ──────────────────────────────────────────
    Object.defineProperty(window, 'innerWidth',  { get: () => 1380, configurable: true });
    Object.defineProperty(window, 'innerHeight', { get: () => 840,  configurable: true });
    Object.defineProperty(window, 'outerWidth',  { get: () => 1380, configurable: true });
    Object.defineProperty(window, 'outerHeight', { get: () => 840,  configurable: true });
    Object.defineProperty(screen, 'width',       { get: () => 1380, configurable: true });
    Object.defineProperty(screen, 'height',      { get: () => 840,  configurable: true });
    Object.defineProperty(screen, 'availWidth',  { get: () => 1380, configurable: true });
    Object.defineProperty(screen, 'availHeight', { get: () => 840,  configurable: true });

    // ── Fullscreen spoof ─────────────────────────────────────
    Object.defineProperty(document, 'fullscreenElement',       { get: () => document.documentElement, configurable: true });
    Object.defineProperty(document, 'webkitFullscreenElement', { get: () => document.documentElement, configurable: true });
    Object.defineProperty(document, 'mozFullScreenElement',    { get: () => document.documentElement, configurable: true });
    Object.defineProperty(document, 'msFullscreenElement',     { get: () => document.documentElement, configurable: true });
    Object.defineProperty(document, 'fullscreen',              { get: () => true, configurable: true });
    Object.defineProperty(document, 'webkitIsFullScreen',      { get: () => true, configurable: true });
    Object.defineProperty(document, 'mozFullScreen',           { get: () => true, configurable: true });

    // ── Tab visibility spoof ─────────────────────────────────
    Object.defineProperty(document, 'visibilityState',      { get: () => 'visible', configurable: true });
    Object.defineProperty(document, 'hidden',               { get: () => false,     configurable: true });
    Object.defineProperty(document, 'webkitVisibilityState',{ get: () => 'visible', configurable: true });
    Object.defineProperty(document, 'webkitHidden',         { get: () => false,     configurable: true });

    // ── Block all detection events ───────────────────────────
    const block = e => e.stopImmediatePropagation();
    window.addEventListener('resize',                   block, true);
    window.addEventListener('blur',                     block, true);
    window.addEventListener('focus',                    block, true);
    document.addEventListener('visibilitychange',       block, true);
    document.addEventListener('webkitvisibilitychange', block, true);
    document.addEventListener('fullscreenchange',       block, true);
    document.addEventListener('webkitfullscreenchange', block, true);
    document.addEventListener('mozfullscreenchange',    block, true);

    // ── Intercept XHR — block violation pings to server ─────
    const _open = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(method, url, ...rest) {
        if (/violation|proctor|log|track|event|monitor/i.test(url)) {
            console.warn('[Bypass] Blocked XHR:', url);
            this._blocked = true;
        }
        return _open.call(this, method, url, ...rest);
    };
    const _send = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function(body) {
        if (this._blocked) return;
        return _send.call(this, body);
    };

    // ── Intercept Fetch — block violation pings to server ────
    const _fetch = window.fetch;
    window.fetch = function(input, init) {
        const url = typeof input === 'string' ? input : input?.url;
        if (/violation|proctor|log|track|event|monitor/i.test(url)) {
            console.warn('[Bypass] Blocked fetch:', url);
            return Promise.resolve(new Response('{}', { status: 200 }));
        }
        return _fetch.call(this, input, init);
    };

    // ── Intercept WebSocket — block violation messages ───────
    const _WS = window.WebSocket;
    window.WebSocket = function(url, protocols) {
        const ws = new _WS(url, protocols);
        const _send = ws.send.bind(ws);
        ws.send = function(data) {
            if (/violation|proctor|log|track|blur|hidden/i.test(data)) {
                console.warn('[Bypass] Blocked WS message:', data);
                return;
            }
            return _send(data);
        };
        return ws;
    };

    // ── matchMedia spoof ─────────────────────────────────────
    const _matchMedia = window.matchMedia.bind(window);
    window.matchMedia = (query) => ({
        ..._matchMedia(query),
        matches: _matchMedia(query).matches,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {}
    });

    console.log('%c [SkillRack Bypass] Active — all proctor hooks intercepted ', 'background:#3C3489;color:#fff;padding:4px 8px;border-radius:4px;');

})();