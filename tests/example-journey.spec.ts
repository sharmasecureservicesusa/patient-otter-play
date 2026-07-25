import { test, expect } from '@playwright/test';

test('user creates and deletes an example through the UI', async ({ page, request }) => {
  // 1. The home page renders the example manager
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Examples' })).toBeVisible();

  // 2. Validation guard: POST without a name is rejected
  const invalidResponse = await request.post('/api/examples', { data: {} });
  expect(invalidResponse.status()).toBe(400);

  // 3. Create a new example with a unique name
  const uniqueName = `e2e-example-${Date.now()}`;
  const nameInput = page.getByLabel('Name');
  await nameInput.fill(uniqueName);
  await page.getByRole('button', { name: 'Add' }).click();

  // 4. The new example appears in the list
  const exampleItem = page.getByText(uniqueName);
  await expect(exampleItem).toBeVisible();

  // 5. Delete the example
  await page
    .getByRole('button', { name: `Delete ${uniqueName}` })
    .click();

  // 6. The example is removed from the list
  await expect(exampleItem).not.toBeVisible();

  // 7. The API confirms the list is empty
  const listResponse = await request.get('/api/examples');
  expect(listResponse.status()).toBe(200);
  const examples = await listResponse.json();
  expect(examples).not.toEqual(
    expect.arrayContaining([expect.objectContaining({ name: uniqueName })]),
  );
});