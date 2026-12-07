import { test, expect } from './fixtures.js'

test('Projects shows project details and available project links', async ({ page }) => {
  await page.goto('/projects')

  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible()
  const firstProject = page.locator('.project-card').first()
  await expect(firstProject.getByRole('heading', { level: 2 })).toBeVisible()
  await expect(firstProject.locator('p').first()).toBeVisible()

  const liveSystemLink = page.getByRole('link', { name: 'View Live System' }).first()
  if (await liveSystemLink.count()) {
    await expect(liveSystemLink).toHaveAttribute('target', '_blank')
    await expect(liveSystemLink).toHaveAttribute('href', /^https?:\/\//)
  }
})

test('homepage project cards link to the project catalogue', async ({ page }) => {
  await page.goto('/')
  const projectLink = page.getByRole('link', { name: 'View project details' }).first()
  await expect(projectLink).toBeVisible()
  await expect(projectLink).toHaveAttribute('href', '/projects')
})
