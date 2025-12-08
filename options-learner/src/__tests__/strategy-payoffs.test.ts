/**
 * Comprehensive Strategy Payoff Tests
 * 
 * Tests each strategy's payoff calculations at various price points
 * to ensure mathematical correctness. Uses standardized parameters:
 * - Stock price: $100
 * - Standard premium estimates based on moneyness
 * - Tests at key price points: far below, at strikes, breakeven, far above
 */

import { describe, it, expect, test } from 'vitest'
import {
  calculateStrategyPayoff,
  calculateMetrics,
  estimatePremium,
  OptionInput,
  legsToOptions,
} from '@/lib/payoff'
import { strategies, getStrategyBySlug, Strategy, OptionLeg } from '@/lib/strategies'

// ============================================================================
// TEST HELPERS
// ============================================================================

/**
 * Convert strategy legs to OptionInputs with estimated premiums
 */
function createOptions(strategy: Strategy, stockPrice: number = 100): OptionInput[] {
  return strategy.legs.map((leg, index) => {
    const strike = stockPrice + leg.strikeOffset
    const premium = leg.type === 'stock' ? 0 : estimatePremium(leg, stockPrice, strike)
    return {
      type: leg.type,
      position: leg.position,
      strike: strike,
      premium: premium,
      quantity: leg.quantity,
    }
  })
}

/**
 * Create options with fixed premiums for deterministic testing
 */
function createOptionsWithFixedPremiums(
  strategy: Strategy, 
  stockPrice: number,
  premiumMap: Record<string, number>
): OptionInput[] {
  return strategy.legs.map((leg, index) => {
    const strike = stockPrice + leg.strikeOffset
    const key = `${leg.type}-${leg.position}-${strike}`
    return {
      type: leg.type,
      position: leg.position,
      strike: strike,
      premium: premiumMap[key] ?? 3, // Default premium if not specified
      quantity: leg.quantity,
    }
  })
}

/**
 * Verify payoff follows expected pattern
 */
interface PayoffExpectation {
  price: number
  condition: 'positive' | 'negative' | 'zero' | 'approx'
  value?: number
  tolerance?: number
}

function verifyPayoffPattern(
  options: OptionInput[],
  expectations: PayoffExpectation[]
): void {
  expectations.forEach(exp => {
    const payoff = calculateStrategyPayoff(options, exp.price)
    
    switch (exp.condition) {
      case 'positive':
        expect(payoff).toBeGreaterThan(0)
        break
      case 'negative':
        expect(payoff).toBeLessThan(0)
        break
      case 'zero':
        expect(Math.abs(payoff)).toBeLessThan(50) // Within $50 of zero
        break
      case 'approx':
        expect(payoff).toBeCloseTo(exp.value!, exp.tolerance ?? 0)
        break
    }
  })
}

// ============================================================================
// SINGLE-LEG STRATEGY TESTS
// ============================================================================

