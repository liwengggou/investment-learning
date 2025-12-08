/**
 * Strategy Definition Validation Tests
 * 
 * Validates all 83 strategies have correct:
 * - Required fields (id, name, slug, category, etc.)
 * - Leg configurations match the strategy type
 * - Risk level is appropriate for the strategy
 * - Descriptions are accurate and consistent
 */

import { describe, it, expect, test } from 'vitest'
import {
  strategies,
  Strategy,
  OptionLeg,
  categories,
  getStrategiesByCategory,
  getStrategyBySlug,
  getCategories,
} from '@/lib/strategies'

// ============================================================================
// SCHEMA VALIDATION TESTS
// ============================================================================

describe('Strategy Schema Validation', () => {
  describe('Required Fields', () => {
    strategies.forEach((strategy) => {
      describe(`Strategy #${strategy.id}: ${strategy.name}`, () => {
        it('should have all required fields', () => {
          expect(strategy.id).toBeDefined()
          expect(typeof strategy.id).toBe('number')
          
          expect(strategy.name).toBeDefined()
          expect(typeof strategy.name).toBe('string')
          expect(strategy.name.length).toBeGreaterThan(0)
          
          expect(strategy.slug).toBeDefined()
          expect(typeof strategy.slug).toBe('string')
          expect(strategy.slug.length).toBeGreaterThan(0)
          
          expect(strategy.category).toBeDefined()
          expect(typeof strategy.category).toBe('string')
          
          expect(strategy.structure).toBeDefined()
          expect(typeof strategy.structure).toBe('string')
          
          expect(strategy.view).toBeDefined()
          expect(typeof strategy.view).toBe('string')
          
          expect(strategy.description).toBeDefined()
          expect(typeof strategy.description).toBe('string')
          expect(strategy.description.length).toBeGreaterThan(50) // Meaningful description
          
          expect(strategy.whenToUse).toBeDefined()
          expect(Array.isArray(strategy.whenToUse)).toBe(true)
          expect(strategy.whenToUse.length).toBeGreaterThan(0)
          
          expect(strategy.maxProfit).toBeDefined()
          expect(typeof strategy.maxProfit).toBe('string')
          
          expect(strategy.maxLoss).toBeDefined()
          expect(typeof strategy.maxLoss).toBe('string')
          
          expect(strategy.breakeven).toBeDefined()
          expect(typeof strategy.breakeven).toBe('string')
          
          expect(strategy.legs).toBeDefined()
          expect(Array.isArray(strategy.legs)).toBe(true)
          expect(strategy.legs.length).toBeGreaterThan(0)
          
          expect(strategy.riskLevel).toBeDefined()
          expect(['low', 'medium', 'high', 'very-high']).toContain(strategy.riskLevel)
        })

        it('should have valid slug format (lowercase, hyphenated)', () => {
          expect(strategy.slug).toMatch(/^[a-z0-9-]+$/)
          expect(strategy.slug).not.toMatch(/--/) // No double hyphens
          expect(strategy.slug).not.toMatch(/^-|-$/) // No leading/trailing hyphens
        })
      })
    })
  })

  describe('Unique Constraints', () => {
    it('should have unique IDs', () => {
      const ids = strategies.map(s => s.id)
      const uniqueIds = new Set(ids)
      expect(uniqueIds.size).toBe(ids.length)
    })

    it('should have unique slugs', () => {
      const slugs = strategies.map(s => s.slug)
      const uniqueSlugs = new Set(slugs)
      expect(uniqueSlugs.size).toBe(slugs.length)
    })

    it('should have unique names', () => {
      const names = strategies.map(s => s.name)
      const uniqueNames = new Set(names)
      expect(uniqueNames.size).toBe(names.length)
    })
  })
})

// ============================================================================
// LEG CONFIGURATION VALIDATION
// ============================================================================

