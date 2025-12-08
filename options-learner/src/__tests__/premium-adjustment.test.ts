/**
 * Premium Adjustment Formula Tests
 * 
 * Tests the volatility and time adjustment formula used in StrategyCalculator
 * and WhatIfComparison components.
 * 
 * Formula: adjustedPremium = basePremium * (volatility / 25) * sqrt(daysToExpiry / 30)
 */

import { describe, it, expect } from 'vitest'
import { estimatePremium } from '@/lib/payoff'
import { OptionLeg } from '@/lib/strategies'

// This is the formula used in StrategyCalculator.tsx lines 47-49
// and WhatIfComparison.tsx lines 41-43
function calculateAdjustedPremium(
  basePremium: number,
  volatility: number,
  daysToExpiry: number
): number {
  const volAdjustment = volatility / 25
  const timeAdjustment = Math.sqrt(daysToExpiry / 30)
  return Math.round(basePremium * volAdjustment * timeAdjustment * 100) / 100
}

describe('Premium Adjustment Formula', () => {
  describe('Volatility Adjustment', () => {
    it('should return base premium when volatility is 25%', () => {
      const basePremium = 5.00
      const adjusted = calculateAdjustedPremium(basePremium, 25, 30)
      expect(adjusted).toBeCloseTo(basePremium, 2)
    })

    it('should double premium when volatility doubles to 50%', () => {
      const basePremium = 5.00
      const adjusted = calculateAdjustedPremium(basePremium, 50, 30)
      expect(adjusted).toBeCloseTo(basePremium * 2, 2)
    })

    it('should halve premium when volatility halves to 12.5%', () => {
      const basePremium = 5.00
      const adjusted = calculateAdjustedPremium(basePremium, 12.5, 30)
      expect(adjusted).toBeCloseTo(basePremium / 2, 2)
    })

    it('should scale linearly with volatility', () => {
      const basePremium = 4.00
      const vol15 = calculateAdjustedPremium(basePremium, 15, 30)
      const vol30 = calculateAdjustedPremium(basePremium, 30, 30)
      const vol45 = calculateAdjustedPremium(basePremium, 45, 30)
      
      // Should be proportional: vol30/vol15 ≈ 30/15 = 2
      expect(vol30 / vol15).toBeCloseTo(30 / 15, 1)
      expect(vol45 / vol15).toBeCloseTo(45 / 15, 1)
    })
  })

  describe('Time Adjustment', () => {
    it('should return base premium when days to expiry is 30', () => {
      const basePremium = 5.00
      const adjusted = calculateAdjustedPremium(basePremium, 25, 30)
      expect(adjusted).toBeCloseTo(basePremium, 2)
    })

    it('should increase premium with sqrt of time ratio for longer expiry', () => {
      const basePremium = 5.00
      // 120 days = 4x time, so sqrt(4) = 2x premium
      const adjusted = calculateAdjustedPremium(basePremium, 25, 120)
      expect(adjusted).toBeCloseTo(basePremium * 2, 2)
    })

    it('should decrease premium with sqrt of time ratio for shorter expiry', () => {
      const basePremium = 5.00
      // 7.5 days = 0.25x time, so sqrt(0.25) = 0.5x premium
      const adjusted = calculateAdjustedPremium(basePremium, 25, 7.5)
      expect(adjusted).toBeCloseTo(basePremium * 0.5, 2)
    })

    it('should follow square root time decay', () => {
      const basePremium = 4.00
      const days7 = calculateAdjustedPremium(basePremium, 25, 7)
      const days30 = calculateAdjustedPremium(basePremium, 25, 30)
      const days90 = calculateAdjustedPremium(basePremium, 25, 90)
      
      // Ratio should follow sqrt: days90/days30 ≈ sqrt(90/30) = sqrt(3) ≈ 1.73
      expect(days90 / days30).toBeCloseTo(Math.sqrt(90 / 30), 1)
      expect(days30 / days7).toBeCloseTo(Math.sqrt(30 / 7), 1)
    })
  })

  describe('Combined Adjustments', () => {
    it('should multiply both adjustments together', () => {
      const basePremium = 5.00
      // Double volatility (50%) and 4x time (120 days)
      // Expected: 5 * 2 * sqrt(4) = 5 * 2 * 2 = 20
      const adjusted = calculateAdjustedPremium(basePremium, 50, 120)
      expect(adjusted).toBeCloseTo(20, 1)
    })

    it('should handle high volatility short expiry', () => {
      const basePremium = 5.00
      // High vol (100%) but short time (7.5 days)
      // Expected: 5 * 4 * sqrt(0.25) = 5 * 4 * 0.5 = 10
      const adjusted = calculateAdjustedPremium(basePremium, 100, 7.5)
      expect(adjusted).toBeCloseTo(10, 1)
    })
  })

  describe('Edge Cases', () => {
    it('should handle very low volatility', () => {
      const basePremium = 5.00
      const adjusted = calculateAdjustedPremium(basePremium, 5, 30)
      expect(adjusted).toBeCloseTo(1, 0) // 5 * (5/25) = 1
      expect(adjusted).toBeGreaterThan(0)
    })

    it('should handle very high volatility', () => {
      const basePremium = 5.00
      const adjusted = calculateAdjustedPremium(basePremium, 100, 30)
      expect(adjusted).toBeCloseTo(20, 0) // 5 * (100/25) = 20
    })

    it('should handle 1 day to expiry', () => {
      const basePremium = 5.00
      const adjusted = calculateAdjustedPremium(basePremium, 25, 1)
      // sqrt(1/30) ≈ 0.183
      expect(adjusted).toBeCloseTo(0.91, 1)
      expect(adjusted).toBeGreaterThan(0)
    })

    it('should handle very long expiry (365 days)', () => {
      const basePremium = 5.00
      const adjusted = calculateAdjustedPremium(basePremium, 25, 365)
      // sqrt(365/30) ≈ 3.49
      expect(adjusted).toBeCloseTo(17.44, 0)
    })

    it('should round to 2 decimal places', () => {
      const basePremium = 3.33333
      const adjusted = calculateAdjustedPremium(basePremium, 25, 30)
      expect(adjusted).toBe(Math.round(basePremium * 100) / 100)
    })

    it('should handle zero base premium', () => {
      const adjusted = calculateAdjustedPremium(0, 50, 60)
      expect(adjusted).toBe(0)
    })
  })

  describe('Integration with estimatePremium', () => {
    it('should produce reasonable adjusted premiums for ATM call', () => {
      const leg: OptionLeg = { type: 'call', position: 'long', strikeOffset: 0, quantity: 1 }
      const basePremium = estimatePremium(leg, 100, 100)
      
      // Test at different volatilities
      const lowVol = calculateAdjustedPremium(basePremium, 15, 30)
      const midVol = calculateAdjustedPremium(basePremium, 25, 30)
      const highVol = calculateAdjustedPremium(basePremium, 50, 30)
      
      expect(lowVol).toBeLessThan(midVol)
      expect(midVol).toBeLessThan(highVol)
      expect(highVol / lowVol).toBeCloseTo(50 / 15, 1)
    })

    it('should produce reasonable adjusted premiums for OTM put', () => {
      const leg: OptionLeg = { type: 'put', position: 'long', strikeOffset: -10, quantity: 1 }
      const basePremium = estimatePremium(leg, 100, 90)
      
      // Test at different expiries
      const short = calculateAdjustedPremium(basePremium, 25, 7)
      const medium = calculateAdjustedPremium(basePremium, 25, 30)
      const long = calculateAdjustedPremium(basePremium, 25, 90)
      
      expect(short).toBeLessThan(medium)
      expect(medium).toBeLessThan(long)
    })
  })
})

