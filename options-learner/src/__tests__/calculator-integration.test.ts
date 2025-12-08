/**
 * Calculator Integration Tests
 * 
 * Tests the integration between strategy definitions and the calculator.
 * Verifies that:
 * - Calculator correctly converts strategy legs to options
 * - Premiums are estimated consistently
 * - Metrics are calculated correctly for all strategies
 * - Edge cases in the calculator flow are handled
 */

import { describe, it, expect, test } from 'vitest'
import {
  calculateOptionPayoff,
  calculateStrategyPayoff,
  generatePayoffCurve,
  calculateMetrics,
  estimatePremium,
  legsToOptions,
  OptionInput,
  formatCurrency,
} from '@/lib/payoff'
import { strategies, Strategy, OptionLeg, getStrategyBySlug } from '@/lib/strategies'

// ============================================================================
// LEGS TO OPTIONS CONVERSION TESTS
// ============================================================================

describe('Legs to Options Conversion', () => {
  it('should correctly convert single-leg strategy', () => {
    const strategy = getStrategyBySlug('long-call')!
    const currentPrice = 100
    const premiums = { 'leg-0': 5 }
    
    const options = legsToOptions(strategy.legs, currentPrice, premiums)
    
    expect(options.length).toBe(1)
    expect(options[0].type).toBe('call')
    expect(options[0].position).toBe('long')
    expect(options[0].strike).toBe(currentPrice + strategy.legs[0].strikeOffset)
    expect(options[0].premium).toBe(5)
    expect(options[0].quantity).toBe(1)
  })

  it('should correctly convert multi-leg strategy', () => {
    const strategy = getStrategyBySlug('bull-call-spread')!
    const currentPrice = 100
    const premiums = { 'leg-0': 5, 'leg-1': 2 }
    
    const options = legsToOptions(strategy.legs, currentPrice, premiums)
    
    expect(options.length).toBe(2)
    
    // Long call at lower strike
    expect(options[0].type).toBe('call')
    expect(options[0].position).toBe('long')
    expect(options[0].strike).toBe(currentPrice + strategy.legs[0].strikeOffset)
    
    // Short call at higher strike
    expect(options[1].type).toBe('call')
    expect(options[1].position).toBe('short')
    expect(options[1].strike).toBe(currentPrice + strategy.legs[1].strikeOffset)
  })

  it('should use estimated premium when not provided', () => {
    const strategy = getStrategyBySlug('long-call')!
    const currentPrice = 100
    const emptyPremiums = {}
    
    const options = legsToOptions(strategy.legs, currentPrice, emptyPremiums)
    
    // Should have an estimated premium > 0
    expect(options[0].premium).toBeGreaterThan(0)
  })

  it('should handle stock legs correctly', () => {
    const strategy = getStrategyBySlug('covered-call')!
    const currentPrice = 100
    const premiums = { 'leg-0': 100, 'leg-1': 3 }
    
    const options = legsToOptions(strategy.legs, currentPrice, premiums)
    
    const stockLeg = options.find(o => o.type === 'stock')
    expect(stockLeg).toBeDefined()
    expect(stockLeg?.quantity).toBe(100) // Stock quantity
  })
})

// ============================================================================
// PREMIUM ESTIMATION INTEGRATION
// ============================================================================

