import { test, expect } from "@playwright/test";

test("user creates an example and it persists", async ({ page, request }) => {
  // 1. The home page renders successfully
  await page.goto("/");
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Blank page" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Made with Dyad" })).toBeVisible();

  // 2. Validation guard: POST without a name is rejected
  const invalidResponse = await request.post("/api/examples", { data: {} });
  expect(invalidResponse.status()).toBe(400);

  // 3. Create a new example with a unique name so repeated runs don't collide
  const uniqueName = `e2e-example-${Date.now()}`;
  const createResponse = await request.post("/api/examples", {
    data: { name: uniqueName },
  });
  expect(createResponse.status()).toBe(201);

  const created = await createResponse.json();
  expect(typeof created.id).toBe("number");
  expect(created.name).toBe(uniqueName);
  // createdAt is a valid ISO timestamp
  expect(new Date(created.createdAt).toISOString()).toBe(created.createdAt);

  // 4. The record is persisted and returned by GET /api/examples
  const listResponse = await request.get("/api/examples");
  expect(listResponse.status()).toBe(200);

  const examples = await listResponse.json();
  expect(examples).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        id: created.id,
        name: uniqueName,
        createdAt: created.createdAt,
      }),
    ]),
  );
});
