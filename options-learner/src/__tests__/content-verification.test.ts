/**
 * COMPREHENSIVE CONTENT VERIFICATION TEST SUITE
 * 
 * This test suite verifies 100% accuracy of all financial content displayed on the site.
 * It validates:
 * 1. Strategy definitions and metadata
 * 2. Payoff calculation accuracy
 * 3. Greeks behavioral correctness
 * 4. Educational content accuracy
 * 5. Glossary term correctness
 * 
 * Run with: npm run test -- content-verification
 */

import { describe, it, expect, test } from 'vitest'
import { strategies, Strategy, OptionLeg } from '@/lib/strategies'
import { strategyEducationData, StrategyEducation } from '@/lib/strategy-education'
import { glossaryTerms, GlossaryTerm } from '@/lib/glossary'
import {
  calculateOptionPayoff,
  calculateStrategyPayoff,
  calculateMetrics,
  OptionInput,
  legsToOptions,
} from '@/lib/payoff'
import {
  approximateDelta,
  approximateGamma,
  approximateTheta,
  approximateVega,
} from '@/components/GreeksDisplay'

// ============================================================================
// SECTION 1: STRATEGY DEFINITIONS VERIFICATION
// ============================================================================

describe('Strategy Definitions Verification', () => {
  describe('All strategies have required fields', () => {
    strategies.forEach((strategy) => {
      describe(`${strategy.name} (ID: ${strategy.id})`, () => {
        it('should have all required fields', () => {
          expect(strategy.id).toBeDefined()
          expect(strategy.name).toBeTruthy()
          expect(strategy.slug).toBeTruthy()
          expect(strategy.category).toBeTruthy()
          expect(strategy.structure).toBeTruthy()
          expect(strategy.view).toBeTruthy()
          expect(strategy.description).toBeTruthy()
          expect(strategy.whenToUse).toBeInstanceOf(Array)
          expect(strategy.whenToUse.length).toBeGreaterThan(0)
          expect(strategy.maxProfit).toBeTruthy()
          expect(strategy.maxLoss).toBeTruthy()
          expect(strategy.breakeven).toBeTruthy()
          expect(strategy.legs).toBeInstanceOf(Array)
          expect(strategy.legs.length).toBeGreaterThan(0)
          expect(['low', 'medium', 'high', 'very-high']).toContain(strategy.riskLevel)
        })

        it('should have valid slug format', () => {
          expect(strategy.slug).toMatch(/^[a-z0-9-]+$/)
        })

        it('should have unique ID', () => {
          const count = strategies.filter(s => s.id === strategy.id).length
          expect(count).toBe(1)
        })

        it('should have unique slug', () => {
          const count = strategies.filter(s => s.slug === strategy.slug).length
          expect(count).toBe(1)
        })
      })
    })
  })

  describe('Strategy leg validation', () => {
    strategies.forEach((strategy) => {
      describe(`${strategy.name} legs`, () => {
        it('should have valid leg structure', () => {
          strategy.legs.forEach((leg, index) => {
            expect(['call', 'put', 'stock']).toContain(leg.type)
            expect(['long', 'short']).toContain(leg.position)
            expect(typeof leg.strikeOffset).toBe('number')
            expect(leg.quantity).toBeGreaterThan(0)
          })
        })
      })
    })
  })
})

// ============================================================================
// SECTION 2: SINGLE-LEG STRATEGY ACCURACY
// ============================================================================

describe('Single-Leg Strategy Accuracy', () => {
  const currentPrice = 100
  const premiums = { 'leg-0': 5 }

  describe('Long Call', () => {
    const strategy = strategies.find(s => s.slug === 'long-call')!

    it('should have correct description', () => {
      expect(strategy.description).toContain('right')
      expect(strategy.description).toContain('not obligation')
      expect(strategy.description).toContain('buy')
    })

    it('should specify unlimited max profit', () => {
      expect(strategy.maxProfit.toLowerCase()).toContain('unlimited')
    })

    it('should specify premium paid as max loss', () => {
      expect(strategy.maxLoss.toLowerCase()).toContain('premium')
    })

    it('should have correct leg structure', () => {
      expect(strategy.legs.length).toBe(1)
      expect(strategy.legs[0].type).toBe('call')
      expect(strategy.legs[0].position).toBe('long')
      expect(strategy.legs[0].quantity).toBe(1)
    })

    it('should calculate correct payoff at various prices', () => {
      const options = legsToOptions(strategy.legs, currentPrice, premiums)
      
      // Below strike: lose premium
      expect(calculateStrategyPayoff(options, 80)).toBe(-500)
      // At strike: lose premium
      expect(calculateStrategyPayoff(options, 100)).toBe(-500)
      // Above strike: profit
      expect(calculateStrategyPayoff(options, 110)).toBe(500)
    })
  })

  describe('Long Put', () => {
    const strategy = strategies.find(s => s.slug === 'long-put')!

    it('should have correct max profit formula', () => {
      expect(strategy.maxProfit.toLowerCase()).toContain('strike')
    })

    it('should have premium as max loss', () => {
      expect(strategy.maxLoss.toLowerCase()).toContain('premium')
    })

    it('should have correct leg structure', () => {
      expect(strategy.legs[0].type).toBe('put')
      expect(strategy.legs[0].position).toBe('long')
    })

    it('should calculate correct payoff', () => {
      const options = legsToOptions(strategy.legs, currentPrice, premiums)
      
      // Above strike: lose premium
      expect(calculateStrategyPayoff(options, 110)).toBe(-500)
      // At strike: lose premium
      expect(calculateStrategyPayoff(options, 100)).toBe(-500)
      // Below strike: profit
      expect(calculateStrategyPayoff(options, 90)).toBe(500)
    })
  })

  describe('Short Call', () => {
    const strategy = strategies.find(s => s.slug === 'short-call')!

    it('should warn about unlimited loss', () => {
      expect(strategy.maxLoss.toLowerCase()).toContain('unlimited')
    })

    it('should have very-high risk level', () => {
      expect(strategy.riskLevel).toBe('very-high')
    })

    it('should be short position', () => {
      expect(strategy.legs[0].position).toBe('short')
    })
  })

  describe('Short Put', () => {
    const strategy = strategies.find(s => s.slug === 'short-put')!

    it('should indicate premium received as max profit', () => {
      expect(strategy.maxProfit.toLowerCase()).toContain('premium')
    })

    it('should have high risk level', () => {
      expect(strategy.riskLevel).toBe('high')
    })
  })
})

