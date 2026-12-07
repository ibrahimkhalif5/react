import { test, expect } from './fixtures.js'

test.describe('Homepage and public navigation', () => {
  test('loads the homepage and links to projects and the resume', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('link', { name: 'View My Work' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'View Resume' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Featured Projects' })).toBeVisible()

    await page.getByRole('link', { name: 'View My Work' }).click()
    await expect(page).toHaveURL(/\/projects$/)
    await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible()
  })

  test('public navigation opens each implemented route', async ({ page }) => {
    const destinations = [
      ['About Me', '/about', 'About Me'],
      ['Services', '/services', 'Services'],
      ['Projects', '/projects', 'Projects'],
      ['Education', '/education', 'Education'],
      ['Experience', '/experience', 'Experience'],
      ['Skills', '/skills', 'Skills & Technologies'],
      ['Exploring', '/exploring', "What I'm Exploring"],
      ['Contact Me', '/contact', 'Contact Me'],
    ]

    await page.goto('/')
    for (const [linkName, route, heading] of destinations) {
      await page.getByRole('navigation').getByRole('link', { name: linkName, exact: true }).click()
      await expect(page).toHaveURL(new RegExp(`${route.replaceAll('/', '\\/')}$`))
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible()
    }
  })

  test('unknown public routes return to the homepage', async ({ page }) => {
    await page.goto('/this-route-does-not-exist')
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('link', { name: 'View My Work' })).toBeVisible()
  })
})
