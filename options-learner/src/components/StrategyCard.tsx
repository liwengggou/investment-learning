"use client";

import Link from "next/link";
import { Strategy } from "@/lib/strategies";

interface StrategyCardProps {
  strategy: Strategy;
}

const getRiskEmoji = (risk: Strategy["riskLevel"]) => {
  switch (risk) {
    case "low":
      return "🟢";
    case "medium":
      return "🟡";
    case "high":
      return "🟠";
    case "very-high":
      return "🔴";
  }
};

const getViewEmoji = (view: string) => {
  const viewLower = view.toLowerCase();
  if (viewLower.includes("bullish") && !viewLower.includes("bearish")) {
    return "📈";
  }
  if (viewLower.includes("bearish") && !viewLower.includes("bullish")) {
    return "📉";
  }
  return "⚖️";
};

export default function StrategyCard({ strategy }: StrategyCardProps) {
  return (
    <Link href={`/strategy/${strategy.slug}`}>
      <div className="group relative bg-white hover:bg-[#f7f6f3] active:bg-[#e9e9e7] border border-[#e9e9e7] rounded-lg p-3 sm:p-4 transition-colors cursor-pointer h-full">
        {/* Header */}
        <div className="flex items-start justify-between mb-1.5 sm:mb-2">
          <span className="text-xl sm:text-2xl">{getViewEmoji(strategy.view)}</span>
          <span className="text-[10px] sm:text-xs text-[#9b9a97] flex items-center gap-0.5 sm:gap-1">
            {getRiskEmoji(strategy.riskLevel)} <span className="hidden xs:inline">{strategy.riskLevel.replace("-", " ")}</span>
          </span>
        </div>

        {/* Title */}
        <h3 className="text-sm sm:text-base font-semibold text-[#37352f] mb-1 group-hover:underline leading-snug">
          {strategy.name}
        </h3>

        {/* Category */}
        <span className="inline-block text-[10px] sm:text-xs text-[#9b9a97] bg-[#f7f6f3] px-1.5 sm:px-2 py-0.5 rounded mb-1.5 sm:mb-2">
          {strategy.category}
        </span>

        {/* View/Direction */}
        <p className="text-xs sm:text-sm text-[#6b6b6b] mb-1.5 sm:mb-2 line-clamp-1">{strategy.view}</p>

        {/* Structure */}
        <div className="bg-[#f7f6f3] rounded px-1.5 sm:px-2 py-1 sm:py-1.5 mb-2 sm:mb-3">
          <p className="text-[10px] sm:text-xs text-[#6b6b6b] font-mono truncate">{strategy.structure}</p>
        </div>

        {/* Description Preview - Hidden on very small screens */}
        <p className="hidden xs:block text-xs sm:text-sm text-[#9b9a97] line-clamp-2">
          {strategy.description}
        </p>

        {/* Learn More */}
        <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-[#e9e9e7]">
          <span className="text-xs sm:text-sm text-[#37352f] group-hover:underline">
            Learn more →
          </span>
        </div>
      </div>
    </Link>
  );
}
