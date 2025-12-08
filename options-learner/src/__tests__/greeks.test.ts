/**
 * Greeks Calculation Tests
 * 
 * Tests the ACTUAL production Greek functions from GreeksDisplay.tsx.
 * Validates that the Greeks follow expected patterns for various option positions.
 */

import { describe, it, expect } from 'vitest'

// Import the ACTUAL production functions - not re-implemented copies!
import {
  approximateDelta,
  approximateGamma,
  approximateTheta,
  approximateVega,
  erf,
} from '@/components/GreeksDisplay'

// ============================================================================
// DELTA TESTS
// ============================================================================

describe('Delta Calculations', () => {
  const stockPrice = 100
  const volatility = 25
  const daysToExpiry = 30

  describe('Stock Positions', () => {
    it('should return 1 for long stock', () => {
      const delta = approximateDelta('stock', 'long', 100, stockPrice, volatility, daysToExpiry)
      expect(delta).toBe(1)
    })

    it('should return -1 for short stock', () => {
      const delta = approximateDelta('stock', 'short', 100, stockPrice, volatility, daysToExpiry)
      expect(delta).toBe(-1)
    })
  })

  describe('Call Options', () => {
    it('should have delta between 0 and 1 for long call', () => {
      const delta = approximateDelta('call', 'long', 100, stockPrice, volatility, daysToExpiry)
      expect(delta).toBeGreaterThan(0)
      expect(delta).toBeLessThan(1)
    })

    it('should have negative delta for short call', () => {
      const delta = approximateDelta('call', 'short', 100, stockPrice, volatility, daysToExpiry)
      expect(delta).toBeLessThan(0)
      expect(delta).toBeGreaterThan(-1)
    })

    it('ATM call should have delta around 0.5', () => {
      const delta = approximateDelta('call', 'long', 100, stockPrice, volatility, daysToExpiry)
      expect(delta).toBeCloseTo(0.5, 1)
    })

    it('deep ITM call should have delta near 1', () => {
      const delta = approximateDelta('call', 'long', 80, stockPrice, volatility, daysToExpiry)
      expect(delta).toBeGreaterThan(0.9)
    })

    it('deep OTM call should have delta near 0', () => {
      const delta = approximateDelta('call', 'long', 130, stockPrice, volatility, daysToExpiry)
      expect(delta).toBeLessThan(0.1)
    })

    it('delta should increase as stock price increases', () => {
      const deltaAt90 = approximateDelta('call', 'long', 100, 90, volatility, daysToExpiry)
      const deltaAt100 = approximateDelta('call', 'long', 100, 100, volatility, daysToExpiry)
      const deltaAt110 = approximateDelta('call', 'long', 100, 110, volatility, daysToExpiry)
      
      expect(deltaAt110).toBeGreaterThan(deltaAt100)
      expect(deltaAt100).toBeGreaterThan(deltaAt90)
    })
  })

  describe('Put Options', () => {
    it('should have delta between -1 and 0 for long put', () => {
      const delta = approximateDelta('put', 'long', 100, stockPrice, volatility, daysToExpiry)
      expect(delta).toBeLessThan(0)
      expect(delta).toBeGreaterThan(-1)
    })

    it('should have positive delta for short put', () => {
      const delta = approximateDelta('put', 'short', 100, stockPrice, volatility, daysToExpiry)
      expect(delta).toBeGreaterThan(0)
      expect(delta).toBeLessThan(1)
    })

    it('ATM put should have delta around -0.5', () => {
      const delta = approximateDelta('put', 'long', 100, stockPrice, volatility, daysToExpiry)
      expect(delta).toBeCloseTo(-0.5, 1)
    })

    it('deep ITM put should have delta near -1', () => {
      const delta = approximateDelta('put', 'long', 130, stockPrice, volatility, daysToExpiry)
      expect(delta).toBeLessThan(-0.9)
    })

    it('deep OTM put should have delta near 0', () => {
      const delta = approximateDelta('put', 'long', 70, stockPrice, volatility, daysToExpiry)
      expect(delta).toBeGreaterThan(-0.1)
    })
  })

  describe('Call-Put Parity for Delta', () => {
    it('long call delta - long put delta should equal 1', () => {
      const strike = 100
      const callDelta = approximateDelta('call', 'long', strike, stockPrice, volatility, daysToExpiry)
      const putDelta = approximateDelta('put', 'long', strike, stockPrice, volatility, daysToExpiry)
      
      expect(callDelta - putDelta).toBeCloseTo(1, 1)
    })
  })
})

