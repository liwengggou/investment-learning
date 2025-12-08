/**
 * PayoffChart Component Tests
 * 
 * Tests the payoff chart component rendering and data handling.
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import PayoffChart from '@/components/PayoffChart'
import { PayoffPoint } from '@/lib/payoff'

// Mock Recharts since it requires canvas
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  ComposedChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="composed-chart">{children}</div>
  ),
  LineChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="line-chart">{children}</div>
  ),
  Line: () => <div data-testid="line" />,
  Area: () => <div data-testid="area" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  ReferenceLine: () => <div data-testid="reference-line" />,
}))

describe('PayoffChart Component', () => {
  const sampleData: PayoffPoint[] = [
    { stockPrice: 80, profit: -500 },
    { stockPrice: 90, profit: -500 },
    { stockPrice: 100, profit: -500 },
    { stockPrice: 105, profit: 0 },
    { stockPrice: 110, profit: 500 },
    { stockPrice: 120, profit: 1500 },
  ]

  describe('Rendering', () => {
    it('should render without crashing', () => {
      render(
        <PayoffChart
          data={sampleData}
          currentPrice={100}
          breakevens={[105]}
        />
      )
      
      expect(screen.getByTestId('responsive-container')).toBeInTheDocument()
    })

    it('should render composed chart', () => {
      render(
        <PayoffChart
          data={sampleData}
          currentPrice={100}
          breakevens={[105]}
        />
      )
      
      expect(screen.getByTestId('composed-chart')).toBeInTheDocument()
    })

    it('should render chart components', () => {
      render(
        <PayoffChart
          data={sampleData}
          currentPrice={100}
          breakevens={[105]}
        />
      )
      
      expect(screen.getByTestId('area')).toBeInTheDocument()
      expect(screen.getByTestId('x-axis')).toBeInTheDocument()
      expect(screen.getByTestId('y-axis')).toBeInTheDocument()
    })
  })

  describe('Data Handling', () => {
    it('should handle empty data array', () => {
      render(
        <PayoffChart
          data={[]}
          currentPrice={100}
          breakevens={[]}
        />
      )
      
      expect(screen.getByTestId('responsive-container')).toBeInTheDocument()
    })

    it('should handle single data point', () => {
      render(
        <PayoffChart
          data={[{ stockPrice: 100, profit: 0 }]}
          currentPrice={100}
          breakevens={[100]}
        />
      )
      
      expect(screen.getByTestId('responsive-container')).toBeInTheDocument()
    })

    it('should handle negative profits', () => {
      const negativeData: PayoffPoint[] = [
        { stockPrice: 80, profit: -2000 },
        { stockPrice: 100, profit: -1000 },
        { stockPrice: 120, profit: -500 },
      ]
      
      render(
        <PayoffChart
          data={negativeData}
          currentPrice={100}
          breakevens={[]}
        />
      )
      
      expect(screen.getByTestId('composed-chart')).toBeInTheDocument()
    })

    it('should handle multiple breakevens', () => {
      render(
        <PayoffChart
          data={sampleData}
          currentPrice={100}
          breakevens={[90, 110]}
        />
      )
      
      expect(screen.getByTestId('responsive-container')).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle very large profit values', () => {
      const largeData: PayoffPoint[] = [
        { stockPrice: 100, profit: -500 },
        { stockPrice: 200, profit: 100000 },
        { stockPrice: 300, profit: 200000 },
      ]
      
      render(
        <PayoffChart
          data={largeData}
          currentPrice={100}
          breakevens={[105]}
        />
      )
      
      expect(screen.getByTestId('composed-chart')).toBeInTheDocument()
    })

    it('should handle zero current price', () => {
      render(
        <PayoffChart
          data={sampleData}
          currentPrice={0}
          breakevens={[]}
        />
      )
      
      expect(screen.getByTestId('responsive-container')).toBeInTheDocument()
    })

    it('should handle decimal values', () => {
      const decimalData: PayoffPoint[] = [
        { stockPrice: 99.5, profit: -250.75 },
        { stockPrice: 100.25, profit: -125.50 },
        { stockPrice: 101.75, profit: 125.25 },
      ]
      
      render(
        <PayoffChart
          data={decimalData}
          currentPrice={100.5}
          breakevens={[100.875]}
        />
      )
      
      expect(screen.getByTestId('composed-chart')).toBeInTheDocument()
    })
  })
})