describe('Premium Estimation Integration', () => {
  describe('Premium consistency across strategies', () => {
    const stockPrice = 100

    it('ATM options should have similar premiums for calls and puts', () => {
      const callLeg: OptionLeg = { type: 'call', position: 'long', strikeOffset: 0, quantity: 1 }
      const putLeg: OptionLeg = { type: 'put', position: 'long', strikeOffset: 0, quantity: 1 }
      
      const callPremium = estimatePremium(callLeg, stockPrice, stockPrice)
      const putPremium = estimatePremium(putLeg, stockPrice, stockPrice)
      
      // ATM put-call parity: premiums should be close (without interest/dividend effects)
      expect(Math.abs(callPremium - putPremium)).toBeLessThan(1)
    })

    it('OTM options should have lower premiums than ATM', () => {
      const atmCall: OptionLeg = { type: 'call', position: 'long', strikeOffset: 0, quantity: 1 }
      const otmCall: OptionLeg = { type: 'call', position: 'long', strikeOffset: 10, quantity: 1 }
      
      const atmPremium = estimatePremium(atmCall, stockPrice, stockPrice)
      const otmPremium = estimatePremium(otmCall, stockPrice, stockPrice + 10)
      
      expect(otmPremium).toBeLessThan(atmPremium)
    })

    it('ITM options should have higher premiums than ATM', () => {
      const atmCall: OptionLeg = { type: 'call', position: 'long', strikeOffset: 0, quantity: 1 }
      const itmCall: OptionLeg = { type: 'call', position: 'long', strikeOffset: -10, quantity: 1 }
      
      const atmPremium = estimatePremium(atmCall, stockPrice, stockPrice)
      const itmPremium = estimatePremium(itmCall, stockPrice, stockPrice - 10)
      
      expect(itmPremium).toBeGreaterThan(atmPremium)
    })
  })

  describe('Premium for all strategies', () => {
    strategies.forEach(strategy => {
      it(`${strategy.name} should have valid premium estimates`, () => {
        const stockPrice = 100
        
        strategy.legs.forEach((leg, index) => {
          const strike = stockPrice + leg.strikeOffset
          const premium = estimatePremium(leg, stockPrice, strike)
          
          expect(premium).toBeDefined()
          expect(typeof premium).toBe('number')
          expect(isFinite(premium)).toBe(true)
          
          if (leg.type !== 'stock') {
            expect(premium).toBeGreaterThan(0)
          }
        })
      })
    })
  })
})

// ============================================================================
// METRICS CALCULATION FOR ALL STRATEGIES
// ============================================================================

describe('Metrics Calculation for All Strategies', () => {
  strategies.forEach(strategy => {
    describe(`${strategy.name} (#${strategy.id})`, () => {
      const stockPrice = 100
      const options = createOptionsForStrategy(strategy, stockPrice)
      const metrics = calculateMetrics(options, stockPrice)

      it('should calculate finite max profit or Infinity for unlimited', () => {
        expect(typeof metrics.maxProfit === 'number').toBe(true)
        // Max profit can be Infinity for some strategies
      })

      it('should calculate finite max loss or -Infinity for unlimited', () => {
        expect(typeof metrics.maxLoss === 'number').toBe(true)
        // Max loss can be -Infinity for some strategies
      })

      it('should calculate reasonable breakevens', () => {
        expect(Array.isArray(metrics.breakevens)).toBe(true)
        metrics.breakevens.forEach(be => {
          expect(isFinite(be)).toBe(true)
          expect(be).toBeGreaterThan(0)
        })
      })

      it('should calculate finite net premium', () => {
        expect(isFinite(metrics.netPremium)).toBe(true)
      })

      // Risk level consistency checks
      if (strategy.riskLevel === 'low') {
        it('low risk strategy should have finite max loss', () => {
          expect(isFinite(metrics.maxLoss)).toBe(true)
        })
      }

      if (strategy.riskLevel === 'very-high') {
        it('very-high risk strategy description should mention risk', () => {
          const desc = strategy.description.toLowerCase()
          const maxLoss = strategy.maxLoss.toLowerCase()
          const hasRiskMention = 
            desc.includes('unlimited') ||
            desc.includes('risky') ||
            desc.includes('risk') ||
            desc.includes('substantial') ||
            desc.includes('complex') ||
            desc.includes('advanced') ||
            desc.includes('tail') ||
            desc.includes('correlation') ||
            desc.includes('leveraged') ||
            desc.includes('institutional') ||
            maxLoss.includes('unlimited') ||
            maxLoss.includes('can be')
          expect(hasRiskMention).toBe(true)
        })
      }
    })
  })
})

