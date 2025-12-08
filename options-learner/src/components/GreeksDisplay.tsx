"use client";

import { useMemo, useState } from "react";
import { OptionInput } from "@/lib/payoff";

interface GreeksDisplayProps {
  options: OptionInput[];
  currentPrice: number;
  volatility: number;
  daysToExpiry: number;
}

// Simplified Black-Scholes approximations for educational purposes
// These functions are exported for testing
export function approximateDelta(
  type: "call" | "put" | "stock",
  position: "long" | "short",
  strike: number,
  currentPrice: number,
  volatility: number,
  daysToExpiry: number
): number {
  if (type === "stock") {
    return position === "long" ? 1 : -1;
  }

  const timeToExpiry = daysToExpiry / 365;
  const sigma = volatility / 100;
  
  // Edge case guards to prevent NaN/Infinity
  if (timeToExpiry <= 0 || sigma <= 0 || strike <= 0 || currentPrice <= 0) {
    return 0;
  }
  
  const d1 = (Math.log(currentPrice / strike) + (sigma * sigma / 2) * timeToExpiry) / (sigma * Math.sqrt(timeToExpiry));
  const nd1 = 0.5 * (1 + erf(d1 / Math.sqrt(2)));
  
  let delta = type === "call" ? nd1 : nd1 - 1;
  if (position === "short") delta = -delta;
  
  return delta;
}

export function approximateGamma(
  type: "call" | "put" | "stock",
  strike: number,
  currentPrice: number,
  volatility: number,
  daysToExpiry: number
): number {
  if (type === "stock") return 0;

  const timeToExpiry = daysToExpiry / 365;
  const sigma = volatility / 100;
  
  // Edge case guards to prevent NaN/Infinity
  if (timeToExpiry <= 0 || sigma <= 0 || strike <= 0 || currentPrice <= 0) {
    return 0;
  }
  
  const d1 = (Math.log(currentPrice / strike) + (sigma * sigma / 2) * timeToExpiry) / (sigma * Math.sqrt(timeToExpiry));
  const nprime = Math.exp(-d1 * d1 / 2) / Math.sqrt(2 * Math.PI);
  
  return nprime / (currentPrice * sigma * Math.sqrt(timeToExpiry));
}

export function approximateTheta(
  type: "call" | "put" | "stock",
  position: "long" | "short",
  strike: number,
  currentPrice: number,
  volatility: number,
  daysToExpiry: number
): number {
  if (type === "stock") return 0;

  const timeToExpiry = daysToExpiry / 365;
  const sigma = volatility / 100;
  
  // Edge case guards to prevent NaN/Infinity
  if (timeToExpiry <= 0 || sigma <= 0 || strike <= 0 || currentPrice <= 0) {
    return 0;
  }
  
  const d1 = (Math.log(currentPrice / strike) + (sigma * sigma / 2) * timeToExpiry) / (sigma * Math.sqrt(timeToExpiry));
  const nprime = Math.exp(-d1 * d1 / 2) / Math.sqrt(2 * Math.PI);
  
  // Simplified theta (per day)
  let theta = -(currentPrice * sigma * nprime) / (2 * Math.sqrt(timeToExpiry)) / 365;
  if (position === "short") theta = -theta;
  
  return theta;
}

export function approximateVega(
  type: "call" | "put" | "stock",
  strike: number,
  currentPrice: number,
  volatility: number,
  daysToExpiry: number
): number {
  if (type === "stock") return 0;

  const timeToExpiry = daysToExpiry / 365;
  const sigma = volatility / 100;
  
  // Edge case guards to prevent NaN/Infinity
  if (timeToExpiry <= 0 || sigma <= 0 || strike <= 0 || currentPrice <= 0) {
    return 0;
  }
  
  const d1 = (Math.log(currentPrice / strike) + (sigma * sigma / 2) * timeToExpiry) / (sigma * Math.sqrt(timeToExpiry));
  const nprime = Math.exp(-d1 * d1 / 2) / Math.sqrt(2 * Math.PI);
  
  // Vega per 1% change in volatility
  return currentPrice * Math.sqrt(timeToExpiry) * nprime / 100;
}

