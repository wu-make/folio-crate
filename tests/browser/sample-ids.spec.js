import { test, expect } from '@playwright/test';

test('sample ID demo opens from the home page and clears old flags after correction', async ({ page, context }) => {
  await page.goto('en/#examples');
  await page.getByRole('link', { name: /Which sample is missing/ }).click();
  await expect(page.locator('.id-check-table tbody tr')).toHaveCount(3);
  await expect(page.locator('.id-check-table tbody tr').first()).toHaveText('00212');
  await context.setOffline(true);
  await page.locator('#revision').fill('004\n003\n002\n001');
  await expect(page.locator('#download')).toBeHidden();
  await page.locator('#run').click();
  await expect(page.locator('#preview')).toContainText('Every ID appears exactly once');
  await expect(page.locator('.metric-grid strong')).toHaveText(['0','0','0']);
});
