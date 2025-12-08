/**
 * Comprehensive Payoff Calculation Tests
 * 
 * Tests the core payoff calculation logic for all option types and positions.
 * Includes edge cases for boundary conditions, extreme values, and precision.
 */

import { describe, it, expect, test } from 'vitest'
import {
  calculateOptionPayoff,
  calculateStrategyPayoff,
  generatePayoffCurve,
  calculateMetrics,
  estimatePremium,
  formatCurrency,
  OptionInput,
} from '@/lib/payoff'
import { OptionLeg } from '@/lib/strategies'

// ============================================================================
// SINGLE OPTION PAYOFF TESTS
// ============================================================================

describe('calculateOptionPayoff', () => {
  describe('Long Call', () => {
    const longCall: OptionInput = {
      type: 'call',
      position: 'long',
      strike: 100,
      premium: 5,
      quantity: 1,
    }

    it('should calculate max loss when stock is at or below strike', () => {
      // At strike - loses full premium
      expect(calculateOptionPayoff(longCall, 100)).toBe(-500)
      // Below strike - same loss
      expect(calculateOptionPayoff(longCall, 90)).toBe(-500)
      expect(calculateOptionPayoff(longCall, 50)).toBe(-500)
      // At zero - same loss (max loss is premium)
      expect(calculateOptionPayoff(longCall, 0)).toBe(-500)
    })

    it('should calculate profit when stock is above strike + premium', () => {
      // At breakeven (strike + premium)
      expect(calculateOptionPayoff(longCall, 105)).toBe(0)
      // Above breakeven
      expect(calculateOptionPayoff(longCall, 110)).toBe(500)
      expect(calculateOptionPayoff(longCall, 120)).toBe(1500)
      expect(calculateOptionPayoff(longCall, 200)).toBe(9500)
    })

    it('should handle fractional stock prices', () => {
      expect(calculateOptionPayoff(longCall, 105.5)).toBeCloseTo(50, 0)
      expect(calculateOptionPayoff(longCall, 107.25)).toBeCloseTo(225, 0)
    })

    it('should scale with quantity', () => {
      const twoContracts: OptionInput = { ...longCall, quantity: 2 }
      expect(calculateOptionPayoff(twoContracts, 90)).toBe(-1000)
      expect(calculateOptionPayoff(twoContracts, 110)).toBe(1000)
    })
  })

  describe('Short Call', () => {
    const shortCall: OptionInput = {
      type: 'call',
      position: 'short',
      strike: 100,
      premium: 5,
      quantity: 1,
    }

    it('should calculate max profit when stock is at or below strike', () => {
      // At or below strike - keeps full premium
      expect(calculateOptionPayoff(shortCall, 100)).toBe(500)
      expect(calculateOptionPayoff(shortCall, 90)).toBe(500)
      expect(calculateOptionPayoff(shortCall, 0)).toBe(500)
    })

    it('should calculate loss when stock rises above strike', () => {
      // At breakeven
      expect(calculateOptionPayoff(shortCall, 105)).toBe(0)
      // Above breakeven - unlimited loss potential
      expect(calculateOptionPayoff(shortCall, 110)).toBe(-500)
      expect(calculateOptionPayoff(shortCall, 150)).toBe(-4500)
      expect(calculateOptionPayoff(shortCall, 200)).toBe(-9500)
    })
  })

  describe('Long Put', () => {
    const longPut: OptionInput = {
      type: 'put',
      position: 'long',
      strike: 100,
      premium: 5,
      quantity: 1,
    }

    it('should calculate max loss when stock is at or above strike', () => {
      // At or above strike - loses full premium
      expect(calculateOptionPayoff(longPut, 100)).toBe(-500)
      expect(calculateOptionPayoff(longPut, 110)).toBe(-500)
      expect(calculateOptionPayoff(longPut, 150)).toBe(-500)
    })

    it('should calculate profit when stock is below strike - premium', () => {
      // At breakeven
      expect(calculateOptionPayoff(longPut, 95)).toBe(0)
      // Below breakeven
      expect(calculateOptionPayoff(longPut, 90)).toBe(500)
      expect(calculateOptionPayoff(longPut, 50)).toBe(4500)
      // At zero - max profit
      expect(calculateOptionPayoff(longPut, 0)).toBe(9500)
    })
  })

  describe('Short Put', () => {
    const shortPut: OptionInput = {
      type: 'put',
      position: 'short',
      strike: 100,
      premium: 5,
      quantity: 1,
    }

    it('should calculate max profit when stock is at or above strike', () => {
      // At or above strike - keeps full premium
      expect(calculateOptionPayoff(shortPut, 100)).toBe(500)
      expect(calculateOptionPayoff(shortPut, 110)).toBe(500)
      expect(calculateOptionPayoff(shortPut, 200)).toBe(500)
    })

    it('should calculate loss when stock falls below strike', () => {
      // At breakeven
      expect(calculateOptionPayoff(shortPut, 95)).toBe(0)
      // Below breakeven
      expect(calculateOptionPayoff(shortPut, 90)).toBe(-500)
      expect(calculateOptionPayoff(shortPut, 50)).toBe(-4500)
      // At zero - max loss (strike - premium) * 100
      expect(calculateOptionPayoff(shortPut, 0)).toBe(-9500)
    })
  })

  describe('Stock Position', () => {
    it('should calculate long stock payoff correctly', () => {
      const longStock: OptionInput = {
        type: 'stock',
        position: 'long',
        strike: 100, // purchase price
        premium: 0,
        quantity: 100,
      }
      
      // Stock unchanged
      expect(calculateOptionPayoff(longStock, 100)).toBe(0)
      // Stock up
      expect(calculateOptionPayoff(longStock, 110)).toBe(1000)
      expect(calculateOptionPayoff(longStock, 150)).toBe(5000)
      // Stock down
      expect(calculateOptionPayoff(longStock, 90)).toBe(-1000)
      expect(calculateOptionPayoff(longStock, 0)).toBe(-10000)
    })

    it('should calculate short stock payoff correctly', () => {
      const shortStock: OptionInput = {
        type: 'stock',
        position: 'short',
        strike: 100,
        premium: 0,
        quantity: 100,
      }
      
      // Stock unchanged
      expect(calculateOptionPayoff(shortStock, 100)).toBeCloseTo(0, 0)
      // Stock down - profit for short
      expect(calculateOptionPayoff(shortStock, 90)).toBe(1000)
      expect(calculateOptionPayoff(shortStock, 50)).toBe(5000)
      // Stock up - loss for short
      expect(calculateOptionPayoff(shortStock, 110)).toBe(-1000)
      expect(calculateOptionPayoff(shortStock, 150)).toBe(-5000)
    })
  })

  describe('Edge Cases', () => {
    it('should handle zero premium', () => {
      const zeroPremiumCall: OptionInput = {
        type: 'call',
        position: 'long',
        strike: 100,
        premium: 0,
        quantity: 1,
      }
      expect(calculateOptionPayoff(zeroPremiumCall, 100)).toBe(0)
      expect(calculateOptionPayoff(zeroPremiumCall, 110)).toBe(1000)
    })

    it('should handle very high premiums', () => {
      const highPremiumCall: OptionInput = {
        type: 'call',
        position: 'long',
        strike: 100,
        premium: 50,
        quantity: 1,
      }
      expect(calculateOptionPayoff(highPremiumCall, 100)).toBe(-5000)
      expect(calculateOptionPayoff(highPremiumCall, 150)).toBe(0)
    })

    it('should handle very small stock prices', () => {
      const longPut: OptionInput = {
        type: 'put',
        position: 'long',
        strike: 100,
        premium: 5,
        quantity: 1,
      }
      expect(calculateOptionPayoff(longPut, 0.01)).toBeCloseTo(9499, 0)
    })

    it('should handle large quantities', () => {
      const largePosition: OptionInput = {
        type: 'call',
        position: 'long',
        strike: 100,
        premium: 5,
        quantity: 100,
      }
      expect(calculateOptionPayoff(largePosition, 110)).toBe(50000)
    })
  })
})