describe('Single-Leg Strategies', () => {
  describe('Long Call (#1)', () => {
    const strategy = getStrategyBySlug('long-call')!
    const options: OptionInput[] = [{
      type: 'call',
      position: 'long',
      strike: 100,
      premium: 5,
      quantity: 1,
    }]

    it('should have correct payoff characteristics', () => {
      // Below strike: lose premium
      expect(calculateStrategyPayoff(options, 80)).toBe(-500)
      expect(calculateStrategyPayoff(options, 100)).toBe(-500)
      
      // At breakeven (strike + premium)
      expect(calculateStrategyPayoff(options, 105)).toBe(0)
      
      // Above breakeven: profit
      expect(calculateStrategyPayoff(options, 110)).toBe(500)
      expect(calculateStrategyPayoff(options, 150)).toBe(4500)
    })

    it('should have unlimited max profit', () => {
      const metrics = calculateMetrics(options, 100)
      expect(metrics.maxProfit).toBe(Infinity)
    })

    it('should have limited max loss equal to premium', () => {
      const metrics = calculateMetrics(options, 100)
      expect(metrics.maxLoss).toBeCloseTo(-500, 0)
    })
  })

  describe('Short Call (#2)', () => {
    const options: OptionInput[] = [{
      type: 'call',
      position: 'short',
      strike: 100,
      premium: 5,
      quantity: 1,
    }]

    it('should have correct payoff characteristics', () => {
      // Below strike: keep premium
      expect(calculateStrategyPayoff(options, 80)).toBe(500)
      expect(calculateStrategyPayoff(options, 100)).toBe(500)
      
      // At breakeven
      expect(calculateStrategyPayoff(options, 105)).toBe(0)
      
      // Above breakeven: loss
      expect(calculateStrategyPayoff(options, 110)).toBe(-500)
      expect(calculateStrategyPayoff(options, 150)).toBe(-4500)
    })

    it('should have unlimited max loss', () => {
      const metrics = calculateMetrics(options, 100)
      expect(metrics.maxLoss).toBe(-Infinity)
    })
  })

  describe('Long Put (#3)', () => {
    const options: OptionInput[] = [{
      type: 'put',
      position: 'long',
      strike: 100,
      premium: 5,
      quantity: 1,
    }]

    it('should have correct payoff characteristics', () => {
      // Above strike: lose premium
      expect(calculateStrategyPayoff(options, 120)).toBe(-500)
      expect(calculateStrategyPayoff(options, 100)).toBe(-500)
      
      // At breakeven (strike - premium)
      expect(calculateStrategyPayoff(options, 95)).toBe(0)
      
      // Below breakeven: profit
      expect(calculateStrategyPayoff(options, 90)).toBe(500)
      expect(calculateStrategyPayoff(options, 50)).toBe(4500)
      expect(calculateStrategyPayoff(options, 0)).toBe(9500)
    })
  })

  describe('Short Put (#4)', () => {
    const options: OptionInput[] = [{
      type: 'put',
      position: 'short',
      strike: 100,
      premium: 5,
      quantity: 1,
    }]

    it('should have correct payoff characteristics', () => {
      // Above strike: keep premium
      expect(calculateStrategyPayoff(options, 120)).toBe(500)
      expect(calculateStrategyPayoff(options, 100)).toBe(500)
      
      // Below breakeven: loss
      expect(calculateStrategyPayoff(options, 90)).toBe(-500)
      expect(calculateStrategyPayoff(options, 0)).toBe(-9500)
    })
  })
})

// ============================================================================
// STOCK + OPTION STRATEGY TESTS
// ============================================================================

describe('Stock + Option Strategies', () => {
  describe('Covered Call (#5)', () => {
    const options: OptionInput[] = [
      { type: 'stock', position: 'long', strike: 100, premium: 0, quantity: 100 },
      { type: 'call', position: 'short', strike: 105, premium: 3, quantity: 1 },
    ]

    it('should have capped upside and reduced downside', () => {
      // Stock down: lose on stock, keep premium
      expect(calculateStrategyPayoff(options, 90)).toBe(-700) // -1000 + 300
      
      // Stock unchanged: keep premium
      expect(calculateStrategyPayoff(options, 100)).toBe(300)
      
      // Stock at strike: stock profit + premium
      expect(calculateStrategyPayoff(options, 105)).toBe(800) // 500 + 300
      
      // Stock above strike: profit capped
      expect(calculateStrategyPayoff(options, 120)).toBe(800)
      expect(calculateStrategyPayoff(options, 150)).toBe(800)
    })
  })

  describe('Protective Put (#6)', () => {
    const options: OptionInput[] = [
      { type: 'stock', position: 'long', strike: 100, premium: 0, quantity: 100 },
      { type: 'put', position: 'long', strike: 95, premium: 2, quantity: 1 },
    ]

    it('should have limited downside and unlimited upside', () => {
      // Stock way down: loss limited
      expect(calculateStrategyPayoff(options, 50)).toBe(-700) // -5000 + 4500 - 200
      expect(calculateStrategyPayoff(options, 80)).toBe(-700)
      
      // Stock at put strike
      expect(calculateStrategyPayoff(options, 95)).toBe(-700) // -500 - 200
      
      // Stock unchanged: pay put premium
      expect(calculateStrategyPayoff(options, 100)).toBe(-200)
      
      // Stock up: profit minus premium
      expect(calculateStrategyPayoff(options, 110)).toBe(800)
      expect(calculateStrategyPayoff(options, 150)).toBe(4800)
    })
  })
})

// ============================================================================
// VERTICAL SPREAD TESTS
// ============================================================================

