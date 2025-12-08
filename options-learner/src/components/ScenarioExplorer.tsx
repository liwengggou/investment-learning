"use client";

import { useState, useMemo } from "react";
import { OptionInput, calculateOptionPayoff, calculateStrategyPayoff } from "@/lib/payoff";

interface ScenarioExplorerProps {
  options: OptionInput[];
  currentPrice: number;
}

export default function ScenarioExplorer({
  options,
  currentPrice,
}: ScenarioExplorerProps) {
  const [targetPrice, setTargetPrice] = useState(currentPrice);
  const [showBreakdown, setShowBreakdown] = useState(true);

  // Calculate P/L at target price
  const totalPL = useMemo(() => {
    return calculateStrategyPayoff(options, targetPrice);
  }, [options, targetPrice]);

  // Calculate P/L breakdown by leg
  const legBreakdown = useMemo(() => {
    return options.map((opt, index) => {
      const pl = calculateOptionPayoff(opt, targetPrice);
      const label = `${opt.position === "long" ? "Long" : "Short"} ${opt.quantity}x ${opt.type.toUpperCase()} @ $${opt.strike}`;
      return {
        label,
        pl,
        type: opt.type,
        position: opt.position,
        strike: opt.strike,
        premium: opt.premium,
      };
    });
  }, [options, targetPrice]);

  // Price change percentage
  const priceChange = ((targetPrice - currentPrice) / currentPrice) * 100;

  // Quick scenario buttons
  const scenarios = [
    { label: "-20%", price: currentPrice * 0.8 },
    { label: "-10%", price: currentPrice * 0.9 },
    { label: "Current", price: currentPrice },
    { label: "+10%", price: currentPrice * 1.1 },
    { label: "+20%", price: currentPrice * 1.2 },
  ];

  return (
    <div className="bg-white rounded-xl border border-[#e9e9e7] p-4 shadow-sm">
      <h3 className="text-xs font-semibold text-[#9b9a97] uppercase tracking-wide mb-3">
        Scenario Explorer
      </h3>
      <p className="text-xs text-[#6b6b6b] mb-4">
        Enter a target stock price to see your P/L at expiration.
      </p>

      {/* Target Price Input */}
      <div className="mb-4">
        <label className="block text-xs text-[#9b9a97] mb-1.5">
          Target Stock Price at Expiration
        </label>
        <div className="flex items-center gap-2">
          <span className="text-[#9b9a97] text-sm">$</span>
          <input
            type="number"
            value={targetPrice}
            onChange={(e) => setTargetPrice(Number(e.target.value))}
            className="flex-1 bg-[#f7f6f3] border border-[#e9e9e7] rounded px-3 py-2 text-[#37352f] text-lg font-medium focus:outline-none focus:ring-2 focus:ring-[#37352f]/20"
            min="0"
            step="1"
          />
          <span className="text-sm font-medium text-[#37352f]">
            {priceChange >= 0 ? "+" : ""}{priceChange.toFixed(1)}%
          </span>
        </div>
        <input
          type="range"
          value={targetPrice}
          onChange={(e) => setTargetPrice(Number(e.target.value))}
          className="w-full mt-2"
          min={Math.max(0, currentPrice * 0.5)}
          max={currentPrice * 1.5}
          step="1"
        />
      </div>

      {/* Quick Scenario Buttons */}
      <div className="flex flex-wrap gap-2 mb-4">
        {scenarios.map((scenario) => (
          <button
            key={scenario.label}
            onClick={() => setTargetPrice(Math.round(scenario.price))}
            className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
              Math.abs(targetPrice - scenario.price) < 1
                ? "bg-[#37352f] text-white border-[#37352f]"
                : "bg-white text-[#6b6b6b] border-[#e9e9e7] hover:bg-[#f7f6f3]"
            }`}
          >
            {scenario.label}
          </button>
        ))}
      </div>

      {/* Result Display */}
      <div className="rounded-lg p-4 mb-4 border bg-[#f7f6f3] border-[#e9e9e7]">
        <div className="text-center">
          <p className="text-xs text-[#6b6b6b] mb-1">
            If stock closes at ${targetPrice.toFixed(0)}
          </p>
          <p className="text-3xl font-bold text-[#37352f]">
            {totalPL >= 0 ? "+" : ""}${totalPL.toFixed(0)}
          </p>
          <p className="text-sm font-medium text-[#6b6b6b]">
            {totalPL >= 0 ? "📈 Profit" : "📉 Loss"}
          </p>
        </div>
      </div>

      {/* P/L Breakdown Toggle */}
      <button
        onClick={() => setShowBreakdown(!showBreakdown)}
        className="flex items-center gap-2 text-sm text-[#6b6b6b] hover:text-[#37352f] transition-colors mb-3"
      >
        <span>{showBreakdown ? "▼" : "▶"}</span>
        <span>P/L Breakdown by Leg</span>
      </button>

      {/* P/L Breakdown */}
      {showBreakdown && (
        <div className="space-y-2">
          {legBreakdown.map((leg, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-2.5 rounded-lg text-sm bg-[#f7f6f3] border border-[#e9e9e7]"
            >
              <div className="flex items-center gap-2">
                <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                  leg.position === "long" ? "bg-[#37352f] text-white" : "bg-white text-[#37352f] border border-[#e9e9e7]"
                }`}>
                  {leg.position === "long" ? "BUY" : "SELL"}
                </span>
                <span className="text-[#37352f] text-xs">{leg.label}</span>
              </div>
              <span className="font-semibold text-[#37352f]">
                {leg.pl >= 0 ? "+" : ""}${leg.pl.toFixed(0)} {leg.pl >= 0 ? "📈" : "📉"}
              </span>
            </div>
          ))}
          <div className="flex items-center justify-between p-3 rounded-lg text-sm font-semibold border bg-[#37352f] text-white">
            <span>Total P/L</span>
            <span>{totalPL >= 0 ? "+" : ""}${totalPL.toFixed(0)} {totalPL >= 0 ? "📈" : "📉"}</span>
          </div>
        </div>
      )}
    </div>
  );
}
