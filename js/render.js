const FILTERS = ['All', 'In progress', 'Complete', 'Overdue'];
let filter = 'All';

const button = (act, label, id = '', style = '') =>
  `<button class="btn ${style}" data-act="${act}" data-id="${id}">${label}</button>`;
const currentApp = () => find(location.hash.slice(1));

function chip(a) {
  const [label, tone] = dueInfo(a);
  return `<span class="chip ${tone}">${label}</span>`;
}

function ring(a, size = '') {
  const { pct } = progress(a);
  return `<div class="ring ${size}" style="--p:${pct}"><b>${pct}%</b></div>`;
}

function card(a) {
  const { done, total } = progress(a);
  const tone = dueInfo(a)[1] || 'plain';
  const due = a.deadline ? `, due ${fmtDate(a.deadline)}` : '';
  return `<a class="card lift tone-${tone}" href="#${a.id}">${ring(a)}
    <div><h2>${esc(a.name)}</h2>${chip(a)}<p>${done} of ${total} done${due}</p></div></a>`;
}

function renderHome() {
  const items = db.flatMap((a) => a.items);
  const dueSoon = db.filter(
    (a) => state(a) !== 'Complete' && a.deadline && daysUntil(a.deadline) >= 0 && daysUntil(a.deadline) <= 7,
  );
  const stats = [
    ['Applications', db.length],
    ['Requirements done', `${items.filter((i) => i.done).length} / ${items.length}`],
    ['Due in 7 days', dueSoon.length],
    ['Overdue', db.filter((a) => state(a) === 'Overdue').length],
  ];
  $('summary').innerHTML = stats
    .map(([label, value]) => `<div class="stat"><span>${label}</span><strong>${value}</strong></div>`)
    .join('');
  $('filters').innerHTML = FILTERS.map(
    (f) => `<button class="pill ${f === filter ? 'on' : ''}" data-act="filter" data-id="${f}">${f}</button>`,
  ).join('');

  const cards = db
    .filter((a) => filter === 'All' || state(a) === filter)
    .sort(
      (a, b) => (state(a) === 'Complete') - (state(b) === 'Complete') || (a.deadline || '9').localeCompare(b.deadline || '9'),
    );
  $('list').innerHTML = cards.length
    ? cards.map(card).join('')
    : `<div class="empty"><h2>${db.length ? 'Nothing here' : 'No applications yet'}</h2><p>${db.length ? 'No application matches this filter.' : 'Create an application, then add your own requirements to it.'}</p>${button('new', 'New application', '', 'primary')}</div>`;
}

function itemRow(item) {
  const note = item.note ? `<small>${esc(item.note)}</small>` : '';
  return `<li class="${item.done ? 'done' : ''}">
    <label><input type="checkbox" data-item="${item.id}" ${item.done ? 'checked' : ''}><span>${esc(item.text)}${note}</span></label>
    <span class="row-actions no-print">${button('editItem', 'Edit', item.id, 'small')}${button('removeItem', 'Delete', item.id, 'small')}</span></li>`;
}

function renderDetail(a) {
  const { done, total } = progress(a);
  const finished = state(a) === 'Complete';
  $('detail').innerHTML = `<a class="back no-print" href="#">&larr; All applications</a>
    <div class="detail-grid">
      <aside class="card summary">${ring(a, 'big')}<h1>${esc(a.name)}</h1>${chip(a)}
        <p>${done} of ${total} done</p>
        <p>${a.deadline ? 'Deadline ' + fmtDate(a.deadline) : 'No deadline set'}</p>
        ${a.notes ? `<p class="notes">${esc(a.notes)}</p>` : ''}
        <div class="actions no-print">${button('editApp', 'Edit', a.id)}${button('print', 'Print')}${button('removeApp', 'Delete', a.id, 'danger')}</div>
      </aside>
      <section class="card">
        <h2>Requirements</h2>
        ${finished ? '<p class="banner">All requirements are complete.</p>' : ''}
        <ul class="items">${a.items.map(itemRow).join('') || '<li class="empty-row">No requirements yet. Add the first one below.</li>'}</ul>
        <form id="itemForm" class="add no-print"><input name="text" placeholder="Add a requirement" maxlength="80" required><button class="btn primary">Add</button></form>
      </section>
    </div>`;
}

function render() {
  const app = currentApp();
  $('home').hidden = !!app;
  $('detail').hidden = !app;
  if (app) renderDetail(app);
  else renderHome();
}