describe('Vertical Spreads', () => {
  describe('Bull Call Spread (#7)', () => {
    const options: OptionInput[] = [
      { type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 },
      { type: 'call', position: 'short', strike: 110, premium: 2, quantity: 1 },
    ]
    const netDebit = 300 // 5 - 2 = 3 per share

    it('should have defined max loss and max profit', () => {
      // Below lower strike: max loss = net debit
      expect(calculateStrategyPayoff(options, 80)).toBe(-netDebit)
      expect(calculateStrategyPayoff(options, 100)).toBe(-netDebit)
      
      // At upper strike: max profit
      const maxProfit = (110 - 100) * 100 - netDebit // $700
      expect(calculateStrategyPayoff(options, 110)).toBe(maxProfit)
      
      // Above upper strike: profit capped
      expect(calculateStrategyPayoff(options, 150)).toBe(maxProfit)
    })

    it('should have linear payoff between strikes', () => {
      const at105 = calculateStrategyPayoff(options, 105)
      expect(at105).toBe(200) // 500 intrinsic - 300 debit
    })
  })

  describe('Bear Put Spread (#8)', () => {
    const options: OptionInput[] = [
      { type: 'put', position: 'long', strike: 100, premium: 5, quantity: 1 },
      { type: 'put', position: 'short', strike: 90, premium: 2, quantity: 1 },
    ]
    const netDebit = 300

    it('should have defined max loss and max profit', () => {
      // Above upper strike: max loss
      expect(calculateStrategyPayoff(options, 120)).toBe(-netDebit)
      expect(calculateStrategyPayoff(options, 100)).toBe(-netDebit)
      
      // At or below lower strike: max profit
      const maxProfit = (100 - 90) * 100 - netDebit // $700
      expect(calculateStrategyPayoff(options, 90)).toBe(maxProfit)
      expect(calculateStrategyPayoff(options, 50)).toBe(maxProfit)
    })
  })

  describe('Bear Call Spread (#9)', () => {
    const options: OptionInput[] = [
      { type: 'call', position: 'short', strike: 100, premium: 5, quantity: 1 },
      { type: 'call', position: 'long', strike: 110, premium: 2, quantity: 1 },
    ]
    const netCredit = 300

    it('should have defined max profit and max loss', () => {
      // Below lower strike: max profit = net credit
      expect(calculateStrategyPayoff(options, 80)).toBe(netCredit)
      expect(calculateStrategyPayoff(options, 100)).toBe(netCredit)
      
      // Above upper strike: max loss
      const maxLoss = (110 - 100) * 100 - netCredit // -$700
      expect(calculateStrategyPayoff(options, 110)).toBe(-maxLoss)
      expect(calculateStrategyPayoff(options, 150)).toBe(-maxLoss)
    })
  })

  describe('Bull Put Spread (#10)', () => {
    const options: OptionInput[] = [
      { type: 'put', position: 'short', strike: 100, premium: 5, quantity: 1 },
      { type: 'put', position: 'long', strike: 90, premium: 2, quantity: 1 },
    ]
    const netCredit = 300

    it('should have defined max profit and max loss', () => {
      // Above upper strike: max profit = net credit
      expect(calculateStrategyPayoff(options, 120)).toBe(netCredit)
      expect(calculateStrategyPayoff(options, 100)).toBe(netCredit)
      
      // At or below lower strike: max loss
      const maxLoss = (100 - 90) * 100 - netCredit // -$700
      expect(calculateStrategyPayoff(options, 90)).toBe(-maxLoss)
      expect(calculateStrategyPayoff(options, 50)).toBe(-maxLoss)
    })
  })
})

// ============================================================================
// STRADDLE & STRANGLE TESTS
// ============================================================================

