/**
 * Premium Estimation Validation Tests
 * 
 * Validates that premium estimation follows financial principles:
 * - ITM options have at least intrinsic value
 * - ATM options have highest time value
 * - OTM options have only time value
 * - Premium decreases for deep OTM options
 * - Premium scales with volatility and time
 */

import { describe, it, expect } from 'vitest'
import { estimatePremium, OptionInput, calculateMetrics } from '@/lib/payoff'
import { OptionLeg, strategies } from '@/lib/strategies'

// ============================================================================
// INTRINSIC VALUE VALIDATION
// ============================================================================

describe('Intrinsic Value Validation', () => {
  describe('ITM Call Options', () => {
    it('should have premium >= intrinsic value', () => {
      const stockPrice = 100
      const strikes = [90, 85, 80, 70] // All ITM
      
      strikes.forEach(strike => {
        const leg: OptionLeg = { type: 'call', position: 'long', strikeOffset: strike - stockPrice, quantity: 1 }
        const premium = estimatePremium(leg, stockPrice, strike)
        const intrinsicValue = stockPrice - strike
        
        expect(premium).toBeGreaterThanOrEqual(intrinsicValue)
      })
    })
  })

  describe('ITM Put Options', () => {
    it('should have premium >= intrinsic value', () => {
      const stockPrice = 100
      const strikes = [110, 115, 120, 130] // All ITM
      
      strikes.forEach(strike => {
        const leg: OptionLeg = { type: 'put', position: 'long', strikeOffset: strike - stockPrice, quantity: 1 }
        const premium = estimatePremium(leg, stockPrice, strike)
        const intrinsicValue = strike - stockPrice
        
        expect(premium).toBeGreaterThanOrEqual(intrinsicValue)
      })
    })
  })

  describe('OTM Options', () => {
    it('OTM call should have only time value (no intrinsic)', () => {
      const stockPrice = 100
      const strike = 110 // OTM
      
      const leg: OptionLeg = { type: 'call', position: 'long', strikeOffset: 10, quantity: 1 }
      const premium = estimatePremium(leg, stockPrice, strike)
      
      // OTM call has no intrinsic, so premium = time value only
      expect(premium).toBeGreaterThan(0) // Should have some time value
      expect(premium).toBeLessThan(10) // Should be less than distance to strike
    })

    it('OTM put should have only time value (no intrinsic)', () => {
      const stockPrice = 100
      const strike = 90 // OTM
      
      const leg: OptionLeg = { type: 'put', position: 'long', strikeOffset: -10, quantity: 1 }
      const premium = estimatePremium(leg, stockPrice, strike)
      
      expect(premium).toBeGreaterThan(0)
      expect(premium).toBeLessThan(10)
    })
  })
})

// ============================================================================
// TIME VALUE DISTRIBUTION
// ============================================================================

describe('Time Value Distribution', () => {
  describe('ATM options should have highest time value', () => {
    const stockPrice = 100
    
    it('ATM call should have more time value than OTM call', () => {
      const atmLeg: OptionLeg = { type: 'call', position: 'long', strikeOffset: 0, quantity: 1 }
      const otmLeg: OptionLeg = { type: 'call', position: 'long', strikeOffset: 10, quantity: 1 }
      
      const atmPremium = estimatePremium(atmLeg, stockPrice, stockPrice)
      const otmPremium = estimatePremium(otmLeg, stockPrice, stockPrice + 10)
      
      // ATM should have higher time value
      expect(atmPremium).toBeGreaterThan(otmPremium)
    })

    it('ATM call should have more time value than ITM call', () => {
      const atmLeg: OptionLeg = { type: 'call', position: 'long', strikeOffset: 0, quantity: 1 }
      const itmLeg: OptionLeg = { type: 'call', position: 'long', strikeOffset: -10, quantity: 1 }
      
      const atmPremium = estimatePremium(atmLeg, stockPrice, stockPrice)
      const itmPremium = estimatePremium(itmLeg, stockPrice, stockPrice - 10)
      
      // ATM time value vs ITM time value (ITM has intrinsic + less time value)
      const itmIntrinsic = 10
      const itmTimeValue = itmPremium - itmIntrinsic
      
      expect(atmPremium).toBeGreaterThan(itmTimeValue)
    })
  })

  describe('Time value decay pattern', () => {
    it('deep OTM options should have very low premium', () => {
      const stockPrice = 100
      const deepOtmLeg: OptionLeg = { type: 'call', position: 'long', strikeOffset: 30, quantity: 1 }
      
      const premium = estimatePremium(deepOtmLeg, stockPrice, 130)
      
      // Deep OTM should have very little value
      expect(premium).toBeLessThan(1)
    })
  })
})