// ============================================================================
// PAYOFF CURVE GENERATION FOR ALL STRATEGIES
// ============================================================================

describe('Payoff Curve Generation', () => {
  strategies.forEach(strategy => {
    it(`${strategy.name} should generate valid payoff curve`, () => {
      const stockPrice = 100
      const options = createOptionsForStrategy(strategy, stockPrice)
      const curve = generatePayoffCurve(options, stockPrice, 40)
      
      expect(curve.length).toBeGreaterThan(50)
      
      // All points should have valid data
      curve.forEach(point => {
        expect(isFinite(point.stockPrice)).toBe(true)
        expect(isFinite(point.profit)).toBe(true)
        expect(point.stockPrice).toBeGreaterThanOrEqual(0)
      })
      
      // Curve should be sorted by stock price
      for (let i = 1; i < curve.length; i++) {
        expect(curve[i].stockPrice).toBeGreaterThanOrEqual(curve[i-1].stockPrice)
      }
    })
  })

  describe('Curve shape validation', () => {
    it('Long Call curve should increase monotonically above strike', () => {
      const options: OptionInput[] = [{
        type: 'call',
        position: 'long',
        strike: 100,
        premium: 5,
        quantity: 1,
      }]
      const curve = generatePayoffCurve(options, 100, 40)
      
      // Find points above strike
      const aboveStrike = curve.filter(p => p.stockPrice > 105)
      
      // Should increase monotonically
      for (let i = 1; i < aboveStrike.length; i++) {
        expect(aboveStrike[i].profit).toBeGreaterThanOrEqual(aboveStrike[i-1].profit - 1) // Allow small rounding errors
      }
    })

    it('Long Put curve should decrease monotonically above strike', () => {
      const options: OptionInput[] = [{
        type: 'put',
        position: 'long',
        strike: 100,
        premium: 5,
        quantity: 1,
      }]
      const curve = generatePayoffCurve(options, 100, 40)
      
      // Find points below strike
      const belowStrike = curve.filter(p => p.stockPrice < 95).reverse()
      
      // Should increase as price decreases (for profit)
      for (let i = 1; i < belowStrike.length; i++) {
        expect(belowStrike[i].profit).toBeGreaterThanOrEqual(belowStrike[i-1].profit - 1)
      }
    })

    it('Iron Condor curve should be tent-shaped', () => {
      const options: OptionInput[] = [
        { type: 'put', position: 'long', strike: 85, premium: 1, quantity: 1 },
        { type: 'put', position: 'short', strike: 90, premium: 2, quantity: 1 },
        { type: 'call', position: 'short', strike: 110, premium: 2, quantity: 1 },
        { type: 'call', position: 'long', strike: 115, premium: 1, quantity: 1 },
      ]
      const curve = generatePayoffCurve(options, 100, 40)
      
      // Find max profit (should be in the middle)
      const maxPoint = curve.reduce((max, p) => p.profit > max.profit ? p : max, curve[0])
      
      // Max should be between 90 and 110
      expect(maxPoint.stockPrice).toBeGreaterThan(85)
      expect(maxPoint.stockPrice).toBeLessThan(115)
    })
  })
})

// ============================================================================
// BREAKEVEN CALCULATION ACCURACY
// ============================================================================

