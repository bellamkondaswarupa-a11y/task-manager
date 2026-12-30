const $ = (id) => document.getElementById(id);
const state = { page: 1, totalPages: 1 };

async function api(url, opts) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opts });
  const body = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error((body && body.error) || 'Request failed');
  return body;
}

async function load() {
  $('clearCompleted').disabled = true;
  const p = new URLSearchParams({
    q: $('search').value, status: $('statusFilter').value,
    priority: $('priorityFilter').value, page: state.page, limit: 10,
  });
  const data = await api('/api/tasks?' + p);
  state.totalPages = data.totalPages;
  if (state.page > data.totalPages) { state.page = data.totalPages; return load(); }
  render(data);
  try {
    const completed = await api('/api/tasks?status=done&page=1&limit=1');
    $('clearCompleted').disabled = completed.total === 0;
  } catch (e) { $('error').textContent = e.message; }
}

function cell(text, cls) {
  const td = document.createElement('td');
  td.textContent = text;
  if (cls) td.className = cls;
  return td;
}

function render(data) {
  const list = $('list');
  list.replaceChildren();
  for (const t of data.items) {
    const tr = document.createElement('tr');
    tr.dataset.testid = 'task-row';
    if (t.done) tr.classList.add('done');

    const cbTd = document.createElement('td');
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = !!t.done; cb.className = 'toggle';
    cb.onchange = async () => { await api(`/api/tasks/${t.id}/toggle`, { method: 'PATCH' }); load(); };
    cbTd.appendChild(cb);

    const delTd = document.createElement('td');
    const edit = document.createElement('button');
    edit.textContent = 'Edit'; edit.className = 'edit';
    edit.onclick = async () => {
      const title = window.prompt('Edit task title', t.title);
      if (title === null) return;
      $('error').textContent = '';
      try {
        await api(`/api/tasks/${t.id}`, { method: 'PATCH', body: JSON.stringify({ title }) });
        load();
      } catch (e) { $('error').textContent = e.message; }
    };
    const del = document.createElement('button');
    del.textContent = 'Delete'; del.className = 'delete';
    del.onclick = async () => { await api(`/api/tasks/${t.id}`, { method: 'DELETE' }); load(); };
    delTd.append(edit, ' ', del);

    tr.append(cbTd, cell(t.title, 'title'), cell(t.priority, 'badge ' + t.priority), cell(t.dueDate || '-'), delTd);
    list.appendChild(tr);
  }
  $('pageInfo').textContent = `Page ${data.page} of ${data.totalPages} (${data.total} tasks)`;
  $('prev').disabled = data.page <= 1;
  $('next').disabled = data.page >= data.totalPages;
}

$('add').onclick = async () => {
  $('error').textContent = '';
  try {
    await api('/api/tasks', { method: 'POST', body: JSON.stringify({
      title: $('title').value, priority: $('priority').value, dueDate: $('dueDate').value || undefined }) });
    $('title').value = ''; $('dueDate').value = '';
    state.page = 1; load();
  } catch (e) { $('error').textContent = e.message; }
};

$('clearCompleted').onclick = async () => {
  if (!window.confirm('Delete all completed tasks?')) return;
  $('error').textContent = '';
  try {
    await api('/api/tasks/completed', { method: 'DELETE' });
    load();
  } catch (e) { $('error').textContent = e.message; }
};

let timer;
$('search').oninput = () => { clearTimeout(timer); timer = setTimeout(() => { state.page = 1; load(); }, 250); };
$('statusFilter').onchange = $('priorityFilter').onchange = () => { state.page = 1; load(); };
$('prev').onclick = () => { state.page--; load(); };
$('next').onclick = () => { state.page++; load(); };
load();