// ============================================================================
// STRATEGY PAYOFF TESTS
// ============================================================================

describe('calculateStrategyPayoff', () => {
  describe('Bull Call Spread', () => {
    const bullCallSpread: OptionInput[] = [
      { type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 },
      { type: 'call', position: 'short', strike: 110, premium: 2, quantity: 1 },
    ]
    const netDebit = (5 - 2) * 100 // $300

    it('should have max loss equal to net debit when stock below lower strike', () => {
      expect(calculateStrategyPayoff(bullCallSpread, 90)).toBe(-300)
      expect(calculateStrategyPayoff(bullCallSpread, 100)).toBe(-300)
    })

    it('should profit between strikes proportionally', () => {
      const payoffAt105 = calculateStrategyPayoff(bullCallSpread, 105)
      expect(payoffAt105).toBe(200) // (5 intrinsic - 3 net premium) * 100
    })

    it('should have max profit at or above upper strike', () => {
      const maxProfit = (110 - 100 - 3) * 100 // $700
      expect(calculateStrategyPayoff(bullCallSpread, 110)).toBe(maxProfit)
      expect(calculateStrategyPayoff(bullCallSpread, 150)).toBe(maxProfit)
    })
  })

  describe('Bear Put Spread', () => {
    const bearPutSpread: OptionInput[] = [
      { type: 'put', position: 'long', strike: 100, premium: 5, quantity: 1 },
      { type: 'put', position: 'short', strike: 90, premium: 2, quantity: 1 },
    ]
    const netDebit = (5 - 2) * 100 // $300

    it('should have max loss when stock above higher strike', () => {
      expect(calculateStrategyPayoff(bearPutSpread, 110)).toBe(-300)
      expect(calculateStrategyPayoff(bearPutSpread, 100)).toBe(-300)
    })

    it('should have max profit at or below lower strike', () => {
      const maxProfit = (100 - 90 - 3) * 100 // $700
      expect(calculateStrategyPayoff(bearPutSpread, 90)).toBe(maxProfit)
      expect(calculateStrategyPayoff(bearPutSpread, 50)).toBe(maxProfit)
    })
  })

  describe('Long Straddle', () => {
    const longStraddle: OptionInput[] = [
      { type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 },
      { type: 'put', position: 'long', strike: 100, premium: 5, quantity: 1 },
    ]
    const totalPremium = (5 + 5) * 100 // $1000

    it('should have max loss at the strike price', () => {
      expect(calculateStrategyPayoff(longStraddle, 100)).toBe(-1000)
    })

    it('should breakeven at strike ± total premium', () => {
      expect(calculateStrategyPayoff(longStraddle, 110)).toBeCloseTo(0, 0)
      expect(calculateStrategyPayoff(longStraddle, 90)).toBeCloseTo(0, 0)
    })

    it('should profit from large moves in either direction', () => {
      // Big move up
      expect(calculateStrategyPayoff(longStraddle, 130)).toBe(2000)
      // Big move down
      expect(calculateStrategyPayoff(longStraddle, 70)).toBe(2000)
    })
  })

  describe('Short Straddle', () => {
    const shortStraddle: OptionInput[] = [
      { type: 'call', position: 'short', strike: 100, premium: 5, quantity: 1 },
      { type: 'put', position: 'short', strike: 100, premium: 5, quantity: 1 },
    ]

    it('should have max profit at the strike', () => {
      expect(calculateStrategyPayoff(shortStraddle, 100)).toBe(1000)
    })

    it('should lose money on large moves', () => {
      expect(calculateStrategyPayoff(shortStraddle, 130)).toBe(-2000)
      expect(calculateStrategyPayoff(shortStraddle, 70)).toBe(-2000)
    })
  })

  describe('Iron Condor', () => {
    const ironCondor: OptionInput[] = [
      { type: 'put', position: 'long', strike: 85, premium: 1, quantity: 1 },
      { type: 'put', position: 'short', strike: 90, premium: 2, quantity: 1 },
      { type: 'call', position: 'short', strike: 110, premium: 2, quantity: 1 },
      { type: 'call', position: 'long', strike: 115, premium: 1, quantity: 1 },
    ]
    const netCredit = (2 + 2 - 1 - 1) * 100 // $200

    it('should have max profit when stock between short strikes', () => {
      expect(calculateStrategyPayoff(ironCondor, 100)).toBe(200)
      expect(calculateStrategyPayoff(ironCondor, 95)).toBe(200)
      expect(calculateStrategyPayoff(ironCondor, 105)).toBe(200)
    })

    it('should have max loss at or beyond long strikes', () => {
      const maxLoss = (5 - 2) * 100 // Width of spread - net credit = -$300
      expect(calculateStrategyPayoff(ironCondor, 80)).toBe(-300)
      expect(calculateStrategyPayoff(ironCondor, 120)).toBe(-300)
    })
  })

  describe('Covered Call', () => {
    const coveredCall: OptionInput[] = [
      { type: 'stock', position: 'long', strike: 100, premium: 0, quantity: 100 },
      { type: 'call', position: 'short', strike: 105, premium: 3, quantity: 1 },
    ]

    it('should profit from premium if stock unchanged', () => {
      expect(calculateStrategyPayoff(coveredCall, 100)).toBe(300)
    })

    it('should have capped profit above strike', () => {
      // Max profit = (strike - purchase) * 100 + premium * 100
      const maxProfit = (105 - 100) * 100 + 3 * 100 // $800
      expect(calculateStrategyPayoff(coveredCall, 105)).toBe(maxProfit)
      expect(calculateStrategyPayoff(coveredCall, 150)).toBe(maxProfit)
    })

    it('should lose with stock decline minus premium', () => {
      // Stock down $10 - $3 premium = -$700
      expect(calculateStrategyPayoff(coveredCall, 90)).toBe(-700)
    })
  })

  describe('Protective Put (Married Put)', () => {
    const protectivePut: OptionInput[] = [
      { type: 'stock', position: 'long', strike: 100, premium: 0, quantity: 100 },
      { type: 'put', position: 'long', strike: 95, premium: 2, quantity: 1 },
    ]

    it('should have limited downside', () => {
      // Max loss = (stock - put strike) + premium = (100 - 95) * 100 + 200 = $700
      expect(calculateStrategyPayoff(protectivePut, 90)).toBe(-700)
      expect(calculateStrategyPayoff(protectivePut, 50)).toBe(-700)
      expect(calculateStrategyPayoff(protectivePut, 0)).toBe(-700)
    })

    it('should have unlimited upside minus premium cost', () => {
      // Stock up $10 - $2 premium = $800
      expect(calculateStrategyPayoff(protectivePut, 110)).toBe(800)
      expect(calculateStrategyPayoff(protectivePut, 150)).toBe(4800)
    })
  })

  describe('Long Butterfly', () => {
    const longButterfly: OptionInput[] = [
      { type: 'call', position: 'long', strike: 95, premium: 7, quantity: 1 },
      { type: 'call', position: 'short', strike: 100, premium: 4, quantity: 2 },
      { type: 'call', position: 'long', strike: 105, premium: 2, quantity: 1 },
    ]
    const netDebit = (7 + 2 - 4 * 2) * 100 // $100

    it('should have max profit at middle strike', () => {
      // Max profit = width - net debit = 5 * 100 - 100 = $400
      expect(calculateStrategyPayoff(longButterfly, 100)).toBe(400)
    })

    it('should have max loss at or beyond wings', () => {
      expect(calculateStrategyPayoff(longButterfly, 90)).toBe(-100)
      expect(calculateStrategyPayoff(longButterfly, 110)).toBe(-100)
    })
  })

  describe('Collar', () => {
    const collar: OptionInput[] = [
      { type: 'stock', position: 'long', strike: 100, premium: 0, quantity: 100 },
      { type: 'put', position: 'long', strike: 95, premium: 2, quantity: 1 },
      { type: 'call', position: 'short', strike: 105, premium: 2, quantity: 1 },
    ]

    it('should have capped upside and downside', () => {
      // Max profit at or above call strike
      const maxProfit = (105 - 100) * 100 // $500 (premiums offset)
      expect(calculateStrategyPayoff(collar, 105)).toBe(maxProfit)
      expect(calculateStrategyPayoff(collar, 150)).toBe(maxProfit)

      // Max loss at or below put strike
      const maxLoss = -(100 - 95) * 100 // -$500 (premiums offset)
      expect(calculateStrategyPayoff(collar, 95)).toBe(maxLoss)
      expect(calculateStrategyPayoff(collar, 50)).toBe(maxLoss)
    })
  })
})

