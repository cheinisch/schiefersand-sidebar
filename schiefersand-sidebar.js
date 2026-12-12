/*
 * Schiefersand Sidebar: setzt eine Seitenleiste links neben alle Seiten eines Dashboards.
 * Aktiv nur bei Dashboards mit dem Schlüssel `schiefersand_sidebar` in ihrer Konfiguration.
 * Die Leiste ist vollständig hier enthalten und braucht die Schiefersand Cards nicht.
 *
 * Home Assistant bietet dafür keine offizielle Schnittstelle. Das Modul hängt sich in die
 * Dashboard-Hülle (hui-root) ein; ändert sich diese, erscheint die Leiste nicht mehr.
 */
(() => {
    const VERSION = '0.4.0';
    const KEY = 'schiefersand_sidebar';
    const CARD = 'schiefersand-sidebar-nav';
    const NARROW = 870;
    if (window.schiefersandSidebar) return;

    // ===== Die Leiste =====

const TEXTS = {
    de: { morning: 'Guten Morgen', day: 'Guten Tag', evening: 'Guten Abend', night: 'Gute Nacht', temperature: 'Temperatur', on: 'An', off: 'Aus', open: 'offen', allClosed: 'Fenster zu', range: 'Reichweite', tank: 'Tank', locked: 'Verriegelt', unlocked: 'Offen', missing: 'Entität nicht gefunden', menu: 'Menü', humidity: 'Luftfeuchte', gusts: 'Böen', rain: 'Regen', lightOn: 'Licht an', lightOff: 'Licht aus', of: 'von', allOff: 'Alle ausschalten', allOn: 'Alle einschalten', lightsOn: 'Lichtern an', online: 'online', allShut: 'Fenster und Türen zu', home: 'Zuhause', family: 'Familie', rooms: 'Räume & Bereiche', noEvents: 'Keine Termine', today: 'Heute', tomorrow: 'Morgen', week: 'KW', armed: 'Scharf', disarmed: 'Unscharf', closed: 'Geschlossen', good: 'Gut', fair: 'Mäßig', poor: 'Schlecht', details: 'Details' },
    en: { morning: 'Good morning', day: 'Good day', evening: 'Good evening', night: 'Good night', temperature: 'Temperature', on: 'On', off: 'Off', open: 'open', allClosed: 'Windows closed', range: 'Range', tank: 'Fuel', locked: 'Locked', unlocked: 'Unlocked', missing: 'Entity not found', menu: 'Menu', humidity: 'humidity', gusts: 'gusts', rain: 'rain', lightOn: 'Light on', lightOff: 'Light off', of: 'of', allOff: 'All off', allOn: 'All on', lightsOn: 'lights on', online: 'online', allShut: 'Windows and doors closed', home: 'Home', family: 'Family', rooms: 'Rooms', noEvents: 'No events', today: 'Today', tomorrow: 'Tomorrow', week: 'Week', armed: 'Armed', disarmed: 'Disarmed', closed: 'Closed', good: 'Good', fair: 'Fair', poor: 'Poor', details: 'Details' },
};

const WEATHER_ICONS = {
    'clear-night': 'moon', cloudy: 'cloud', exceptional: 'triangle-alert', fog: 'cloud-fog', hail: 'cloud-snow',
    lightning: 'cloud-lightning', 'lightning-rainy': 'cloud-lightning', partlycloudy: 'cloud-sun', pouring: 'cloud-rain',
    rainy: 'cloud-drizzle', snowy: 'cloud-snow', 'snowy-rainy': 'cloud-snow', sunny: 'sun', windy: 'wind', 'windy-variant': 'wind',
};

// Ersatz, falls die Schiefersand Icons nicht installiert sind
const MDI = {
    moon: 'mdi:weather-night', cloud: 'mdi:weather-cloudy', 'triangle-alert': 'mdi:alert', 'cloud-fog': 'mdi:weather-fog',
    'cloud-snow': 'mdi:weather-snowy', 'cloud-lightning': 'mdi:weather-lightning', 'cloud-sun': 'mdi:weather-partly-cloudy',
    'cloud-rain': 'mdi:weather-pouring', 'cloud-drizzle': 'mdi:weather-rainy', sun: 'mdi:weather-sunny', wind: 'mdi:weather-windy',
    lightbulb: 'mdi:lightbulb', 'lightbulb-off': 'mdi:lightbulb-off-outline', thermometer: 'mdi:thermometer', home: 'mdi:home-outline',
    car: 'mdi:car', lock: 'mdi:lock', unlock: 'mdi:lock-open-variant', sparkles: 'mdi:creation', 'app-window': 'mdi:window-closed',
};

const icon = name => (window.customIcons && window.customIcons.sand ? 'sand:' + name : MDI[name] || 'mdi:circle-outline');

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const resolve = path => (path.startsWith('/') ? path : '/' + location.pathname.split('/')[1] + '/' + path);
function navigate(path) {
    history.pushState(null, '', resolve(path));
    window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
}

const STYLE = `
    :host { display: block; height: 100%; }
    ha-card { height: 100%; box-sizing: border-box; padding: 16px; display: flex; flex-direction: column; justify-content: center; gap: 10px; overflow: hidden; }
    .title { font-size: 11px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: var(--secondary-text-color); }
    .muted { color: var(--secondary-text-color); font-size: 13px; }
    .badge { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex: none; background: var(--secondary-background-color); color: var(--primary-color); --mdc-icon-size: 22px; }
    .badge.on { background: var(--schiefersand-sand, #D4A373); color: #1C2024; }
    .row { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .grow { flex: 1; min-width: 0; }
    .name { font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .num { font-variant-numeric: tabular-nums; }
    button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; text-align: inherit; }
    button:focus-visible, [tabindex]:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
`;

class SchiefersandCard extends HTMLElement {
    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 3 }; }
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    setConfig(config) {
        this.validate(config);
        this.config = config;
        this._signature = null;
        if (this._hass) this.update();
    }

    set hass(hass) {
        this._hass = hass;
        this.update();
    }

    validate() {}
    watched() { return []; }
    extraSignature() { return ''; }
    getCardSize() { return 2; }

    get t() { return TEXTS[(this._hass.locale?.language || 'de').startsWith('de') ? 'de' : 'en']; }
    get language() { return this._hass.locale?.language || 'de'; }
    state(entity) { return entity ? this._hass.states[entity] : undefined; }
    friendly(entity, name) { return name || this.state(entity)?.attributes.friendly_name || entity; }

    number(value, digits = 1) {
        const n = Number(value);
        return value === null || value === '' || Number.isNaN(n) ? '–' : n.toLocaleString(this.language, { maximumFractionDigits: digits, minimumFractionDigits: digits });
    }

    // nur neu zeichnen, wenn sich eine der beobachteten Entitäten geändert hat
    update() {
        if (!this.config || !this._hass) return;
        const states = this.watched().map(id => this.state(id));
        const signature = [this.language, this.extraSignature(), ...states];
        if (this._signature && signature.length === this._signature.length && signature.every((v, i) => v === this._signature[i])) return;
        this._signature = signature;
        this.draw();
    }

    draw() {
        this.shadowRoot.innerHTML = `<style>${STYLE}${this.styles()}</style><ha-card>${this.render()}</ha-card>`;
        this.shadowRoot.querySelectorAll('[data-action]').forEach(el => el.addEventListener('click', () => this.action(el.dataset.action, el.dataset.arg)));
    }

    styles() { return ''; }

    action(type, arg) {
        if (type === 'more') {
            this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: arg } }));
        } else if (type === 'navigate') {
            navigate(arg);
        } else if (type === 'toggle') {
            const ids = arg.split(',');
            const anyOn = ids.some(id => this.state(id)?.state === 'on');
            this._hass.callService('homeassistant', anyOn ? 'turn_off' : 'turn_on', { entity_id: ids });
        } else if (type === 'off') {
            this._hass.callService('homeassistant', 'turn_off', { entity_id: arg.split(',') });
        } else if (type === 'on') {
            this._hass.callService('homeassistant', 'turn_on', { entity_id: arg.split(',') });
        } else if (type === 'run') {
            const domain = arg.split('.')[0];
            const service = ['button', 'input_button'].includes(domain) ? [domain, 'press'] : ['homeassistant', 'turn_on'];
            this._hass.callService(service[0], service[1], { entity_id: arg });
        }
    }

    missing(entity) {
        return `<div class="muted" style="overflow-wrap:anywhere;font-size:11px" title="${esc(this.t.missing)}">${esc(this.t.missing)}: ${esc(entity)}</div>`;
    }
}

