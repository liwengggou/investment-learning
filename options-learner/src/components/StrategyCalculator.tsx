"use client";

import { useState, useMemo, useCallback } from "react";
import { Strategy } from "@/lib/strategies";
import {
  generatePayoffCurve,
  calculateMetrics,
  formatCurrency,
  estimatePremium,
  OptionInput,
} from "@/lib/payoff";
import PayoffChart from "./PayoffChart";
import ScenarioExplorer from "./ScenarioExplorer";
import GreeksDisplay from "./GreeksDisplay";
import WhatIfComparison from "./WhatIfComparison";
import PayoffExplainer from "./PayoffExplainer";

interface StrategyCalculatorProps {
  strategy: Strategy;
}

type ActiveTab = "chart" | "scenario" | "greeks" | "compare";

export default function StrategyCalculator({
  strategy,
}: StrategyCalculatorProps) {
  const [stockPrice, setStockPrice] = useState(100);
  const [volatility, setVolatility] = useState(25);
  const [daysToExpiry, setDaysToExpiry] = useState(30);
  const [strikeOffsets, setStrikeOffsets] = useState<{ [key: string]: number }>(
    () => {
      const offsets: { [key: string]: number } = {};
      strategy.legs.forEach((leg, index) => {
        offsets[`leg-${index}`] = leg.strikeOffset;
      });
      return offsets;
    }
  );

  // Calculate premiums based on inputs
  const premiums = useMemo(() => {
    const prems: { [key: string]: number } = {};
    strategy.legs.forEach((leg, index) => {
      const strike = stockPrice + (strikeOffsets[`leg-${index}`] || leg.strikeOffset);
      const basePremium = estimatePremium(leg, stockPrice, strike);
      // Adjust for volatility and time
      const volAdjustment = volatility / 25;
      const timeAdjustment = Math.sqrt(daysToExpiry / 30);
      prems[`leg-${index}`] = Math.round(basePremium * volAdjustment * timeAdjustment * 100) / 100;
    });
    return prems;
  }, [strategy.legs, stockPrice, volatility, daysToExpiry, strikeOffsets]);

  // Convert legs to options with current inputs
  const options: OptionInput[] = useMemo(() => {
    return strategy.legs.map((leg, index) => {
      const offset = strikeOffsets[`leg-${index}`] ?? leg.strikeOffset;
      const strike = stockPrice + offset;
      return {
        type: leg.type,
        position: leg.position,
        strike: strike,
        premium: premiums[`leg-${index}`] || 0,
        quantity: leg.quantity,
      };
    });
  }, [strategy.legs, stockPrice, premiums, strikeOffsets]);

  // Generate payoff curve
  const payoffData = useMemo(() => {
    return generatePayoffCurve(options, stockPrice, 40);
  }, [options, stockPrice]);

  // Calculate metrics
  const metrics = useMemo(() => {
    return calculateMetrics(options, stockPrice);
  }, [options, stockPrice]);

  const handleStrikeChange = useCallback((key: string, value: number) => {
    setStrikeOffsets((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetToDefault = useCallback(() => {
    const offsets: { [key: string]: number } = {};
    strategy.legs.forEach((leg, index) => {
      offsets[`leg-${index}`] = leg.strikeOffset;
    });
    setStrikeOffsets(offsets);
    setStockPrice(100);
    setVolatility(25);
    setDaysToExpiry(30);
  }, [strategy.legs]);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Row: Parameters + Position Legs + Key Metrics */}
      <div className="bg-white rounded-lg p-3 sm:p-4 border border-[#e9e9e7]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-[#9b9a97] uppercase tracking-wide">
            Setup Your Position
          </h3>
          <button
            onClick={resetToDefault}
            className="text-xs text-[#9b9a97] hover:text-[#37352f] transition-colors px-2 py-1 rounded hover:bg-[#f7f6f3]"
          >
            Reset
          </button>
        </div>

        {/* Compact inputs in a single row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 items-end">
          {/* Stock Price */}
          <div className="col-span-1">
            <label className="block text-[10px] sm:text-xs font-medium text-[#6b6b6b] mb-1">
              Stock Price
            </label>
            <div className="flex items-center gap-1 bg-[#f7f6f3] border border-[#e9e9e7] rounded px-2 py-1.5">
              <span className="text-[#9b9a97] text-xs">$</span>
              <input
                type="number"
                value={stockPrice}
                onChange={(e) => setStockPrice(Number(e.target.value))}
                className="w-full bg-transparent text-[#37352f] text-sm focus:outline-none"
                min="1"
                step="1"
              />
            </div>
          </div>

          {/* Volatility */}
          <div className="col-span-1">
            <label className="block text-[10px] sm:text-xs font-medium text-[#6b6b6b] mb-1">
              IV
            </label>
            <div className="flex items-center gap-1 bg-[#f7f6f3] border border-[#e9e9e7] rounded px-2 py-1.5">
              <input
                type="number"
                value={volatility}
                onChange={(e) => setVolatility(Number(e.target.value))}
                className="w-full bg-transparent text-[#37352f] text-sm focus:outline-none"
                min="5"
                max="100"
                step="1"
              />
              <span className="text-[#9b9a97] text-xs">%</span>
            </div>
          </div>

          {/* Days to Expiry */}
          <div className="col-span-1">
            <label className="block text-[10px] sm:text-xs font-medium text-[#6b6b6b] mb-1">
              DTE
            </label>
            <div className="flex items-center gap-1 bg-[#f7f6f3] border border-[#e9e9e7] rounded px-2 py-1.5">
              <input
                type="number"
                value={daysToExpiry}
                onChange={(e) => setDaysToExpiry(Number(e.target.value))}
                className="w-full bg-transparent text-[#37352f] text-sm focus:outline-none"
                min="1"
                max="365"
                step="1"
              />
              <span className="text-[#9b9a97] text-xs">d</span>
            </div>
          </div>

          {/* Position Legs - inline */}
          <div className="col-span-2 sm:col-span-4 lg:col-span-4">
            <label className="block text-[10px] sm:text-xs font-medium text-[#6b6b6b] mb-1">
              Position
            </label>
            <div className="flex flex-wrap gap-2">
              {strategy.legs.map((leg, index) => {
                const key = `leg-${index}`;
                const offset = strikeOffsets[key] ?? leg.strikeOffset;
                const strike = stockPrice + offset;
                const premium = premiums[key] || 0;

                return (
                  <div
                    key={index}
                    className="flex items-center gap-2 px-2 py-1.5 rounded border bg-[#f7f6f3] border-[#e9e9e7]"
                  >
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                      leg.position === "long" 
                        ? "bg-[#37352f] text-white" 
                        : "bg-[#f7f6f3] text-[#37352f] border border-[#e9e9e7]"
                    }`}>
                      {leg.position === "long" ? "BUY" : "SELL"}
                    </span>
                    <span className="text-xs text-[#37352f] font-medium">
                      {leg.quantity}x {leg.type.toUpperCase()}
                    </span>
                    {leg.type !== "stock" && (
                      <>
                        <span className="text-[#e9e9e7]">|</span>
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-[#9b9a97]">@</span>
                          <input
                            type="number"
                            value={strike}
                            onChange={(e) =>
                              handleStrikeChange(key, Number(e.target.value) - stockPrice)
                            }
                            className="w-14 bg-white border border-[#e9e9e7] rounded px-1.5 py-0.5 text-[#37352f] text-xs"
                            step="1"
                          />
                        </div>
                        <span className="text-xs text-[#6b6b6b]">
                          ${premium.toFixed(2)}
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Chart + Key Metrics side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Payoff Chart - Takes 2/3 */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#e9e9e7] shadow-sm overflow-hidden">
          <div className="px-4 pt-4 pb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#9b9a97] uppercase tracking-wide">
              P/L at Expiration
            </h3>
            {/* Quick price adjustment */}
            <div className="flex items-center gap-2">
              <input
                type="range"
                value={stockPrice}
                onChange={(e) => setStockPrice(Number(e.target.value))}
                className="w-24 sm:w-32"
                min="10"
                max="500"
                step="1"
              />
              <span className="text-xs text-[#6b6b6b]">${stockPrice}</span>
            </div>
          </div>
          <PayoffChart
            data={payoffData}
            currentPrice={stockPrice}
            breakevens={metrics.breakevens}
          />
        </div>

        {/* Key Metrics - Takes 1/3 */}
        <div className="space-y-3">
          {/* Metrics Grid */}
          <div className="bg-white rounded-xl p-4 border border-[#e9e9e7] shadow-sm">
            <h3 className="text-xs font-semibold text-[#9b9a97] uppercase tracking-wide mb-3">
              Key Metrics
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {/* Max Profit */}
              <div className="bg-[#f7f6f3] rounded-lg p-2.5 border border-[#e9e9e7]">
                <p className="text-[10px] text-[#9b9a97] font-medium mb-0.5">📈 Max Profit</p>
                <p className="text-base sm:text-lg font-bold text-[#37352f]">
                  {metrics.maxProfit === Infinity ? "Unlimited" : formatCurrency(metrics.maxProfit)}
                </p>
              </div>

              {/* Max Loss */}
              <div className="bg-[#f7f6f3] rounded-lg p-2.5 border border-[#e9e9e7]">
                <p className="text-[10px] text-[#9b9a97] font-medium mb-0.5">📉 Max Loss</p>
                <p className="text-base sm:text-lg font-bold text-[#37352f]">
                  {metrics.maxLoss === -Infinity ? "Unlimited" : formatCurrency(metrics.maxLoss)}
                </p>
              </div>

              {/* Breakeven */}
              <div className="bg-[#f7f6f3] rounded-lg p-2.5 border border-[#e9e9e7]">
                <p className="text-[10px] text-[#9b9a97] font-medium mb-0.5">⚖️ Breakeven</p>
                <p className="text-sm font-bold text-[#37352f]">
                  {metrics.breakevens.length > 0
                    ? metrics.breakevens.map((be) => `$${be}`).join(", ")
                    : "N/A"}
                </p>
              </div>

              {/* Net Premium */}
              <div className="bg-[#f7f6f3] rounded-lg p-2.5 border border-[#e9e9e7]">
                <p className="text-[10px] text-[#9b9a97] font-medium mb-0.5">
                  {metrics.netPremium >= 0 ? "💰 Credit" : "💸 Debit"}
                </p>
                <p className="text-base sm:text-lg font-bold text-[#37352f]">
                  {metrics.netPremium >= 0 ? "+" : ""}{formatCurrency(Math.abs(metrics.netPremium))}
                </p>
              </div>
            </div>
          </div>

          {/* Risk Warning */}
          {strategy.riskLevel === "very-high" && (
            <div className="bg-[#f7f6f3] border border-[#e9e9e7] rounded-xl p-3 flex items-start gap-2">
              <div className="w-6 h-6 rounded-full bg-[#37352f] flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs">⚠️</span>
              </div>
              <div>
                <h4 className="font-semibold text-[#37352f] text-xs">🔴 High Risk Strategy</h4>
                <p className="text-[10px] text-[#6b6b6b] mt-0.5">
                  Unlimited loss potential. For experienced traders only.
                </p>
              </div>
            </div>
          )}

          {/* Quick Scenario Preview */}
          <div className="bg-white rounded-xl p-4 border border-[#e9e9e7] shadow-sm">
            <h3 className="text-xs font-semibold text-[#9b9a97] uppercase tracking-wide mb-2">
              Quick Scenarios
            </h3>
            <div className="space-y-1.5">
              {[
                { label: "Stock +10%", price: Math.round(stockPrice * 1.1) },
                { label: "Stock -10%", price: Math.round(stockPrice * 0.9) },
                { label: "At Strike", price: options[0]?.strike || stockPrice },
              ].map((scenario, i) => {
                // Find closest price in payoff data (uses stockPrice and profit properties)
                const closestData = payoffData.reduce((prev, curr) => 
                  Math.abs(curr.stockPrice - scenario.price) < Math.abs(prev.stockPrice - scenario.price) ? curr : prev
                , payoffData[0]);
                const pl = closestData?.profit ?? 0;
                return (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="text-[#6b6b6b]">{scenario.label} (${scenario.price})</span>
                    <span className="font-semibold text-[#37352f]">
                      {pl >= 0 ? "+" : ""}{formatCurrency(pl)} {pl >= 0 ? "📈" : "📉"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Learning Tools - Full width below */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#e9e9e7] to-transparent"></div>
          <h3 className="text-xs font-semibold text-[#9b9a97] uppercase tracking-wide">
            Learning Tools
          </h3>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#e9e9e7] to-transparent"></div>
        </div>
        
        {/* Two-column grid for learning tools on larger screens */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Step-by-Step Explanation */}
          <PayoffExplainer
            options={options}
            stockPrice={stockPrice}
            targetPrice={stockPrice}
          />

          {/* Scenario Explorer */}
          <ScenarioExplorer options={options} currentPrice={stockPrice} />

          {/* Greeks Display */}
          <GreeksDisplay
            options={options}
            currentPrice={stockPrice}
            volatility={volatility}
            daysToExpiry={daysToExpiry}
          />

          {/* What-If Comparison */}
          <WhatIfComparison
            strategy={strategy}
            baseStockPrice={stockPrice}
            baseVolatility={volatility}
            baseDaysToExpiry={daysToExpiry}
          />
        </div>
      </div>
    </div>
  );
}
