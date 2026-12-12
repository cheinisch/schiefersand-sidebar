/*
 * Schiefersand Sidebar: setzt eine Seitenleiste links neben alle Seiten eines Dashboards.
 * Aktiv nur bei Dashboards mit dem Schlüssel `schiefersand_sidebar` in ihrer Konfiguration.
 * Die Leiste selbst ist die Karte `schiefersand-sidebar-card` aus den Schiefersand Cards.
 *
 * Home Assistant bietet dafür keine offizielle Schnittstelle. Das Modul hängt sich in die
 * Dashboard-Hülle (hui-root) ein; ändert sich diese, erscheint die Leiste nicht mehr.
 */
(() => {
    const VERSION = '0.3.0';
    const KEY = 'schiefersand_sidebar';
    const CARD = 'schiefersand-sidebar-card';
    const NARROW = 870;
    if (window.schiefersandSidebar) return;

    let mounted = null; // { root, view, host, style, card, config, hass, theme }

    const findRoot = () => document.querySelector('home-assistant')?.shadowRoot
        ?.querySelector('home-assistant-main')?.shadowRoot
        ?.querySelector('ha-panel-lovelace')?.shadowRoot
        ?.querySelector('hui-root');

    function remove() {
        if (!mounted) return;
        mounted.observer.disconnect();
        mounted.host.remove();
        mounted.style.remove();
        mounted = null;
    }

    function mount(root, view, config) {
        const host = document.createElement('div');
        host.id = 'schiefersand-sidebar';
        const style = document.createElement('style');
        const card = document.createElement(CARD);
        card.setConfig(config);
        host.appendChild(card);
        root.shadowRoot.append(style, host);
        const observer = new ResizeObserver(() => place());
        observer.observe(view);
        mounted = { root, view, host, style, card, config, observer, hass: null, theme: null };
    }

    // Links neben die Seite. Auf schmalen Bildschirmen schwebt sie unten in der Mitte. Home Assistant
    // richtet seinen Umschalter am unteren Rand aus, ein größerer Randabstand schiebt ihn darüber.
    function place() {
        if (!mounted) return;
        const { root, view, host, style, card, config } = mounted;
        const rect = view.getBoundingClientRect();
        if (!rect.width) return;
        const narrow = rect.width < NARROW;
        const width = Number(config.width) || 250;
        card.toggleAttribute('narrow', narrow);
        card.toggleAttribute('dock', narrow);
        const inset = 'var(--app-safe-area-inset-bottom, env(safe-area-inset-bottom, 0px))';
        const header = root.shadowRoot.querySelector('.header');
        const top = header ? Math.max(0, header.getBoundingClientRect().bottom) : 56;
        const css = narrow
            ? `#schiefersand-sidebar { position: fixed; z-index: 3; left: ${rect.left + rect.width / 2}px; transform: translateX(-50%); width: ${Math.min(rect.width - 16, 480)}px; bottom: calc(${inset} + 8px); }
               #schiefersand-sidebar ${CARD} { display: block; --ha-card-box-shadow: 0 4px 16px rgba(0, 0, 0, .28); }
               hui-view-container { --safe-area-inset-bottom: calc(${inset} + ${(host.offsetHeight || 60) + 8}px) !important; }`
            : `#schiefersand-sidebar { position: fixed; z-index: 3; left: ${rect.left}px; width: ${width}px; top: ${top}px; bottom: 0; overflow-y: auto; box-sizing: border-box; padding: 12px 4px 12px 12px; scrollbar-width: none; }
               #schiefersand-sidebar ${CARD} { display: block; min-height: 100%; --ha-card-border-radius: 22px; }
               hui-view-container { padding-left: ${width}px !important; }`;
        if (style.textContent !== css) style.textContent = css;
    }

    // Das Theme der Seite gilt nur für die Seite selbst, die Leiste braucht die Werte ebenfalls
    function applyTheme(hass, name) {
        const theme = hass.themes?.themes?.[name];
        const signature = `${name}|${hass.themes?.darkMode}|${Boolean(theme)}`;
        if (mounted.theme === signature) return;
        mounted.theme = signature;
        const { host } = mounted;
        host.removeAttribute('style');
        if (!theme) return;
        const { modes, ...base } = theme;
        const values = { ...base, ...(modes?.[hass.themes.darkMode ? 'dark' : 'light'] || {}) };
        for (const [key, value] of Object.entries(values)) host.style.setProperty(`--${key}`, value);
        if (values['card-background-color']) host.style.setProperty('--ha-card-background', values['card-background-color']);
        host.style.color = 'var(--primary-text-color)';
    }

    function sync() {
        const root = findRoot();
        const lovelace = root?.lovelace;
        const view = root?.shadowRoot?.querySelector('hui-view-container');
        const config = lovelace?.config?.[KEY];
        const hass = document.querySelector('home-assistant')?.hass;
        if (!view || !config || !hass || !customElements.get(CARD)) return remove();
        if (mounted && (mounted.root !== root || !mounted.host.isConnected || JSON.stringify(mounted.config) !== JSON.stringify(config))) remove();
        if (!mounted) mount(root, view, config);
        if (mounted.hass !== hass) {
            mounted.hass = hass;
            mounted.card.hass = hass;
        }
        const current = location.pathname.split('/')[2];
        const views = lovelace.config.views || [];
        const active = views.find((v, i) => v.path === current || String(i) === current) || views[0];
        applyTheme(hass, config.theme || active?.theme || hass.themes?.theme);
        place();
    }

    window.schiefersandSidebar = { version: VERSION, sync };
    setInterval(sync, 500);
    window.addEventListener('location-changed', () => setTimeout(sync, 0));
    console.info(`Schiefersand Sidebar ${VERSION}`);
})();
