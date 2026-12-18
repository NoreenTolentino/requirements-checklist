const KEY = 'requirements-checklist';
const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const uid = () => Math.random().toString(36).slice(2, 9);
const daysUntil = (date) => Math.ceil((new Date(date + 'T00:00') - new Date().setHours(0, 0, 0, 0)) / 864e5);

let db;
try {
  db = JSON.parse(localStorage.getItem(KEY)) || [];
} catch {
  db = [];
}

const fmtDate = (date) => new Date(date + 'T00:00').toLocaleDateString('en', { dateStyle: 'medium' });
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const find = (id) => db.find((a) => a.id === id);

function progress(a) {
  const done = a.items.filter((i) => i.done).length;
  const total = a.items.length;
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

function state(a) {
  const { done, total } = progress(a);
  if (total && done === total) return 'Complete';
  return a.deadline && daysUntil(a.deadline) < 0 ? 'Overdue' : 'In progress';
}

function dueInfo(a) {
  if (state(a) === 'Complete') return ['Complete', 'good'];
  if (!a.deadline) return ['No deadline', ''];
  const days = daysUntil(a.deadline);
  if (days < 0) return [`Overdue by ${plural(-days, 'day')}`, 'bad'];
  if (days === 0) return ['Due today', 'warn'];
  return [`${plural(days, 'day')} left`, days <= 7 ? 'warn' : ''];
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(db));
  render();
}