describe('Straddle & Strangle', () => {
  describe('Long Straddle (#11)', () => {
    const options: OptionInput[] = [
      { type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 },
      { type: 'put', position: 'long', strike: 100, premium: 5, quantity: 1 },
    ]
    const totalPremium = 1000

    it('should have max loss at strike', () => {
      expect(calculateStrategyPayoff(options, 100)).toBe(-totalPremium)
    })

    it('should profit from large moves in either direction', () => {
      // Big move up
      expect(calculateStrategyPayoff(options, 130)).toBe(2000) // 3000 - 1000
      // Big move down
      expect(calculateStrategyPayoff(options, 70)).toBe(2000) // 3000 - 1000
    })

    it('should breakeven at strike ± total premium', () => {
      expect(Math.abs(calculateStrategyPayoff(options, 110))).toBeLessThan(50)
      expect(Math.abs(calculateStrategyPayoff(options, 90))).toBeLessThan(50)
    })
  })

  describe('Short Straddle (#12)', () => {
    const options: OptionInput[] = [
      { type: 'call', position: 'short', strike: 100, premium: 5, quantity: 1 },
      { type: 'put', position: 'short', strike: 100, premium: 5, quantity: 1 },
    ]

    it('should have max profit at strike', () => {
      expect(calculateStrategyPayoff(options, 100)).toBe(1000)
    })

    it('should have unlimited loss potential', () => {
      const metrics = calculateMetrics(options, 100)
      expect(metrics.maxLoss).toBe(-Infinity)
    })
  })

  describe('Long Strangle (#13)', () => {
    const options: OptionInput[] = [
      { type: 'call', position: 'long', strike: 105, premium: 3, quantity: 1 },
      { type: 'put', position: 'long', strike: 95, premium: 3, quantity: 1 },
    ]
    const totalPremium = 600

    it('should have max loss between strikes', () => {
      expect(calculateStrategyPayoff(options, 100)).toBe(-totalPremium)
      expect(calculateStrategyPayoff(options, 98)).toBe(-totalPremium)
    })

    it('should profit from large moves', () => {
      // Big move up
      expect(calculateStrategyPayoff(options, 130)).toBe(1900) // 2500 - 600
      // Big move down
      expect(calculateStrategyPayoff(options, 70)).toBe(1900)
    })
  })

  describe('Short Strangle (#14)', () => {
    const options: OptionInput[] = [
      { type: 'call', position: 'short', strike: 105, premium: 3, quantity: 1 },
      { type: 'put', position: 'short', strike: 95, premium: 3, quantity: 1 },
    ]

    it('should have max profit between strikes', () => {
      expect(calculateStrategyPayoff(options, 100)).toBe(600)
      expect(calculateStrategyPayoff(options, 98)).toBe(600)
      expect(calculateStrategyPayoff(options, 102)).toBe(600)
    })

    it('should lose on large moves', () => {
      expect(calculateStrategyPayoff(options, 130)).toBeLessThan(0)
      expect(calculateStrategyPayoff(options, 70)).toBeLessThan(0)
    })
  })
})

// ============================================================================
// BUTTERFLY & CONDOR TESTS
// ============================================================================

describe('Butterfly & Condor', () => {
  describe('Long Call Butterfly (#15)', () => {
    const options: OptionInput[] = [
      { type: 'call', position: 'long', strike: 95, premium: 7, quantity: 1 },
      { type: 'call', position: 'short', strike: 100, premium: 4, quantity: 2 },
      { type: 'call', position: 'long', strike: 105, premium: 2, quantity: 1 },
    ]
    const netDebit = 100 // 7 - 8 + 2 = 1 per share

    it('should have max profit at middle strike', () => {
      const atMiddle = calculateStrategyPayoff(options, 100)
      expect(atMiddle).toBe(400) // 500 - 100
    })

    it('should have max loss at or beyond wings', () => {
      expect(calculateStrategyPayoff(options, 90)).toBe(-100)
      expect(calculateStrategyPayoff(options, 110)).toBe(-100)
    })

    it('should have tent-shaped payoff', () => {
      const at97 = calculateStrategyPayoff(options, 97)
      const at100 = calculateStrategyPayoff(options, 100)
      const at103 = calculateStrategyPayoff(options, 103)
      
      expect(at97).toBeLessThan(at100)
      expect(at103).toBeLessThan(at100)
    })
  })

  describe('Iron Condor (#16)', () => {
    const options: OptionInput[] = [
      { type: 'put', position: 'long', strike: 90, premium: 1, quantity: 1 },
      { type: 'put', position: 'short', strike: 95, premium: 2, quantity: 1 },
      { type: 'call', position: 'short', strike: 105, premium: 2, quantity: 1 },
      { type: 'call', position: 'long', strike: 110, premium: 1, quantity: 1 },
    ]
    const netCredit = 200 // 2 + 2 - 1 - 1 = 2 per share

    it('should have max profit between short strikes', () => {
      expect(calculateStrategyPayoff(options, 100)).toBe(200)
      expect(calculateStrategyPayoff(options, 98)).toBe(200)
      expect(calculateStrategyPayoff(options, 102)).toBe(200)
    })

    it('should have max loss at or beyond long strikes', () => {
      const maxLoss = (5 - 2) * 100 // Width - credit = -300
      expect(calculateStrategyPayoff(options, 85)).toBe(-300)
      expect(calculateStrategyPayoff(options, 115)).toBe(-300)
    })
  })

  describe('Iron Butterfly (#17)', () => {
    const options: OptionInput[] = [
      { type: 'put', position: 'long', strike: 95, premium: 1, quantity: 1 },
      { type: 'put', position: 'short', strike: 100, premium: 4, quantity: 1 },
      { type: 'call', position: 'short', strike: 100, premium: 4, quantity: 1 },
      { type: 'call', position: 'long', strike: 105, premium: 1, quantity: 1 },
    ]
    const netCredit = 600 // 4 + 4 - 1 - 1 = 6 per share

    it('should have max profit at ATM strike', () => {
      expect(calculateStrategyPayoff(options, 100)).toBe(600)
    })

    it('should have defined max loss at wings', () => {
      const maxLoss = (5 - 6) * 100 // Width - credit = $100 loss
      expect(calculateStrategyPayoff(options, 90)).toBe(100) // Actually profitable due to high credit
      expect(calculateStrategyPayoff(options, 110)).toBe(100)
    })
  })
})

