import { test, expect } from './fixtures.js'

test('Skills shows grouped technology badges', async ({ page }) => {
  await page.goto('/skills')

  await expect(page.getByRole('heading', { name: 'Skills & Technologies', exact: true })).toBeVisible()
  await expect(page.locator('main h3').first()).toBeVisible()
  await expect(page.locator('.portfolio-badge').first()).toBeVisible()
})

test('Exploring shows learning topics and details', async ({ page }) => {
  await page.goto('/exploring')

  await expect(page.getByRole('heading', { name: "What I'm Exploring", exact: true })).toBeVisible()
  await expect(page.locator('main h2').first()).toBeVisible()
})