// ============================================================================
// GENERATE PAYOFF CURVE TESTS
// ============================================================================

describe('generatePayoffCurve', () => {
  it('should generate correct number of points', () => {
    const option: OptionInput = {
      type: 'call',
      position: 'long',
      strike: 100,
      premium: 5,
      quantity: 1,
    }
    const curve = generatePayoffCurve([option], 100, 50)
    
    // Should have ~101 points (100 steps)
    expect(curve.length).toBeGreaterThanOrEqual(100)
  })

  it('should respect range percentage', () => {
    const option: OptionInput = {
      type: 'call',
      position: 'long',
      strike: 100,
      premium: 5,
      quantity: 1,
    }
    
    const curve30 = generatePayoffCurve([option], 100, 30)
    const minPrice30 = curve30[0].stockPrice
    const maxPrice30 = curve30[curve30.length - 1].stockPrice
    
    // 30% range should give us 70 to 130
    expect(minPrice30).toBeCloseTo(70, 0)
    expect(maxPrice30).toBeCloseTo(130, 0)
  })

  it('should not go below zero for stock price', () => {
    const option: OptionInput = {
      type: 'put',
      position: 'long',
      strike: 20,
      premium: 2,
      quantity: 1,
    }
    
    const curve = generatePayoffCurve([option], 20, 100)
    expect(curve[0].stockPrice).toBeGreaterThanOrEqual(0)
  })
})

