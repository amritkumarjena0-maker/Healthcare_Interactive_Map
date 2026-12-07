/* statistics.js - KPI cards and Chart.js charts */
const Stats = {
  charts: [],
  render(list) {
    const css = getComputedStyle(document.documentElement);
    const text = css.getPropertyValue('--muted').trim(), grid = css.getPropertyValue('--border').trim();
    const keys = Object.keys(Data.types), colors = keys.map(k => Data.types[k].color);
    const count = k => list.filter(f => f.type === k).length;
    const services = {};
    list.forEach(f => f.services.forEach(s => services[s] = (services[s] || 0) + 1));
    const top = Object.entries(services).sort((a, b) => b[1] - a[1]).slice(0, 8);

    document.getElementById('kpis').innerHTML = [
      ['fa-location-dot', list.length, 'Total facilities'],
      ['fa-clock', list.filter(f => f.open24).length, 'Open 24/7'],
      ['fa-stethoscope', Object.keys(services).length, 'Distinct services'],
      ['fa-truck-medical', count('emergency'), 'Emergency units']
    ].map(([i, n, l]) => `<div class="kpi"><i class="fa-solid ${i}"></i><div><b>${n}</b><span>${l}</span></div></div>`).join('');

    this.charts.forEach(c => c.destroy());
    const base = { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: text } } } };
    const axes = { x: { ticks: { color: text }, grid: { color: grid } }, y: { ticks: { color: text, precision: 0 }, grid: { color: grid }, beginAtZero: true } };
    const labels = keys.map(k => Data.types[k].label);
    this.charts = [
      new Chart('typeChart', { type: 'doughnut', data: { labels, datasets: [{ data: keys.map(count), backgroundColor: colors, borderWidth: 0 }] },
        options: { ...base, cutout: '62%' } }),
      new Chart('serviceChart', { type: 'bar', data: { labels: top.map(t => t[0]), datasets: [{ label: 'Facilities', data: top.map(t => t[1]), backgroundColor: '#0d9488', borderRadius: 8 }] },
        options: { ...base, indexAxis: 'y', scales: axes, plugins: { legend: { display: false } } } }),
      new Chart('openChart', { type: 'bar', data: { labels, datasets: [
        { label: 'Open 24/7', data: keys.map(k => list.filter(f => f.type === k && f.open24).length), backgroundColor: '#1565c0', borderRadius: 6 },
        { label: 'Limited hours', data: keys.map(k => list.filter(f => f.type === k && !f.open24).length), backgroundColor: '#93c5fd', borderRadius: 6 }] },
        options: { ...base, scales: { x: { ...axes.x, stacked: true }, y: { ...axes.y, stacked: true } } } })
    ];
  }
};
