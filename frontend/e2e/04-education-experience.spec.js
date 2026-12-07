import { test, expect } from './fixtures.js'

test('Education displays education records', async ({ page }) => {
  await page.goto('/education')

  await expect(page.getByRole('heading', { name: 'Education', exact: true })).toBeVisible()
  await expect(page.locator('main h2').first()).toBeVisible()
})

test('Experience displays work history', async ({ page }) => {
  await page.goto('/experience')

  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeVisible()
  await expect(page.locator('main h2').first()).toBeVisible()
})
