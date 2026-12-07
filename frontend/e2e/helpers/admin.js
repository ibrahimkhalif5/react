import process from 'node:process'
import { dataMutationSafety } from './safety.js'

export const hasAdminCredentials = Boolean(process.env.E2E_ADMIN_EMAIL && process.env.E2E_ADMIN_PASSWORD)
export const adminCredentialsReason = 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD. E2E_ADMIN_EMAIL must match backend ADMIN_EMAIL, and that account must exist in the isolated E2E database with its valid password.'

export function skipWithoutAdminCredentials(test) {
  test.skip(!hasAdminCredentials, adminCredentialsReason)
}

export function skipWithoutSafeDatabase(test) {
  test.skip(!dataMutationSafety.safe, dataMutationSafety.reason)
}

export async function signInAsAdmin(page) {
  await page.goto('/admin/login')
  await page.getByLabel('Email', { exact: true }).fill(process.env.E2E_ADMIN_EMAIL)
  await page.getByLabel('Password', { exact: true }).fill(process.env.E2E_ADMIN_PASSWORD)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await page.waitForURL('**/admin')
}
