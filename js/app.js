/* app.js - application controller: wires every module together */
const App = {
  selected: null,
  $: id => document.getElementById(id),

  async init() {
    this.setTheme(localStorage.getItem('medimap-theme') || 'light');
    this.bindUI();
    try {
      await Data.load();
    } catch (e) {
      this.$('list').innerHTML = this.emptyHTML('fa-plug-circle-xmark', 'Could not load facility data',
        'Open this project with a local server such as VS Code Live Server (see README), not by double-clicking index.html.', false);
      return;
    }
    MapView.init(f => this.select(f.id));
    Filters.build(this.$('chips'), () => this.refresh());
    Search.bind(this.$('searchInput'), this.$('clearSearch'), () => this.refresh());
    this.refresh();
  },

  bindUI() {
    document.querySelectorAll('.nav-btn').forEach(b => b.onclick = () => this.show(b.dataset.view));
    this.$('themeBtn').onclick = () => this.setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    this.$('menuBtn').onclick = () => this.$('sidebar').classList.toggle('open');
    this.$('locateBtn').onclick = () => this.locate();
    this.$('openOnly').onchange = e => { Filters.state.open = e.target.checked; this.refresh(); };
    this.$('sortSel').onchange = e => {
      if (e.target.value === 'distance' && !MapView.user) {
        this.toast('Turn on your location to sort by distance.');
        e.target.value = 'name';
        this.locate(true);
        return;
      }
      Filters.state.sort = e.target.value; this.refresh();
    };
    const pick = e => {
      const c = e.target.closest('.card'); if (c) this.select(c.dataset.id, true);
      if (e.target.closest('#resetBtn')) this.resetAll();
    };
    this.$('list').onclick = pick;
    this.$('emergencyList').onclick = pick;
    this.$('details').onclick = e => { if (e.target.closest('.close')) this.closeDetails(); };
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') this.closeDetails();
      if (e.key === 'Enter' && e.target.classList.contains('card')) this.select(e.target.dataset.id, true);
    });
  },

  setTheme(t) {
    document.documentElement.dataset.theme = t;
    localStorage.setItem('medimap-theme', t);
    this.$('themeBtn').innerHTML = t === 'dark'
      ? '<i class="fa-solid fa-sun"></i><span>Light mode</span>'
      : '<i class="fa-solid fa-moon"></i><span>Dark mode</span>';
    if (this.$('view-stats').classList.contains('active')) Stats.render(Data.list);
  },

  show(view) {
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
    this.$('sidebar').classList.remove('open');
    if (view === 'map') MapView.resize();
    if (view === 'emergency') this.renderEmergency();
    if (view === 'stats') Stats.render(Data.list);
  },

  visible() { return Filters.apply(Search.apply(Data.list)); },

  refresh(fit = true) {
    const list = this.visible();
    this.$('count').textContent = `${list.length} of ${Data.list.length} facilities`;
    this.$('list').innerHTML = list.length
      ? list.map(f => this.card(f)).join('')
      : this.emptyHTML('fa-magnifying-glass-minus', 'No facilities found', 'Try another search term or clear the filters.', true);
    MapView.render(list, fit);
    if (this.selected && !list.some(f => f.id === this.selected)) this.closeDetails();
    this.markSelected();
  },

  card(f) {
    const t = Data.types[f.type];
    return `<article class="card" data-id="${f.id}" tabindex="0">
      <div class="ico" style="--c:${t.color}"><i class="fa-solid ${t.icon}"></i></div>
      <div class="info"><h3>${f.name}</h3><p>${f.address}</p>
        <div class="meta"><span class="badge" style="--c:${t.color}">${t.label}</span>
        ${f.open24 ? '<span class="badge open">24/7</span>' : ''}
        ${f.dist != null ? `<span class="dist"><i class="fa-solid fa-route"></i> ${f.dist.toFixed(1)} km</span>` : ''}</div></div></article>`;
  },

  emptyHTML(icon, title, text, reset) {
    return `<div class="empty"><i class="fa-solid ${icon}"></i><h3>${title}</h3><p>${text}</p>
      ${reset ? '<button class="btn" id="resetBtn"><i class="fa-solid fa-rotate-left"></i>Reset search and filters</button>' : ''}</div>`;
  },

  resetAll() {
    Filters.reset(this.$('chips'));
    this.$('openOnly').checked = false;
    this.$('sortSel').value = 'name';
    Search.clear(this.$('searchInput'), this.$('clearSearch'));
    this.refresh();
  },

  renderEmergency() {
    const list = Data.list.filter(f => f.type === 'emergency' || (f.type === 'hospital' && f.open24))
      .sort((a, b) => (a.dist ?? 1e9) - (b.dist ?? 1e9) || a.name.localeCompare(b.name));
    this.$('emergencyList').innerHTML = list.map(f => this.card(f)).join('');
  },

  select(id, fromList) {
    const f = Data.byId(id);
    if (!f) return;
    this.selected = f.id;
    if (this.$('view-map').classList.contains('active') === false) this.show('map');
    MapView.focus(f);
    this.$('details').innerHTML = this.detailsHTML(f);
    this.$('details').classList.add('show');
    this.markSelected(fromList);
  },

  closeDetails() {
    this.selected = null;
    this.$('details').classList.remove('show');
    MapView.drawLine(null);
    this.markSelected();
  },

  markSelected(scroll) {
    document.querySelectorAll('#list .card').forEach(c => {
      const on = Number(c.dataset.id) === this.selected;
      c.classList.toggle('selected', on);
      if (on && !scroll) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  },

  detailsHTML(f) {
    const t = Data.types[f.type];
    const from = MapView.user ? `from=${MapView.user.lat},${MapView.user.lng}&` : '';
    const dir = `https://www.openstreetmap.org/directions?${from}to=${f.lat},${f.lng}`;
    return `<button class="icon-btn close" aria-label="Close details"><i class="fa-solid fa-xmark"></i></button>
      <div class="ico big" style="--c:${t.color}"><i class="fa-solid ${t.icon}"></i></div>
      <h2>${f.name}</h2>
      <div class="meta"><span class="badge" style="--c:${t.color}">${t.label}</span>${f.open24 ? '<span class="badge open">Open 24/7</span>' : '<span class="badge">Limited hours</span>'}</div>
      ${f.dist != null ? `<p class="distance"><i class="fa-solid fa-route"></i> ${f.dist.toFixed(2)} km from you (straight line)</p>`
        : '<p class="distance muted">Turn on "My location" to see the distance.</p>'}
      <p><i class="fa-solid fa-location-dot"></i> ${f.address}</p>
      <p><i class="fa-solid fa-phone"></i> ${f.phone} <small>(demo number)</small></p>
      <h4>Available services</h4>
      <div class="tags">${f.services.map(s => `<span>${s}</span>`).join('')}</div>
      <a class="btn primary" href="${dir}" target="_blank" rel="noopener"><i class="fa-solid fa-diamond-turn-right"></i>Get directions</a>`;
  },

  locate(thenSort) {
    const btn = this.$('locateBtn');
    btn.disabled = true;
    btn.querySelector('span').textContent = 'Locating...';
    MapView.locate(() => {
      Data.list.forEach(f => f.dist = Data.distance(MapView.user, f));
      btn.disabled = false;
      btn.querySelector('span').textContent = 'My location';
      if (thenSort) { Filters.state.sort = 'distance'; this.$('sortSel').value = 'distance'; }
      this.refresh(false);
      if (this.selected) { MapView.drawLine(Data.byId(this.selected)); this.$('details').innerHTML = this.detailsHTML(Data.byId(this.selected)); }
      this.renderEmergency();
      this.toast('Location found. Distances are straight-line estimates.');
    }, msg => {
      btn.disabled = false;
      btn.querySelector('span').textContent = 'My location';
      this.toast(msg);
    });
  },

  toast(msg) {
    const t = this.$('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(this._t);
    this._t = setTimeout(() => t.classList.remove('show'), 4500);
  }
};
document.addEventListener('DOMContentLoaded', () => App.init());
