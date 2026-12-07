import { test, expect } from './fixtures.js'
import { hasAdminCredentials, signInAsAdmin, skipWithoutSafeDatabase } from './helpers/admin.js'
import { runResourceCrud } from './helpers/resource-crud.js'

test.use({ screenshot: 'off', trace: 'off', video: 'off' })

test.describe('Admin education and experience management', () => {
  test.skip(!hasAdminCredentials, 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD. The account must match backend ADMIN_EMAIL and exist in the isolated E2E database.')

  test.beforeEach(async ({ page }) => {
    await signInAsAdmin(page)
  })

  test('experience records are visible and required fields validate without saving', async ({ page }) => {
    await page.getByRole('link', { name: 'Experience', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeVisible()

    await page.getByRole('button', { name: 'Add experience', exact: true }).click()
    await page.getByRole('button', { name: 'Save changes', exact: true }).click()
    await expect(page.getByText('Organisation is required.')).toBeVisible()
    await expect(page.getByText('Job title is required.')).toBeVisible()
  })

  test('education records are visible and required fields validate without saving', async ({ page }) => {
    await page.getByRole('link', { name: 'Education', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Education', exact: true })).toBeVisible()

    await page.getByRole('button', { name: 'Add education', exact: true }).click()
    await page.getByRole('button', { name: 'Save changes', exact: true }).click()
    await expect(page.getByText('Institution is required.')).toBeVisible()
    await expect(page.getByText('Qualification is required.')).toBeVisible()
    await expect(page.getByText('Programme is required.')).toBeVisible()
  })

  test('administrator can create, edit, verify, and delete isolated experience data', async ({ page, request }) => {
    skipWithoutSafeDatabase(test)
    await runResourceCrud({
      page,
      request,
      resource: 'experience',
      navLabel: 'Experience',
      heading: 'Experience',
      addButton: 'Add experience',
      collectionPath: '/api/experience',
      primaryField: 'jobTitle',
    })
  })

  test('administrator can create, edit, verify, and delete isolated education data', async ({ page, request }) => {
    skipWithoutSafeDatabase(test)
    await runResourceCrud({
      page,
      request,
      resource: 'education',
      navLabel: 'Education',
      heading: 'Education',
      addButton: 'Add education',
      collectionPath: '/api/education',
      primaryField: 'qualification',
    })
  })
})
