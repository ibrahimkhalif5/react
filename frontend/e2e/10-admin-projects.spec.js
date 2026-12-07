import { test, expect } from './fixtures.js'
import { hasAdminCredentials, signInAsAdmin, skipWithoutSafeDatabase } from './helpers/admin.js'
import { runResourceCrud } from './helpers/resource-crud.js'

test.use({ screenshot: 'off', trace: 'off', video: 'off' })

test('administrator can view projects and validate the add-project form without saving', async ({ page }) => {
  test.skip(!hasAdminCredentials, 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to enable read-only admin checks.')

  await signInAsAdmin(page)
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Add project', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Save changes', exact: true }).click()
  await expect(page.getByText('Project title is required.')).toBeVisible()
  await expect(page.getByText('Description is required.')).toBeVisible()
})

test('administrator can create, edit, verify, and delete an isolated test project', async ({ page, request }) => {
  skipWithoutSafeDatabase(test)
  test.skip(!hasAdminCredentials, 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD for admin CRUD tests.')

  await runResourceCrud({
    page,
    request,
    resource: 'projects',
    navLabel: 'Projects',
    heading: 'Projects',
    addButton: 'Add project',
    collectionPath: '/api/projects',
    primaryField: 'title',
  })
})