// ============================================================================
// CALCULATE METRICS TESTS
// ============================================================================

describe('calculateMetrics', () => {
  describe('Breakeven calculation', () => {
    it('should find single breakeven for long call', () => {
      const longCall: OptionInput[] = [{
        type: 'call',
        position: 'long',
        strike: 100,
        premium: 5,
        quantity: 1,
      }]
      
      const metrics = calculateMetrics(longCall, 100)
      expect(metrics.breakevens.length).toBe(1)
      expect(metrics.breakevens[0]).toBeCloseTo(105, 0)
    })

    it('should find two breakevens for long straddle', () => {
      const longStraddle: OptionInput[] = [
        { type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 },
        { type: 'put', position: 'long', strike: 100, premium: 5, quantity: 1 },
      ]
      
      const metrics = calculateMetrics(longStraddle, 100)
      expect(metrics.breakevens.length).toBe(2)
      expect(metrics.breakevens[0]).toBeCloseTo(90, 1)
      expect(metrics.breakevens[1]).toBeCloseTo(110, 1)
    })

    it('should find two breakevens for iron condor', () => {
      const ironCondor: OptionInput[] = [
        { type: 'put', position: 'long', strike: 85, premium: 1, quantity: 1 },
        { type: 'put', position: 'short', strike: 90, premium: 2.5, quantity: 1 },
        { type: 'call', position: 'short', strike: 110, premium: 2.5, quantity: 1 },
        { type: 'call', position: 'long', strike: 115, premium: 1, quantity: 1 },
      ]
      
      const metrics = calculateMetrics(ironCondor, 100)
      expect(metrics.breakevens.length).toBe(2)
    })
  })

  describe('Net premium calculation', () => {
    it('should calculate net debit correctly', () => {
      const debitSpread: OptionInput[] = [
        { type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 },
        { type: 'call', position: 'short', strike: 110, premium: 2, quantity: 1 },
      ]
      
      const metrics = calculateMetrics(debitSpread, 100)
      expect(metrics.netPremium).toBe(-300) // Paid $500, received $200
    })

    it('should calculate net credit correctly', () => {
      const creditSpread: OptionInput[] = [
        { type: 'put', position: 'short', strike: 100, premium: 5, quantity: 1 },
        { type: 'put', position: 'long', strike: 90, premium: 2, quantity: 1 },
      ]
      
      const metrics = calculateMetrics(creditSpread, 100)
      expect(metrics.netPremium).toBe(300) // Received $500, paid $200
    })
  })

  describe('Unlimited profit/loss detection', () => {
    it('should detect unlimited profit for long call', () => {
      const longCall: OptionInput[] = [{
        type: 'call',
        position: 'long',
        strike: 100,
        premium: 5,
        quantity: 1,
      }]
      
      const metrics = calculateMetrics(longCall, 100)
      expect(metrics.maxProfit).toBe(Infinity)
      expect(metrics.maxLoss).toBeCloseTo(-500, 0)
    })

    it('should detect unlimited loss for short call', () => {
      const shortCall: OptionInput[] = [{
        type: 'call',
        position: 'short',
        strike: 100,
        premium: 5,
        quantity: 1,
      }]
      
      const metrics = calculateMetrics(shortCall, 100)
      expect(metrics.maxProfit).toBeCloseTo(500, 0)
      expect(metrics.maxLoss).toBe(-Infinity)
    })

    it('should detect limited profit/loss for spreads', () => {
      const bullCallSpread: OptionInput[] = [
        { type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 },
        { type: 'call', position: 'short', strike: 110, premium: 2, quantity: 1 },
      ]
      
      const metrics = calculateMetrics(bullCallSpread, 100)
      expect(isFinite(metrics.maxProfit)).toBe(true)
      expect(isFinite(metrics.maxLoss)).toBe(true)
    })
  })
})

