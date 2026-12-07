import { test } from './fixtures.js'
import { hasAdminCredentials, skipWithoutSafeDatabase } from './helpers/admin.js'
import { runResourceCrud } from './helpers/resource-crud.js'

test.use({ screenshot: 'off', trace: 'off', video: 'off' })

const resources = [
  { resource: 'skills', navLabel: 'Skills', heading: 'Skills', addButton: 'Add skill', collectionPath: '/api/skills', primaryField: 'name' },
  { resource: 'services', navLabel: 'Services', heading: 'Services', addButton: 'Add service', collectionPath: '/api/services', primaryField: 'title' },
  { resource: 'exploring', navLabel: 'Exploring', heading: 'Exploring and learning', addButton: 'Add exploring and learning', collectionPath: '/api/exploring', primaryField: 'title' },
]

for (const options of resources) {
  test(`administrator can create, edit, verify, and delete isolated ${options.resource} records`, async ({ page, request }) => {
    skipWithoutSafeDatabase(test)
    test.skip(!hasAdminCredentials, 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD for admin CRUD tests.')
    await runResourceCrud({ page, request, ...options })
  })
}
