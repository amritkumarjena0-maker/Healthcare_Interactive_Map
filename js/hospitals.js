/* hospitals.js - data loading, category definitions and distance maths */
const Data = {
  list: [],
  center: [28.6139, 77.2090],
  types: {
    hospital:   { label: 'Hospital',   icon: 'fa-hospital',      color: '#1565c0' },
    clinic:     { label: 'Clinic',     icon: 'fa-user-doctor',   color: '#0d9488' },
    pharmacy:   { label: 'Pharmacy',   icon: 'fa-prescription-bottle-medical', color: '#7c3aed' },
    laboratory: { label: 'Laboratory', icon: 'fa-flask-vial',    color: '#d97706' },
    emergency:  { label: 'Emergency',  icon: 'fa-truck-medical', color: '#dc2626' }
  },
  async load() {
    const res = await fetch('data/hospitals.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    this.list = json.facilities;
    if (json.center) this.center = json.center;
  },
  byId(id) { return this.list.find(f => f.id === Number(id)); },
  /* Haversine formula: great-circle distance in km */
  distance(a, b) {
    const rad = d => d * Math.PI / 180, R = 6371;
    const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
};
