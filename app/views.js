// HTML for each page, built from the deal data. Every value is escaped before it goes into the page.
// Filters: free-text search, category, store, minimum discount. Sort: biggest % off, biggest $ saved,
// lowest price, or A-Z. The verdict badge says whether the deal is really a deal.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString('en-US')}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

export function allCategories(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}
export function allStores(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

export function applyFilters(deals, f) {
  const q = (f.q ?? '').trim().toLowerCase();
  let shown = deals.filter(
    (d) =>
      (q === '' || `${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().includes(q)) &&
      (f.category === 'All' || d.category === f.category) &&
      (f.store === 'All' || d.store === f.store) &&
      (f.verdict === 'All' || d.verdict === f.verdict) &&
      percentOff(d) >= (Number(f.minOff) || 0),
  );
  const sort = f.sort ?? 'off';
  const by = {
    off: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    saved: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
    price: (a, b) => a.price - b.price || percentOff(b) - percentOff(a),
    name: (a, b) => a.title.localeCompare(b.title),
  }[sort] ?? ((a, b) => 0);
  return [...shown].sort(by);
}

export function statsLine(deals) {
  const avg = Math.round(deals.reduce((s, d) => s + percentOff(d), 0) / deals.length);
  const best = deals.reduce((a, b) => (saved(b) > saved(a) ? b : a), deals[0]);
  return `<p class="stats">${deals.length} deals checked · average ${avg}% off · biggest saving ${usd(saved(best))} on the ${escape(best.title)}</p>`;
}

function verdictClass(v) {
  return {
    'All-time low': 'v-best',
    'Lowest of the year': 'v-best',
    'Deep discount': 'v-deep',
    'Solid deal': 'v-solid',
    'Modest discount': 'v-modest',
  }[v] ?? 'v-solid';
}

export function card(d) {
  return `<li class="card">
  <a class="card-title" href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a>
  <span class="card-meta">${escape(d.store)} · ${escape(d.category)}</span>
  <span class="card-price">${usd(d.price)} <s>${usd(d.was)}</s></span>
  <span class="card-off">${percentOff(d)}% off · save ${usd(saved(d))}</span>
  <span class="verdict ${verdictClass(d.verdict)}">${escape(d.verdict)}</span>
  <span class="card-note">${escape(d.note)}</span>
</li>`;
}

export function rows(deals, filters) {
  const shown = applyFilters(deals, filters);
  if (shown.length === 0) return '<li class="empty">No deal matches those filters. Try widening the search.</li>';
  return shown.map(card).join('');
}

function options(values, current, allLabel) {
  return [`<option value="All"${current === 'All' ? ' selected' : ''}>${allLabel}</option>`]
    .concat(values.map((v) => `<option value="${escape(v)}"${v === current ? ' selected' : ''}>${escape(v)}</option>`))
    .join('');
}

export function list(deals, filters) {
  const f = { q: '', category: 'All', store: 'All', verdict: 'All', minOff: '0', sort: 'off', ...filters };
  const verdicts = ['All-time low', 'Lowest of the year', 'Deep discount', 'Solid deal', 'Modest discount'];
  return `<h1>Black Friday Deal Finder</h1>
<p class="lede">Twenty real Black Friday and Cyber Monday deals, found and price-checked on 28 November 2026. Every deal shows the store, the sale price, the usual price, when it was checked — and an honest verdict on whether it is really a deal.</p>
${statsLine(deals)}
<form class="filters" id="filters">
  <label>Search <input type="search" name="q" value="${escape(f.q)}" placeholder="AirPods, TV, LEGO…"></label>
  <label>Category <select name="category">${options(allCategories(deals), f.category, 'All categories')}</select></label>
  <label>Store <select name="store">${options(allStores(deals), f.store, 'All stores')}</select></label>
  <label>Verdict <select name="verdict">${options(verdicts, f.verdict, 'Any verdict')}</select></label>
  <label>At least <select name="minOff">
    ${['0', '20', '40', '50', '60'].map((v) => `<option value="${v}"${f.minOff === v ? ' selected' : ''}>${v}% off</option>`).join('')}
  </select></label>
  <label>Sort by <select name="sort">
    <option value="off"${f.sort === 'off' ? ' selected' : ''}>Biggest % off</option>
    <option value="saved"${f.sort === 'saved' ? ' selected' : ''}>Biggest $ saved</option>
    <option value="price"${f.sort === 'price' ? ' selected' : ''}>Lowest price</option>
    <option value="name"${f.sort === 'name' ? ' selected' : ''}>Name A–Z</option>
  </select></label>
</form>
<p class="count" id="count"></p>
<ul class="deals">${rows(deals, f)}</ul>`;
}

export function deal(d) {
  return `<p><a href="#/">&larr; All deals</a></p>
<h1>${escape(d.title)}</h1>
<p><span class="verdict ${verdictClass(d.verdict)}">${escape(d.verdict)}</span></p>
<dl>
  <dt>Store</dt><dd>${escape(d.store)}</dd>
  <dt>Category</dt><dd>${escape(d.category)}</dd>
  <dt>Sale price</dt><dd>${usd(d.price)}</dd>
  <dt>Usual price</dt><dd>${usd(d.was)}</dd>
  <dt>You save</dt><dd>${usd(saved(d))} (${percentOff(d)}% off)</dd>
  <dt>Checked</dt><dd>${day(d.checked)}</dd>
  <dt>Read in</dt><dd>${escape(d.source)}</dd>
</dl>
<p class="note">${escape(d.note)}</p>
<p><a class="buy" href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} &rarr;</a></p>
<p class="fine">Prices were live when checked and can change or sell out. The link opens the store's own search for this product.</p>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
