import { test, expect } from './fixtures.js'

test('Resume page provides a PDF preview or a clear unavailable state', async ({ page }) => {
  await page.goto('/resume')

  await expect(page.getByRole('heading', { name: 'Resume', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Back to Home' })).toHaveAttribute('href', '/')
  await expect(page.getByRole('link', { name: 'Download CV' }).first()).toBeVisible()

  const preview = page.locator('.react-pdf__Page canvas').first()
  const unavailable = page.getByText('No resume is available right now.')
  await expect(preview.or(unavailable)).toBeVisible({ timeout: 20_000 })
})

test('resume download starts and provides a PDF file', async ({ page }) => {
  await page.goto('/resume')
  const downloadLink = page.getByRole('link', { name: 'Download CV' }).first()

  await expect(downloadLink).toBeVisible()
  await expect(downloadLink).toHaveAttribute('href', /\.pdf(?:$|\?)/i)
  await expect(downloadLink).toHaveAttribute('download')

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    downloadLink.click(),
  ])
  expect(download.suggestedFilename()).toMatch(/\.pdf$/i)
})
