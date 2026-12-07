import { test, expect } from './fixtures.js'

test('About Me displays profile sections and the resume link', async ({ page }) => {
  await page.goto('/about')

  await expect(page.getByRole('heading', { name: 'About Me', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Open To' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Currently' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Technical Interests' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'View Resume' })).toHaveAttribute('href', '/resume')
})

test('Services displays the available service cards', async ({ page }) => {
  await page.goto('/services')

  await expect(page.getByRole('heading', { name: 'Services', exact: true })).toBeVisible()
  await expect(page.locator('main h2').first()).toBeVisible()
})