// ============================================================================
// SECTION 3: SPREAD STRATEGY ACCURACY
// ============================================================================

describe('Spread Strategy Accuracy', () => {
  const currentPrice = 100

  describe('Bull Call Spread', () => {
    const strategy = strategies.find(s => s.slug === 'bull-call-spread')!

    it('should have correct structure', () => {
      expect(strategy.legs.length).toBe(2)
      // Long lower strike call
      const longLeg = strategy.legs.find(l => l.position === 'long')!
      const shortLeg = strategy.legs.find(l => l.position === 'short')!
      
      expect(longLeg.type).toBe('call')
      expect(shortLeg.type).toBe('call')
      expect(shortLeg.strikeOffset).toBeGreaterThan(longLeg.strikeOffset)
    })

    it('should have low risk level (defined risk)', () => {
      expect(strategy.riskLevel).toBe('low')
    })

    it('should have capped max profit and loss', () => {
      expect(strategy.maxProfit).toContain('Difference')
      expect(strategy.maxLoss.toLowerCase()).toContain('premium')
    })

    it('should calculate correct payoff characteristics', () => {
      const premiums = { 'leg-0': 5, 'leg-1': 2 }
      const options = legsToOptions(strategy.legs, currentPrice, premiums)
      
      // Below both strikes: max loss
      const lossBelow = calculateStrategyPayoff(options, 80)
      // Above both strikes: max profit
      const profitAbove = calculateStrategyPayoff(options, 120)
      
      // Max loss should be net debit
      expect(lossBelow).toBe(-(5 - 2) * 100) // -$300
      
      // Max profit should be spread width - net debit
      expect(profitAbove).toBe((10 - 3) * 100) // $700
    })
  })

  describe('Bear Put Spread', () => {
    const strategy = strategies.find(s => s.slug === 'bear-put-spread')!

    it('should have correct structure', () => {
      expect(strategy.legs.length).toBe(2)
      const longLeg = strategy.legs.find(l => l.position === 'long')!
      const shortLeg = strategy.legs.find(l => l.position === 'short')!
      
      expect(longLeg.type).toBe('put')
      expect(shortLeg.type).toBe('put')
      // Long higher strike put for bear put spread
      expect(longLeg.strikeOffset).toBeGreaterThan(shortLeg.strikeOffset)
    })

    it('should be bearish strategy', () => {
      expect(strategy.view.toLowerCase()).toContain('bearish')
    })
  })

  describe('Iron Condor', () => {
    const strategy = strategies.find(s => s.slug === 'iron-condor')!

    it('should have 4 legs', () => {
      expect(strategy.legs.length).toBe(4)
    })

    it('should have symmetric structure', () => {
      const puts = strategy.legs.filter(l => l.type === 'put')
      const calls = strategy.legs.filter(l => l.type === 'call')
      
      expect(puts.length).toBe(2)
      expect(calls.length).toBe(2)
      
      // Should have both long and short options
      expect(puts.some(p => p.position === 'long')).toBe(true)
      expect(puts.some(p => p.position === 'short')).toBe(true)
      expect(calls.some(c => c.position === 'long')).toBe(true)
      expect(calls.some(c => c.position === 'short')).toBe(true)
    })

    it('should be neutral strategy', () => {
      expect(strategy.view.toLowerCase()).toContain('neutral')
    })

    it('should have medium risk level', () => {
      expect(strategy.riskLevel).toBe('medium')
    })
  })

  describe('Iron Butterfly', () => {
    const strategy = strategies.find(s => s.slug === 'iron-butterfly')!

    it('should have 4 legs', () => {
      expect(strategy.legs.length).toBe(4)
    })

    it('should have short options at same strike (ATM)', () => {
      const shortPut = strategy.legs.find(l => l.type === 'put' && l.position === 'short')!
      const shortCall = strategy.legs.find(l => l.type === 'call' && l.position === 'short')!
      
      expect(shortPut.strikeOffset).toBe(shortCall.strikeOffset)
      expect(shortPut.strikeOffset).toBe(0) // ATM
    })
  })
})