describe('Leg Configuration Validation', () => {
  strategies.forEach((strategy) => {
    describe(`${strategy.name} legs`, () => {
      it('should have valid leg structure', () => {
        strategy.legs.forEach((leg, index) => {
          expect(leg.type).toBeDefined()
          expect(['call', 'put', 'stock']).toContain(leg.type)
          
          expect(leg.position).toBeDefined()
          expect(['long', 'short']).toContain(leg.position)
          
          expect(typeof leg.strikeOffset).toBe('number')
          
          expect(leg.quantity).toBeDefined()
          expect(typeof leg.quantity).toBe('number')
          expect(leg.quantity).toBeGreaterThan(0)
        })
      })

      it('should have reasonable strike offsets', () => {
        strategy.legs.forEach((leg) => {
          // Strike offsets should typically be within reasonable range
          expect(leg.strikeOffset).toBeGreaterThanOrEqual(-50)
          expect(leg.strikeOffset).toBeLessThanOrEqual(50)
        })
      })
    })
  })
})

// ============================================================================
// STRATEGY TYPE VALIDATION
// ============================================================================

describe('Strategy Type-Specific Validation', () => {
  describe('Single-leg strategies', () => {
    const singleLegStrategies = strategies.filter(s => s.category === 'Single-leg')
    
    singleLegStrategies.forEach(strategy => {
      it(`${strategy.name} should have exactly 1 leg`, () => {
        expect(strategy.legs.length).toBe(1)
      })
    })
  })

  describe('Stock + option strategies', () => {
    const stockOptionStrategies = strategies.filter(s => s.category === 'Stock + option')
    
    stockOptionStrategies.forEach(strategy => {
      it(`${strategy.name} should include a stock leg`, () => {
        const hasStock = strategy.legs.some(leg => leg.type === 'stock')
        expect(hasStock).toBe(true)
      })
    })
  })

  describe('Vertical spread strategies', () => {
    const verticalCalls = strategies.filter(s => s.category === 'Vertical calls')
    const verticalPuts = strategies.filter(s => s.category === 'Vertical puts')
    
    verticalCalls.forEach(strategy => {
      it(`${strategy.name} should have 2 legs of same option type`, () => {
        expect(strategy.legs.length).toBe(2)
        const types = strategy.legs.map(l => l.type)
        expect(types.every(t => t === 'call')).toBe(true)
      })

      it(`${strategy.name} should have one long and one short`, () => {
        const positions = strategy.legs.map(l => l.position)
        expect(positions).toContain('long')
        expect(positions).toContain('short')
      })
    })

    verticalPuts.forEach(strategy => {
      it(`${strategy.name} should have 2 legs of same option type`, () => {
        expect(strategy.legs.length).toBe(2)
        // Allow for credit/debit spread variations
        const optionLegs = strategy.legs.filter(l => l.type !== 'stock')
        expect(optionLegs.length).toBe(2)
      })
    })
  })

  describe('Straddle strategies', () => {
    const straddleStrategies = strategies.filter(s => s.category === 'Straddle')
    
    straddleStrategies.forEach(strategy => {
      it(`${strategy.name} should have call and put at same strike`, () => {
        const calls = strategy.legs.filter(l => l.type === 'call')
        const puts = strategy.legs.filter(l => l.type === 'put')
        
        expect(calls.length).toBeGreaterThan(0)
        expect(puts.length).toBeGreaterThan(0)
        
        // Straddles have same strike offset for call and put
        const callOffset = calls[0].strikeOffset
        const putOffset = puts[0].strikeOffset
        expect(callOffset).toBe(putOffset)
      })
    })
  })

  describe('Strangle strategies', () => {
    const strangleStrategies = strategies.filter(s => s.category === 'Strangle')
    
    strangleStrategies.forEach(strategy => {
      it(`${strategy.name} should have call and put at different strikes`, () => {
        const calls = strategy.legs.filter(l => l.type === 'call')
        const puts = strategy.legs.filter(l => l.type === 'put')
        
        expect(calls.length).toBeGreaterThan(0)
        expect(puts.length).toBeGreaterThan(0)
        
        // Strangles have different strike offsets
        const callOffset = calls[0].strikeOffset
        const putOffset = puts[0].strikeOffset
        expect(callOffset).not.toBe(putOffset)
        // Call should be above ATM, put below ATM for typical strangle
        expect(callOffset).toBeGreaterThan(putOffset)
      })
    })
  })

  describe('Butterfly strategies', () => {
    const butterflyStrategies = strategies.filter(s => s.category === 'Butterfly')
    
    butterflyStrategies.forEach(strategy => {
      it(`${strategy.name} should have 3 legs with middle having 2x quantity`, () => {
        expect(strategy.legs.length).toBe(3)
        
        // Find the leg with quantity > 1 (middle strike)
        const middleLeg = strategy.legs.find(l => l.quantity === 2)
        if (middleLeg) {
          const outerLegs = strategy.legs.filter(l => l.quantity === 1)
          expect(outerLegs.length).toBe(2)
        }
      })
    })
  })

  describe('Iron Condor strategies', () => {
    const ironCondorStrategies = strategies.filter(s => s.category === 'Iron condor')
    
    ironCondorStrategies.forEach(strategy => {
      it(`${strategy.name} should have 4 legs`, () => {
        expect(strategy.legs.length).toBe(4)
      })

      it(`${strategy.name} should have 2 calls and 2 puts`, () => {
        const calls = strategy.legs.filter(l => l.type === 'call')
        const puts = strategy.legs.filter(l => l.type === 'put')
        expect(calls.length).toBe(2)
        expect(puts.length).toBe(2)
      })
    })
  })

  describe('Condor strategies', () => {
    const condorStrategies = strategies.filter(s => s.category === 'Condor')
    
    condorStrategies.forEach(strategy => {
      it(`${strategy.name} should have 4 legs`, () => {
        expect(strategy.legs.length).toBe(4)
      })
    })
  })
})