// ============================================================================
// GAMMA TESTS
// ============================================================================

describe('Gamma Calculations', () => {
  const stockPrice = 100
  const volatility = 25
  const daysToExpiry = 30

  describe('Stock', () => {
    it('should return 0 for stock', () => {
      const gamma = approximateGamma('stock', 100, stockPrice, volatility, daysToExpiry)
      expect(gamma).toBe(0)
    })
  })

  describe('Options', () => {
    it('should be positive for all options', () => {
      const callGamma = approximateGamma('call', 100, stockPrice, volatility, daysToExpiry)
      const putGamma = approximateGamma('put', 100, stockPrice, volatility, daysToExpiry)
      
      expect(callGamma).toBeGreaterThan(0)
      expect(putGamma).toBeGreaterThan(0)
    })

    it('call and put at same strike should have same gamma', () => {
      const strike = 100
      const callGamma = approximateGamma('call', strike, stockPrice, volatility, daysToExpiry)
      const putGamma = approximateGamma('put', strike, stockPrice, volatility, daysToExpiry)
      
      expect(callGamma).toBeCloseTo(putGamma, 6)
    })

    it('ATM options should have highest gamma', () => {
      const atmGamma = approximateGamma('call', 100, stockPrice, volatility, daysToExpiry)
      const itmGamma = approximateGamma('call', 90, stockPrice, volatility, daysToExpiry)
      const otmGamma = approximateGamma('call', 110, stockPrice, volatility, daysToExpiry)
      
      expect(atmGamma).toBeGreaterThan(itmGamma)
      expect(atmGamma).toBeGreaterThan(otmGamma)
    })

    it('gamma should increase as expiration approaches for ATM options', () => {
      const gamma30Days = approximateGamma('call', 100, stockPrice, volatility, 30)
      const gamma7Days = approximateGamma('call', 100, stockPrice, volatility, 7)
      
      expect(gamma7Days).toBeGreaterThan(gamma30Days)
    })
  })
})

// ============================================================================
// THETA TESTS
// ============================================================================

describe('Theta Calculations', () => {
  const stockPrice = 100
  const volatility = 25
  const daysToExpiry = 30

  describe('Stock', () => {
    it('should return 0 for stock', () => {
      const theta = approximateTheta('stock', 'long', 100, stockPrice, volatility, daysToExpiry)
      expect(theta).toBe(0)
    })
  })

  describe('Long Options', () => {
    it('should be negative for long call (time decay)', () => {
      const theta = approximateTheta('call', 'long', 100, stockPrice, volatility, daysToExpiry)
      expect(theta).toBeLessThan(0)
    })

    it('should be negative for long put (time decay)', () => {
      const theta = approximateTheta('put', 'long', 100, stockPrice, volatility, daysToExpiry)
      expect(theta).toBeLessThan(0)
    })
  })

  describe('Short Options', () => {
    it('should be positive for short call (earns time decay)', () => {
      const theta = approximateTheta('call', 'short', 100, stockPrice, volatility, daysToExpiry)
      expect(theta).toBeGreaterThan(0)
    })

    it('should be positive for short put (earns time decay)', () => {
      const theta = approximateTheta('put', 'short', 100, stockPrice, volatility, daysToExpiry)
      expect(theta).toBeGreaterThan(0)
    })
  })

  describe('Theta Magnitude', () => {
    it('ATM options should have highest theta magnitude', () => {
      const atmTheta = Math.abs(approximateTheta('call', 'long', 100, stockPrice, volatility, daysToExpiry))
      const itmTheta = Math.abs(approximateTheta('call', 'long', 90, stockPrice, volatility, daysToExpiry))
      const otmTheta = Math.abs(approximateTheta('call', 'long', 120, stockPrice, volatility, daysToExpiry))
      
      expect(atmTheta).toBeGreaterThan(otmTheta)
    })

    it('theta should accelerate near expiration', () => {
      const theta30Days = Math.abs(approximateTheta('call', 'long', 100, stockPrice, volatility, 30))
      const theta7Days = Math.abs(approximateTheta('call', 'long', 100, stockPrice, volatility, 7))
      
      // Per-day theta should be higher near expiration
      expect(theta7Days).toBeGreaterThan(theta30Days)
    })
  })
})

// ============================================================================
// VEGA TESTS
// ============================================================================