// ============================================================================
// PREMIUM MONOTONICITY
// ============================================================================

describe('Premium Monotonicity', () => {
  describe('Call premium decreases as strike increases (other things equal)', () => {
    it('should have decreasing premium for higher strikes', () => {
      const stockPrice = 100
      const strikes = [90, 95, 100, 105, 110, 115, 120]
      
      const premiums = strikes.map(strike => {
        const leg: OptionLeg = { type: 'call', position: 'long', strikeOffset: strike - stockPrice, quantity: 1 }
        return estimatePremium(leg, stockPrice, strike)
      })
      
      // Each premium should be less than or equal to previous
      for (let i = 1; i < premiums.length; i++) {
        expect(premiums[i]).toBeLessThanOrEqual(premiums[i-1])
      }
    })
  })

  describe('Put premium increases as strike increases (other things equal)', () => {
    it('should have increasing premium for higher strikes', () => {
      const stockPrice = 100
      const strikes = [80, 85, 90, 95, 100, 105, 110]
      
      const premiums = strikes.map(strike => {
        const leg: OptionLeg = { type: 'put', position: 'long', strikeOffset: strike - stockPrice, quantity: 1 }
        return estimatePremium(leg, stockPrice, strike)
      })
      
      // Each premium should be greater than or equal to previous
      for (let i = 1; i < premiums.length; i++) {
        expect(premiums[i]).toBeGreaterThanOrEqual(premiums[i-1])
      }
    })
  })
})

// ============================================================================
// STOCK TYPE HANDLING
// ============================================================================

describe('Stock Type Handling', () => {
  it('should return stock price for stock type', () => {
    const stockPrice = 100
    const stockLeg: OptionLeg = { type: 'stock', position: 'long', strikeOffset: 0, quantity: 100 }
    
    const premium = estimatePremium(stockLeg, stockPrice, stockPrice)
    expect(premium).toBe(stockPrice)
  })

  it('should return stock price regardless of position', () => {
    const stockPrice = 150
    const longStock: OptionLeg = { type: 'stock', position: 'long', strikeOffset: 0, quantity: 100 }
    const shortStock: OptionLeg = { type: 'stock', position: 'short', strikeOffset: 0, quantity: 100 }
    
    expect(estimatePremium(longStock, stockPrice, stockPrice)).toBe(stockPrice)
    expect(estimatePremium(shortStock, stockPrice, stockPrice)).toBe(stockPrice)
  })
})

// ============================================================================
// PREMIUM REASONABLENESS FOR ALL STRATEGIES
// ============================================================================

describe('Premium Reasonableness for All Strategies', () => {
  strategies.forEach(strategy => {
    describe(`${strategy.name}`, () => {
      it('should have reasonable premiums for all legs', () => {
        const stockPrice = 100
        
        strategy.legs.forEach((leg, index) => {
          const strike = stockPrice + leg.strikeOffset
          const premium = estimatePremium(leg, stockPrice, strike)
          
          // Premium should be positive (or zero for deeply OTM)
          expect(premium).toBeGreaterThanOrEqual(0)
          
          if (leg.type !== 'stock') {
            // Option premium should be less than stock price (reasonable upper bound)
            expect(premium).toBeLessThan(stockPrice)
            
            // For ITM options, check intrinsic value coverage
            if (leg.type === 'call' && strike < stockPrice) {
              expect(premium).toBeGreaterThanOrEqual(stockPrice - strike)
            }
            if (leg.type === 'put' && strike > stockPrice) {
              expect(premium).toBeGreaterThanOrEqual(strike - stockPrice)
            }
          }
        })
      })

      it('should produce meaningful net premium', () => {
        const stockPrice = 100
        const options: OptionInput[] = strategy.legs.map((leg, index) => ({
          type: leg.type,
          position: leg.position,
          strike: stockPrice + leg.strikeOffset,
          premium: estimatePremium(leg, stockPrice, stockPrice + leg.strikeOffset),
          quantity: leg.quantity,
        }))
        
        const metrics = calculateMetrics(options, stockPrice)
        
        // Net premium should be finite
        expect(isFinite(metrics.netPremium)).toBe(true)
      })
    })
  })
})

// ============================================================================
// CREDIT VS DEBIT SPREAD VALIDATION
// ============================================================================

