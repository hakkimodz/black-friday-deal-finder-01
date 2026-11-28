// A deal finder: every deal and a page for each, on hash routes. The deals are in data.js, so the site needs no
// network to show them; each deal links out to its store. Filters live in a small state object and re-render the
// list in place, so the search box keeps focus while typing.
//
//   #/            the list, with search and filters
//   #/deal/<id>   one deal
//
// window.__shotReady is false while a page renders and true once it is on screen, so a screenshot script knows when
// to capture.

import { deals } from './data.js';
import { applyFilters, deal, list, missing, rows } from './views.js';

const app = document.getElementById('app');
const filters = { q: '', category: 'All', store: 'All', verdict: 'All', minOff: '0', sort: 'off' };

function readForm(form) {
  const data = new FormData(form);
  filters.q = data.get('q') ?? '';
  filters.category = data.get('category') ?? 'All';
  filters.store = data.get('store') ?? 'All';
  filters.verdict = data.get('verdict') ?? 'All';
  filters.minOff = data.get('minOff') ?? '0';
  filters.sort = data.get('sort') ?? 'off';
}

function updateCount() {
  const count = document.getElementById('count');
  if (!count) return;
  const n = applyFilters(deals, filters).length;
  count.textContent = n === deals.length ? `Showing all ${n} deals` : `Showing ${n} of ${deals.length} deals`;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Black Friday Deal Finder`;
    app.innerHTML = found ? deal(found) : missing();
  } else {
    document.title = 'Black Friday Deal Finder';
    app.innerHTML = list(deals, filters);
    const form = document.getElementById('filters');
    form.addEventListener('input', () => {
      readForm(form);
      const shown = app.querySelector('.deals');
      shown.innerHTML = rows(deals, filters);
      updateCount();
    });
    form.addEventListener('submit', (event) => event.preventDefault());
    updateCount();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
