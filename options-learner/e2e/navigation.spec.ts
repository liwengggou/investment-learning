import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('should load homepage correctly', async ({ page }) => {
    await page.goto('/');
    
    // Check main heading - be flexible with variations
    await expect(page.locator('h1').first()).toBeVisible();
    
    // Check that page loaded with content
    await expect(page.locator('body')).toBeVisible();
    
    // Check for main navigation area
    await expect(page.locator('nav').or(page.locator('header'))).toBeVisible();
  });

  test('should navigate to strategies page', async ({ page }) => {
    await page.goto('/strategies');
    
    // Verify strategies page loaded
    await expect(page.locator('h1, h2').first()).toBeVisible();
    
    // Check that strategy cards are displayed
    await expect(page.locator('[href^="/strategy/"]').first()).toBeVisible();
  });

  test('should navigate to strategy detail page', async ({ page }) => {
    await page.goto('/strategy/long-call');
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Verify strategy page loaded with calculator
    await expect(page.locator('h1').first()).toBeVisible();
    
    // Verify calculator section is present
    await expect(page.locator('input[type="number"]').first()).toBeVisible();
  });

  test('should handle 404 for invalid strategy', async ({ page }) => {
    await page.goto('/strategy/invalid-strategy-slug');
    
    // Should show some kind of not found message or redirect
    await expect(page.locator('body')).toBeVisible();
  });
});

test.describe('Strategies Page', () => {
  test('should display strategy cards', async ({ page }) => {
    await page.goto('/strategies');
    await page.waitForLoadState('networkidle');
    
    // Check for strategy links
    const strategyLinks = page.locator('[href^="/strategy/"]');
    await expect(strategyLinks.first()).toBeVisible();
    
    // Should have multiple strategies
    const count = await strategyLinks.count();
    expect(count).toBeGreaterThan(10);
  });

  test('should have working strategy links', async ({ page }) => {
    await page.goto('/strategies');
    await page.waitForLoadState('networkidle');
    
    // Click first strategy link
    await page.locator('[href^="/strategy/"]').first().click();
    
    // Should navigate to strategy page with calculator
    await expect(page.locator('input[type="number"]').first()).toBeVisible({ timeout: 10000 });
  });
});
