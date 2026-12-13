import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.describe('AI-Native Factory Board E2E & Visual Regression', () => {
  test('supports end-to-end feature intake, stage progression, and filtering', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'AI-Native Factory Board' })).toBeVisible();
    await expect(page.getByTestId('metric-total')).toHaveText('4');

    await page.getByLabel('Work item title').fill('Automate nightly bug triage');
    await page.getByLabel('Priority', { exact: true }).selectOption('P0');
    await page.getByRole('button', { name: '+ Add to Spec' }).click();

    await expect(page.getByText('Automate nightly bug triage')).toBeVisible();
    await expect(page.getByTestId('metric-total')).toHaveText('5');

    await page.getByRole('button', { name: /Advance "Automate nightly bug triage"/ }).click();
    await page.getByRole('button', { name: '2. Build & Test', exact: true }).click();
    await expect(page.getByText('Automate nightly bug triage')).toBeVisible();
  });

  test('filters by priority and downloads filtered CSV file', async ({ page }) => {
    await page.goto('/');

    await page.getByLabel('Filter by priority').selectOption('P0');
    await expect(page.getByRole('listitem')).toHaveCount(1);

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Export 1 visible work items as CSV/ }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe('factory-board-items.csv');
    const downloadedPath = await download.path();
    expect(downloadedPath).not.toBeNull();
    if (!downloadedPath) {
      throw new Error('Expected Playwright download path to be available');
    }
    const csvText = await readFile(downloadedPath, 'utf8');
    expect(csvText.startsWith('\uFEFFid,title,stage,priority,owner,createdAt\r\n')).toBe(true);
    expect(csvText).toContain(
      'item-1,Define spec & acceptance criteria for user onboarding,spec,P0',
    );
    expect(csvText).not.toContain('item-2');
  });

  test('matches visual snapshot in light and dark themes', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'AI-Native Factory Board' })).toBeVisible();

    await expect(page).toHaveScreenshot('board-light.png', {
      fullPage: true,
      animations: 'disabled',
      maxDiffPixelRatio: 0.02,
    });

    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await expect(page).toHaveScreenshot('board-dark.png', {
      fullPage: true,
      animations: 'disabled',
      maxDiffPixelRatio: 0.02,
    });
  });
});