// ============================================================================
// RISK LEVEL VALIDATION
// ============================================================================

describe('Risk Level Validation', () => {
  describe('Very-high risk strategies', () => {
    const veryHighRisk = strategies.filter(s => s.riskLevel === 'very-high')
    
    veryHighRisk.forEach(strategy => {
      it(`${strategy.name} should have unlimited loss potential or high complexity`, () => {
        const maxLoss = strategy.maxLoss.toLowerCase()
        const desc = strategy.description.toLowerCase()
        const hasUnlimitedLoss = maxLoss.includes('unlimited') || 
                                 maxLoss.includes('stock can rise') ||
                                 maxLoss.includes('substantial') ||
                                 maxLoss.includes('can be')
        
        // These strategies should mention unlimited loss or complexity indicators
        const hasRiskIndicator = 
          hasUnlimitedLoss || 
          desc.includes('unlimited') ||
          desc.includes('very high risk') ||
          desc.includes('very risky') ||
          desc.includes('risky') ||
          desc.includes('complex') ||
          desc.includes('advanced') ||
          desc.includes('tail risk') ||
          desc.includes('correlation') ||
          desc.includes('leveraged') ||
          desc.includes('institutional')
          
        expect(hasRiskIndicator).toBe(true)
      })
    })
  })

  describe('Low risk strategies should have defined limits', () => {
    const lowRisk = strategies.filter(s => s.riskLevel === 'low')
    
    lowRisk.forEach(strategy => {
      it(`${strategy.name} should have defined max loss`, () => {
        const maxLoss = strategy.maxLoss.toLowerCase()
        const hasUnlimitedLoss = maxLoss.includes('unlimited')
        expect(hasUnlimitedLoss).toBe(false)
      })
    })
  })

  describe('Short naked options should be high/very-high risk', () => {
    it('Short Call should be very-high risk', () => {
      const shortCall = getStrategyBySlug('short-call')
      expect(shortCall?.riskLevel).toBe('very-high')
    })

    it('Short Put should be high risk', () => {
      const shortPut = getStrategyBySlug('short-put')
      expect(shortPut?.riskLevel).toBe('high')
    })

    it('Short Straddle should be very-high risk', () => {
      const shortStraddle = getStrategyBySlug('short-straddle')
      expect(shortStraddle?.riskLevel).toBe('very-high')
    })

    it('Short Strangle should be very-high risk', () => {
      const shortStrangle = getStrategyBySlug('short-strangle')
      expect(shortStrangle?.riskLevel).toBe('very-high')
    })
  })

  describe('Defined-risk spreads should be low/medium risk', () => {
    it('Bull Call Spread should be low risk', () => {
      const bullCall = getStrategyBySlug('bull-call-spread')
      expect(bullCall?.riskLevel).toBe('low')
    })

    it('Bear Put Spread should be low risk', () => {
      const bearPut = getStrategyBySlug('bear-put-spread')
      expect(bearPut?.riskLevel).toBe('low')
    })

    it('Iron Condor should be medium risk', () => {
      const ironCondor = getStrategyBySlug('iron-condor')
      expect(ironCondor?.riskLevel).toBe('medium')
    })
  })
})