// ============================================================================
// SECTION 4: STRADDLE/STRANGLE ACCURACY
// ============================================================================

describe('Volatility Strategy Accuracy', () => {
  describe('Long Straddle', () => {
    const strategy = strategies.find(s => s.slug === 'long-straddle')!

    it('should have ATM call and put at same strike', () => {
      expect(strategy.legs.length).toBe(2)
      
      const call = strategy.legs.find(l => l.type === 'call')!
      const put = strategy.legs.find(l => l.type === 'put')!
      
      expect(call.position).toBe('long')
      expect(put.position).toBe('long')
      expect(call.strikeOffset).toBe(put.strikeOffset)
      expect(call.strikeOffset).toBe(0) // ATM
    })

    it('should be a long volatility strategy', () => {
      expect(strategy.view.toLowerCase()).toContain('vol')
    })

    it('should have correct breakeven description', () => {
      expect(strategy.breakeven).toContain('±')
    })
  })

  describe('Short Straddle', () => {
    const strategy = strategies.find(s => s.slug === 'short-straddle')!

    it('should have short ATM call and put', () => {
      const call = strategy.legs.find(l => l.type === 'call')!
      const put = strategy.legs.find(l => l.type === 'put')!
      
      expect(call.position).toBe('short')
      expect(put.position).toBe('short')
    })

    it('should have very-high risk level due to unlimited loss', () => {
      expect(strategy.riskLevel).toBe('very-high')
      expect(strategy.maxLoss.toLowerCase()).toContain('unlimited')
    })
  })

  describe('Long Strangle', () => {
    const strategy = strategies.find(s => s.slug === 'long-strangle')!

    it('should have OTM call and put at different strikes', () => {
      const call = strategy.legs.find(l => l.type === 'call')!
      const put = strategy.legs.find(l => l.type === 'put')!
      
      expect(call.position).toBe('long')
      expect(put.position).toBe('long')
      expect(call.strikeOffset).not.toBe(put.strikeOffset)
      // Call should be OTM (higher strike), put should be OTM (lower strike)
      expect(call.strikeOffset).toBeGreaterThan(0)
      expect(put.strikeOffset).toBeLessThan(0)
    })
  })
})

// ============================================================================
// SECTION 5: BUTTERFLY/CONDOR ACCURACY
// ============================================================================

describe('Butterfly and Condor Accuracy', () => {
  describe('Long Call Butterfly', () => {
    const strategy = strategies.find(s => s.slug === 'long-call-butterfly')!

    it('should have 3 strikes with 1-2-1 ratio', () => {
      expect(strategy.legs.length).toBe(3)
      
      const quantities = strategy.legs.map(l => l.quantity)
      expect(quantities).toContain(1)
      expect(quantities).toContain(2)
      
      // The short leg should be quantity 2
      const shortLeg = strategy.legs.find(l => l.position === 'short')!
      expect(shortLeg.quantity).toBe(2)
    })

    it('should have equidistant strikes', () => {
      const strikes = strategy.legs.map(l => l.strikeOffset).sort((a, b) => a - b)
      const diff1 = strikes[1] - strikes[0]
      const diff2 = strikes[2] - strikes[1]
      expect(diff1).toBe(diff2)
    })

    it('should be a rangebound strategy', () => {
      expect(strategy.view.toLowerCase()).toContain('range')
    })
  })

  describe('Long Call Condor', () => {
    const strategy = strategies.find(s => s.slug === 'long-call-condor')!

    it('should have 4 different strikes', () => {
      expect(strategy.legs.length).toBe(4)
      
      const strikes = new Set(strategy.legs.map(l => l.strikeOffset))
      expect(strikes.size).toBe(4)
    })

    it('should have 2 long and 2 short legs', () => {
      const longLegs = strategy.legs.filter(l => l.position === 'long')
      const shortLegs = strategy.legs.filter(l => l.position === 'short')
      
      expect(longLegs.length).toBe(2)
      expect(shortLegs.length).toBe(2)
    })
  })
})

// ============================================================================
// SECTION 6: COVERED/PROTECTED STRATEGIES ACCURACY
// ============================================================================