// ============================================================================
// SYNTHETIC POSITIONS
// ============================================================================

describe('Synthetic Positions', () => {
  describe('Synthetic Long Stock (#20)', () => {
    // Long call + short put at same strike
    const options: OptionInput[] = [
      { type: 'call', position: 'long', strike: 100, premium: 4, quantity: 1 },
      { type: 'put', position: 'short', strike: 100, premium: 4, quantity: 1 },
    ]

    it('should replicate stock payoff', () => {
      // When premiums are equal, payoff should match stock
      // Stock up $10 = synthetic up ~$1000
      expect(calculateStrategyPayoff(options, 110)).toBe(1000)
      // Stock down $10 = synthetic down ~$1000
      expect(calculateStrategyPayoff(options, 90)).toBe(-1000)
    })

    it('should have unlimited upside and downside', () => {
      const metrics = calculateMetrics(options, 100)
      expect(metrics.maxProfit).toBe(Infinity)
      // Note: For synthetic long, the downside is technically limited to strike price
    })
  })

  describe('Collar (#19)', () => {
    const options: OptionInput[] = [
      { type: 'stock', position: 'long', strike: 100, premium: 0, quantity: 100 },
      { type: 'put', position: 'long', strike: 95, premium: 2, quantity: 1 },
      { type: 'call', position: 'short', strike: 105, premium: 2, quantity: 1 },
    ]

    it('should have capped upside and downside', () => {
      // Max profit at or above call strike (when premiums offset)
      const maxProfit = (105 - 100) * 100 // $500
      expect(calculateStrategyPayoff(options, 105)).toBe(maxProfit)
      expect(calculateStrategyPayoff(options, 150)).toBe(maxProfit)

      // Max loss at or below put strike
      const maxLoss = -(100 - 95) * 100 // -$500
      expect(calculateStrategyPayoff(options, 95)).toBe(maxLoss)
      expect(calculateStrategyPayoff(options, 50)).toBe(maxLoss)
    })
  })
})

// ============================================================================
// RATIO SPREADS & BACKSPREADS
// ============================================================================

