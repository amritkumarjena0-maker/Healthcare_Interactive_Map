/* map.js - Leaflet map, markers, geolocation */
const MapView = {
  map: null, layer: null, markers: {}, userMarker: null, line: null, user: null, onPick: null,
  init(onPick) {
    this.onPick = onPick;
    this.map = L.map('map').setView(Data.center, 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(this.map);
    this.layer = L.layerGroup().addTo(this.map);
  },
  icon(f) {
    const t = Data.types[f.type];
    return L.divIcon({
      className: '',
      html: `<div class="pin" style="--c:${t.color}"><i class="fa-solid ${t.icon}"></i></div>`,
      iconSize: [34, 34], iconAnchor: [17, 34], popupAnchor: [0, -30]
    });
  },
  render(list, fit = true) {
    this.layer.clearLayers();
    this.markers = {};
    list.forEach(f => {
      const m = L.marker([f.lat, f.lng], { icon: this.icon(f), title: f.name }).addTo(this.layer);
      m.bindTooltip(f.name);
      m.on('click', () => this.onPick(f));
      this.markers[f.id] = m;
    });
    if (fit && list.length) {
      this.map.fitBounds(L.latLngBounds(list.map(f => [f.lat, f.lng])).pad(0.2), { maxZoom: 15 });
    }
  },
  focus(f) {
    this.map.flyTo([f.lat, f.lng], 15, { duration: 0.8 });
    this.drawLine(f);
  },
  drawLine(f) {
    if (this.line) { this.map.removeLayer(this.line); this.line = null; }
    if (this.user && f) {
      this.line = L.polyline([[this.user.lat, this.user.lng], [f.lat, f.lng]],
        { color: '#0d9488', dashArray: '8 8', weight: 3 }).addTo(this.map);
    }
  },
  setUser(p) {
    this.user = p;
    if (this.userMarker) this.map.removeLayer(this.userMarker);
    this.userMarker = L.marker([p.lat, p.lng], {
      icon: L.divIcon({ className: '', html: '<div class="me"></div>', iconSize: [20, 20] })
    }).addTo(this.map).bindTooltip('You are here');
    this.map.flyTo([p.lat, p.lng], 13);
  },
  locate(ok, fail) {
    if (!navigator.geolocation) { fail('Geolocation is not supported by this browser.'); return; }
    navigator.geolocation.getCurrentPosition(
      pos => { this.setUser({ lat: pos.coords.latitude, lng: pos.coords.longitude }); ok(); },
      err => fail({
        1: 'Location permission denied. You can still search and browse the map.',
        2: 'Your position is unavailable right now. Try again later.',
        3: 'The location request timed out. Try again.'
      }[err.code] || 'Could not get your location.'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  },
  resize() { setTimeout(() => this.map && this.map.invalidateSize(), 60); }
};