// ============================================================================
// PREMIUM ESTIMATION TESTS
// ============================================================================

describe('estimatePremium', () => {
  it('should return stock price for stock type', () => {
    const stockLeg: OptionLeg = {
      type: 'stock',
      position: 'long',
      strikeOffset: 0,
      quantity: 100,
    }
    expect(estimatePremium(stockLeg, 100, 100)).toBe(100)
  })

  it('should estimate higher premium for ATM options', () => {
    const atmCall: OptionLeg = {
      type: 'call',
      position: 'long',
      strikeOffset: 0,
      quantity: 1,
    }
    const otmCall: OptionLeg = {
      type: 'call',
      position: 'long',
      strikeOffset: 20,
      quantity: 1,
    }
    
    const atmPremium = estimatePremium(atmCall, 100, 100)
    const otmPremium = estimatePremium(otmCall, 100, 120)
    
    expect(atmPremium).toBeGreaterThan(otmPremium)
  })

  it('should include intrinsic value for ITM options', () => {
    const itmCall: OptionLeg = {
      type: 'call',
      position: 'long',
      strikeOffset: -10,
      quantity: 1,
    }
    
    const premium = estimatePremium(itmCall, 100, 90)
    expect(premium).toBeGreaterThanOrEqual(10) // At least intrinsic value
  })

  it('should return positive value for all option legs', () => {
    const legs: OptionLeg[] = [
      { type: 'call', position: 'long', strikeOffset: 0, quantity: 1 },
      { type: 'call', position: 'long', strikeOffset: 10, quantity: 1 },
      { type: 'call', position: 'long', strikeOffset: -10, quantity: 1 },
      { type: 'put', position: 'long', strikeOffset: 0, quantity: 1 },
      { type: 'put', position: 'long', strikeOffset: 10, quantity: 1 },
      { type: 'put', position: 'long', strikeOffset: -10, quantity: 1 },
    ]
    
    legs.forEach(leg => {
      const strike = 100 + leg.strikeOffset
      const premium = estimatePremium(leg, 100, strike)
      expect(premium).toBeGreaterThan(0)
    })
  })
})