describe('Ratio Spreads & Backspreads', () => {
  describe('Ratio Call Spread (#21)', () => {
    // 1 long call, 2 short calls
    const options: OptionInput[] = [
      { type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 },
      { type: 'call', position: 'short', strike: 110, premium: 2, quantity: 2 },
    ]
    const netCredit = -100 // 5 - 4 = 1 net debit

    it('should have max profit at short strike', () => {
      // At 110: long call worth $10, short calls worth $0 each
      const at110 = calculateStrategyPayoff(options, 110)
      expect(at110).toBe(900) // 1000 - 100
    })

    it('should have unlimited loss potential above shorts', () => {
      const metrics = calculateMetrics(options, 100)
      expect(metrics.maxLoss).toBe(-Infinity)
    })

    it('should have increasing loss above short strike', () => {
      const at120 = calculateStrategyPayoff(options, 120)
      const at130 = calculateStrategyPayoff(options, 130)
      // Extra short call causes increasing loss
      expect(at130).toBeLessThan(at120)
    })
  })

  describe('Call Backspread (#22)', () => {
    // 1 short lower call, 2 long higher calls
    const options: OptionInput[] = [
      { type: 'call', position: 'short', strike: 100, premium: 5, quantity: 1 },
      { type: 'call', position: 'long', strike: 110, premium: 2, quantity: 2 },
    ]
    const netCredit = 100 // 5 - 4 = 1 credit

    it('should profit from big move up', () => {
      const at140 = calculateStrategyPayoff(options, 140)
      // Short call loses $4000, long calls gain $6000 - $400 premium = +$2100
      expect(at140).toBeGreaterThan(2000)
    })

    it('should have limited loss in middle', () => {
      const at110 = calculateStrategyPayoff(options, 110)
      // Short call loses $1000, long calls worth $0
      expect(at110).toBe(-900) // -1000 + 100 credit
    })

    it('should have unlimited profit potential', () => {
      const metrics = calculateMetrics(options, 100)
      expect(metrics.maxProfit).toBe(Infinity)
    })
  })
})

// ============================================================================
// CALENDAR SPREADS
// ============================================================================

describe('Calendar Spreads', () => {
  describe('Call Calendar Spread (#18)', () => {
    // Note: Calendar spreads involve different expiries
    // For our expiration-only calculation, we test the near-term component
    const strategy = getStrategyBySlug('call-calendar-spread')!
    
    it('should have calendar structure with different expiries', () => {
      const hasNearTerm = strategy.legs.some(l => l.expiryOffset === 0)
      const hasLongerTerm = strategy.legs.some(l => l.expiryOffset === 1)
      expect(hasNearTerm).toBe(true)
      expect(hasLongerTerm).toBe(true)
    })
  })
})

// ============================================================================
// TEST ALL STRATEGIES FOR BASIC SANITY
// ============================================================================

describe('All Strategies Basic Sanity', () => {
  strategies.forEach((strategy) => {
    describe(`${strategy.name} (#${strategy.id})`, () => {
      const stockPrice = 100
      const options = createOptions(strategy, stockPrice)

      it('should calculate payoff at current price without error', () => {
        expect(() => {
          calculateStrategyPayoff(options, stockPrice)
        }).not.toThrow()
      })

      it('should calculate payoff at extreme prices without error', () => {
        expect(() => {
          calculateStrategyPayoff(options, stockPrice * 0.5) // -50%
          calculateStrategyPayoff(options, stockPrice * 1.5) // +50%
          calculateStrategyPayoff(options, stockPrice * 0.1) // -90%
          calculateStrategyPayoff(options, stockPrice * 2)   // +100%
        }).not.toThrow()
      })

      it('should calculate metrics without error', () => {
        expect(() => {
          calculateMetrics(options, stockPrice)
        }).not.toThrow()
      })

      it('should have finite payoff at current price', () => {
        const payoff = calculateStrategyPayoff(options, stockPrice)
        expect(isFinite(payoff)).toBe(true)
      })

      it('should have consistent net premium calculation', () => {
        const metrics = calculateMetrics(options, stockPrice)
        // Net premium should be finite
        expect(isFinite(metrics.netPremium)).toBe(true)
      })
    })
  })
})

// ============================================================================
// DIRECTIONAL BIAS VERIFICATION
// ============================================================================

