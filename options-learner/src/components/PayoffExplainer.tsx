"use client";

import { useState, useMemo } from "react";
import { OptionInput, calculateOptionPayoff } from "@/lib/payoff";

interface PayoffExplainerProps {
  options: OptionInput[];
  stockPrice: number;
  targetPrice: number;
}

interface Step {
  title: string;
  explanation: string;
  formula: string;
  result: number;
  legIndex?: number;
}

export default function PayoffExplainer({
  options,
  stockPrice,
  targetPrice,
}: PayoffExplainerProps) {
  const [expanded, setExpanded] = useState(true);

  const steps = useMemo(() => {
    const allSteps: Step[] = [];

    options.forEach((opt, index) => {
      if (opt.type === "stock") {
        const priceDiff = targetPrice - opt.strike;
        const pl = opt.position === "long" ? priceDiff * opt.quantity : -priceDiff * opt.quantity;
        
        allSteps.push({
          title: `${opt.position === "long" ? "Long" : "Short"} ${opt.quantity} shares`,
          explanation: opt.position === "long"
            ? `You bought stock at $${opt.strike.toFixed(0)}. If it's now $${targetPrice.toFixed(0)}, your ${priceDiff >= 0 ? "profit" : "loss"} per share is $${Math.abs(priceDiff).toFixed(2)}.`
            : `You shorted stock at $${opt.strike.toFixed(0)}. If it's now $${targetPrice.toFixed(0)}, your ${priceDiff <= 0 ? "profit" : "loss"} per share is $${Math.abs(priceDiff).toFixed(2)}.`,
          formula: `(${targetPrice.toFixed(0)} - ${opt.strike.toFixed(0)}) × ${opt.quantity} shares${opt.position === "short" ? " × -1" : ""}`,
          result: pl,
          legIndex: index,
        });
      } else if (opt.type === "call") {
        const intrinsic = Math.max(targetPrice - opt.strike, 0);
        const pl = calculateOptionPayoff(opt, targetPrice);
        
        if (opt.position === "long") {
          allSteps.push({
            title: `Long ${opt.quantity}x Call @ $${opt.strike}`,
            explanation: targetPrice > opt.strike
              ? `The call is IN THE MONEY! Stock ($${targetPrice.toFixed(0)}) > Strike ($${opt.strike}), so it's worth $${intrinsic.toFixed(2)} intrinsically. Subtract the $${opt.premium.toFixed(2)} premium you paid.`
              : `The call is OUT OF THE MONEY. Stock ($${targetPrice.toFixed(0)}) ≤ Strike ($${opt.strike}), so it expires worthless. You lose the $${opt.premium.toFixed(2)} premium.`,
            formula: targetPrice > opt.strike
              ? `(max(${targetPrice.toFixed(0)} - ${opt.strike}, 0) - ${opt.premium.toFixed(2)}) × 100 × ${opt.quantity}`
              : `(0 - ${opt.premium.toFixed(2)}) × 100 × ${opt.quantity}`,
            result: pl,
            legIndex: index,
          });
        } else {
          allSteps.push({
            title: `Short ${opt.quantity}x Call @ $${opt.strike}`,
            explanation: targetPrice > opt.strike
              ? `The call you sold is IN THE MONEY. You collected $${opt.premium.toFixed(2)} premium, but now owe $${intrinsic.toFixed(2)} intrinsic value.`
              : `The call you sold is OUT OF THE MONEY. It expires worthless and you keep the full $${opt.premium.toFixed(2)} premium!`,
            formula: targetPrice > opt.strike
              ? `(${opt.premium.toFixed(2)} - max(${targetPrice.toFixed(0)} - ${opt.strike}, 0)) × 100 × ${opt.quantity}`
              : `${opt.premium.toFixed(2)} × 100 × ${opt.quantity}`,
            result: pl,
            legIndex: index,
          });
        }
      } else if (opt.type === "put") {
        const intrinsic = Math.max(opt.strike - targetPrice, 0);
        const pl = calculateOptionPayoff(opt, targetPrice);
        
        if (opt.position === "long") {
          allSteps.push({
            title: `Long ${opt.quantity}x Put @ $${opt.strike}`,
            explanation: targetPrice < opt.strike
              ? `The put is IN THE MONEY! Strike ($${opt.strike}) > Stock ($${targetPrice.toFixed(0)}), so it's worth $${intrinsic.toFixed(2)} intrinsically. Subtract the $${opt.premium.toFixed(2)} premium you paid.`
              : `The put is OUT OF THE MONEY. Strike ($${opt.strike}) ≤ Stock ($${targetPrice.toFixed(0)}), so it expires worthless. You lose the $${opt.premium.toFixed(2)} premium.`,
            formula: targetPrice < opt.strike
              ? `(max(${opt.strike} - ${targetPrice.toFixed(0)}, 0) - ${opt.premium.toFixed(2)}) × 100 × ${opt.quantity}`
              : `(0 - ${opt.premium.toFixed(2)}) × 100 × ${opt.quantity}`,
            result: pl,
            legIndex: index,
          });
        } else {
          allSteps.push({
            title: `Short ${opt.quantity}x Put @ $${opt.strike}`,
            explanation: targetPrice < opt.strike
              ? `The put you sold is IN THE MONEY. You collected $${opt.premium.toFixed(2)} premium, but now owe $${intrinsic.toFixed(2)} intrinsic value.`
              : `The put you sold is OUT OF THE MONEY. It expires worthless and you keep the full $${opt.premium.toFixed(2)} premium!`,
            formula: targetPrice < opt.strike
              ? `(${opt.premium.toFixed(2)} - max(${opt.strike} - ${targetPrice.toFixed(0)}, 0)) × 100 × ${opt.quantity}`
              : `${opt.premium.toFixed(2)} × 100 × ${opt.quantity}`,
            result: pl,
            legIndex: index,
          });
        }
      }
    });

    // Add total
    const total = allSteps.reduce((sum, step) => sum + step.result, 0);
    allSteps.push({
      title: "Total Profit/Loss",
      explanation: `Add up all the individual leg P/Ls to get your total strategy P/L.`,
      formula: allSteps.map((s, i) => `${s.result >= 0 ? "+" : ""}$${s.result.toFixed(0)}`).join(" "),
      result: total,
    });

    return allSteps;
  }, [options, stockPrice, targetPrice]);

  return (
    <div className="bg-white rounded-xl border border-[#e9e9e7] p-4 shadow-sm">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between"
      >
        <h3 className="text-xs font-semibold text-[#9b9a97] uppercase tracking-wide">
          P/L Calculation Steps
        </h3>
        <span className="text-[#9b9a97] text-sm">{expanded ? "−" : "+"}</span>
      </button>

      {expanded && (
        <div className="mt-4 space-y-4">
          <p className="text-xs text-[#9b9a97]">
            Let&apos;s walk through how your P/L is calculated if the stock ends at ${targetPrice.toFixed(0)}:
          </p>

          {steps.map((step, index) => {
            const isTotal = index === steps.length - 1;
            const isProfit = step.result >= 0;
            return (
              <div
                key={index}
                className={`p-3 rounded-lg border ${
                  isTotal
                    ? "bg-[#37352f] border-[#37352f]"
                    : "bg-[#f7f6f3] border-[#e9e9e7]"
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                      isTotal
                        ? "bg-white/20 text-white"
                        : "bg-[#e9e9e7] text-[#6b6b6b]"
                    }`}>
                      {isTotal ? "📊 TOTAL" : `Step ${index + 1}`}
                    </span>
                    <span className={`font-medium text-sm ${
                      isTotal 
                        ? "text-white"
                        : "text-[#37352f]"
                    }`}>
                      {step.title}
                    </span>
                  </div>
                  <span className={`font-bold ${
                    isTotal ? "text-white" : "text-[#37352f]"
                  }`}>
                    {isProfit ? "+" : ""}${step.result.toFixed(0)} {isProfit ? "📈" : "📉"}
                  </span>
                </div>
                
                <p className={`text-xs mb-2 ${
                  isTotal 
                    ? "text-white/80"
                    : "text-[#6b6b6b]"
                }`}>
                  {step.explanation}
                </p>
                
                <div className={`font-mono text-xs p-2 rounded ${
                  isTotal
                    ? "bg-white/10"
                    : "bg-white/60"
                }`}>
                  <span className={isTotal ? "text-white/80" : "text-[#37352f]"}>{step.formula}</span> = <strong className={isTotal ? "text-white" : "text-[#37352f]"}>
                    {isProfit ? "+" : ""}${step.result.toFixed(0)}
                  </strong>
                </div>
              </div>
            );
          })}

          <div className="p-3 bg-[#f7f6f3] border border-[#e9e9e7] rounded-lg">
            <p className="text-xs text-[#6b6b6b]">
              <strong className="text-[#37352f]">💡 Tip:</strong> Each leg contributes to total P/L. Understanding how each leg behaves at different prices helps predict strategy performance.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