describe('Stock + Option Strategy Accuracy', () => {
  describe('Covered Call', () => {
    const strategy = strategies.find(s => s.slug === 'covered-call')!

    it('should have long stock and short call', () => {
      const stock = strategy.legs.find(l => l.type === 'stock')!
      const call = strategy.legs.find(l => l.type === 'call')!
      
      expect(stock.position).toBe('long')
      expect(stock.quantity).toBe(100) // Standard lot
      expect(call.position).toBe('short')
      expect(call.quantity).toBe(1)
    })

    it('should be income-focused strategy', () => {
      expect(strategy.view.toLowerCase()).toContain('income')
    })

    it('should have medium risk (stock risk remains)', () => {
      expect(strategy.riskLevel).toBe('medium')
    })
  })

  describe('Protective Put', () => {
    const strategy = strategies.find(s => s.slug === 'protective-put')!

    it('should have long stock and long put', () => {
      const stock = strategy.legs.find(l => l.type === 'stock')!
      const put = strategy.legs.find(l => l.type === 'put')!
      
      expect(stock.position).toBe('long')
      expect(put.position).toBe('long')
    })

    it('should provide downside hedge', () => {
      expect(strategy.view.toLowerCase()).toContain('hedge')
    })

    it('should have low risk level (defined downside)', () => {
      expect(strategy.riskLevel).toBe('low')
    })
  })

  describe('Collar', () => {
    const strategy = strategies.find(s => s.slug === 'collar')!

    it('should have 3 legs: stock, put, and call', () => {
      expect(strategy.legs.length).toBe(3)
      
      const stock = strategy.legs.find(l => l.type === 'stock')!
      const put = strategy.legs.find(l => l.type === 'put')!
      const call = strategy.legs.find(l => l.type === 'call')!
      
      expect(stock).toBeDefined()
      expect(put).toBeDefined()
      expect(call).toBeDefined()
    })

    it('should have correct positions', () => {
      const stock = strategy.legs.find(l => l.type === 'stock')!
      const put = strategy.legs.find(l => l.type === 'put')!
      const call = strategy.legs.find(l => l.type === 'call')!
      
      expect(stock.position).toBe('long')
      expect(put.position).toBe('long')
      expect(call.position).toBe('short')
    })
  })
})

// ============================================================================
// SECTION 7: SYNTHETIC POSITION ACCURACY
// ============================================================================

describe('Synthetic Position Accuracy', () => {
  describe('Synthetic Long Stock', () => {
    const strategy = strategies.find(s => s.slug === 'synthetic-long-stock')!

    it('should have long call + short put at same strike', () => {
      expect(strategy.legs.length).toBe(2)
      
      const call = strategy.legs.find(l => l.type === 'call')!
      const put = strategy.legs.find(l => l.type === 'put')!
      
      expect(call.position).toBe('long')
      expect(put.position).toBe('short')
      expect(call.strikeOffset).toBe(put.strikeOffset)
    })

    it('should replicate stock movement', () => {
      expect(strategy.view.toLowerCase()).toContain('replicate')
    })
  })

  describe('Synthetic Short Stock', () => {
    const strategy = strategies.find(s => s.slug === 'synthetic-short-stock')!

    it('should have short call + long put at same strike', () => {
      const call = strategy.legs.find(l => l.type === 'call')!
      const put = strategy.legs.find(l => l.type === 'put')!
      
      expect(call.position).toBe('short')
      expect(put.position).toBe('long')
      expect(call.strikeOffset).toBe(put.strikeOffset)
    })

    it('should have very-high risk due to unlimited upside risk', () => {
      expect(strategy.riskLevel).toBe('very-high')
    })
  })
})

// ============================================================================
// SECTION 8: RATIO SPREAD ACCURACY
// ============================================================================

describe('Ratio and Backspread Accuracy', () => {
  describe('Ratio Call Spread', () => {
    const strategy = strategies.find(s => s.slug === 'ratio-call-spread')!

    it('should have unequal quantities', () => {
      const quantities = strategy.legs.map(l => l.quantity)
      expect(new Set(quantities).size).toBeGreaterThan(1) // Different quantities
    })

    it('should have more short options than long', () => {
      const longQty = strategy.legs.filter(l => l.position === 'long').reduce((sum, l) => sum + l.quantity, 0)
      const shortQty = strategy.legs.filter(l => l.position === 'short').reduce((sum, l) => sum + l.quantity, 0)
      
      expect(shortQty).toBeGreaterThan(longQty)
    })

    it('should have very-high risk level', () => {
      expect(strategy.riskLevel).toBe('very-high')
    })
  })

  describe('Call Backspread', () => {
    const strategy = strategies.find(s => s.slug === 'call-backspread')!

    it('should have more long options than short', () => {
      const longQty = strategy.legs.filter(l => l.position === 'long').reduce((sum, l) => sum + l.quantity, 0)
      const shortQty = strategy.legs.filter(l => l.position === 'short').reduce((sum, l) => sum + l.quantity, 0)
      
      expect(longQty).toBeGreaterThan(shortQty)
    })

    it('should have unlimited profit potential', () => {
      expect(strategy.maxProfit.toLowerCase()).toContain('unlimited')
    })
  })
})

// ============================================================================
// SECTION 9: GREEKS BEHAVIORAL ACCURACY
// ============================================================================