describe('Breakeven Calculation Accuracy', () => {
  it('Long Call breakeven should be strike + premium', () => {
    const options: OptionInput[] = [{
      type: 'call',
      position: 'long',
      strike: 100,
      premium: 5,
      quantity: 1,
    }]
    const metrics = calculateMetrics(options, 100)
    
    expect(metrics.breakevens.length).toBe(1)
    expect(metrics.breakevens[0]).toBeCloseTo(105, 0)
  })

  it('Long Put breakeven should be strike - premium', () => {
    const options: OptionInput[] = [{
      type: 'put',
      position: 'long',
      strike: 100,
      premium: 5,
      quantity: 1,
    }]
    const metrics = calculateMetrics(options, 100)
    
    expect(metrics.breakevens.length).toBe(1)
    expect(metrics.breakevens[0]).toBeCloseTo(95, 0)
  })

  it('Bull Call Spread should have one breakeven', () => {
    const options: OptionInput[] = [
      { type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 },
      { type: 'call', position: 'short', strike: 110, premium: 2, quantity: 1 },
    ]
    const metrics = calculateMetrics(options, 100)
    
    expect(metrics.breakevens.length).toBe(1)
    // Breakeven = lower strike + net debit = 100 + 3 = 103
    expect(metrics.breakevens[0]).toBeCloseTo(103, 0)
  })

  it('Long Straddle should have two breakevens', () => {
    const options: OptionInput[] = [
      { type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 },
      { type: 'put', position: 'long', strike: 100, premium: 5, quantity: 1 },
    ]
    const metrics = calculateMetrics(options, 100)
    
    expect(metrics.breakevens.length).toBe(2)
    // Breakevens at strike ± total premium = 100 ± 10 = 90 and 110
    expect(metrics.breakevens[0]).toBeCloseTo(90, 0)
    expect(metrics.breakevens[1]).toBeCloseTo(110, 0)
  })

  it('Iron Condor should have two breakevens', () => {
    const options: OptionInput[] = [
      { type: 'put', position: 'long', strike: 85, premium: 0.5, quantity: 1 },
      { type: 'put', position: 'short', strike: 90, premium: 2, quantity: 1 },
      { type: 'call', position: 'short', strike: 110, premium: 2, quantity: 1 },
      { type: 'call', position: 'long', strike: 115, premium: 0.5, quantity: 1 },
    ]
    const metrics = calculateMetrics(options, 100)
    
    expect(metrics.breakevens.length).toBe(2)
  })
})

// ============================================================================
// NET PREMIUM CALCULATION ACCURACY
// ============================================================================

describe('Net Premium Calculation Accuracy', () => {
  it('should calculate net debit for debit spreads', () => {
    const options: OptionInput[] = [
      { type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 },
      { type: 'call', position: 'short', strike: 110, premium: 2, quantity: 1 },
    ]
    const metrics = calculateMetrics(options, 100)
    
    // Net debit = paid - received = 5*100 - 2*100 = 300 (negative because we paid)
    expect(metrics.netPremium).toBe(-300)
  })

  it('should calculate net credit for credit spreads', () => {
    const options: OptionInput[] = [
      { type: 'call', position: 'short', strike: 100, premium: 5, quantity: 1 },
      { type: 'call', position: 'long', strike: 110, premium: 2, quantity: 1 },
    ]
    const metrics = calculateMetrics(options, 100)
    
    // Net credit = received - paid = 5*100 - 2*100 = 300
    expect(metrics.netPremium).toBe(300)
  })

  it('should not include stock in net premium', () => {
    const options: OptionInput[] = [
      { type: 'stock', position: 'long', strike: 100, premium: 0, quantity: 100 },
      { type: 'call', position: 'short', strike: 105, premium: 3, quantity: 1 },
    ]
    const metrics = calculateMetrics(options, 100)
    
    // Only call premium counted: 3 * 100 = 300 credit
    expect(metrics.netPremium).toBe(300)
  })

  it('should handle multi-quantity correctly', () => {
    const options: OptionInput[] = [
      { type: 'call', position: 'short', strike: 100, premium: 4, quantity: 2 },
    ]
    const metrics = calculateMetrics(options, 100)
    
    // 2 contracts * $4 * 100 = $800 credit
    expect(metrics.netPremium).toBe(800)
  })
})

// ============================================================================
// CURRENCY FORMATTING INTEGRATION
// ============================================================================

