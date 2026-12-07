import { test, expect } from './fixtures.js'
import { randomUUID } from 'node:crypto'
import { hasAdminCredentials, signInAsAdmin, skipWithoutSafeDatabase } from './helpers/admin.js'

test.use({ screenshot: 'off', trace: 'off', video: 'off' })

test('contact submission is saved, marked read, and only its own test message is deleted', async ({ page, request }) => {
  skipWithoutSafeDatabase(test)
  test.skip(!hasAdminCredentials, 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD. The account must match backend ADMIN_EMAIL and exist in the isolated E2E database.')

  const suffix = randomUUID()
  const subject = `E2E Contact ${suffix}`
  const email = `playwright-${suffix}@example.test`
  let contactId
  let contactCollectionUrl

  try {
    await page.goto('/contact')
    await page.getByLabel('Name', { exact: true }).fill(`E2E Contact ${suffix}`)
    await page.getByLabel('Email Address', { exact: true }).fill(email)
    await page.getByLabel('Subject', { exact: true }).fill(subject)
    await page.getByLabel('Message', { exact: true }).fill(`Disposable Playwright contact message ${suffix}.`)

    const createResponsePromise = page.waitForResponse((response) => response.request().method() === 'POST' && new URL(response.url()).pathname.endsWith('/api/contacts'))
    await page.getByRole('button', { name: 'Send Message', exact: true }).click()
    const createResponse = await createResponsePromise
    expect(createResponse.status()).toBe(201)
    const createBody = await createResponse.json()
    expect(createBody.contact?.subject).toBe(subject)
    expect(createBody.contact?.createdAt).toBeTruthy()
    contactId = createBody.contact?._id
    expect(contactId).toBeTruthy()
    const url = new URL(createResponse.url())
    contactCollectionUrl = `${url.origin}${url.pathname.replace(/\/$/, '')}`
    await expect(page.getByText('Message sent', { exact: true })).toBeVisible()

    await signInAsAdmin(page)
    await page.getByRole('link', { name: 'Messages', exact: true }).click()
    let row = page.getByRole('row').filter({ hasText: subject })
    await expect(row).toBeVisible()
    await expect(row.getByText('Unread', { exact: true })).toBeVisible()

    const updateResponsePromise = page.waitForResponse((response) => response.request().method() === 'PUT' && new URL(response.url()).pathname.endsWith(`/api/contacts/${contactId}`))
    await row.getByRole('button', { name: 'Mark read', exact: true }).click()
    const updateResponse = await updateResponsePromise
    expect(updateResponse.status()).toBe(200)
    expect((await updateResponse.json()).isRead).toBe(true)
    await expect(row.getByText('Read', { exact: true })).toBeVisible()

    const deleteResponsePromise = page.waitForResponse((response) => response.request().method() === 'DELETE' && new URL(response.url()).pathname.endsWith(`/api/contacts/${contactId}`))
    page.once('dialog', async (dialog) => dialog.accept())
    await row.getByRole('button', { name: 'Delete', exact: true }).click()
    const deleteResponse = await deleteResponsePromise
    expect(deleteResponse.status()).toBe(200)
    await expect(page.getByRole('row').filter({ hasText: subject })).toHaveCount(0)
    contactId = undefined
  } finally {
    if (contactId && contactCollectionUrl) {
      let token = await page.evaluate(() => sessionStorage.getItem('portfolio-admin-token')).catch(() => null)
      if (!token) {
        await signInAsAdmin(page)
        token = await page.evaluate(() => sessionStorage.getItem('portfolio-admin-token'))
      }
      const cleanupResponse = await request.delete(`${contactCollectionUrl}/${contactId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      expect([200, 404]).toContain(cleanupResponse.status())
    }
  }
})