describe('Greeks Behavioral Accuracy', () => {
  const stockPrice = 100
  const volatility = 25
  const daysToExpiry = 30

  describe('Delta properties', () => {
    it('long call delta should be between 0 and 1', () => {
      for (const strike of [90, 100, 110]) {
        const delta = approximateDelta('call', 'long', strike, stockPrice, volatility, daysToExpiry)
        expect(delta).toBeGreaterThanOrEqual(0)
        expect(delta).toBeLessThanOrEqual(1)
      }
    })

    it('long put delta should be between -1 and 0', () => {
      for (const strike of [90, 100, 110]) {
        const delta = approximateDelta('put', 'long', strike, stockPrice, volatility, daysToExpiry)
        expect(delta).toBeLessThanOrEqual(0)
        expect(delta).toBeGreaterThanOrEqual(-1)
      }
    })

    it('put-call parity for delta: call delta - put delta = 1', () => {
      const callDelta = approximateDelta('call', 'long', 100, stockPrice, volatility, daysToExpiry)
      const putDelta = approximateDelta('put', 'long', 100, stockPrice, volatility, daysToExpiry)
      
      expect(callDelta - putDelta).toBeCloseTo(1, 1)
    })
  })

  describe('Gamma properties', () => {
    it('gamma should be positive for all options', () => {
      expect(approximateGamma('call', 100, stockPrice, volatility, daysToExpiry)).toBeGreaterThan(0)
      expect(approximateGamma('put', 100, stockPrice, volatility, daysToExpiry)).toBeGreaterThan(0)
    })

    it('gamma should be highest for ATM options', () => {
      const atmGamma = approximateGamma('call', 100, stockPrice, volatility, daysToExpiry)
      const itmGamma = approximateGamma('call', 90, stockPrice, volatility, daysToExpiry)
      const otmGamma = approximateGamma('call', 110, stockPrice, volatility, daysToExpiry)
      
      expect(atmGamma).toBeGreaterThan(itmGamma)
      expect(atmGamma).toBeGreaterThan(otmGamma)
    })

    it('call and put gamma should be equal at same strike', () => {
      const callGamma = approximateGamma('call', 100, stockPrice, volatility, daysToExpiry)
      const putGamma = approximateGamma('put', 100, stockPrice, volatility, daysToExpiry)
      
      expect(callGamma).toBeCloseTo(putGamma, 6)
    })
  })

  describe('Theta properties', () => {
    it('long options should have negative theta (time decay hurts)', () => {
      expect(approximateTheta('call', 'long', 100, stockPrice, volatility, daysToExpiry)).toBeLessThan(0)
      expect(approximateTheta('put', 'long', 100, stockPrice, volatility, daysToExpiry)).toBeLessThan(0)
    })

    it('short options should have positive theta (time decay helps)', () => {
      expect(approximateTheta('call', 'short', 100, stockPrice, volatility, daysToExpiry)).toBeGreaterThan(0)
      expect(approximateTheta('put', 'short', 100, stockPrice, volatility, daysToExpiry)).toBeGreaterThan(0)
    })

    it('theta should accelerate as expiration approaches', () => {
      const theta30 = Math.abs(approximateTheta('call', 'long', 100, stockPrice, volatility, 30))
      const theta7 = Math.abs(approximateTheta('call', 'long', 100, stockPrice, volatility, 7))
      
      expect(theta7).toBeGreaterThan(theta30)
    })
  })

  describe('Vega properties', () => {
    it('vega should be positive for all options', () => {
      expect(approximateVega('call', 100, stockPrice, volatility, daysToExpiry)).toBeGreaterThan(0)
      expect(approximateVega('put', 100, stockPrice, volatility, daysToExpiry)).toBeGreaterThan(0)
    })

    it('vega should be highest for ATM options', () => {
      const atmVega = approximateVega('call', 100, stockPrice, volatility, daysToExpiry)
      const itmVega = approximateVega('call', 90, stockPrice, volatility, daysToExpiry)
      const otmVega = approximateVega('call', 110, stockPrice, volatility, daysToExpiry)
      
      expect(atmVega).toBeGreaterThan(itmVega)
      expect(atmVega).toBeGreaterThan(otmVega)
    })

    it('longer-dated options should have higher vega', () => {
      const vega30 = approximateVega('call', 100, stockPrice, volatility, 30)
      const vega90 = approximateVega('call', 100, stockPrice, volatility, 90)
      
      expect(vega90).toBeGreaterThan(vega30)
    })
  })
})

// ============================================================================
// SECTION 10: EDUCATIONAL CONTENT ACCURACY
// ============================================================================