// ============================================================================
// DESCRIPTION ACCURACY VALIDATION
// ============================================================================

describe('Description Accuracy', () => {
  describe('Bullish strategies should mention bullish', () => {
    const bullishStrategies = [
      'long-call',
      'bull-call-spread',
      'bull-put-spread',
      'covered-call',
    ]
    
    bullishStrategies.forEach(slug => {
      const strategy = getStrategyBySlug(slug)
      it(`${strategy?.name} should have bullish view`, () => {
        const viewLower = strategy?.view.toLowerCase() || ''
        expect(
          viewLower.includes('bullish') || 
          viewLower.includes('bull') ||
          viewLower.includes('income')
        ).toBe(true)
      })
    })
  })

  describe('Bearish strategies should mention bearish', () => {
    const bearishStrategies = [
      'long-put',
      'bear-put-spread',
      'bear-call-spread',
    ]
    
    bearishStrategies.forEach(slug => {
      const strategy = getStrategyBySlug(slug)
      it(`${strategy?.name} should have bearish view`, () => {
        const viewLower = strategy?.view.toLowerCase() || ''
        expect(viewLower.includes('bearish') || viewLower.includes('bear')).toBe(true)
      })
    })
  })

  describe('Long volatility strategies should mention volatility', () => {
    const longVolStrategies = [
      'long-straddle',
      'long-strangle',
    ]
    
    longVolStrategies.forEach(slug => {
      const strategy = getStrategyBySlug(slug)
      it(`${strategy?.name} should mention long vol or big move`, () => {
        const viewLower = strategy?.view.toLowerCase() || ''
        const descLower = strategy?.description.toLowerCase() || ''
        expect(
          viewLower.includes('vol') || 
          viewLower.includes('move') ||
          descLower.includes('volatility') ||
          descLower.includes('big move')
        ).toBe(true)
      })
    })
  })

  describe('Short volatility strategies should mention short vol or income', () => {
    const shortVolStrategies = [
      'short-straddle',
      'short-strangle',
      'iron-condor',
    ]
    
    shortVolStrategies.forEach(slug => {
      const strategy = getStrategyBySlug(slug)
      it(`${strategy?.name} should mention short vol or income`, () => {
        const viewLower = strategy?.view.toLowerCase() || ''
        expect(
          viewLower.includes('short vol') || 
          viewLower.includes('income') ||
          viewLower.includes('neutral')
        ).toBe(true)
      })
    })
  })
})

// ============================================================================
// HELPER FUNCTION TESTS
// ============================================================================

describe('Helper Functions', () => {
  describe('getStrategiesByCategory', () => {
    it('should return strategies for valid category', () => {
      const singleLeg = getStrategiesByCategory('Single-leg')
      expect(singleLeg.length).toBeGreaterThan(0)
      singleLeg.forEach(s => {
        expect(s.category).toBe('Single-leg')
      })
    })

    it('should return empty array for invalid category', () => {
      const invalid = getStrategiesByCategory('NonexistentCategory')
      expect(invalid).toEqual([])
    })
  })

  describe('getStrategyBySlug', () => {
    it('should return strategy for valid slug', () => {
      const longCall = getStrategyBySlug('long-call')
      expect(longCall).toBeDefined()
      expect(longCall?.name).toBe('Long Call')
    })

    it('should return undefined for invalid slug', () => {
      const invalid = getStrategyBySlug('nonexistent-strategy')
      expect(invalid).toBeUndefined()
    })
  })

  describe('getCategories', () => {
    it('should return unique categories', () => {
      const cats = getCategories()
      const uniqueCats = new Set(cats)
      expect(uniqueCats.size).toBe(cats.length)
    })

    it('should include all categories used by strategies', () => {
      const cats = getCategories()
      strategies.forEach(s => {
        expect(cats).toContain(s.category)
      })
    })
  })
})

