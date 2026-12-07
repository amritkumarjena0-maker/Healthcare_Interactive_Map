/* search.js - text search by name, address, type and services */
const Search = {
  query: '',
  match(f, q) {
    q = q.trim().toLowerCase();
    if (!q) return true;
    return [f.name, f.address, f.type, Data.types[f.type].label, ...f.services].join(' ').toLowerCase().includes(q);
  },
  apply(list) { return list.filter(f => this.match(f, this.query)); },
  bind(input, clearBtn, onChange) {
    let t;
    input.addEventListener('input', () => {
      clearTimeout(t);
      t = setTimeout(() => { this.query = input.value; clearBtn.hidden = !input.value; onChange(); }, 200);
    });
    clearBtn.onclick = () => this.clear(input, clearBtn, onChange);
  },
  clear(input, clearBtn, onChange) {
    input.value = ''; this.query = ''; clearBtn.hidden = true;
    if (onChange) onChange();
    input.focus();
  }
};
