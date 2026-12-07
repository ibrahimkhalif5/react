import { test, expect } from './fixtures.js'
import { hasAdminCredentials, signInAsAdmin } from './helpers/admin.js'

test.use({ screenshot: 'off', trace: 'off', video: 'off' })

test('administrator can view the message inbox without changing message status', async ({ page }) => {
  test.skip(!hasAdminCredentials, 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to enable read-only admin checks.')

  await signInAsAdmin(page)
  await page.getByRole('link', { name: 'Messages', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Contact messages', exact: true })).toBeVisible()

  const inboxEmpty = page.getByText('Inbox is empty')
  const senderColumn = page.getByRole('columnheader', { name: 'Sender', exact: true })
  await expect(inboxEmpty.or(senderColumn)).toBeVisible()

  if (await senderColumn.count()) {
    await page.getByRole('button', { name: 'View', exact: true }).first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.getByRole('button', { name: 'Close', exact: true }).click()
    await expect(page.getByRole('dialog')).toBeHidden()
  }
})
