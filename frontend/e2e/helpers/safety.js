import process from 'node:process'

const uri = process.env.E2E_MONGO_URI || ''
let databaseName = ''
let isLocalMongo = false

try {
  const parsed = new URL(uri)
  databaseName = decodeURIComponent(parsed.pathname.replace(/^\//, '').split('/')[0] || '')
  isLocalMongo = ['localhost', '127.0.0.1', '::1'].includes(parsed.hostname.toLowerCase())
} catch {
  // An absent or malformed URI is never considered a safe mutation target.
}

const hasDedicatedDatabaseName = /(^|[-_])(e2e|test|testing)([-_]|$)/i.test(databaseName)
const explicitConfirmation = process.env.E2E_ALLOW_DATA_MUTATIONS === 'true'
const managedLocalApp = !process.env.E2E_BASE_URL

export const dataMutationSafety = {
  databaseName,
  safe: Boolean(uri && hasDedicatedDatabaseName && explicitConfirmation && managedLocalApp),
  reason: !uri
    ? 'E2E_MONGO_URI is not set. Use a separate disposable MongoDB database named with -e2e or -test; the backend/.env portfolio database is not used for writes.'
    : !databaseName
      ? 'E2E_MONGO_URI does not contain a database name. Configure a dedicated database whose name contains e2e or test.'
      : !hasDedicatedDatabaseName
        ? `The E2E MongoDB database name "${databaseName}" is not clearly isolated. Include e2e or test in its name.`
        : !explicitConfirmation
          ? 'Set E2E_ALLOW_DATA_MUTATIONS=true to explicitly enable writes to the dedicated E2E database.'
          : !managedLocalApp
            ? 'Mutation tests require the Playwright-managed local app so its backend can be started with E2E_MONGO_URI. Remove E2E_BASE_URL for this run.'
            : '',
  isLocalMongo,
}
