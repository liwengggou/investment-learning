"use client";

import { useState } from "react";
import Link from "next/link";
import {
  getStrategyEducation,
  getDifficultyStyle,
  getTimeDecayStyle,
  StrategyEducation as StrategyEducationType,
} from "@/lib/strategy-education";
import { getTermById } from "@/lib/glossary";
import TermTooltip from "./TermTooltip";

interface StrategyEducationProps {
  strategySlug: string;
}

export default function StrategyEducation({
  strategySlug,
}: StrategyEducationProps) {
  const [activeTab, setActiveTab] = useState<
    "concepts" | "tips" | "example" | "greeks"
  >("concepts");

  const education = getStrategyEducation(strategySlug);

  if (!education) {
    return null;
  }

  const difficultyStyle = getDifficultyStyle(education.difficulty);
  const timeDecayStyle = getTimeDecayStyle(education.timeDecayImpact);

  return (
    <div className="bg-white rounded-lg border border-[#e9e9e7] overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-[#e9e9e7] bg-[#f7f6f3]">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-[#37352f] flex items-center gap-2">
            <span>📖</span> Learn This Strategy
          </h3>
          <span
            className={`text-xs px-2 py-0.5 rounded ${difficultyStyle.bg} ${difficultyStyle.text}`}
          >
            {difficultyStyle.label}
          </span>
        </div>
        <p className="text-xs text-[#6b6b6b]">
          Master this strategy with key concepts, tips from experienced traders,
          and real-world examples.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#e9e9e7] overflow-x-auto hide-scrollbar">
        {[
          { id: "concepts", label: "📚 Key Concepts", shortLabel: "Concepts" },
          { id: "tips", label: "💡 Pro Tips", shortLabel: "Tips" },
          { id: "example", label: "📝 Example", shortLabel: "Example" },
          { id: "greeks", label: "🔤 Greeks", shortLabel: "Greeks" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`flex-1 min-w-[80px] px-3 py-2 text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? "text-[#37352f] border-b-2 border-[#37352f] bg-[#f7f6f3]"
                : "text-[#6b6b6b] hover:text-[#37352f] hover:bg-[#f7f6f3]"
            }`}
          >
            <span className="hidden sm:inline">{tab.label}</span>
            <span className="sm:hidden">{tab.shortLabel}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-4">
        {/* Key Concepts Tab */}
        {activeTab === "concepts" && (
          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-semibold text-[#37352f] mb-2 flex items-center gap-1">
                <span>🎯</span> Key Terms to Understand
              </h4>
              <div className="flex flex-wrap gap-2">
                {education.keyConceptsToLearn.map((termId) => {
                  const term = getTermById(termId);
                  if (!term) return null;
                  return (
                    <TermTooltip key={termId} termId={termId}>
                      <span className="inline-block text-xs bg-[#f7f6f3] text-[#37352f] px-2 py-1 rounded-full border border-[#e9e9e7] hover:bg-[#e9e9e7] transition-colors cursor-help">
                        {term.term}
                      </span>
                    </TermTooltip>
                  );
                })}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-[#37352f] mb-2 flex items-center gap-1">
                <span>🌤️</span> Ideal Market Conditions
              </h4>
              <ul className="space-y-1.5">
                {education.idealMarketConditions.map((condition, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-xs text-[#6b6b6b]"
                  >
                    <span className="flex-shrink-0">✅</span>
                    {condition}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3 rounded-lg border bg-[#f7f6f3] border-[#e9e9e7]">
              <div className="flex items-center gap-2">
                <span>{timeDecayStyle.emoji}</span>
                <span className="text-xs font-medium text-[#37352f]">
                  {timeDecayStyle.text}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Pro Tips Tab */}
        {activeTab === "tips" && (
          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-semibold text-[#37352f] mb-2 flex items-center gap-1">
                <span>💡</span> Pro Tips
              </h4>
              <ul className="space-y-2">
                {education.proTips.map((tip, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-xs text-[#37352f] bg-[#f7f6f3] p-2 rounded border border-[#e9e9e7]"
                  >
                    <span className="flex-shrink-0 font-bold">
                      💡 {index + 1}.
                    </span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-[#37352f] mb-2 flex items-center gap-1">
                <span>⚠️</span> Common Mistakes to Avoid
              </h4>
              <ul className="space-y-2">
                {education.commonMistakes.map((mistake, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-xs text-[#37352f] bg-[#f7f6f3] p-2 rounded border border-[#e9e9e7]"
                  >
                    <span className="flex-shrink-0">❌</span>
                    {mistake}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Real World Example Tab */}
        {activeTab === "example" && (
          <div className="space-y-3">
            <div>
              <h4 className="text-xs font-semibold text-[#37352f] mb-2 flex items-center gap-1">
                <span>📝</span> Real-World Example
              </h4>
            </div>

            <div className="bg-[#f7f6f3] rounded-lg p-3 border border-[#e9e9e7]">
              <div className="text-xs font-medium text-[#37352f] mb-1">
                📌 Scenario
              </div>
              <p className="text-xs text-[#6b6b6b]">
                {education.realWorldExample.scenario}
              </p>
            </div>

            <div className="bg-[#f7f6f3] rounded-lg p-3 border border-[#e9e9e7]">
              <div className="text-xs font-medium text-[#37352f] mb-1">
                ⚙️ Setup
              </div>
              <p className="text-xs text-[#6b6b6b]">
                {education.realWorldExample.setup}
              </p>
            </div>

            <div className="bg-[#f7f6f3] rounded-lg p-3 border border-[#e9e9e7]">
              <div className="text-xs font-medium text-[#37352f] mb-1">
                📊 Possible Outcomes
              </div>
              <p className="text-xs text-[#6b6b6b]">
                {education.realWorldExample.outcome}
              </p>
            </div>

            <div className="mt-3 p-2 bg-[#f7f6f3] border border-[#e9e9e7] rounded text-[10px] text-[#6b6b6b]">
              <strong>⚠️ Disclaimer:</strong> This is a simplified hypothetical example for educational purposes only. 
              Real options pricing involves many factors (IV, time decay, bid-ask spreads, commissions) not fully shown here. 
              Actual results will vary. This is not financial advice.
            </div>
          </div>
        )}

        {/* Greeks Profile Tab */}
        {activeTab === "greeks" && (
          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-semibold text-[#37352f] mb-3 flex items-center gap-1">
                <span>🔤</span> Greeks Profile
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <GreekCard
                  name="Delta"
                  value={education.greeksProfile.delta}
                  description="Price sensitivity to stock movement"
                  termId="delta"
                />
                <GreekCard
                  name="Theta"
                  value={education.greeksProfile.theta}
                  description="Time decay impact"
                  termId="theta"
                />
                <GreekCard
                  name="Vega"
                  value={education.greeksProfile.vega}
                  description="Volatility sensitivity"
                  termId="vega"
                />
                <GreekCard
                  name="Gamma"
                  value={education.greeksProfile.gamma}
                  description="Delta change rate"
                  termId="gamma"
                />
              </div>
            </div>

            <div className="p-3 bg-[#f7f6f3] border border-[#e9e9e7] rounded-lg">
              <p className="text-xs text-[#6b6b6b]">
                <strong className="text-[#37352f]">💡 What this means:</strong>{" "}
                {getGreeksExplanation(education.greeksProfile)}
              </p>
            </div>

            <Link
              href="/learn#greeks"
              className="block text-center text-xs text-[#37352f] hover:underline"
            >
              Learn more about the Greeks →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

// Greek card component
function GreekCard({
  name,
  value,
  description,
  termId,
}: {
  name: string;
  value: string;
  description: string;
  termId: string;
}) {
  const getValueStyle = (val: string) => {
    if (val === "positive" || val === "high")
      return { bg: "bg-[#f7f6f3]", text: "text-[#37352f]", icon: "📈" };
    if (val === "negative" || val === "low")
      return { bg: "bg-[#f7f6f3]", text: "text-[#37352f]", icon: "📉" };
    if (val === "neutral") return { bg: "bg-[#f7f6f3]", text: "text-[#6b6b6b]", icon: "⚖️" };
    return { bg: "bg-[#f7f6f3]", text: "text-[#6b6b6b]", icon: "⇄" };
  };

  const style = getValueStyle(value);

  return (
    <div className="bg-white rounded-lg border border-[#e9e9e7] p-2.5">
      <div className="flex items-center justify-between mb-1">
        <TermTooltip termId={termId}>
          <span className="text-xs font-medium text-[#37352f]">{name}</span>
        </TermTooltip>
        <span
          className={`text-[10px] px-1.5 py-0.5 rounded ${style.bg} ${style.text}`}
        >
          {style.icon} {value}
        </span>
      </div>
      <p className="text-[10px] text-[#9b9a97]">{description}</p>
    </div>
  );
}

// Generate explanation based on Greeks profile
function getGreeksExplanation(
  profile: StrategyEducationType["greeksProfile"]
): string {
  const parts: string[] = [];

  if (profile.delta === "positive") {
    parts.push("You profit when the stock rises");
  } else if (profile.delta === "negative") {
    parts.push("You profit when the stock falls");
  } else if (profile.delta === "neutral") {
    parts.push("You're not directionally biased");
  }

  if (profile.theta === "positive") {
    parts.push("time decay benefits your position");
  } else if (profile.theta === "negative") {
    parts.push("time decay works against you");
  }

  if (profile.vega === "positive") {
    parts.push("rising volatility helps you");
  } else if (profile.vega === "negative") {
    parts.push("you benefit from falling volatility");
  }

  return parts.join(", ") + ".";
}