describe('Premium Adjustment Mathematical Properties', () => {
  it('should be commutative in order of adjustments', () => {
    const basePremium = 5.00
    // Order shouldn't matter: (base * volAdj) * timeAdj = (base * timeAdj) * volAdj
    const result1 = calculateAdjustedPremium(basePremium, 40, 60)
    
    // Manual calculation in different order
    const volAdj = 40 / 25
    const timeAdj = Math.sqrt(60 / 30)
    const result2 = Math.round(basePremium * timeAdj * volAdj * 100) / 100
    
    expect(result1).toBe(result2)
  })

  it('should be monotonically increasing with volatility', () => {
    const basePremium = 5.00
    const results: number[] = []
    
    for (let vol = 10; vol <= 100; vol += 10) {
      results.push(calculateAdjustedPremium(basePremium, vol, 30))
    }
    
    // Each result should be greater than the previous
    for (let i = 1; i < results.length; i++) {
      expect(results[i]).toBeGreaterThan(results[i - 1])
    }
  })

  it('should be monotonically increasing with time', () => {
    const basePremium = 5.00
    const results: number[] = []
    
    for (let days = 7; days <= 180; days += 20) {
      results.push(calculateAdjustedPremium(basePremium, 25, days))
    }
    
    // Each result should be greater than the previous
    for (let i = 1; i < results.length; i++) {
      expect(results[i]).toBeGreaterThan(results[i - 1])
    }
  })
})
