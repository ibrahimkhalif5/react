import { expect } from '../fixtures.js'
import { signInAsAdmin } from './admin.js'

const fillForm = async (resource, dialog, name, suffix) => {
  const textInputs = dialog.locator('input[type="text"]')
  const textareas = dialog.locator('textarea')

  if (resource === 'projects') {
    await textInputs.nth(0).fill(name)
    await textareas.nth(0).fill(`Automated E2E project record ${suffix}.`)
    await dialog.locator('select').first().selectOption({ label: 'Other' })
  } else if (resource === 'experience') {
    await textInputs.nth(0).fill(`E2E Organisation ${suffix}`)
    await textInputs.nth(1).fill(name)
    await dialog.locator('input[type="date"]').first().fill('2024-01-01')
  } else if (resource === 'education') {
    await textInputs.nth(0).fill(`E2E Institution ${suffix}`)
    await textInputs.nth(1).fill(name)
    await textInputs.nth(2).fill(`E2E Programme ${suffix}`)
    await dialog.locator('input[type="date"]').first().fill('2024-01-01')
  } else if (resource === 'skills') {
    await textInputs.nth(0).fill(name)
    await textInputs.nth(1).fill(`E2E Category ${suffix}`)
    await dialog.locator('select').first().selectOption('Intermediate')
  } else {
    await textInputs.nth(0).fill(name)
    await textareas.nth(0).fill(`Automated E2E ${resource} record ${suffix}.`)
  }
}

/** Exercise the real admin UI and API for a record created by this test only. */
export async function runResourceCrud({ page, request, resource, navLabel, heading, addButton, collectionPath, primaryField }) {
  const suffix = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`
  const originalName = `E2E ${heading} ${suffix}`
  const updatedName = `${originalName} Updated`
  let createdId
  let collectionUrl

  try {
    await signInAsAdmin(page)
    await page.getByRole('link', { name: navLabel, exact: true }).click()
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible()
    await page.getByRole('button', { name: addButton, exact: true }).click()

    const createResponsePromise = page.waitForResponse((response) => {
      const request = response.request()
      return request.method() === 'POST' && new URL(response.url()).pathname.endsWith(collectionPath)
    })
    const createDialog = page.getByRole('dialog')
    await fillForm(resource, createDialog, originalName, suffix)
    await createDialog.getByRole('button', { name: 'Save changes', exact: true }).click()
    const createResponse = await createResponsePromise
    expect(createResponse.status(), 'create request must succeed').toBe(201)
    const created = await createResponse.json()
    expect(created[primaryField]).toBe(originalName)
    expect(created._id).toBeTruthy()
    createdId = created._id
    const createUrl = new URL(createResponse.url())
    collectionUrl = `${createUrl.origin}${createUrl.pathname.replace(/\/$/, '')}`

    let row = page.getByRole('row').filter({ hasText: originalName })
    await expect(row).toBeVisible()
    await row.getByRole('button', { name: 'Edit', exact: true }).click()

    const updateResponsePromise = page.waitForResponse((response) => {
      const request = response.request()
      return request.method() === 'PUT' && new URL(response.url()).pathname.endsWith(`${collectionPath}/${createdId}`)
    })
    const editDialog = page.getByRole('dialog')
    await fillForm(resource, editDialog, updatedName, suffix)
    await editDialog.getByRole('button', { name: 'Save changes', exact: true }).click()
    const updateResponse = await updateResponsePromise
    expect(updateResponse.status(), 'update request must succeed').toBe(200)
    const updated = await updateResponse.json()
    expect(updated[primaryField]).toBe(updatedName)

    row = page.getByRole('row').filter({ hasText: updatedName })
    await expect(row).toBeVisible()
    const deleteResponsePromise = page.waitForResponse((response) => {
      const request = response.request()
      return request.method() === 'DELETE' && new URL(response.url()).pathname.endsWith(`${collectionPath}/${createdId}`)
    })
    page.once('dialog', async (dialog) => dialog.accept())
    await row.getByRole('button', { name: 'Delete', exact: true }).click()
    const deleteResponse = await deleteResponsePromise
    expect(deleteResponse.status(), 'delete request must succeed').toBe(200)
    await expect(page.getByRole('row').filter({ hasText: updatedName })).toHaveCount(0)
    createdId = undefined
  } finally {
    if (createdId && collectionUrl) {
      let token = await page.evaluate(() => sessionStorage.getItem('portfolio-admin-token')).catch(() => null)
      if (!token) {
        await signInAsAdmin(page)
        token = await page.evaluate(() => sessionStorage.getItem('portfolio-admin-token'))
      }
      const cleanupResponse = await request.delete(`${collectionUrl}/${createdId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      expect([200, 404]).toContain(cleanupResponse.status())
    }
  }
}
