import { test, expect } from './fixtures.js'
import { hasAdminCredentials, signInAsAdmin } from './helpers/admin.js'

test.use({ screenshot: 'off', trace: 'off', video: 'off' })

test('protected admin pages redirect unauthenticated visitors to sign in', async ({ page }) => {
  await page.goto('/admin/profile')
  await expect(page).toHaveURL(/\/admin\/login$/)
  await expect(page.getByRole('heading', { name: 'Admin sign in' })).toBeVisible()
})

test('configured administrator can sign in and sign out', async ({ page }) => {
  test.skip(!hasAdminCredentials, 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD for the read-only admin sign-in check.')

  await signInAsAdmin(page)
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
  await page.getByRole('button', { name: /Sign out/ }).click()
  await expect(page).toHaveURL(/\/admin\/login$/)
})