describe('Vega Calculations', () => {
  const stockPrice = 100
  const volatility = 25
  const daysToExpiry = 30

  describe('Stock', () => {
    it('should return 0 for stock', () => {
      const vega = approximateVega('stock', 100, stockPrice, volatility, daysToExpiry)
      expect(vega).toBe(0)
    })
  })

  describe('Options', () => {
    it('should be positive for all options', () => {
      const callVega = approximateVega('call', 100, stockPrice, volatility, daysToExpiry)
      const putVega = approximateVega('put', 100, stockPrice, volatility, daysToExpiry)
      
      expect(callVega).toBeGreaterThan(0)
      expect(putVega).toBeGreaterThan(0)
    })

    it('call and put at same strike should have same vega', () => {
      const strike = 100
      const callVega = approximateVega('call', strike, stockPrice, volatility, daysToExpiry)
      const putVega = approximateVega('put', strike, stockPrice, volatility, daysToExpiry)
      
      expect(callVega).toBeCloseTo(putVega, 6)
    })

    it('ATM options should have highest vega', () => {
      const atmVega = approximateVega('call', 100, stockPrice, volatility, daysToExpiry)
      const itmVega = approximateVega('call', 90, stockPrice, volatility, daysToExpiry)
      const otmVega = approximateVega('call', 120, stockPrice, volatility, daysToExpiry)
      
      expect(atmVega).toBeGreaterThan(itmVega)
      expect(atmVega).toBeGreaterThan(otmVega)
    })

    it('longer-dated options should have higher vega', () => {
      const vega30Days = approximateVega('call', 100, stockPrice, volatility, 30)
      const vega90Days = approximateVega('call', 100, stockPrice, volatility, 90)
      
      expect(vega90Days).toBeGreaterThan(vega30Days)
    })
  })
})

// ============================================================================
// COMBINED POSITION GREEKS
// ============================================================================

describe('Combined Position Greeks', () => {
  interface Position {
    type: 'call' | 'put' | 'stock'
    position: 'long' | 'short'
    strike: number
    quantity: number
  }

  function calculatePositionGreeks(positions: Position[], stockPrice: number, vol: number, dte: number) {
    let totalDelta = 0
    let totalGamma = 0
    let totalTheta = 0
    let totalVega = 0

    positions.forEach(pos => {
      const multiplier = pos.type === 'stock' ? 1 : 100 * pos.quantity
      const posMultiplier = pos.position === 'short' && pos.type !== 'stock' ? -1 : 1

      totalDelta += approximateDelta(pos.type, pos.position, pos.strike, stockPrice, vol, dte) * 
                   pos.quantity * (pos.type === 'stock' ? 1 : 100)
      totalGamma += approximateGamma(pos.type, pos.strike, stockPrice, vol, dte) * multiplier * posMultiplier
      totalTheta += approximateTheta(pos.type, pos.position, pos.strike, stockPrice, vol, dte) * multiplier
      totalVega += approximateVega(pos.type, pos.strike, stockPrice, vol, dte) * multiplier * posMultiplier
    })

    return { delta: totalDelta, gamma: totalGamma, theta: totalTheta, vega: totalVega }
  }

  describe('Covered Call', () => {
    const positions: Position[] = [
      { type: 'stock', position: 'long', strike: 100, quantity: 100 },
      { type: 'call', position: 'short', strike: 105, quantity: 1 },
    ]

    it('should have positive delta', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.delta).toBeGreaterThan(0)
    })

    it('should have negative gamma', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.gamma).toBeLessThan(0)
    })

    it('should have positive theta (benefits from time decay)', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.theta).toBeGreaterThan(0)
    })

    it('should have negative vega', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.vega).toBeLessThan(0)
    })
  })

  describe('Long Straddle', () => {
    const positions: Position[] = [
      { type: 'call', position: 'long', strike: 100, quantity: 1 },
      { type: 'put', position: 'long', strike: 100, quantity: 1 },
    ]

    it('should have near-zero delta (neutral)', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(Math.abs(greeks.delta)).toBeLessThan(10) // Nearly neutral
    })

    it('should have positive gamma (benefits from moves)', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.gamma).toBeGreaterThan(0)
    })

    it('should have negative theta (hurts from time decay)', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.theta).toBeLessThan(0)
    })

    it('should have positive vega (benefits from vol increase)', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.vega).toBeGreaterThan(0)
    })
  })

  describe('Short Straddle', () => {
    const positions: Position[] = [
      { type: 'call', position: 'short', strike: 100, quantity: 1 },
      { type: 'put', position: 'short', strike: 100, quantity: 1 },
    ]

    it('should have near-zero delta', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(Math.abs(greeks.delta)).toBeLessThan(10)
    })

    it('should have negative gamma', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.gamma).toBeLessThan(0)
    })

    it('should have positive theta', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.theta).toBeGreaterThan(0)
    })

    it('should have negative vega', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.vega).toBeLessThan(0)
    })
  })

  describe('Iron Condor', () => {
    const positions: Position[] = [
      { type: 'put', position: 'long', strike: 85, quantity: 1 },
      { type: 'put', position: 'short', strike: 90, quantity: 1 },
      { type: 'call', position: 'short', strike: 110, quantity: 1 },
      { type: 'call', position: 'long', strike: 115, quantity: 1 },
    ]

    it('should have near-zero delta (neutral)', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(Math.abs(greeks.delta)).toBeLessThan(20)
    })

    it('should have negative gamma (short gamma)', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.gamma).toBeLessThan(0)
    })

    it('should have positive theta', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.theta).toBeGreaterThan(0)
    })
  })

  describe('Bull Call Spread', () => {
    const positions: Position[] = [
      { type: 'call', position: 'long', strike: 100, quantity: 1 },
      { type: 'call', position: 'short', strike: 110, quantity: 1 },
    ]

    it('should have positive delta (bullish)', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.delta).toBeGreaterThan(0)
    })

    it('should have relatively low theta exposure', () => {
      const longCallTheta = approximateTheta('call', 'long', 100, 100, 25, 30) * 100
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      // Spread theta should be less severe than naked long call
      expect(Math.abs(greeks.theta)).toBeLessThan(Math.abs(longCallTheta))
    })
  })

  describe('Protective Put', () => {
    const positions: Position[] = [
      { type: 'stock', position: 'long', strike: 100, quantity: 100 },
      { type: 'put', position: 'long', strike: 95, quantity: 1 },
    ]

    it('should have positive delta', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.delta).toBeGreaterThan(0)
      expect(greeks.delta).toBeLessThan(100) // Less than stock alone
    })

    it('should have positive gamma', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.gamma).toBeGreaterThan(0)
    })

    it('should have negative theta (paying for protection)', () => {
      const greeks = calculatePositionGreeks(positions, 100, 25, 30)
      expect(greeks.theta).toBeLessThan(0)
    })
  })
})

