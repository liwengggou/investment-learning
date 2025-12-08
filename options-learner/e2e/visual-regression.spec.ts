import { test, expect } from '@playwright/test';

/**
 * Visual Regression Tests
 * 
 * These tests capture screenshots and compare them against baselines.
 * On first run, they create baseline screenshots.
 * On subsequent runs, they compare against the baselines and fail if there are significant differences.
 * 
 * To update baselines when intentional changes are made:
 * npx playwright test --update-snapshots
 */

test.describe('Visual Regression - Payoff Charts', () => {
  test('Long Call payoff chart should match baseline', async ({ page }) => {
    await page.goto('/strategy/long-call');
    await page.waitForLoadState('networkidle');
    
    // Wait for chart to render
    await page.waitForSelector('.recharts-wrapper');
    await page.waitForTimeout(1000); // Allow animations to complete
    
    // Take screenshot of the chart area
    const chart = page.locator('.recharts-wrapper').first();
    await expect(chart).toHaveScreenshot('long-call-payoff-chart.png', {
      maxDiffPixels: 100, // Allow small differences due to anti-aliasing
    });
  });

  test('Long Put payoff chart should match baseline', async ({ page }) => {
    await page.goto('/strategy/long-put');
    await page.waitForLoadState('networkidle');
    
    await page.waitForSelector('.recharts-wrapper');
    await page.waitForTimeout(1000);
    
    const chart = page.locator('.recharts-wrapper').first();
    await expect(chart).toHaveScreenshot('long-put-payoff-chart.png', {
      maxDiffPixels: 100,
    });
  });

  test('Bull Call Spread payoff chart should match baseline', async ({ page }) => {
    await page.goto('/strategy/bull-call-spread');
    await page.waitForLoadState('networkidle');
    
    await page.waitForSelector('.recharts-wrapper');
    await page.waitForTimeout(1000);
    
    const chart = page.locator('.recharts-wrapper').first();
    await expect(chart).toHaveScreenshot('bull-call-spread-payoff-chart.png', {
      maxDiffPixels: 100,
    });
  });

  test('Iron Condor payoff chart should match baseline', async ({ page }) => {
    await page.goto('/strategy/iron-condor');
    await page.waitForLoadState('networkidle');
    
    await page.waitForSelector('.recharts-wrapper');
    await page.waitForTimeout(1000);
    
    const chart = page.locator('.recharts-wrapper').first();
    await expect(chart).toHaveScreenshot('iron-condor-payoff-chart.png', {
      maxDiffPixels: 100,
    });
  });

  test('Long Straddle payoff chart should match baseline', async ({ page }) => {
    await page.goto('/strategy/long-straddle');
    await page.waitForLoadState('networkidle');
    
    await page.waitForSelector('.recharts-wrapper');
    await page.waitForTimeout(1000);
    
    const chart = page.locator('.recharts-wrapper').first();
    await expect(chart).toHaveScreenshot('long-straddle-payoff-chart.png', {
      maxDiffPixels: 100,
    });
  });

  test('Butterfly payoff chart should match baseline', async ({ page }) => {
    await page.goto('/strategy/long-call-butterfly');
    await page.waitForLoadState('networkidle');
    
    await page.waitForSelector('.recharts-wrapper');
    await page.waitForTimeout(1000);
    
    const chart = page.locator('.recharts-wrapper').first();
    await expect(chart).toHaveScreenshot('butterfly-payoff-chart.png', {
      maxDiffPixels: 100,
    });
  });
});

test.describe('Visual Regression - Full Page Screenshots', () => {
  test('Homepage should match baseline', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);
    
    await expect(page).toHaveScreenshot('homepage.png', {
      fullPage: false,
      maxDiffPixels: 500, // Allow more variance for full pages
    });
  });

  test('Strategies library page should match baseline', async ({ page }) => {
    await page.goto('/strategies');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);
    
    await expect(page).toHaveScreenshot('strategies-page.png', {
      fullPage: false,
      maxDiffPixels: 500,
    });
  });

  test('Strategy detail page should match baseline', async ({ page }) => {
    await page.goto('/strategy/long-call');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('.recharts-wrapper');
    await page.waitForTimeout(1000);
    
    await expect(page).toHaveScreenshot('strategy-detail-page.png', {
      fullPage: false,
      maxDiffPixels: 500,
    });
  });
});

test.describe('Visual Regression - Calculator Components', () => {
  test('Greeks display should match baseline', async ({ page }) => {
    await page.goto('/strategy/long-call');
    await page.waitForLoadState('networkidle');
    
    // Scroll to Greeks section
    const greeksSection = page.getByText(/Greeks \(Educational\)/i).locator('..');
    await greeksSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    
    // Find the Greeks container
    const greeksContainer = page.locator('text=Delta').locator('..').locator('..').locator('..');
    await expect(greeksContainer).toHaveScreenshot('greeks-display.png', {
      maxDiffPixels: 100,
    });
  });

  test('Metrics cards should match baseline', async ({ page }) => {
    await page.goto('/strategy/long-call');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('.recharts-wrapper');
    await page.waitForTimeout(500);
    
    // Find the metrics grid using specific class selector (the 4-column grid with Max Profit, Max Loss, etc.)
    const metricsGrid = page.locator('.grid.grid-cols-2').filter({ hasText: '💰' }).first();
    await expect(metricsGrid).toHaveScreenshot('metrics-cards.png', {
      maxDiffPixels: 150,
    });
  });
});

test.describe('Visual Regression - Different Input States', () => {
  test('High volatility chart should render correctly', async ({ page }) => {
    await page.goto('/strategy/long-call');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('.recharts-wrapper');
    
    // Find volatility input and set to high value
    const volInput = page.locator('input[type="number"]').nth(1);
    await volInput.fill('80');
    await page.waitForTimeout(1000);
    
    const chart = page.locator('.recharts-wrapper').first();
    await expect(chart).toHaveScreenshot('high-volatility-chart.png', {
      maxDiffPixels: 150,
    });
  });

  test('Short expiry chart should render correctly', async ({ page }) => {
    await page.goto('/strategy/long-call');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('.recharts-wrapper');
    
    // Find days to expiry input and set to low value
    const dteInput = page.locator('input[type="number"]').nth(2);
    await dteInput.fill('7');
    await page.waitForTimeout(1000);
    
    const chart = page.locator('.recharts-wrapper').first();
    await expect(chart).toHaveScreenshot('short-expiry-chart.png', {
      maxDiffPixels: 150,
    });
  });

  test('Different stock price should update chart', async ({ page }) => {
    await page.goto('/strategy/long-call');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('.recharts-wrapper');
    
    // Change stock price
    const priceInput = page.locator('input[type="number"]').first();
    await priceInput.fill('200');
    await page.waitForTimeout(1000);
    
    const chart = page.locator('.recharts-wrapper').first();
    await expect(chart).toHaveScreenshot('high-stock-price-chart.png', {
      maxDiffPixels: 150,
    });
  });
});