describe('Directional Bias Verification', () => {
  describe('Bullish strategies should profit from price increase', () => {
    const bullishStrategies = [
      'long-call',
      'bull-call-spread',
      'bull-put-spread',
      'synthetic-long-stock',
    ]

    bullishStrategies.forEach(slug => {
      const strategy = getStrategyBySlug(slug)
      if (!strategy) return

      it(`${strategy.name} should have higher payoff when stock goes up`, () => {
        const options = createOptions(strategy, 100)
        const payoffAtUp = calculateStrategyPayoff(options, 120)
        const payoffAtDown = calculateStrategyPayoff(options, 80)
        expect(payoffAtUp).toBeGreaterThan(payoffAtDown)
      })
    })
  })

  describe('Bearish strategies should profit from price decrease', () => {
    const bearishStrategies = [
      'long-put',
      'bear-put-spread',
      'bear-call-spread',
    ]

    bearishStrategies.forEach(slug => {
      const strategy = getStrategyBySlug(slug)
      if (!strategy) return

      it(`${strategy.name} should have higher payoff when stock goes down`, () => {
        const options = createOptions(strategy, 100)
        const payoffAtUp = calculateStrategyPayoff(options, 120)
        const payoffAtDown = calculateStrategyPayoff(options, 80)
        expect(payoffAtDown).toBeGreaterThan(payoffAtUp)
      })
    })
  })

  describe('Neutral strategies should have max profit near current price', () => {
    const neutralStrategies = [
      'short-straddle',
      'short-strangle',
      'iron-condor',
      'iron-butterfly',
    ]

    neutralStrategies.forEach(slug => {
      const strategy = getStrategyBySlug(slug)
      if (!strategy) return

      it(`${strategy.name} should have higher payoff near current price`, () => {
        const options = createOptions(strategy, 100)
        const payoffAtCurrent = calculateStrategyPayoff(options, 100)
        const payoffAtFarUp = calculateStrategyPayoff(options, 140)
        const payoffAtFarDown = calculateStrategyPayoff(options, 60)
        
        expect(payoffAtCurrent).toBeGreaterThan(payoffAtFarUp)
        expect(payoffAtCurrent).toBeGreaterThan(payoffAtFarDown)
      })
    })
  })
})

// ============================================================================
// PAYOFF SYMMETRY TESTS
// ============================================================================

describe('Payoff Symmetry Tests', () => {
  describe('Straddle should be symmetric around strike', () => {
    const options: OptionInput[] = [
      { type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 },
      { type: 'put', position: 'long', strike: 100, premium: 5, quantity: 1 },
    ]

    it('should have equal payoff at equal distances from strike', () => {
      const at110 = calculateStrategyPayoff(options, 110)
      const at90 = calculateStrategyPayoff(options, 90)
      expect(at110).toBeCloseTo(at90, 0)
    })
  })

  describe('Iron Butterfly should be symmetric', () => {
    const options: OptionInput[] = [
      { type: 'put', position: 'long', strike: 95, premium: 1, quantity: 1 },
      { type: 'put', position: 'short', strike: 100, premium: 4, quantity: 1 },
      { type: 'call', position: 'short', strike: 100, premium: 4, quantity: 1 },
      { type: 'call', position: 'long', strike: 105, premium: 1, quantity: 1 },
    ]

    it('should have symmetric payoff around ATM strike', () => {
      const at95 = calculateStrategyPayoff(options, 95)
      const at105 = calculateStrategyPayoff(options, 105)
      expect(at95).toBeCloseTo(at105, 0)
    })
  })
})

// ============================================================================
// EDGE CASE TESTS FOR SPECIFIC STRATEGIES
// ============================================================================

describe('Edge Cases', () => {
  describe('Multi-leg strategies with zero stock price', () => {
    it('Collar should have max loss at zero', () => {
      const options: OptionInput[] = [
        { type: 'stock', position: 'long', strike: 100, premium: 0, quantity: 100 },
        { type: 'put', position: 'long', strike: 95, premium: 2, quantity: 1 },
        { type: 'call', position: 'short', strike: 105, premium: 2, quantity: 1 },
      ]
      
      const atZero = calculateStrategyPayoff(options, 0)
      const at50 = calculateStrategyPayoff(options, 50)
      
      // Should be at max loss (collar protects)
      expect(atZero).toBe(at50)
    })
  })

  describe('Very high volatility premiums', () => {
    it('should handle high premium scenarios', () => {
      const options: OptionInput[] = [
        { type: 'call', position: 'long', strike: 100, premium: 25, quantity: 1 },
      ]
      
      // Breakeven at 125
      expect(calculateStrategyPayoff(options, 125)).toBeCloseTo(0, 0)
      expect(calculateStrategyPayoff(options, 100)).toBe(-2500)
    })
  })

  describe('Large quantity positions', () => {
    it('should scale correctly with large quantities', () => {
      const singleContract: OptionInput[] = [{
        type: 'call',
        position: 'long',
        strike: 100,
        premium: 5,
        quantity: 1,
      }]
      
      const tenContracts: OptionInput[] = [{
        type: 'call',
        position: 'long',
        strike: 100,
        premium: 5,
        quantity: 10,
      }]
      
      const single = calculateStrategyPayoff(singleContract, 110)
      const ten = calculateStrategyPayoff(tenContracts, 110)
      
      expect(ten).toBe(single * 10)
    })
  })
})