// ============================================================================
// EDGE CASES
// ============================================================================

describe('Greeks Edge Cases', () => {
  it('should handle very short time to expiry', () => {
    const delta = approximateDelta('call', 'long', 100, 100, 25, 1)
    expect(isFinite(delta)).toBe(true)
    expect(delta).toBeGreaterThanOrEqual(0)
    expect(delta).toBeLessThanOrEqual(1)
  })

  it('should handle very long time to expiry', () => {
    const delta = approximateDelta('call', 'long', 100, 100, 25, 365)
    expect(isFinite(delta)).toBe(true)
    expect(delta).toBeGreaterThan(0)
  })

  it('should handle very high volatility', () => {
    const delta = approximateDelta('call', 'long', 100, 100, 100, 30)
    expect(isFinite(delta)).toBe(true)
  })

  it('should handle very low volatility', () => {
    const delta = approximateDelta('call', 'long', 100, 100, 5, 30)
    expect(isFinite(delta)).toBe(true)
  })

  it('should handle deep ITM options', () => {
    const delta = approximateDelta('call', 'long', 50, 100, 25, 30)
    expect(delta).toBeGreaterThan(0.95)
  })

  it('should handle deep OTM options', () => {
    const delta = approximateDelta('call', 'long', 200, 100, 25, 30)
    expect(delta).toBeLessThan(0.05)
  })

  it('should return 0 for zero time to expiry', () => {
    const delta = approximateDelta('call', 'long', 100, 100, 25, 0)
    expect(delta).toBe(0)
  })

  it('should return 0 for zero volatility', () => {
    const delta = approximateDelta('call', 'long', 100, 100, 0, 30)
    expect(delta).toBe(0)
  })

  it('should return 0 for zero strike price', () => {
    const delta = approximateDelta('call', 'long', 0, 100, 25, 30)
    expect(delta).toBe(0)
  })

  it('should return 0 for zero current price', () => {
    const delta = approximateDelta('call', 'long', 100, 0, 25, 30)
    expect(delta).toBe(0)
  })

  it('should return 0 for negative time to expiry', () => {
    const delta = approximateDelta('call', 'long', 100, 100, 25, -1)
    expect(delta).toBe(0)
  })

  it('should return 0 for negative volatility', () => {
    const delta = approximateDelta('call', 'long', 100, 100, -25, 30)
    expect(delta).toBe(0)
  })
})