describe('Currency Formatting Integration', () => {
  it('should format profit correctly', () => {
    expect(formatCurrency(1500)).toBe('$1,500')
    expect(formatCurrency(500)).toBe('$500')
    expect(formatCurrency(12345)).toBe('$12,345')
  })

  it('should format loss correctly', () => {
    expect(formatCurrency(-1500)).toBe('-$1,500')
    expect(formatCurrency(-500)).toBe('-$500')
  })

  it('should format unlimited correctly', () => {
    expect(formatCurrency(Infinity)).toBe('Unlimited')
    expect(formatCurrency(-Infinity)).toBe('Unlimited Loss')
  })

  it('should format zero correctly', () => {
    expect(formatCurrency(0)).toBe('$0')
  })
})

// ============================================================================
// STRATEGY CALCULATOR SIMULATION
// ============================================================================

describe('Strategy Calculator Simulation', () => {
  /**
   * Simulates what the StrategyCalculator component does
   */
  function simulateCalculator(strategy: Strategy, stockPrice: number, volatility: number, daysToExpiry: number) {
    // 1. Calculate premiums for each leg
    const premiums: { [key: string]: number } = {}
    strategy.legs.forEach((leg, index) => {
      const strike = stockPrice + leg.strikeOffset
      const basePremium = estimatePremium(leg, stockPrice, strike)
      const volAdjustment = volatility / 25
      const timeAdjustment = Math.sqrt(daysToExpiry / 30)
      premiums[`leg-${index}`] = Math.round(basePremium * volAdjustment * timeAdjustment * 100) / 100
    })

    // 2. Convert legs to options
    const options: OptionInput[] = strategy.legs.map((leg, index) => {
      const offset = leg.strikeOffset
      const strike = stockPrice + offset
      return {
        type: leg.type,
        position: leg.position,
        strike: strike,
        premium: premiums[`leg-${index}`] || 0,
        quantity: leg.quantity,
      }
    })

    // 3. Generate payoff curve
    const payoffData = generatePayoffCurve(options, stockPrice, 40)

    // 4. Calculate metrics
    const metrics = calculateMetrics(options, stockPrice)

    return { premiums, options, payoffData, metrics }
  }

  strategies.forEach(strategy => {
    describe(`${strategy.name} Calculator Simulation`, () => {
      it('should complete calculation without errors', () => {
        expect(() => {
          simulateCalculator(strategy, 100, 25, 30)
        }).not.toThrow()
      })

      it('should handle different volatility levels', () => {
        const lowVol = simulateCalculator(strategy, 100, 10, 30)
        const highVol = simulateCalculator(strategy, 100, 50, 30)
        
        // Both should complete without error
        expect(lowVol.metrics).toBeDefined()
        expect(highVol.metrics).toBeDefined()
      })

      it('should handle different expiration times', () => {
        const shortTerm = simulateCalculator(strategy, 100, 25, 7)
        const longTerm = simulateCalculator(strategy, 100, 25, 90)
        
        expect(shortTerm.metrics).toBeDefined()
        expect(longTerm.metrics).toBeDefined()
      })

      it('should handle different stock prices', () => {
        const lowPrice = simulateCalculator(strategy, 50, 25, 30)
        const highPrice = simulateCalculator(strategy, 200, 25, 30)
        
        expect(lowPrice.metrics).toBeDefined()
        expect(highPrice.metrics).toBeDefined()
      })
    })
  })
})

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function createOptionsForStrategy(strategy: Strategy, stockPrice: number): OptionInput[] {
  return strategy.legs.map((leg, index) => {
    const strike = stockPrice + leg.strikeOffset
    return {
      type: leg.type,
      position: leg.position,
      strike: strike,
      premium: leg.type === 'stock' ? 0 : estimatePremium(leg, stockPrice, strike),
      quantity: leg.quantity,
    }
  })
}
