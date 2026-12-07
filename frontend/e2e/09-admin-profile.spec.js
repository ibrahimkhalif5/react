import { test, expect } from './fixtures.js'
import { hasAdminCredentials, signInAsAdmin, skipWithoutSafeDatabase } from './helpers/admin.js'
import { randomUUID } from 'node:crypto'

test.use({ screenshot: 'off', trace: 'off', video: 'off' })

test('administrator can view profile fields without saving changes', async ({ page }) => {
  test.skip(!hasAdminCredentials, 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to enable read-only admin checks.')

  await signInAsAdmin(page)
  await page.getByRole('link', { name: 'Profile', exact: true }).click()

  await expect(page.getByRole('heading', { name: 'Profile', exact: true })).toBeVisible()
  await expect(page.getByLabel('Full name', { exact: true })).toBeVisible()
  await expect(page.getByLabel('Professional headline', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Save profile' })).toBeVisible()
})

test('administrator can update and restore the profile display name in the E2E database', async ({ page, request }) => {
  skipWithoutSafeDatabase(test)
  test.skip(!hasAdminCredentials, 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD. The account must match backend ADMIN_EMAIL and exist in the isolated E2E database.')

  await signInAsAdmin(page)
  await page.getByRole('link', { name: 'Profile', exact: true }).click()
  const displayName = page.getByLabel('Display name', { exact: true })
  await expect(displayName).toBeVisible()
  const originalName = await displayName.inputValue()
  const updatedName = `${originalName || 'Portfolio'} E2E ${randomUUID()}`
  let profileUrl

  try {
    await displayName.fill(updatedName)
    const updateResponsePromise = page.waitForResponse((response) => response.request().method() === 'PUT' && new URL(response.url()).pathname.endsWith('/api/profile'))
    await page.getByRole('button', { name: 'Save profile', exact: true }).click()
    const updateResponse = await updateResponsePromise
    expect(updateResponse.status()).toBe(200)
    profileUrl = updateResponse.url()
    expect((await updateResponse.json()).displayName).toBe(updatedName)

    const savedProfileResponse = await request.get(profileUrl)
    expect(savedProfileResponse.status()).toBe(200)
    expect((await savedProfileResponse.json()).displayName).toBe(updatedName)
  } finally {
    await page.goto('/admin/profile')
    await expect(page.getByLabel('Display name', { exact: true })).toBeVisible()
    await page.getByLabel('Display name', { exact: true }).fill(originalName)
    const restoreResponsePromise = page.waitForResponse((response) => response.request().method() === 'PUT' && new URL(response.url()).pathname.endsWith('/api/profile'))
    await page.getByRole('button', { name: 'Save profile', exact: true }).click()
    const restoreResponse = await restoreResponsePromise
    expect(restoreResponse.status()).toBe(200)
    const restoredProfileResponse = await request.get(profileUrl)
    expect((await restoredProfileResponse.json()).displayName).toBe(originalName)
  }
})