const entry = item => (typeof item === 'string' ? { entity: item } : item);
const PERSON_COLORS = ['#5B7C99', '#D4A373', '#9B89B3', '#6B9080', '#C2702E'];

class SidebarCard extends SchiefersandCard {
    connectedCallback() {
        this._timer = setInterval(() => this.update(), 1000);
        this._onLocation = () => { this._open = false; this.update(); };
        window.addEventListener('location-changed', this._onLocation);
        window.addEventListener('popstate', this._onLocation);
        // Menü schließen: Tippen daneben oder Escape
        this._onOutside = event => { if (this._open && !event.composedPath().includes(this)) this.setOpen(false); };
        this._onKey = event => { if (this._open && event.key === 'Escape') this.setOpen(false); };
        window.addEventListener('pointerdown', this._onOutside);
        window.addEventListener('keydown', this._onKey);
    }
    disconnectedCallback() {
        clearInterval(this._timer);
        window.removeEventListener('location-changed', this._onLocation);
        window.removeEventListener('popstate', this._onLocation);
        window.removeEventListener('pointerdown', this._onOutside);
        window.removeEventListener('keydown', this._onKey);
        this._open = false;
    }
    static get observedAttributes() { return ['narrow', 'dock']; }
    setOpen(open) { this._open = open; this.update(); }
    // Die Liste im Menü soll beim Neuzeichnen nicht nach oben springen
    draw() {
        const scroll = this.shadowRoot.querySelector('.sheet')?.scrollTop || 0;
        super.draw();
        const sheet = this.shadowRoot.querySelector('.sheet');
        if (sheet) sheet.scrollTop = scroll;
    }
    attributeChangedCallback() { this._signature = null; this.update(); }
    watched() {
        const rooms = this.config.rooms || [];
        return [...rooms.map(r => r.temperature), ...rooms.flatMap(r => r.lights || []), ...(this.config.persons || []).map(p => entry(p).entity)].filter(Boolean);
    }
    extraSignature() { return new Date().toTimeString().slice(0, 5) + location.pathname + Boolean(this._open); }
    getCardSize() { return 12; }
    styles() {
        return `ha-card { justify-content: space-between; gap: 14px; padding: 18px 14px; min-height: calc(100vh - var(--header-height, 56px) - 40px); }
            .clock { text-align: center; padding-bottom: 16px; border-bottom: 1px solid var(--divider-color); }
            .time { font-size: 48px; font-weight: 200; line-height: 1; color: var(--primary-color); }
            .date { font-size: 10px; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; color: var(--secondary-text-color); margin-top: 10px; }
            .nav, .rooms { display: flex; flex-direction: column; gap: 2px; }
            .nav button, .rooms button { display: flex; align-items: center; justify-content: space-between; gap: 8px; border-radius: 14px; font-size: 13px; color: var(--secondary-text-color); }
            .nav button { padding: 9px 12px; --mdc-icon-size: 17px; }
            .rooms button { padding: 7px 10px; font-size: 12px; color: var(--primary-text-color); }
            .nav button.active { background: var(--primary-background-color); color: var(--primary-text-color); font-weight: 600; }
            .rooms button.active { background: var(--primary-text-color); color: var(--card-background-color); font-weight: 600; }
            .block { border-top: 1px solid var(--divider-color); padding-top: 12px; }
            .block > .title { display: flex; justify-content: space-between; padding: 0 10px 6px; font-size: 10px; }
            .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--divider-color); flex: none; }
            .dot.on { background: var(--schiefersand-sand, #D4A373); }
            .family { display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border-radius: 16px; background: var(--primary-background-color); }
            .avatar { width: 28px; height: 28px; border-radius: 50%; margin-left: -7px; border: 2px solid var(--card-background-color); color: #fff; font-size: 10px; font-weight: 600; display: inline-flex; align-items: center; justify-content: center; }
            .faces { display: flex; }
            .avatar { background-size: cover; background-position: center; box-sizing: border-box; }
            /* Deckend bleiben: durchsichtige Kreise scheinen ineinander */
            .avatar.away { background-color: var(--divider-color); color: var(--secondary-text-color); }
            .avatar.away.photo { filter: grayscale(1) brightness(1.15) contrast(.6); }
            .avatar.missing { background-color: var(--card-background-color); border: 1px dashed var(--secondary-text-color); color: var(--secondary-text-color); }
            :host([narrow]) ha-card { min-height: 0; padding: 6px; border-radius: 26px; justify-content: center; }
            :host([narrow]) .clock, :host([narrow]) .block { display: none; }
            /* Schmal: Symbol über Text, mittig; passt es nicht, wird gescrollt */
            :host([narrow]) .nav { flex-direction: row; justify-content: safe center; overflow-x: auto; scrollbar-width: none; margin-top: 0 !important; }
            :host([narrow]) .nav button { flex: 1 0 auto; max-width: 84px; flex-direction: column-reverse; justify-content: center; gap: 3px; padding: 6px 5px; font-size: 10px; white-space: nowrap; --mdc-icon-size: 20px; border-radius: 20px; }
            /* Schwebende Leiste (dock): vier Seiten und ein Menü mit allen */
            :host([dock]) ha-card { overflow: visible; position: relative; backdrop-filter: none; }
            .sheet { position: absolute; left: 0; right: 0; bottom: calc(100% + 8px); max-height: calc(100vh - 230px); overflow-y: auto; overscroll-behavior: contain; box-sizing: border-box; padding: 14px; display: flex; flex-direction: column; gap: 12px; background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 26px; box-shadow: 0 8px 28px rgba(0, 0, 0, .35); }
            :host([narrow]) .sheet .nav, :host([narrow]) .sheet .rooms { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; overflow: visible; }
            :host([narrow]) .sheet .nav button { max-width: none; flex-direction: row; justify-content: space-between; gap: 8px; padding: 12px; font-size: 14px; border-radius: 14px; }
            :host([narrow]) .sheet .rooms button { padding: 12px; font-size: 14px; }
            :host([narrow]) .sheet .block { display: block; }`;
    }
    // Kreis mit Foto der Person, sonst mit Anfangsbuchstaben; abwesend grau, unbekannt gestrichelt
    avatar(person, i) {
        const state = this.state(person.entity);
        const name = this.friendly(person.entity, person.name);
        const picture = state?.attributes.entity_picture;
        const kind = !state ? 'missing' : state.state === 'home' ? '' : 'away';
        const style = picture
            ? `background-image:url("${String(picture).replace(/"/g, '%22')}")`
            : kind ? '' : `background-color:${person.color || PERSON_COLORS[i % PERSON_COLORS.length]}`;
        const where = !state ? this.t.missing : this._hass.formatEntityState ? this._hass.formatEntityState(state) : state.state;
        return `<button class="avatar ${kind} ${picture ? 'photo' : ''}" style="${esc(style)}" title="${esc(name + ' · ' + where)}" aria-label="${esc(name + ' · ' + where)}" data-action="more" data-arg="${esc(person.entity)}">${picture ? '' : esc(name.slice(0, 1))}</button>`;
    }
    action(type, arg) {
        if (type === 'menu') return this.setOpen(!this._open);
        this._open = false;
        super.action(type, arg);
        if (type === 'navigate') window.scrollTo(0, 0);
        this.update();
    }
    render() {
        const now = new Date();
        const here = location.pathname;
        const active = path => (resolve(path) === here ? 'active' : '');
        const rooms = this.config.rooms || [], persons = (this.config.persons || []).map(entry);
        const atHome = persons.filter(p => this.state(p.entity)?.state === 'home').length;
        const items = this.config.items || [];
        const button = i => `
                    <button class="${active(i.path)}" data-action="navigate" data-arg="${esc(i.path)}">
                        <span>${esc(i.name)}</span><ha-icon icon="${esc(i.icon)}"></ha-icon>
                    </button>`;
        const roomBlock = () => (rooms.length ? `<div class="block" style="margin-top:12px">
                    <div class="title"><span>${this.t.rooms}</span><span>${rooms.length}</span></div>
                    <div class="rooms">${rooms.map(r => `
                        <button class="${active(r.path)}" data-action="navigate" data-arg="${esc(r.path)}">
                            <span class="row" style="gap:8px"><span class="dot ${(r.lights || []).some(id => this.state(id)?.state === 'on') ? 'on' : ''}"></span>${esc(r.name)}</span>
                            <span class="num" style="opacity:.7;font-size:11px">${r.temperature ? this.number(this.state(r.temperature)?.state) + '°' : ''}</span>
                        </button>`).join('')}
                    </div>
                </div>` : '');
        const familyBlock = () => (persons.length ? `<div class="block">
                <div class="muted" style="font-size:11px;padding:0 4px 6px">${this.t.home} (${atHome}/${persons.length})</div>
                <div class="family">
                    <span class="muted" style="font-size:11px">${this.t.family}</span>
                    <span class="faces">${persons.map((p, i) => this.avatar(p, i)).join('')}</span>
                </div>
            </div>` : '');
        if (this.hasAttribute('dock')) {
            const main = items.slice(0, 4);
            const elsewhere = !main.some(i => active(i.path));
            return `
                ${this._open ? `<div class="sheet" role="dialog" aria-label="${this.t.menu}">
                    <div class="nav">${items.map(button).join('')}</div>
                    ${roomBlock()}
                    ${familyBlock()}
                </div>` : ''}
                <div class="nav">${main.map(button).join('')}
                    <button class="${this._open || elsewhere ? 'active' : ''}" data-action="menu" aria-expanded="${Boolean(this._open)}">
                        <span>${this.t.menu}</span><ha-icon icon="${this._open ? 'mdi:close' : 'mdi:menu'}"></ha-icon>
                    </button>
                </div>`;
        }
        return `
            <div>
                <div class="clock">
                    <div class="time num">${now.toLocaleTimeString(this.language, { hour: '2-digit', minute: '2-digit' })}</div>
                    <div class="date">${now.toLocaleDateString(this.language, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
                </div>
                <div class="nav" style="margin-top:12px">${items.map(button).join('')}
                </div>
                ${roomBlock()}
            </div>
            ${familyBlock()}`;
    }
}

    customElements.get(CARD) || customElements.define(CARD, SidebarCard);

    // ===== Einbau ins Dashboard =====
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
        if (!view || !config || !hass) return remove();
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
