import { test as base, expect } from '@playwright/test'
import { dataMutationSafety } from './helpers/safety.js'

// By default only API reads and admin sign-in are allowed. Writes are enabled
// only for a separately named E2E database with explicit operator confirmation.
export const test = base.extend({
  page: async ({ page }, usePage) => {
    await page.route('**/api/**', async (route) => {
      const request = route.request()
      const method = request.method().toUpperCase()
      const pathname = new URL(request.url()).pathname
      const isReadOnly = ['GET', 'HEAD', 'OPTIONS'].includes(method)
      const isAdminLogin = method === 'POST' && pathname.endsWith('/users/login')
      const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)

      if (isReadOnly || isAdminLogin || (isMutation && dataMutationSafety.safe)) {
        await route.continue()
      } else {
        await route.abort('blockedbyclient')
      }
    })
    // This is Playwright's fixture lifecycle callback, not a React hook.
    // eslint-disable-next-line react-hooks/rules-of-hooks
    await usePage(page)
  },
})

export { expect }
