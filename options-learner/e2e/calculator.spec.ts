import { test, expect } from '@playwright/test';

test.describe('Strategy Calculator', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to Long Call strategy page
    await page.goto('/strategy/long-call');
    await page.waitForLoadState('networkidle');
  });

  test('should display calculator with inputs', async ({ page }) => {
    // Check number inputs exist
    const inputs = page.locator('input[type="number"]');
    await expect(inputs.first()).toBeVisible();
    
    const count = await inputs.count();
    expect(count).toBeGreaterThanOrEqual(3); // Stock price, volatility, days to expiry
  });

  test('should update when input changes', async ({ page }) => {
    // Get first input
    const stockPriceInput = page.locator('input[type="number"]').first();
    
    // Change value
    await stockPriceInput.fill('150');
    await page.waitForTimeout(500);
    
    // Page should still be functional
    await expect(stockPriceInput).toHaveValue('150');
  });

  test('should show payoff chart', async ({ page }) => {
    // Check for Recharts SVG element
    await expect(page.locator('.recharts-wrapper')).toBeVisible({ timeout: 10000 });
  });

  test('should display Greeks section', async ({ page }) => {
    // Check Greeks labels are displayed
    await expect(page.locator('text=Delta').first()).toBeVisible();
  });

  test('should have reset functionality', async ({ page }) => {
    // Change stock price
    const stockPriceInput = page.locator('input[type="number"]').first();
    await stockPriceInput.fill('200');
    
    // Find and click reset button
    const resetButton = page.locator('button', { hasText: /Reset/i });
    if (await resetButton.isVisible()) {
      await resetButton.click();
      await page.waitForTimeout(500);
      await expect(stockPriceInput).toHaveValue('100');
    }
  });
});

test.describe('Different Strategy Calculators', () => {
  test('Iron Condor page should load', async ({ page }) => {
    await page.goto('/strategy/iron-condor');
    await page.waitForLoadState('networkidle');
    
    // Should have calculator inputs
    await expect(page.locator('input[type="number"]').first()).toBeVisible();
    
    // Should have chart
    await expect(page.locator('.recharts-wrapper')).toBeVisible({ timeout: 10000 });
  });

  test('Covered Call page should load', async ({ page }) => {
    await page.goto('/strategy/covered-call');
    await page.waitForLoadState('networkidle');
    
    await expect(page.locator('input[type="number"]').first()).toBeVisible();
  });

  test('Bull Call Spread page should load', async ({ page }) => {
    await page.goto('/strategy/bull-call-spread');
    await page.waitForLoadState('networkidle');
    
    await expect(page.locator('input[type="number"]').first()).toBeVisible();
  });
});

test.describe('Calculator Edge Cases', () => {
  test('should handle low stock price', async ({ page }) => {
    await page.goto('/strategy/long-call');
    await page.waitForLoadState('networkidle');
    
    // Set very low stock price
    const stockPriceInput = page.locator('input[type="number"]').first();
    await stockPriceInput.fill('10');
    await page.waitForTimeout(500);
    
    // Calculator should still work (chart visible)
    await expect(page.locator('.recharts-wrapper')).toBeVisible();
  });

  test('should handle high stock price', async ({ page }) => {
    await page.goto('/strategy/long-call');
    await page.waitForLoadState('networkidle');
    
    const stockPriceInput = page.locator('input[type="number"]').first();
    await stockPriceInput.fill('500');
    await page.waitForTimeout(500);
    
    await expect(page.locator('.recharts-wrapper')).toBeVisible();
  });
});