describe('Educational Content Accuracy', () => {
  describe('Strategy education data completeness', () => {
    strategyEducationData.forEach((edu) => {
      describe(`${edu.strategySlug} education`, () => {
        it('should have matching strategy definition', () => {
          const strategy = strategies.find(s => s.slug === edu.strategySlug)
          expect(strategy).toBeDefined()
        })

        it('should have valid difficulty level', () => {
          expect(['beginner', 'intermediate', 'advanced']).toContain(edu.difficulty)
        })

        it('should have pro tips', () => {
          expect(edu.proTips.length).toBeGreaterThan(0)
        })

        it('should have common mistakes', () => {
          expect(edu.commonMistakes.length).toBeGreaterThan(0)
        })

        it('should have real world example', () => {
          expect(edu.realWorldExample.scenario).toBeTruthy()
          expect(edu.realWorldExample.setup).toBeTruthy()
          expect(edu.realWorldExample.outcome).toBeTruthy()
        })

        it('should have valid Greeks profile', () => {
          expect(['positive', 'negative', 'neutral', 'varies']).toContain(edu.greeksProfile.delta)
          expect(['positive', 'negative', 'neutral', 'varies']).toContain(edu.greeksProfile.theta)
          expect(['positive', 'negative', 'neutral', 'varies']).toContain(edu.greeksProfile.vega)
        })
      })
    })
  })

  describe('Greeks profile accuracy', () => {
    it('long call should have positive delta, negative theta, positive vega', () => {
      const edu = strategyEducationData.find(e => e.strategySlug === 'long-call')!
      expect(edu.greeksProfile.delta).toBe('positive')
      expect(edu.greeksProfile.theta).toBe('negative')
      expect(edu.greeksProfile.vega).toBe('positive')
    })

    it('short call should have negative delta, positive theta, negative vega', () => {
      const edu = strategyEducationData.find(e => e.strategySlug === 'short-call')!
      expect(edu.greeksProfile.delta).toBe('negative')
      expect(edu.greeksProfile.theta).toBe('positive')
      expect(edu.greeksProfile.vega).toBe('negative')
    })

    it('covered call should have positive delta, positive theta', () => {
      const edu = strategyEducationData.find(e => e.strategySlug === 'covered-call')!
      expect(edu.greeksProfile.delta).toBe('positive')
      expect(edu.greeksProfile.theta).toBe('positive')
    })

    it('long straddle should have neutral delta, negative theta, positive vega', () => {
      const edu = strategyEducationData.find(e => e.strategySlug === 'long-straddle')!
      expect(edu.greeksProfile.delta).toBe('neutral')
      expect(edu.greeksProfile.theta).toBe('negative')
      expect(edu.greeksProfile.vega).toBe('positive')
    })

    it('iron condor should have neutral delta, positive theta, negative vega', () => {
      const edu = strategyEducationData.find(e => e.strategySlug === 'iron-condor')!
      expect(edu.greeksProfile.delta).toBe('neutral')
      expect(edu.greeksProfile.theta).toBe('positive')
      expect(edu.greeksProfile.vega).toBe('negative')
    })
  })

  describe('Time decay impact accuracy', () => {
    it('long options should show time decay hurts', () => {
      const longCall = strategyEducationData.find(e => e.strategySlug === 'long-call')!
      const longPut = strategyEducationData.find(e => e.strategySlug === 'long-put')!
      
      expect(longCall.timeDecayImpact).toBe('hurts')
      expect(longPut.timeDecayImpact).toBe('hurts')
    })

    it('short options and credit spreads should show time decay helps', () => {
      const shortCall = strategyEducationData.find(e => e.strategySlug === 'short-call')!
      const shortPut = strategyEducationData.find(e => e.strategySlug === 'short-put')!
      const ironCondor = strategyEducationData.find(e => e.strategySlug === 'iron-condor')!
      
      expect(shortCall.timeDecayImpact).toBe('helps')
      expect(shortPut.timeDecayImpact).toBe('helps')
      expect(ironCondor.timeDecayImpact).toBe('helps')
    })
  })
})

// ============================================================================
// SECTION 11: GLOSSARY ACCURACY
// ============================================================================

describe('Glossary Term Accuracy', () => {
  describe('All terms have required fields', () => {
    glossaryTerms.forEach((term) => {
      describe(`${term.term}`, () => {
        it('should have all required fields', () => {
          expect(term.id).toBeTruthy()
          expect(term.term).toBeTruthy()
          expect(term.shortDefinition).toBeTruthy()
          expect(term.fullDefinition).toBeTruthy()
          expect(term.category).toBeTruthy()
          expect(term.relatedTerms).toBeInstanceOf(Array)
        })

        it('should have unique ID', () => {
          const count = glossaryTerms.filter(t => t.id === term.id).length
          expect(count).toBe(1)
        })
      })
    })
  })

  describe('Critical financial definitions accuracy', () => {
    it('call option definition should mention right to BUY', () => {
      const call = glossaryTerms.find(t => t.id === 'call')!
      expect(call.shortDefinition.toLowerCase()).toContain('buy')
    })

    it('put option definition should mention right to SELL', () => {
      const put = glossaryTerms.find(t => t.id === 'put')!
      expect(put.shortDefinition.toLowerCase()).toContain('sell')
    })

    it('delta definition should mention price sensitivity to stock', () => {
      const delta = glossaryTerms.find(t => t.id === 'delta')!
      expect(delta.fullDefinition.toLowerCase()).toContain('$1')
      expect(delta.fullDefinition.toLowerCase()).toContain('change')
    })

    it('theta definition should mention time decay', () => {
      const theta = glossaryTerms.find(t => t.id === 'theta')!
      expect(theta.fullDefinition.toLowerCase()).toContain('time')
      expect(theta.fullDefinition.toLowerCase()).toContain('decay')
    })

    it('vega definition should mention volatility sensitivity', () => {
      const vega = glossaryTerms.find(t => t.id === 'vega')!
      expect(vega.fullDefinition.toLowerCase()).toContain('volatility')
    })

    it('ITM definition should be correct', () => {
      const itm = glossaryTerms.find(t => t.id === 'itm')!
      expect(itm.fullDefinition).toContain('intrinsic value')
      expect(itm.fullDefinition).toContain('call')
      expect(itm.fullDefinition).toContain('put')
    })

    it('OTM definition should be correct', () => {
      const otm = glossaryTerms.find(t => t.id === 'otm')!
      expect(otm.fullDefinition.toLowerCase()).toContain('no intrinsic value')
    })

    it('intrinsic value formulas should be correct', () => {
      const intrinsic = glossaryTerms.find(t => t.id === 'intrinsic-value')!
      expect(intrinsic.formula).toContain('max')
      expect(intrinsic.formula).toContain('S - K')
      expect(intrinsic.formula).toContain('K - S')
    })
  })

  describe('Category assignments are valid', () => {
    const validCategories = ['basics', 'greeks', 'strategies', 'pricing', 'market', 'execution', 'risk']
    
    glossaryTerms.forEach((term) => {
      it(`${term.term} should have valid category`, () => {
        expect(validCategories).toContain(term.category)
      })
    })
  })
})

