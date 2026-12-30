const { test, expect } = require('@playwright/test');

const uid = () => Math.random().toString(36).slice(2, 8);
const add = async (page, title, priority = 'Medium', due) => {
  await page.fill('#title', title);
  await page.selectOption('#priority', priority);
  if (due) await page.fill('#dueDate', due);
  await page.click('#add');
};
const row = (page, title) => page.locator('[data-testid=task-row]', { hasText: title });

test.beforeEach(async ({ page }) => { await page.goto('/'); });

test('Add a valid task', async ({ page }) => {
  const t = 'Write report ' + uid();
  await add(page, t, 'High');
  await expect(row(page, t)).toContainText('High');
});

test('Reject an empty title', async ({ page }) => {
  await page.click('#add');
  await expect(page.locator('#error')).toContainText('Title is required');
});

test('Reject a past due date', async ({ page }) => {
  await add(page, 'Old ' + uid(), 'Low', '2000-01-01');
  await expect(page.locator('#error')).toContainText('Due date cannot be in the past');
});

test('Search tasks by title', async ({ page }) => {
  const a = 'milk' + uid(), b = 'report' + uid();
  await add(page, a); await add(page, b);
  await page.fill('#search', a);
  await expect(row(page, a)).toBeVisible();
  await expect(row(page, b)).toHaveCount(0);
});

test('Mark a task as done and persist', async ({ page }) => {
  const t = 'Pay bills ' + uid();
  await add(page, t);
  await row(page, t).locator('.toggle').check();
  await page.reload();
  await expect(row(page, t).locator('.toggle')).toBeChecked();
});

test('Delete a task', async ({ page }) => {
  const t = 'Temp ' + uid();
  await add(page, t);
  await row(page, t).locator('.delete').click();
  await expect(row(page, t)).toHaveCount(0);
});

test('Reject a malformed JSON body with 400', async ({ request }) => {
  const r = await request.post('/api/tasks', {
    headers: { 'Content-Type': 'application/json' },
    data: Buffer.from('{"title":'),
  });
  expect(r.status()).toBe(400);
  expect(await r.json()).toEqual({ error: 'Malformed JSON body' });
});

const editTitle = async (page, title, newTitle) => {
  page.once('dialog', (d) => d.accept(newTitle));
  await row(page, title).locator('.edit').click();
};

test('Edit a task title and persist', async ({ page }) => {
  const t = 'Draft ' + uid(), renamed = 'Final ' + uid();
  await add(page, t);
  await editTitle(page, t, renamed);
  await expect(row(page, renamed)).toBeVisible();
  await page.reload();
  await expect(row(page, renamed)).toBeVisible();
  await expect(row(page, t)).toHaveCount(0);
});

test('Cancel editing leaves the task title unchanged', async ({ page }) => {
  const t = 'Keep ' + uid();
  await add(page, t);
  page.once('dialog', (d) => d.dismiss());
  await row(page, t).locator('.edit').click();
  await expect(row(page, t)).toBeVisible();
  await page.reload();
  await expect(row(page, t)).toBeVisible();
});

for (const [name, badTitle] of [['an empty', '   '], ['a too long', 'x'.repeat(101)]]) {
  test(`Reject editing to ${name} title`, async ({ page }) => {
    const t = 'Keep ' + uid();
    await add(page, t);
    await editTitle(page, t, badTitle);
    await expect(page.locator('#error')).toContainText('Title is required (max 100 characters)');
    await page.reload();
    await expect(row(page, t)).toBeVisible();
  });
}

test('Editing a missing task returns 404', async ({ request }) => {
  const r = await request.patch('/api/tasks/999999999', { data: { title: 'Ghost' } });
  expect(r.status()).toBe(404);
  expect(await r.json()).toEqual({ error: 'Task not found' });
});

test('Clear completed stays available when its task is hidden by a filter', async ({ page }) => {
  const done = 'Done ' + uid();
  await page.request.delete('/api/tasks/completed');
  await page.reload();
  await expect(page.locator('#clearCompleted')).toBeDisabled();
  await add(page, done);
  await expect(row(page, done)).toBeVisible();
  await row(page, done).locator('.toggle').check();
  await expect(row(page, done)).toHaveClass('done');
  await expect(page.locator('#clearCompleted')).toBeEnabled();

  await page.fill('#search', 'No match ' + uid());
  await expect(page.locator('#pageInfo')).toContainText('(0 tasks)');
  await expect(page.locator('#clearCompleted')).toBeEnabled();
});

test('Clear completed removes only done tasks, after confirmation', async ({ page }) => {
  const done = 'Done ' + uid(), open = 'Open ' + uid();
  await page.request.delete('/api/tasks/completed');
  await page.reload();
  await expect(page.locator('#clearCompleted')).toBeDisabled();
  await add(page, done);
  // Add clears the title box after saving, so wait before typing the next one
  await expect(row(page, done)).toBeVisible();
  await add(page, open);
  await expect(row(page, open)).toBeVisible();
  await row(page, done).locator('.toggle').check();
  await expect(row(page, done)).toHaveClass('done');
  await expect(page.locator('#clearCompleted')).toBeEnabled();

  page.once('dialog', (d) => d.dismiss());
  await page.click('#clearCompleted');
  await page.reload();
  await expect(row(page, done)).toBeVisible();

  page.once('dialog', (d) => d.accept());
  await page.click('#clearCompleted');
  await expect(row(page, done)).toHaveCount(0);
  await expect(row(page, open)).toBeVisible();
  await expect(page.locator('#clearCompleted')).toBeDisabled();
});

test('Clear completed returns the count removed', async ({ request }) => {
  await request.delete('/api/tasks/completed');
  for (let i = 0; i < 2; i++) {
    const { id } = await (await request.post('/api/tasks', { data: { title: 'Count ' + uid() } })).json();
    await request.patch(`/api/tasks/${id}/toggle`);
  }
  const r = await request.delete('/api/tasks/completed');
  expect(r.status()).toBe(200);
  expect(await r.json()).toEqual({ removed: 2 });
  expect(await (await request.delete('/api/tasks/completed')).json()).toEqual({ removed: 0 });
});

test('Pagination shows 10 per page', async ({ page }) => {
  for (let i = 0; i < 12; i++) {
    const r = await page.request.post('/api/tasks', { data: { title: `Page task ${i} ${uid()}` } });
    expect(r.status()).toBe(201);
  }
  await page.reload();
  await expect(page.locator('[data-testid=task-row]')).toHaveCount(10);
  await expect(page.locator('#next')).toBeEnabled();
  await page.click('#next');
  await expect(page.locator('#prev')).toBeEnabled();
  await expect(page.locator('[data-testid=task-row]').first()).toBeVisible();
});