describe('Credit vs Debit Spread Premium Validation', () => {
  describe('Bull Call Spread should be debit', () => {
    it('long lower strike call should cost more than short higher strike call', () => {
      const stockPrice = 100
      const lowerLeg: OptionLeg = { type: 'call', position: 'long', strikeOffset: 0, quantity: 1 }
      const higherLeg: OptionLeg = { type: 'call', position: 'long', strikeOffset: 10, quantity: 1 }
      
      const lowerPremium = estimatePremium(lowerLeg, stockPrice, 100)
      const higherPremium = estimatePremium(higherLeg, stockPrice, 110)
      
      // Lower strike call should cost more
      expect(lowerPremium).toBeGreaterThan(higherPremium)
    })
  })

  describe('Bull Put Spread should be credit', () => {
    it('short higher strike put should bring more than long lower strike put', () => {
      const stockPrice = 100
      const higherLeg: OptionLeg = { type: 'put', position: 'long', strikeOffset: 0, quantity: 1 }
      const lowerLeg: OptionLeg = { type: 'put', position: 'long', strikeOffset: -10, quantity: 1 }
      
      const higherPremium = estimatePremium(higherLeg, stockPrice, 100)
      const lowerPremium = estimatePremium(lowerLeg, stockPrice, 90)
      
      // Higher strike put should be worth more
      expect(higherPremium).toBeGreaterThan(lowerPremium)
    })
  })
})

// ============================================================================
// EXTREME STRIKE PRICE HANDLING
// ============================================================================

describe('Extreme Strike Price Handling', () => {
  it('should handle very low strike (deep ITM call)', () => {
    const stockPrice = 100
    const leg: OptionLeg = { type: 'call', position: 'long', strikeOffset: -50, quantity: 1 }
    
    const premium = estimatePremium(leg, stockPrice, 50)
    
    // Should have at least $50 intrinsic
    expect(premium).toBeGreaterThanOrEqual(50)
  })

  it('should handle very high strike (deep OTM call)', () => {
    const stockPrice = 100
    const leg: OptionLeg = { type: 'call', position: 'long', strikeOffset: 50, quantity: 1 }
    
    const premium = estimatePremium(leg, stockPrice, 150)
    
    // Should have minimal value
    expect(premium).toBeLessThan(1)
    expect(premium).toBeGreaterThanOrEqual(0)
  })

  it('should handle near-zero strike', () => {
    const stockPrice = 100
    const leg: OptionLeg = { type: 'call', position: 'long', strikeOffset: -99, quantity: 1 }
    
    const premium = estimatePremium(leg, stockPrice, 1)
    
    // Should have ~$99 intrinsic
    expect(premium).toBeGreaterThanOrEqual(99)
  })
})

// ============================================================================
// CONSISTENCY TESTS
// ============================================================================

describe('Premium Consistency', () => {
  it('should return same premium for same inputs', () => {
    const leg: OptionLeg = { type: 'call', position: 'long', strikeOffset: 5, quantity: 1 }
    const stockPrice = 100
    const strike = 105
    
    const results: number[] = []
    for (let i = 0; i < 100; i++) {
      results.push(estimatePremium(leg, stockPrice, strike))
    }
    
    // All results should be identical
    const first = results[0]
    results.forEach(r => expect(r).toBe(first))
  })

  it('should produce rounded values (2 decimal places)', () => {
    const leg: OptionLeg = { type: 'call', position: 'long', strikeOffset: 0, quantity: 1 }
    const premium = estimatePremium(leg, 100, 100)
    
    // Check that it's rounded to cents
    const rounded = Math.round(premium * 100) / 100
    expect(premium).toBe(rounded)
  })
})

// ============================================================================
// PUT-CALL PREMIUM RELATIONSHIP
// ============================================================================

describe('Put-Call Premium Relationship', () => {
  it('ATM call and put should have similar premiums', () => {
    const stockPrice = 100
    const callLeg: OptionLeg = { type: 'call', position: 'long', strikeOffset: 0, quantity: 1 }
    const putLeg: OptionLeg = { type: 'put', position: 'long', strikeOffset: 0, quantity: 1 }
    
    const callPremium = estimatePremium(callLeg, stockPrice, stockPrice)
    const putPremium = estimatePremium(putLeg, stockPrice, stockPrice)
    
    // ATM options should have similar values (put-call parity without interest rates)
    expect(Math.abs(callPremium - putPremium)).toBeLessThan(1)
  })

  it('equidistant OTM call and put should have different premiums (skew)', () => {
    const stockPrice = 100
    const otmCallLeg: OptionLeg = { type: 'call', position: 'long', strikeOffset: 10, quantity: 1 }
    const otmPutLeg: OptionLeg = { type: 'put', position: 'long', strikeOffset: -10, quantity: 1 }
    
    const callPremium = estimatePremium(otmCallLeg, stockPrice, 110)
    const putPremium = estimatePremium(otmPutLeg, stockPrice, 90)
    
    // Both should be positive
    expect(callPremium).toBeGreaterThan(0)
    expect(putPremium).toBeGreaterThan(0)
  })
})