// ============================================================================
// FORMAT CURRENCY TESTS
// ============================================================================

describe('formatCurrency', () => {
  it('should format positive numbers correctly', () => {
    expect(formatCurrency(1000)).toBe('$1,000')
    expect(formatCurrency(500)).toBe('$500')
    expect(formatCurrency(1234567)).toBe('$1,234,567')
  })

  it('should format negative numbers with minus sign', () => {
    expect(formatCurrency(-1000)).toBe('-$1,000')
    expect(formatCurrency(-500)).toBe('-$500')
  })

  it('should format zero correctly', () => {
    expect(formatCurrency(0)).toBe('$0')
  })

  it('should handle Infinity', () => {
    expect(formatCurrency(Infinity)).toBe('Unlimited')
    expect(formatCurrency(-Infinity)).toBe('Unlimited Loss')
  })
})

// ============================================================================
// EDGE CASES & PRECISION TESTS
// ============================================================================

describe('Edge Cases and Precision', () => {
  it('should handle zero stock price', () => {
    const longPut: OptionInput = {
      type: 'put',
      position: 'long',
      strike: 100,
      premium: 5,
      quantity: 1,
    }
    
    // Put at zero stock price should be worth strike - premium
    expect(calculateOptionPayoff(longPut, 0)).toBe(9500)
  })

  it('should handle very large stock prices', () => {
    const longCall: OptionInput = {
      type: 'call',
      position: 'long',
      strike: 100,
      premium: 5,
      quantity: 1,
    }
    
    expect(calculateOptionPayoff(longCall, 10000)).toBe(989500)
  })

  it('should handle decimal stock prices correctly', () => {
    const option: OptionInput = {
      type: 'call',
      position: 'long',
      strike: 100,
      premium: 5.5,
      quantity: 1,
    }
    
    expect(calculateOptionPayoff(option, 105.5)).toBeCloseTo(0, 0)
  })

  it('should handle empty options array', () => {
    expect(calculateStrategyPayoff([], 100)).toBe(0)
  })

  it('should handle single option in strategy', () => {
    const single: OptionInput[] = [{
      type: 'call',
      position: 'long',
      strike: 100,
      premium: 5,
      quantity: 1,
    }]
    
    expect(calculateStrategyPayoff(single, 110)).toBe(500)
  })

  it('should be consistent between individual and strategy calculation', () => {
    const options: OptionInput[] = [
      { type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 },
      { type: 'put', position: 'short', strike: 95, premium: 3, quantity: 1 },
    ]
    
    const individual = options.reduce(
      (sum, opt) => sum + calculateOptionPayoff(opt, 105),
      0
    )
    const strategy = calculateStrategyPayoff(options, 105)
    
    expect(individual).toBe(strategy)
  })
})
