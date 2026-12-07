/* filters.js - category chips, 24/7 toggle and sorting */
const Filters = {
  state: { category: 'all', open: false, sort: 'name' },
  build(box, onChange) {
    const items = [['all', 'All', 'fa-layer-group']]
      .concat(Object.entries(Data.types).map(([k, v]) => [k, v.label, v.icon]));
    box.innerHTML = items.map(([k, l, i]) =>
      `<button class="chip${k === 'all' ? ' active' : ''}" data-cat="${k}"><i class="fa-solid ${i}"></i>${l}</button>`).join('');
    box.onclick = e => {
      const b = e.target.closest('.chip');
      if (!b) return;
      this.state.category = b.dataset.cat;
      box.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === b));
      onChange();
    };
  },
  reset(box) {
    this.state = { category: 'all', open: false, sort: 'name' };
    box.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.cat === 'all'));
  },
  apply(list) {
    const s = this.state;
    const out = list.filter(f => (s.category === 'all' || f.type === s.category) && (!s.open || f.open24));
    out.sort(s.sort === 'distance'
      ? (a, b) => (a.dist ?? 1e9) - (b.dist ?? 1e9)
      : (a, b) => a.name.localeCompare(b.name));
    return out;
  }
};
