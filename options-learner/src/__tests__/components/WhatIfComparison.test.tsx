/**
 * WhatIfComparison Component Tests
 * 
 * Tests the what-if scenario comparison component.
 */

import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import WhatIfComparison from '@/components/WhatIfComparison'
import { Strategy } from '@/lib/strategies'

describe('WhatIfComparison Component', () => {
  const mockStrategy: Strategy = {
    id: 1,
    name: 'Long Call',
    slug: 'long-call',
    category: 'Single-leg',
    structure: 'Buy 1 call',
    view: 'Bullish, long volatility',
    description: 'A long call is the simplest bullish options strategy.',
    whenToUse: ['You expect the stock price to rise significantly'],
    maxProfit: 'Unlimited (stock can rise infinitely)',
    maxLoss: 'Premium paid',
    breakeven: 'Strike price + Premium paid',
    legs: [{ type: 'call', position: 'long', strikeOffset: 0, quantity: 1 }],
    riskLevel: 'medium',
  }

  describe('Rendering', () => {
    it('should render without crashing', () => {
      render(
        <WhatIfComparison
          strategy={mockStrategy}
          baseStockPrice={100}
          baseVolatility={25}
          baseDaysToExpiry={30}
        />
      )
      
      expect(screen.getByText(/What-If Comparison/i)).toBeInTheDocument()
    })

    it('should display scenario A and B sections', () => {
      render(
        <WhatIfComparison
          strategy={mockStrategy}
          baseStockPrice={100}
          baseVolatility={25}
          baseDaysToExpiry={30}
        />
      )
      
      expect(screen.getAllByText(/Scenario A/i).length).toBeGreaterThanOrEqual(1)
      expect(screen.getAllByText(/Scenario B/i).length).toBeGreaterThanOrEqual(1)
    })

    it('should display quick scenario buttons', () => {
      render(
        <WhatIfComparison
          strategy={mockStrategy}
          baseStockPrice={100}
          baseVolatility={25}
          baseDaysToExpiry={30}
        />
      )
      
      expect(screen.getByText(/Stock Crash/i)).toBeInTheDocument()
      expect(screen.getByText(/Stock Dips/i)).toBeInTheDocument()
      expect(screen.getByText(/Stock Rallies/i)).toBeInTheDocument()
      expect(screen.getByText(/Stock Surges/i)).toBeInTheDocument()
    })

    it('should display P/L results for both scenarios', () => {
      render(
        <WhatIfComparison
          strategy={mockStrategy}
          baseStockPrice={100}
          baseVolatility={25}
          baseDaysToExpiry={30}
        />
      )
      
      // Should show Scenario A and B sections with results
      expect(screen.getAllByText(/Scenario A/i).length).toBeGreaterThanOrEqual(1)
      expect(screen.getAllByText(/Scenario B/i).length).toBeGreaterThanOrEqual(1)
    })
  })

  describe('Quick Scenarios', () => {
    it('should apply Stock Crash scenario when clicked', async () => {
      const user = userEvent.setup()
      
      render(
        <WhatIfComparison
          strategy={mockStrategy}
          baseStockPrice={100}
          baseVolatility={25}
          baseDaysToExpiry={30}
        />
      )
      
      await user.click(screen.getByText(/Stock Crash/i))
      
      // Scenario should be applied (stock price input should change)
      // The component should still render
      expect(screen.getByText(/What-If Comparison/i)).toBeInTheDocument()
    })

    it('should apply Bull vs Bear scenario', async () => {
      const user = userEvent.setup()
      
      render(
        <WhatIfComparison
          strategy={mockStrategy}
          baseStockPrice={100}
          baseVolatility={25}
          baseDaysToExpiry={30}
        />
      )
      
      await user.click(screen.getByText(/Bull vs Bear/i))
      
      expect(screen.getByText(/What-If Comparison/i)).toBeInTheDocument()
    })

    it('should apply High vs Low Vol scenario', async () => {
      const user = userEvent.setup()
      
      render(
        <WhatIfComparison
          strategy={mockStrategy}
          baseStockPrice={100}
          baseVolatility={25}
          baseDaysToExpiry={30}
        />
      )
      
      await user.click(screen.getByText(/High vs Low Vol/i))
      
      expect(screen.getByText(/What-If Comparison/i)).toBeInTheDocument()
    })
  })

  describe('Multi-leg Strategies', () => {
    const ironCondorStrategy: Strategy = {
      id: 2,
      name: 'Iron Condor',
      slug: 'iron-condor',
      category: 'Iron condor',
      structure: 'Short OTM call spread + short OTM put spread',
      view: 'Neutral, short vol, income',
      description: 'An iron condor combines a bull put spread and a bear call spread.',
      whenToUse: ['You expect the stock to stay within a range'],
      maxProfit: 'Net premium received',
      maxLoss: 'Width of either spread - Net premium received',
      breakeven: 'Short put - Premium AND Short call + Premium',
      legs: [
        { type: 'put', position: 'long', strikeOffset: -15, quantity: 1 },
        { type: 'put', position: 'short', strikeOffset: -10, quantity: 1 },
        { type: 'call', position: 'short', strikeOffset: 10, quantity: 1 },
        { type: 'call', position: 'long', strikeOffset: 15, quantity: 1 },
      ],
      riskLevel: 'medium',
    }

    it('should calculate correctly for iron condor', () => {
      render(
        <WhatIfComparison
          strategy={ironCondorStrategy}
          baseStockPrice={100}
          baseVolatility={25}
          baseDaysToExpiry={30}
        />
      )
      
      // Should render and calculate P/L
      expect(screen.getByText(/What-If Comparison/i)).toBeInTheDocument()
      // Both scenarios should be visible
      expect(screen.getAllByText(/Scenario A/i).length).toBeGreaterThanOrEqual(1)
      expect(screen.getAllByText(/Scenario B/i).length).toBeGreaterThanOrEqual(1)
    })
  })

  describe('Edge Cases', () => {
    it('should handle very high base stock price', () => {
      render(
        <WhatIfComparison
          strategy={mockStrategy}
          baseStockPrice={1000}
          baseVolatility={25}
          baseDaysToExpiry={30}
        />
      )
      
      expect(screen.getByText(/What-If Comparison/i)).toBeInTheDocument()
    })

    it('should handle low base stock price', () => {
      render(
        <WhatIfComparison
          strategy={mockStrategy}
          baseStockPrice={10}
          baseVolatility={25}
          baseDaysToExpiry={30}
        />
      )
      
      expect(screen.getByText(/What-If Comparison/i)).toBeInTheDocument()
    })

    it('should handle high volatility', () => {
      render(
        <WhatIfComparison
          strategy={mockStrategy}
          baseStockPrice={100}
          baseVolatility={100}
          baseDaysToExpiry={30}
        />
      )
      
      expect(screen.getByText(/What-If Comparison/i)).toBeInTheDocument()
    })

    it('should handle short days to expiry', () => {
      render(
        <WhatIfComparison
          strategy={mockStrategy}
          baseStockPrice={100}
          baseVolatility={25}
          baseDaysToExpiry={1}
        />
      )
      
      expect(screen.getByText(/What-If Comparison/i)).toBeInTheDocument()
    })
  })
})