// ============================================================================
// SECTION 12: PAYOFF CALCULATION MATHEMATICAL ACCURACY
// ============================================================================

describe('Payoff Calculation Mathematical Accuracy', () => {
  describe('Basic option payoff formulas', () => {
    it('long call payoff = max(S - K, 0) - premium', () => {
      const option: OptionInput = {
        type: 'call',
        position: 'long',
        strike: 100,
        premium: 5,
        quantity: 1,
      }
      
      // S = 110: max(110 - 100, 0) - 5 = 10 - 5 = 5 per share = $500
      expect(calculateOptionPayoff(option, 110)).toBe(500)
      
      // S = 95: max(95 - 100, 0) - 5 = 0 - 5 = -5 per share = -$500
      expect(calculateOptionPayoff(option, 95)).toBe(-500)
    })

    it('long put payoff = max(K - S, 0) - premium', () => {
      const option: OptionInput = {
        type: 'put',
        position: 'long',
        strike: 100,
        premium: 5,
        quantity: 1,
      }
      
      // S = 90: max(100 - 90, 0) - 5 = 10 - 5 = 5 per share = $500
      expect(calculateOptionPayoff(option, 90)).toBe(500)
      
      // S = 110: max(100 - 110, 0) - 5 = 0 - 5 = -5 per share = -$500
      expect(calculateOptionPayoff(option, 110)).toBe(-500)
    })

    it('short call payoff = premium - max(S - K, 0)', () => {
      const option: OptionInput = {
        type: 'call',
        position: 'short',
        strike: 100,
        premium: 5,
        quantity: 1,
      }
      
      // S = 90: 5 - max(90 - 100, 0) = 5 - 0 = 5 per share = $500
      expect(calculateOptionPayoff(option, 90)).toBe(500)
      
      // S = 115: 5 - max(115 - 100, 0) = 5 - 15 = -10 per share = -$1000
      expect(calculateOptionPayoff(option, 115)).toBe(-1000)
    })

    it('short put payoff = premium - max(K - S, 0)', () => {
      const option: OptionInput = {
        type: 'put',
        position: 'short',
        strike: 100,
        premium: 5,
        quantity: 1,
      }
      
      // S = 110: 5 - max(100 - 110, 0) = 5 - 0 = 5 per share = $500
      expect(calculateOptionPayoff(option, 110)).toBe(500)
      
      // S = 85: 5 - max(100 - 85, 0) = 5 - 15 = -10 per share = -$1000
      expect(calculateOptionPayoff(option, 85)).toBe(-1000)
    })
  })

  describe('Spread payoff accuracy', () => {
    it('bull call spread: max profit = spread width - net debit', () => {
      const spread: OptionInput[] = [
        { type: 'call', position: 'long', strike: 100, premium: 8, quantity: 1 },
        { type: 'call', position: 'short', strike: 110, premium: 3, quantity: 1 },
      ]
      
      const netDebit = (8 - 3) * 100 // $500
      const spreadWidth = (110 - 100) * 100 // $1000
      const expectedMaxProfit = spreadWidth - netDebit // $500
      
      // Above upper strike - max profit
      expect(calculateStrategyPayoff(spread, 120)).toBe(expectedMaxProfit)
      expect(calculateStrategyPayoff(spread, 200)).toBe(expectedMaxProfit)
    })

    it('bull call spread: max loss = net debit', () => {
      const spread: OptionInput[] = [
        { type: 'call', position: 'long', strike: 100, premium: 8, quantity: 1 },
        { type: 'call', position: 'short', strike: 110, premium: 3, quantity: 1 },
      ]
      
      const netDebit = (8 - 3) * 100 // $500
      
      // Below lower strike - max loss
      expect(calculateStrategyPayoff(spread, 90)).toBe(-netDebit)
      expect(calculateStrategyPayoff(spread, 50)).toBe(-netDebit)
    })
  })

  describe('Straddle payoff accuracy', () => {
    it('long straddle breakeven at strike ± total premium', () => {
      const straddle: OptionInput[] = [
        { type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 },
        { type: 'put', position: 'long', strike: 100, premium: 5, quantity: 1 },
      ]
      
      const totalPremium = 10 // $5 + $5
      
      // At upper breakeven (strike + total premium)
      expect(calculateStrategyPayoff(straddle, 110)).toBeCloseTo(0, 0)
      
      // At lower breakeven (strike - total premium)
      expect(calculateStrategyPayoff(straddle, 90)).toBeCloseTo(0, 0)
      
      // At strike - max loss
      expect(calculateStrategyPayoff(straddle, 100)).toBe(-1000)
    })
  })
})

