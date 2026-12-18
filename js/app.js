const field = (label, input) => `<label>${label}${input}</label>`;
const formButtons =
  '<div class="actions"><button class="btn primary">Save</button><button type="button" class="btn" data-act="close">Cancel</button></div>';

function toast(text, undo) {
  $('toast').innerHTML = `${text}${undo ? '<button id="undo" type="button">Undo</button>' : ''}`;
  $('toast').hidden = false;
  if (undo)
    $('undo').onclick = () => {
      undo();
      $('toast').hidden = true;
    };
  clearTimeout(toast.timer);
  toast.timer = setTimeout(
    () => {
      $('toast').hidden = true;
    },
    undo ? 5000 : 2200,
  );
}

function popup(html) {
  $('dialog').innerHTML = html;
  $('dialog').showModal();
}

function removeWithUndo(label, remove) {
  const backup = JSON.stringify(db);
  const hash = location.hash;
  remove();
  save();
  toast(label, () => {
    db = JSON.parse(backup);
    location.hash = hash;
    save();
  });
}

function appForm(id) {
  const a = find(id);
  popup(`<form id="appForm" class="stack"><h2>${a ? 'Edit' : 'New'} application</h2>
    ${field('Name', `<input name="name" value="${esc(a?.name)}" maxlength="60" required>`)}
    ${field('Deadline', `<input name="deadline" type="date" value="${a?.deadline || ''}">`)}
    ${field('Notes', `<input name="notes" value="${esc(a?.notes)}" maxlength="120">`)}${formButtons}</form>`);
  $('appForm').onsubmit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    $('dialog').close();
    if (a) Object.assign(a, data);
    else {
      const created = { id: uid(), ...data, items: [] };
      db.push(created);
      location.hash = created.id;
    }
    save();
    toast('Saved');
  };
}

function itemForm(id) {
  const item = currentApp().items.find((i) => i.id === id);
  popup(`<form id="itemEdit" class="stack"><h2>Edit requirement</h2>
    ${field('Requirement', `<input name="text" value="${esc(item.text)}" maxlength="80" required>`)}
    ${field('Note (optional)', `<input name="note" value="${esc(item.note)}" maxlength="120">`)}${formButtons}</form>`);
  $('itemEdit').onsubmit = (e) => {
    e.preventDefault();
    Object.assign(item, Object.fromEntries(new FormData(e.target)));
    $('dialog').close();
    save();
    toast('Saved');
  };
}

function exportBackup() {
  const link = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' })),
    download: 'requirements-checklist.json',
  });
  link.click();
}

async function importBackup(file) {
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data) || !data.every((a) => a.id && Array.isArray(a.items))) throw new Error();
    db = data;
    location.hash = '';
    save();
    toast('Backup restored');
  } catch {
    toast('That file is not a valid backup');
  }
}

const actions = {
  new: () => appForm(),
  close: () => $('dialog').close(),
  filter: (value) => {
    filter = value;
    render();
  },
  editApp: appForm,
  editItem: itemForm,
  print: () => print(),
  removeApp: (id) =>
    removeWithUndo('Application deleted', () => {
      db = db.filter((a) => a.id !== id);
      location.hash = '';
    }),
  removeItem: (id) => {
    const app = currentApp();
    removeWithUndo('Requirement deleted', () => {
      app.items = app.items.filter((i) => i.id !== id);
    });
  },
};

document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-act]');
  if (target) actions[target.dataset.act]?.(target.dataset.id);
});

document.addEventListener('change', (e) => {
  if (!e.target.dataset.item) return;
  currentApp().items.find((i) => i.id === e.target.dataset.item).done = e.target.checked;
  save();
});

document.addEventListener('submit', (e) => {
  if (e.target.id !== 'itemForm') return;
  e.preventDefault();
  currentApp().items.push({ id: uid(), text: e.target.text.value.trim(), note: '', done: false });
  save();
  $('itemForm').text.focus();
});

$('newBtn').onclick = () => appForm();
$('exportBtn').onclick = exportBackup;
$('importInput').onchange = (e) => {
  importBackup(e.target.files[0]);
  e.target.value = '';
};
window.onhashchange = () => {
  window.scrollTo(0, 0);
  render();
};
render();