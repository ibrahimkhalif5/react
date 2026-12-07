import { test, expect } from './fixtures.js'

test.describe('Contact form validation', () => {
  test('shows required-field errors and does not send an empty form', async ({ page }) => {
    const contactPosts = []
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().includes('/api/contacts')) contactPosts.push(request.url())
    })

    await page.goto('/contact')
    await page.getByRole('button', { name: 'Send Message' }).click()

    await expect(page.getByText('Please enter your name.')).toBeVisible()
    await expect(page.getByText('Please enter a valid email address.')).toBeVisible()
    await expect(page.getByText('Please enter a subject.')).toBeVisible()
    await expect(page.getByText('Please enter a message.')).toBeVisible()
    expect(contactPosts).toHaveLength(0)
  })

  test('rejects a malformed email without submitting contact data', async ({ page }) => {
    const contactPosts = []
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().includes('/api/contacts')) contactPosts.push(request.url())
    })

    await page.goto('/contact')
    await page.getByLabel('Name', { exact: true }).fill('E2E Validation Check')
    await page.getByLabel('Email Address', { exact: true }).fill('not-an-email')
    await page.getByLabel('Subject', { exact: true }).fill('Validation check')
    await page.getByLabel('Message', { exact: true }).fill('This message must not be sent.')
    await page.getByRole('button', { name: 'Send Message' }).click()

    await expect(page.getByText('Please enter a valid email address.')).toBeVisible()
    expect(contactPosts).toHaveLength(0)
  })
})
