"use client";

import { useState, useMemo } from "react";
import { Strategy } from "@/lib/strategies";
import { OptionInput, calculateStrategyPayoff, estimatePremium } from "@/lib/payoff";

interface WhatIfComparisonProps {
  strategy: Strategy;
  baseStockPrice: number;
  baseVolatility: number;
  baseDaysToExpiry: number;
}

interface Scenario {
  stockPrice: number;
  volatility: number;
  daysToExpiry: number;
}

export default function WhatIfComparison({
  strategy,
  baseStockPrice,
  baseVolatility,
  baseDaysToExpiry,
}: WhatIfComparisonProps) {
  const [scenarioA, setScenarioA] = useState<Scenario>({
    stockPrice: Math.round(baseStockPrice * 0.9),
    volatility: baseVolatility,
    daysToExpiry: baseDaysToExpiry,
  });
  
  const [scenarioB, setScenarioB] = useState<Scenario>({
    stockPrice: Math.round(baseStockPrice * 1.1),
    volatility: baseVolatility,
    daysToExpiry: baseDaysToExpiry,
  });

  const calculateScenarioPL = (scenario: Scenario, entryPrice: number): number => {
    const options: OptionInput[] = strategy.legs.map((leg, index) => {
      const strike = entryPrice + leg.strikeOffset;
      const volAdjustment = scenario.volatility / 25;
      const timeAdjustment = Math.sqrt(scenario.daysToExpiry / 30);
      const premium = estimatePremium(leg, entryPrice, strike) * volAdjustment * timeAdjustment;
      
      return {
        type: leg.type,
        position: leg.position,
        strike: strike,
        premium: premium,
        quantity: leg.quantity,
      };
    });
    
    return calculateStrategyPayoff(options, scenario.stockPrice);
  };

  const resultA = useMemo(() => calculateScenarioPL(scenarioA, baseStockPrice), [scenarioA, baseStockPrice, strategy]);
  const resultB = useMemo(() => calculateScenarioPL(scenarioB, baseStockPrice), [scenarioB, baseStockPrice, strategy]);

  const quickScenarios = [
    { name: "Crash (-20%)", a: { stockPrice: Math.round(baseStockPrice * 0.8) }, b: { stockPrice: Math.round(baseStockPrice * 0.8) } },
    { name: "Dip (-10%)", a: { stockPrice: Math.round(baseStockPrice * 0.9) }, b: { stockPrice: baseStockPrice } },
    { name: "Rally (+10%)", a: { stockPrice: baseStockPrice }, b: { stockPrice: Math.round(baseStockPrice * 1.1) } },
    { name: "Surge (+20%)", a: { stockPrice: Math.round(baseStockPrice * 1.2) }, b: { stockPrice: Math.round(baseStockPrice * 1.2) } },
    { name: "Bull vs Bear", a: { stockPrice: Math.round(baseStockPrice * 1.1) }, b: { stockPrice: Math.round(baseStockPrice * 0.9) } },
    { name: "High vs Low Vol", a: { stockPrice: baseStockPrice, volatility: 40 }, b: { stockPrice: baseStockPrice, volatility: 15 } },
  ];

  const applyQuickScenario = (scenario: typeof quickScenarios[0]) => {
    setScenarioA({ ...scenarioA, ...scenario.a });
    setScenarioB({ ...scenarioB, ...scenario.b });
  };

  return (
    <div className="bg-white rounded-xl border border-[#e9e9e7] p-4 shadow-sm">
      <h3 className="text-xs font-semibold text-[#9b9a97] uppercase tracking-wide mb-3">
        What-If Comparison
      </h3>
      <p className="text-xs text-[#6b6b6b] mb-4">
        Compare two scenarios side by side to understand how market conditions affect your strategy.
      </p>

      {/* Quick Scenario Buttons */}
      <div className="mb-4">
        <p className="text-xs text-[#9b9a97] mb-2">Quick scenarios:</p>
        <div className="flex flex-wrap gap-2">
          {quickScenarios.map((scenario, idx) => (
            <button
              key={idx}
              onClick={() => applyQuickScenario(scenario)}
              className="px-2 py-1 text-xs bg-[#f7f6f3] hover:bg-[#e9e9e7] border border-[#e9e9e7] rounded transition-colors"
            >
              {scenario.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Scenario A */}
        <div className="space-y-3">
          <div className="text-center font-medium text-[#37352f] text-sm bg-[#f7f6f3] border border-[#e9e9e7] py-1 rounded">
            Scenario A
          </div>
          
          <div>
            <label className="block text-xs text-[#9b9a97] mb-1">Stock Price</label>
            <div className="flex items-center gap-1">
              <span className="text-xs text-[#9b9a97]">$</span>
              <input
                type="number"
                value={scenarioA.stockPrice}
                onChange={(e) => setScenarioA({ ...scenarioA, stockPrice: Number(e.target.value) })}
                className="w-full bg-[#f7f6f3] border border-[#e9e9e7] rounded px-2 py-1 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#9b9a97] mb-1">Volatility</label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                value={scenarioA.volatility}
                onChange={(e) => setScenarioA({ ...scenarioA, volatility: Number(e.target.value) })}
                className="w-full bg-[#f7f6f3] border border-[#e9e9e7] rounded px-2 py-1 text-sm"
              />
              <span className="text-xs text-[#9b9a97]">%</span>
            </div>
          </div>

          <div className="rounded-lg p-3 text-center border bg-[#f7f6f3] border-[#e9e9e7]">
            <p className="text-2xl font-bold text-[#37352f]">
              {resultA >= 0 ? "+" : ""}${resultA.toFixed(0)} {resultA >= 0 ? "📈" : "📉"}
            </p>
            <p className="text-xs text-[#9b9a97]">
              {((scenarioA.stockPrice - baseStockPrice) / baseStockPrice * 100).toFixed(0)}% move
            </p>
          </div>
        </div>

        {/* Scenario B */}
        <div className="space-y-3">
          <div className="text-center font-medium text-[#37352f] text-sm bg-[#f7f6f3] border border-[#e9e9e7] py-1 rounded">
            Scenario B
          </div>
          
          <div>
            <label className="block text-xs text-[#9b9a97] mb-1">Stock Price</label>
            <div className="flex items-center gap-1">
              <span className="text-xs text-[#9b9a97]">$</span>
              <input
                type="number"
                value={scenarioB.stockPrice}
                onChange={(e) => setScenarioB({ ...scenarioB, stockPrice: Number(e.target.value) })}
                className="w-full bg-[#f7f6f3] border border-[#e9e9e7] rounded px-2 py-1 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#9b9a97] mb-1">Volatility</label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                value={scenarioB.volatility}
                onChange={(e) => setScenarioB({ ...scenarioB, volatility: Number(e.target.value) })}
                className="w-full bg-[#f7f6f3] border border-[#e9e9e7] rounded px-2 py-1 text-sm"
              />
              <span className="text-xs text-[#9b9a97]">%</span>
            </div>
          </div>

          <div className="rounded-lg p-3 text-center border bg-[#f7f6f3] border-[#e9e9e7]">
            <p className="text-2xl font-bold text-[#37352f]">
              {resultB >= 0 ? "+" : ""}${resultB.toFixed(0)} {resultB >= 0 ? "📈" : "📉"}
            </p>
            <p className="text-xs text-[#9b9a97]">
              {((scenarioB.stockPrice - baseStockPrice) / baseStockPrice * 100).toFixed(0)}% move
            </p>
          </div>
        </div>
      </div>

      {/* Comparison Summary */}
      <div className="mt-4 p-3 bg-[#f7f6f3] rounded-lg border border-[#e9e9e7]">
        <p className="text-xs text-[#6b6b6b]">
          <strong className="text-[#37352f]">📊 Comparison:</strong>{" "}
          {resultA > resultB ? (
            <>Scenario A is <span className="font-semibold text-[#37352f]">${(resultA - resultB).toFixed(0)} better</span></>
          ) : resultB > resultA ? (
            <>Scenario B is <span className="font-semibold text-[#37352f]">${(resultB - resultA).toFixed(0)} better</span></>
          ) : (
            <>Both scenarios result in the same P/L</>
          )}
        </p>
      </div>
    </div>
  );
}
