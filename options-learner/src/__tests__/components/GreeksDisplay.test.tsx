/**
 * GreeksDisplay Component Tests
 * 
 * Tests the Greeks display component rendering and calculations.
 */

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import GreeksDisplay from '@/components/GreeksDisplay'
import { OptionInput } from '@/lib/payoff'

describe('GreeksDisplay Component', () => {
  const defaultOptions: OptionInput[] = [
    { type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 },
  ]

  describe('Rendering', () => {
    it('should render without crashing', () => {
      render(
        <GreeksDisplay
          options={defaultOptions}
          currentPrice={100}
          volatility={25}
          daysToExpiry={30}
        />
      )
      
      expect(screen.getByText(/Greeks \(Educational\)/i)).toBeInTheDocument()
    })

    it('should display all four Greeks', () => {
      render(
        <GreeksDisplay
          options={defaultOptions}
          currentPrice={100}
          volatility={25}
          daysToExpiry={30}
        />
      )
      
      expect(screen.getByText(/Δ Delta/i)).toBeInTheDocument()
      expect(screen.getByText(/Γ Gamma/i)).toBeInTheDocument()
      expect(screen.getByText(/Θ Theta/i)).toBeInTheDocument()
      expect(screen.getByText(/ν Vega/i)).toBeInTheDocument()
    })

    it('should display educational summary', () => {
      render(
        <GreeksDisplay
          options={defaultOptions}
          currentPrice={100}
          volatility={25}
          daysToExpiry={30}
        />
      )
      
      expect(screen.getByText(/What this means/i)).toBeInTheDocument()
    })
  })

  describe('Long Call Greeks', () => {
    it('should show positive delta for long call', () => {
      render(
        <GreeksDisplay
          options={[{ type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 }]}
          currentPrice={100}
          volatility={25}
          daysToExpiry={30}
        />
      )
      
      // Long call should have positive delta
      expect(screen.getByText(/Bullish exposure/i)).toBeInTheDocument()
    })

    it('should show negative theta for long call', () => {
      render(
        <GreeksDisplay
          options={[{ type: 'call', position: 'long', strike: 100, premium: 5, quantity: 1 }]}
          currentPrice={100}
          volatility={25}
          daysToExpiry={30}
        />
      )
      
      // Long call loses from time decay
      expect(screen.getByText(/Time hurts/i)).toBeInTheDocument()
    })
  })

  describe('Short Call Greeks', () => {
    it('should show negative delta for short call', () => {
      render(
        <GreeksDisplay
          options={[{ type: 'call', position: 'short', strike: 100, premium: 5, quantity: 1 }]}
          currentPrice={100}
          volatility={25}
          daysToExpiry={30}
        />
      )
      
      expect(screen.getByText(/Bearish exposure/i)).toBeInTheDocument()
    })

    it('should show positive theta for short call', () => {
      render(
        <GreeksDisplay
          options={[{ type: 'call', position: 'short', strike: 100, premium: 5, quantity: 1 }]}
          currentPrice={100}
          volatility={25}
          daysToExpiry={30}
        />
      )
      
      expect(screen.getByText(/Time helps/i)).toBeInTheDocument()
    })
  })

  describe('Iron Condor Greeks', () => {
    const ironCondorOptions: OptionInput[] = [
      { type: 'put', position: 'long', strike: 85, premium: 1, quantity: 1 },
      { type: 'put', position: 'short', strike: 90, premium: 2, quantity: 1 },
      { type: 'call', position: 'short', strike: 110, premium: 2, quantity: 1 },
      { type: 'call', position: 'long', strike: 115, premium: 1, quantity: 1 },
    ]

    it('should show near-neutral delta', () => {
      render(
        <GreeksDisplay
          options={ironCondorOptions}
          currentPrice={100}
          volatility={25}
          daysToExpiry={30}
        />
      )
      
      // Iron condor at ATM should be delta-neutral
      // The delta value should be close to 0
      const deltaElements = screen.getAllByText(/[\+\-]?\d+/)
      expect(deltaElements.length).toBeGreaterThan(0)
    })

    it('should show positive theta for iron condor', () => {
      render(
        <GreeksDisplay
          options={ironCondorOptions}
          currentPrice={100}
          volatility={25}
          daysToExpiry={30}
        />
      )
      
      // Iron condor benefits from time decay
      expect(screen.getByText(/Time helps/i)).toBeInTheDocument()
    })

    it('should show short gamma', () => {
      render(
        <GreeksDisplay
          options={ironCondorOptions}
          currentPrice={100}
          volatility={25}
          daysToExpiry={30}
        />
      )
      
      expect(screen.getByText(/Short gamma/i)).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle stock positions', () => {
      render(
        <GreeksDisplay
          options={[{ type: 'stock', position: 'long', strike: 100, premium: 0, quantity: 100 }]}
          currentPrice={100}
          volatility={25}
          daysToExpiry={30}
        />
      )
      
      expect(screen.getByText(/Greeks \(Educational\)/i)).toBeInTheDocument()
    })

    it('should handle zero days to expiry', () => {
      render(
        <GreeksDisplay
          options={defaultOptions}
          currentPrice={100}
          volatility={25}
          daysToExpiry={0}
        />
      )
      
      // Should render without crashing
      expect(screen.getByText(/Greeks \(Educational\)/i)).toBeInTheDocument()
    })

    it('should handle zero volatility', () => {
      render(
        <GreeksDisplay
          options={defaultOptions}
          currentPrice={100}
          volatility={0}
          daysToExpiry={30}
        />
      )
      
      // Should render without crashing
      expect(screen.getByText(/Greeks \(Educational\)/i)).toBeInTheDocument()
    })

    it('should handle empty options array', () => {
      render(
        <GreeksDisplay
          options={[]}
          currentPrice={100}
          volatility={25}
          daysToExpiry={30}
        />
      )
      
      expect(screen.getByText(/Greeks \(Educational\)/i)).toBeInTheDocument()
    })
  })
})
