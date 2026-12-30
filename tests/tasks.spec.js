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