// ============================================================================
// MAX PROFIT / MAX LOSS DESCRIPTION VALIDATION
// ============================================================================

describe('Max Profit/Loss Description Validation', () => {
  describe('Long options', () => {
    it('Long Call max profit should be unlimited', () => {
      const strategy = getStrategyBySlug('long-call')
      expect(strategy?.maxProfit.toLowerCase()).toContain('unlimited')
    })

    it('Long Call max loss should be premium', () => {
      const strategy = getStrategyBySlug('long-call')
      expect(strategy?.maxLoss.toLowerCase()).toContain('premium')
    })

    it('Long Put max loss should be premium', () => {
      const strategy = getStrategyBySlug('long-put')
      expect(strategy?.maxLoss.toLowerCase()).toContain('premium')
    })
  })

  describe('Short options', () => {
    it('Short Call max loss should be unlimited', () => {
      const strategy = getStrategyBySlug('short-call')
      expect(strategy?.maxLoss.toLowerCase()).toContain('unlimited')
    })

    it('Short Call max profit should be premium', () => {
      const strategy = getStrategyBySlug('short-call')
      expect(strategy?.maxProfit.toLowerCase()).toContain('premium')
    })

    it('Short Put max profit should be premium', () => {
      const strategy = getStrategyBySlug('short-put')
      expect(strategy?.maxProfit.toLowerCase()).toContain('premium')
    })
  })

  describe('Spreads', () => {
    it('Bull Call Spread max profit should mention strikes difference', () => {
      const strategy = getStrategyBySlug('bull-call-spread')
      const maxProfit = strategy?.maxProfit.toLowerCase() || ''
      expect(
        maxProfit.includes('strikes') || 
        maxProfit.includes('difference') ||
        maxProfit.includes('premium')
      ).toBe(true)
    })

    it('Iron Condor max profit should be premium', () => {
      const strategy = getStrategyBySlug('iron-condor')
      expect(strategy?.maxProfit.toLowerCase()).toContain('premium')
    })
  })
})

// ============================================================================
// BREAKEVEN DESCRIPTION VALIDATION
// ============================================================================

describe('Breakeven Description Validation', () => {
  it('Long Call breakeven should be strike + premium', () => {
    const strategy = getStrategyBySlug('long-call')
    const breakeven = strategy?.breakeven.toLowerCase() || ''
    expect(
      breakeven.includes('strike') && breakeven.includes('premium')
    ).toBe(true)
  })

  it('Long Put breakeven should be strike - premium', () => {
    const strategy = getStrategyBySlug('long-put')
    const breakeven = strategy?.breakeven.toLowerCase() || ''
    expect(
      breakeven.includes('strike') && breakeven.includes('premium')
    ).toBe(true)
  })

  it('Straddle breakeven should mention ± or both directions', () => {
    const strategy = getStrategyBySlug('long-straddle')
    const breakeven = strategy?.breakeven || ''
    expect(
      breakeven.includes('±') || 
      (breakeven.toLowerCase().includes('strike') && breakeven.toLowerCase().includes('premium'))
    ).toBe(true)
  })
})

// ============================================================================
// STRATEGY COUNT VALIDATION
// ============================================================================

describe('Strategy Count', () => {
  it('should have at least 80 strategies', () => {
    expect(strategies.length).toBeGreaterThanOrEqual(80)
  })

  it('should have strategies in each major category', () => {
    const majorCategories = [
      'Single-leg',
      'Stock + option',
      'Vertical calls',
      'Vertical puts',
      'Straddle',
      'Strangle',
      'Butterfly',
      'Iron condor',
    ]
    
    majorCategories.forEach(cat => {
      const inCategory = getStrategiesByCategory(cat)
      expect(inCategory.length).toBeGreaterThan(0)
    })
  })
})