// Error function approximation (exported for testing)
export function erf(x: number): number {
  const a1 =  0.254829592;
  const a2 = -0.284496736;
  const a3 =  1.421413741;
  const a4 = -1.453152027;
  const a5 =  1.061405429;
  const p  =  0.3275911;

  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x);

  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

  return sign * y;
}

interface TooltipProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

function GreekTooltip({ title, description, children }: TooltipProps) {
  const [show, setShow] = useState(false);
  
  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        className="cursor-help"
      >
        {children}
      </div>
      {show && (
        <div className="absolute z-10 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-[#37352f] text-white text-xs rounded-lg shadow-lg">
          <p className="font-semibold mb-1">{title}</p>
          <p className="text-white/70">{description}</p>
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#37352f]"></div>
        </div>
      )}
    </div>
  );
}

export default function GreeksDisplay({
  options,
  currentPrice,
  volatility,
  daysToExpiry,
}: GreeksDisplayProps) {
  const greeks = useMemo(() => {
    let totalDelta = 0;
    let totalGamma = 0;
    let totalTheta = 0;
    let totalVega = 0;

    options.forEach((opt) => {
      const multiplier = opt.type === "stock" ? 1 : 100 * opt.quantity;
      const posMultiplier = opt.position === "short" && opt.type !== "stock" ? -1 : 1;

      totalDelta += approximateDelta(opt.type, opt.position, opt.strike, currentPrice, volatility, daysToExpiry) * opt.quantity * (opt.type === "stock" ? 1 : 100);
      totalGamma += approximateGamma(opt.type, opt.strike, currentPrice, volatility, daysToExpiry) * multiplier * posMultiplier;
      totalTheta += approximateTheta(opt.type, opt.position, opt.strike, currentPrice, volatility, daysToExpiry) * multiplier;
      totalVega += approximateVega(opt.type, opt.strike, currentPrice, volatility, daysToExpiry) * multiplier * posMultiplier;
    });

    return {
      delta: totalDelta,
      gamma: totalGamma,
      theta: totalTheta,
      vega: totalVega,
    };
  }, [options, currentPrice, volatility, daysToExpiry]);

  const greekDescriptions = {
    delta: "Delta measures how much the option price changes for a $1 move in the stock. A delta of 50 means the position gains/loses $50 for every $1 stock move.",
    gamma: "Gamma measures how much delta changes for a $1 stock move. Higher gamma means delta changes faster as the stock moves.",
    theta: "Theta measures daily time decay. A theta of -$10 means you lose $10 per day just from time passing (if long options).",
    vega: "Vega measures sensitivity to volatility changes. A vega of $20 means the position gains/loses $20 for each 1% change in implied volatility.",
  };

  return (
    <div className="bg-white rounded-xl border border-[#e9e9e7] p-4 shadow-sm">
      <h3 className="text-xs font-semibold text-[#9b9a97] uppercase tracking-wide mb-3">
        Greeks (Educational)
      </h3>
      <p className="text-xs text-[#6b6b6b] mb-4">
        Hover over each Greek to learn more about position sensitivities.
      </p>

      <div className="grid grid-cols-2 gap-3">
        {/* Delta */}
        <GreekTooltip title="Delta (Δ)" description={greekDescriptions.delta}>
          <div className="bg-[#f7f6f3] rounded-lg p-3 border border-[#e9e9e7]">
            <div className="flex items-center gap-1.5 text-[#9b9a97] mb-1">
              <span className="text-xs font-medium">Δ Delta</span>
              <span className="text-[10px] bg-[#e9e9e7] text-[#6b6b6b] px-1 rounded">?</span>
            </div>
            <p className="text-lg font-semibold text-[#37352f]">
              {greeks.delta >= 0 ? "+" : ""}{greeks.delta.toFixed(0)}
            </p>
            <p className="text-[10px] text-[#9b9a97]">
              {greeks.delta >= 0 ? "📈 Bullish" : "📉 Bearish"} exposure
            </p>
          </div>
        </GreekTooltip>

        {/* Gamma */}
        <GreekTooltip title="Gamma (Γ)" description={greekDescriptions.gamma}>
          <div className="bg-[#f7f6f3] rounded-lg p-3 border border-[#e9e9e7]">
            <div className="flex items-center gap-1.5 text-[#9b9a97] mb-1">
              <span className="text-xs font-medium">Γ Gamma</span>
              <span className="text-[10px] bg-[#e9e9e7] text-[#6b6b6b] px-1 rounded">?</span>
            </div>
            <p className="text-lg font-semibold text-[#37352f]">
              {greeks.gamma >= 0 ? "+" : ""}{greeks.gamma.toFixed(2)}
            </p>
            <p className="text-[10px] text-[#9b9a97]">
              {greeks.gamma >= 0 ? "📈 Long" : "📉 Short"} gamma
            </p>
          </div>
        </GreekTooltip>

        {/* Theta */}
        <GreekTooltip title="Theta (Θ)" description={greekDescriptions.theta}>
          <div className="bg-[#f7f6f3] rounded-lg p-3 border border-[#e9e9e7]">
            <div className="flex items-center gap-1.5 text-[#9b9a97] mb-1">
              <span className="text-xs font-medium">Θ Theta</span>
              <span className="text-[10px] bg-[#e9e9e7] text-[#6b6b6b] px-1 rounded">?</span>
            </div>
            <p className="text-lg font-semibold text-[#37352f]">
              {greeks.theta >= 0 ? "+" : ""}${greeks.theta.toFixed(0)}/day
            </p>
            <p className="text-[10px] text-[#9b9a97]">
              {greeks.theta >= 0 ? "✅ Time helps" : "⏳ Time hurts"}
            </p>
          </div>
        </GreekTooltip>

        {/* Vega */}
        <GreekTooltip title="Vega (ν)" description={greekDescriptions.vega}>
          <div className="bg-[#f7f6f3] rounded-lg p-3 border border-[#e9e9e7]">
            <div className="flex items-center gap-1.5 text-[#9b9a97] mb-1">
              <span className="text-xs font-medium">ν Vega</span>
              <span className="text-[10px] bg-[#e9e9e7] text-[#6b6b6b] px-1 rounded">?</span>
            </div>
            <p className="text-lg font-semibold text-[#37352f]">
              {greeks.vega >= 0 ? "+" : ""}${greeks.vega.toFixed(0)}/1%
            </p>
            <p className="text-[10px] text-[#9b9a97]">
              {greeks.vega >= 0 ? "📈 Long" : "📉 Short"} volatility
            </p>
          </div>
        </GreekTooltip>
      </div>

      {/* Educational Summary */}
      <div className="mt-4 p-3 bg-[#f7f6f3] border border-[#e9e9e7] rounded-lg">
        <p className="text-xs text-[#6b6b6b]">
          <strong>Summary:</strong>{" "}
          {greeks.delta > 0
            ? `Bullish (profit when stock rises). `
            : greeks.delta < 0
            ? `Bearish (profit when stock falls). `
            : `Delta-neutral. `}
          {greeks.theta < 0
            ? `Time decay costs ~$${Math.abs(greeks.theta).toFixed(0)}/day. `
            : greeks.theta > 0
            ? `Time decay benefits ~$${greeks.theta.toFixed(0)}/day. `
            : ``}
          {greeks.vega > 0
            ? `Benefits from rising volatility.`
            : greeks.vega < 0
            ? `Benefits from falling volatility.`
            : ``}
        </p>
      </div>
    </div>
  );
}
