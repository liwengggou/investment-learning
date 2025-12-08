"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { getStrategyBySlug, strategies, Strategy } from "@/lib/strategies";
import StrategyCalculator from "@/components/StrategyCalculator";
import StrategyEducation from "@/components/StrategyEducation";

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

export default function StrategyPage() {
  const params = useParams();
  const slug = params.slug as string;
  const strategy = getStrategyBySlug(slug);

  if (!strategy) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <span className="text-6xl mb-4 block">🔍</span>
          <h1 className="text-2xl font-bold text-[#37352f] mb-3">
            Strategy Not Found
          </h1>
          <p className="text-[#6b6b6b] mb-6">
            The strategy you&apos;re looking for doesn&apos;t exist.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-[#37352f] hover:bg-[#2f2f2f] text-white font-medium px-4 py-2 rounded-md transition-colors"
          >
            ← Back to Strategies
          </Link>
        </div>
      </div>
    );
  }

  // Find related strategies
  const relatedStrategies = strategies
    .filter((s) => s.category === strategy.category && s.id !== strategy.id)
    .slice(0, 3);

  return (
    <div className="min-h-screen py-6 sm:py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Back Button */}
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-[#6b6b6b] hover:text-[#37352f] transition-colors mb-4 sm:mb-6 text-xs sm:text-sm"
        >
          ← Back to All Strategies
        </Link>

        {/* Header - Notion style */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-2 sm:mb-3">
            <span className="text-3xl sm:text-4xl">{getViewEmoji(strategy.view)}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#37352f] mb-2 sm:mb-3 tracking-tight">
            {strategy.name}
          </h1>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-3 sm:mb-4">
            <span className="inline-block text-xs text-[#6b6b6b] bg-[#f7f6f3] px-2 py-1 rounded">
              📁 {strategy.category}
            </span>
            <span className="inline-block text-xs text-[#6b6b6b] bg-[#f7f6f3] px-2 py-1 rounded">
              {getRiskEmoji(strategy.riskLevel)} {strategy.riskLevel.replace("-", " ")} risk
            </span>
          </div>

          <p className="text-sm sm:text-base text-[#6b6b6b] leading-relaxed">
            {strategy.description}
          </p>
        </div>

        {/* Main Content - Calculator (Full Width) */}
        <div className="bg-[#f7f6f3] rounded-lg border border-[#e9e9e7] p-4 sm:p-5">
          <h2 className="text-base sm:text-lg font-semibold text-[#37352f] mb-3 sm:mb-4 flex items-center gap-2">
            <span>🧮</span> Interactive Calculator
          </h2>

          <p className="text-xs sm:text-sm text-[#6b6b6b] mb-4 sm:mb-5">
            Adjust the parameters below to see how this strategy performs
            under different scenarios.
          </p>

          <StrategyCalculator strategy={strategy} />
        </div>

        {/* Strategy Info Section - Above Learn this Strategy */}
        <div className="mt-6 lg:mt-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#e9e9e7] to-transparent"></div>
            <h3 className="text-xs font-semibold text-[#9b9a97] uppercase tracking-wide">
              Strategy Overview
            </h3>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#e9e9e7] to-transparent"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Strategy Structure */}
            <div className="bg-white rounded-lg border border-[#e9e9e7] p-3 sm:p-4">
              <h3 className="text-xs sm:text-sm font-semibold text-[#37352f] mb-2 sm:mb-3 flex items-center gap-2">
                <span>📋</span> Structure
              </h3>
              <div className="bg-[#f7f6f3] rounded px-2 sm:px-3 py-1.5 sm:py-2">
                <p className="text-[#37352f] font-mono text-xs sm:text-sm break-all">
                  {strategy.structure}
                </p>
              </div>
            </div>

            {/* Market View */}
            <div className="bg-white rounded-lg border border-[#e9e9e7] p-3 sm:p-4">
              <h3 className="text-xs sm:text-sm font-semibold text-[#37352f] mb-2 sm:mb-3 flex items-center gap-2">
                <span>{getViewEmoji(strategy.view)}</span> Market View
              </h3>
              <p className="text-xs sm:text-sm text-[#6b6b6b]">{strategy.view}</p>
            </div>

            {/* When to Use */}
            <div className="bg-white rounded-lg border border-[#e9e9e7] p-3 sm:p-4">
              <h3 className="text-xs sm:text-sm font-semibold text-[#37352f] mb-2 sm:mb-3 flex items-center gap-2">
                <span>💡</span> When to Use
              </h3>
              <ul className="space-y-1.5 sm:space-y-2">
                {strategy.whenToUse.map((item, index) => (
                  <li key={index} className="flex items-start gap-2 text-xs sm:text-sm">
                    <span className="flex-shrink-0">✅</span>
                    <span className="text-[#6b6b6b]">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Key Metrics */}
            <div className="bg-white rounded-lg border border-[#e9e9e7] p-3 sm:p-4">
              <h3 className="text-xs sm:text-sm font-semibold text-[#37352f] mb-2 sm:mb-3 flex items-center gap-2">
                <span>📊</span> Key Metrics
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center border-b border-[#e9e9e7] pb-1.5">
                  <span className="text-xs text-[#9b9a97]">Max Profit</span>
                  <span className="text-xs sm:text-sm text-[#37352f] font-medium">
                    {strategy.maxProfit}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-[#e9e9e7] pb-1.5">
                  <span className="text-xs text-[#9b9a97]">Max Loss</span>
                  <span className="text-xs sm:text-sm text-[#37352f] font-medium">
                    {strategy.maxLoss}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#9b9a97]">Breakeven</span>
                  <span className="text-xs sm:text-sm text-[#37352f] font-medium">
                    {strategy.breakeven}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Related Strategies & Learn Link */}
          <div className="mt-4 flex flex-col sm:flex-row gap-3 sm:gap-4">
            {relatedStrategies.length > 0 && (
              <div className="flex-1 bg-white rounded-lg border border-[#e9e9e7] p-3 sm:p-4">
                <h3 className="text-xs sm:text-sm font-semibold text-[#37352f] mb-2 sm:mb-3 flex items-center gap-2">
                  <span>🔗</span> Related Strategies
                </h3>
                <div className="flex flex-wrap gap-2">
                  {relatedStrategies.map((related) => (
                    <Link
                      key={related.id}
                      href={`/strategy/${related.slug}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f7f6f3] hover:bg-[#e9e9e7] rounded-full transition-colors text-xs sm:text-sm text-[#37352f]"
                    >
                      {related.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <Link
              href="/learn"
              className="flex items-center justify-center gap-2 px-4 py-3 bg-[#f7f6f3] rounded-lg border border-[#e9e9e7] text-[#37352f] text-sm font-medium hover:bg-[#e9e9e7] transition-colors sm:w-auto"
            >
              <span>📚</span> Options Glossary & Learning
            </Link>
          </div>
        </div>

        {/* Educational Content Section */}
        <div className="mt-6 lg:mt-8">
          <StrategyEducation strategySlug={strategy.slug} />
        </div>
      </div>
    </div>
  );
}