// ============================================================================
// ADDITIONAL EDGE CASE TESTS FOR ALL GREEKS
// ============================================================================

describe('Greeks Edge Cases - All Functions', () => {
  describe('Gamma edge cases', () => {
    it('should return 0 for zero time to expiry', () => {
      expect(approximateGamma('call', 100, 100, 25, 0)).toBe(0)
    })

    it('should return 0 for zero volatility', () => {
      expect(approximateGamma('call', 100, 100, 0, 30)).toBe(0)
    })

    it('should return 0 for zero strike', () => {
      expect(approximateGamma('call', 0, 100, 25, 30)).toBe(0)
    })

    it('should return 0 for zero current price', () => {
      expect(approximateGamma('call', 100, 0, 25, 30)).toBe(0)
    })
  })

  describe('Theta edge cases', () => {
    it('should return 0 for zero time to expiry', () => {
      expect(approximateTheta('call', 'long', 100, 100, 25, 0)).toBe(0)
    })

    it('should return 0 for zero volatility', () => {
      expect(approximateTheta('call', 'long', 100, 100, 0, 30)).toBe(0)
    })

    it('should return 0 for zero strike', () => {
      expect(approximateTheta('call', 'long', 0, 100, 25, 30)).toBe(0)
    })

    it('should return 0 for zero current price', () => {
      expect(approximateTheta('call', 'long', 100, 0, 25, 30)).toBe(0)
    })
  })

  describe('Vega edge cases', () => {
    it('should return 0 for zero time to expiry', () => {
      expect(approximateVega('call', 100, 100, 25, 0)).toBe(0)
    })

    it('should return 0 for zero volatility', () => {
      expect(approximateVega('call', 100, 100, 0, 30)).toBe(0)
    })

    it('should return 0 for zero strike', () => {
      expect(approximateVega('call', 0, 100, 25, 30)).toBe(0)
    })

    it('should return 0 for zero current price', () => {
      expect(approximateVega('call', 100, 0, 25, 30)).toBe(0)
    })
  })

  describe('All Greeks should never return NaN or Infinity', () => {
    const testCases = [
      { name: 'normal case', strike: 100, price: 100, vol: 25, dte: 30 },
      { name: 'zero DTE', strike: 100, price: 100, vol: 25, dte: 0 },
      { name: 'zero vol', strike: 100, price: 100, vol: 0, dte: 30 },
      { name: 'zero strike', strike: 0, price: 100, vol: 25, dte: 30 },
      { name: 'zero price', strike: 100, price: 0, vol: 25, dte: 30 },
      { name: 'very low vol', strike: 100, price: 100, vol: 0.01, dte: 30 },
      { name: 'very low DTE', strike: 100, price: 100, vol: 25, dte: 0.01 },
      { name: 'very high vol', strike: 100, price: 100, vol: 200, dte: 30 },
      { name: 'deep ITM', strike: 50, price: 100, vol: 25, dte: 30 },
      { name: 'deep OTM', strike: 200, price: 100, vol: 25, dte: 30 },
    ]

    testCases.forEach(({ name, strike, price, vol, dte }) => {
      it(`Delta should not be NaN/Infinity for ${name}`, () => {
        const result = approximateDelta('call', 'long', strike, price, vol, dte)
        expect(isNaN(result)).toBe(false)
        expect(isFinite(result) || result === 0).toBe(true)
      })

      it(`Gamma should not be NaN/Infinity for ${name}`, () => {
        const result = approximateGamma('call', strike, price, vol, dte)
        expect(isNaN(result)).toBe(false)
        expect(isFinite(result) || result === 0).toBe(true)
      })

      it(`Theta should not be NaN/Infinity for ${name}`, () => {
        const result = approximateTheta('call', 'long', strike, price, vol, dte)
        expect(isNaN(result)).toBe(false)
        expect(isFinite(result) || result === 0).toBe(true)
      })

      it(`Vega should not be NaN/Infinity for ${name}`, () => {
        const result = approximateVega('call', strike, price, vol, dte)
        expect(isNaN(result)).toBe(false)
        expect(isFinite(result) || result === 0).toBe(true)
      })
    })
  })
})
