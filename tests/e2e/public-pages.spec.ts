import { expect, test } from 'playwright/test'

test('a visitor can reach public pages and begin registration', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /turn your skills into/i })).toBeVisible()
  await page.getByRole('link', { name: /get started/i }).first().click()
  await expect(page.getByRole('heading', { name: /create your account/i })).toBeVisible()
  await page.getByRole('link', { name: /explore jobs/i }).click()
  await expect(page.getByRole('heading', { name: /explore jobs/i })).toBeVisible()
})
