// @ts-check
import { defineConfig, devices } from '@playwright/test'
import process from 'node:process'
import { existsSync } from 'node:fs'
import { dataMutationSafety } from './e2e/helpers/safety.js'

const baseURL = process.env.E2E_BASE_URL || 'http://localhost:5173'
const reportDir = 'monocart-report'
const reportHistory = `${reportDir}/index.json`

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['monocart-reporter', {
      name: 'Portfolio E2E Test Dashboard',
      outputFile: `${reportDir}/index.html`,
      json: true,
      // Avoid a noisy first-run warning; subsequent runs load the prior report.
      trend: existsSync(reportHistory) ? reportHistory : undefined,
      onData: (reportData) => {
        const { passed, failed, flaky } = reportData.summary
        const executed = passed.value + failed.value + flaky.value
        const passRate = executed ? `${((passed.value / executed) * 100).toFixed(1)}%` : 'N/A'
        reportData.summary.executed = {
          name: 'Executed (excluding skipped)',
          value: executed,
          id: 'executed',
        }
        reportData.summary.passRate = {
          name: 'Pass rate (excluding skipped)',
          value: passRate,
          id: 'passRate',
        }
      },
      // No source files or credentials are attached to the custom report.
      // Test attachments come only from Playwright's failure capture settings.
    }],
  ],
  outputDir: 'test-results',
  use: {
    baseURL,
    ...devices['Desktop Chrome'],
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'off',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  ...(process.env.E2E_BASE_URL ? {} : {
    webServer: {
      command: 'npm run dev',
      url: baseURL,
      // Never reuse a server that may be connected to the normal portfolio DB
      // when a dedicated E2E database has been explicitly configured.
      reuseExistingServer: !process.env.CI && !dataMutationSafety.safe,
      timeout: 120_000,
      stdout: 'pipe',
      stderr: 'pipe',
      ...(dataMutationSafety.safe ? { env: { MONGO_URI: process.env.E2E_MONGO_URI } } : {}),
    },
  }),
})