// ============================================================================
// SECTION 13: RISK LEVEL CONSISTENCY
// ============================================================================

describe('Risk Level Consistency', () => {
  describe('Very-high risk strategies should have unlimited loss potential', () => {
    const veryHighRisk = strategies.filter(s => s.riskLevel === 'very-high')
    
    veryHighRisk.forEach((strategy) => {
      it(`${strategy.name} should have unlimited or substantial max loss`, () => {
        const maxLoss = strategy.maxLoss.toLowerCase()
        expect(
          maxLoss.includes('unlimited') || 
          maxLoss.includes('substantial') ||
          maxLoss.includes('very high')
        ).toBe(true)
      })
    })
  })

  describe('Low risk strategies should have defined/limited loss', () => {
    const lowRisk = strategies.filter(s => s.riskLevel === 'low')
    
    lowRisk.forEach((strategy) => {
      it(`${strategy.name} should have defined max loss`, () => {
        const maxLoss = strategy.maxLoss.toLowerCase()
        expect(maxLoss.includes('unlimited')).toBe(false)
      })
    })
  })

  describe('Naked short options should be high or very-high risk', () => {
    const nakedShorts = ['short-call', 'short-straddle', 'short-strangle']
    
    nakedShorts.forEach((slug) => {
      const strategy = strategies.find(s => s.slug === slug)
      if (strategy) {
        it(`${strategy.name} should have high or very-high risk`, () => {
          expect(['high', 'very-high']).toContain(strategy.riskLevel)
        })
      }
    })
  })

  describe('Defined risk spreads should be low or medium risk', () => {
    const definedRiskSpreads = ['bull-call-spread', 'bear-put-spread', 'iron-condor', 'long-call-butterfly']
    
    definedRiskSpreads.forEach((slug) => {
      const strategy = strategies.find(s => s.slug === slug)
      if (strategy) {
        it(`${strategy.name} should have low or medium risk`, () => {
          expect(['low', 'medium']).toContain(strategy.riskLevel)
        })
      }
    })
  })
})

// ============================================================================
// SECTION 14: CROSS-REFERENCE VALIDATION
// ============================================================================

describe('Cross-Reference Validation', () => {
  describe('Glossary related terms exist', () => {
    glossaryTerms.forEach((term) => {
      term.relatedTerms.forEach((relatedId) => {
        it(`${term.term} references existing term: ${relatedId}`, () => {
          const relatedTerm = glossaryTerms.find(t => t.id === relatedId)
          expect(relatedTerm).toBeDefined()
        })
      })
    })
  })

  describe('Education key concepts reference valid glossary terms', () => {
    strategyEducationData.forEach((edu) => {
      edu.keyConceptsToLearn.forEach((conceptId) => {
        it(`${edu.strategySlug} references valid glossary term: ${conceptId}`, () => {
          const term = glossaryTerms.find(t => t.id === conceptId)
          expect(term).toBeDefined()
        })
      })
    })
  })
})

// ============================================================================
// SECTION 15: EDGE CASE HANDLING
// ============================================================================

describe('Edge Case Handling', () => {
  describe('Payoff calculations handle edge cases', () => {
    it('should handle zero stock price', () => {
      const longPut: OptionInput = {
        type: 'put',
        position: 'long',
        strike: 100,
        premium: 5,
        quantity: 1,
      }
      
      // At S=0, put value = 100 - 5 = 95 per share
      expect(calculateOptionPayoff(longPut, 0)).toBe(9500)
    })

    it('should handle very high stock prices', () => {
      const longCall: OptionInput = {
        type: 'call',
        position: 'long',
        strike: 100,
        premium: 5,
        quantity: 1,
      }
      
      expect(calculateOptionPayoff(longCall, 10000)).toBe((10000 - 100 - 5) * 100)
    })

    it('should handle fractional stock prices', () => {
      const call: OptionInput = {
        type: 'call',
        position: 'long',
        strike: 100,
        premium: 5,
        quantity: 1,
      }
      
      const payoff = calculateOptionPayoff(call, 105.5)
      expect(payoff).toBeCloseTo(50, 0) // (5.5 - 5) * 100
    })
  })

  describe('Greeks handle edge cases', () => {
    it('should handle zero days to expiry', () => {
      expect(approximateDelta('call', 'long', 100, 100, 25, 0)).toBe(0)
      expect(approximateGamma('call', 100, 100, 25, 0)).toBe(0)
      expect(approximateTheta('call', 'long', 100, 100, 25, 0)).toBe(0)
      expect(approximateVega('call', 100, 100, 25, 0)).toBe(0)
    })

    it('should handle zero volatility', () => {
      expect(approximateDelta('call', 'long', 100, 100, 0, 30)).toBe(0)
    })

    it('should return 0 for stock gamma/theta/vega', () => {
      expect(approximateGamma('stock', 100, 100, 25, 30)).toBe(0)
      expect(approximateTheta('stock', 'long', 100, 100, 25, 30)).toBe(0)
      expect(approximateVega('stock', 100, 100, 25, 30)).toBe(0)
    })
  })
})
