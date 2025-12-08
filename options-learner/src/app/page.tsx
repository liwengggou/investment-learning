"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { strategies, getCategories } from "@/lib/strategies";
import StrategyCard from "@/components/StrategyCard";
import SearchBar from "@/components/SearchBar";
import CategoryFilter from "@/components/CategoryFilter";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categories = useMemo(() => getCategories(), []);

  const filteredStrategies = useMemo(() => {
    return strategies.filter((strategy) => {
      const matchesSearch =
        searchQuery === "" ||
        strategy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        strategy.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        strategy.view.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === "all" || strategy.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="min-h-screen">
      {/* Hero Section - Notion style */}
      <section className="py-10 sm:py-16 border-b border-[#e9e9e7]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="mb-6 sm:mb-8">
            <span className="text-4xl sm:text-5xl mb-3 sm:mb-4 block">📊</span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#37352f] mb-3 sm:mb-4 tracking-tight">
              Options Strategy Learner
            </h1>
            <p className="text-base sm:text-lg text-[#6b6b6b] max-w-2xl leading-relaxed">
              Learn 25+ options strategies with interactive profit/loss calculators. 
              Play with numbers, visualize payoffs, and understand when to use each strategy.
            </p>
          </div>

          <div className="flex flex-col xs:flex-row flex-wrap gap-2 sm:gap-3">
            <Link
              href="/strategies"
              className="inline-flex items-center justify-center gap-2 bg-[#37352f] hover:bg-[#2f2f2f] text-white font-medium px-4 py-2.5 sm:py-2 rounded-md transition-colors text-sm sm:text-base"
            >
              📊 Explore All Strategies
            </Link>
            <Link
              href="/learn"
              className="inline-flex items-center justify-center gap-2 bg-[#f7f6f3] hover:bg-[#e9e9e7] text-[#37352f] font-medium px-4 py-2.5 sm:py-2 rounded-md transition-colors text-sm sm:text-base"
            >
              📚 Learn Options
            </Link>
            <a
              href="#strategies"
              className="inline-flex items-center justify-center gap-2 bg-[#f7f6f3] hover:bg-[#e9e9e7] text-[#37352f] font-medium px-4 py-2.5 sm:py-2 rounded-md transition-colors text-sm sm:text-base"
            >
              ⚡ Quick Start
            </a>
          </div>
        </div>
      </section>

      {/* Stats - Notion callout style */}
      <section className="py-8 sm:py-12 bg-[#f7f6f3]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {[
              { emoji: "📈", value: "25+", label: "Strategies" },
              { emoji: "🧮", value: "Real-time", label: "Calculators" },
              { emoji: "🆓", value: "Free", label: "To Learn" },
              { emoji: "🛡️", value: "Safe", label: "Practice" },
            ].map((stat, index) => (
              <div
                key={index}
                className="bg-white rounded-lg p-3 sm:p-4 text-center border border-[#e9e9e7]"
              >
                <span className="text-xl sm:text-2xl mb-1 sm:mb-2 block">{stat.emoji}</span>
                <p className="text-lg sm:text-xl font-semibold text-[#37352f]">{stat.value}</p>
                <p className="text-xs sm:text-sm text-[#9b9a97]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Strategy Categories - Notion database style */}
      <section className="py-8 sm:py-12 border-b border-[#e9e9e7]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-lg sm:text-xl font-semibold text-[#37352f] mb-4 sm:mb-6 flex items-center gap-2">
            <span>🎯</span> Choose Your Market View
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <Link
              href="/strategies?view=bullish"
              className="group p-4 sm:p-5 rounded-lg border border-[#e9e9e7] hover:bg-[#f7f6f3] transition-colors active:bg-[#e9e9e7]"
            >
              <span className="text-2xl sm:text-3xl mb-2 sm:mb-3 block">📈</span>
              <h3 className="text-base sm:text-lg font-semibold text-[#37352f] mb-1 group-hover:underline">Bullish</h3>
              <p className="text-sm text-[#6b6b6b]">
                Profit when stock rises. Long calls, bull spreads, and more.
              </p>
            </Link>

            <Link
              href="/strategies?view=bearish"
              className="group p-4 sm:p-5 rounded-lg border border-[#e9e9e7] hover:bg-[#f7f6f3] transition-colors active:bg-[#e9e9e7]"
            >
              <span className="text-2xl sm:text-3xl mb-2 sm:mb-3 block">📉</span>
              <h3 className="text-base sm:text-lg font-semibold text-[#37352f] mb-1 group-hover:underline">Bearish</h3>
              <p className="text-sm text-[#6b6b6b]">
                Profit when stock falls. Long puts, bear spreads, and more.
              </p>
            </Link>

            <Link
              href="/strategies?view=neutral"
              className="group p-4 sm:p-5 rounded-lg border border-[#e9e9e7] hover:bg-[#f7f6f3] transition-colors active:bg-[#e9e9e7]"
            >
              <span className="text-2xl sm:text-3xl mb-2 sm:mb-3 block">⚖️</span>
              <h3 className="text-base sm:text-lg font-semibold text-[#37352f] mb-1 group-hover:underline">Neutral</h3>
              <p className="text-sm text-[#6b6b6b]">
                Profit in range. Iron condors, butterflies, and more.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* All Strategies Section - Notion database style */}
      <section id="strategies" className="py-8 sm:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="mb-6 sm:mb-8">
            <h2 className="text-lg sm:text-xl font-semibold text-[#37352f] mb-2 flex items-center gap-2">
              <span>📋</span> All Options Strategies
            </h2>
            <p className="text-sm text-[#6b6b6b]">
              Explore our complete library of options strategies with interactive calculators.
            </p>
          </div>

          {/* Search and Filter */}
          <div className="mb-4 sm:mb-6 space-y-3">
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
            <div className="overflow-x-auto hide-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
              <CategoryFilter
                categories={categories}
                selected={selectedCategory}
                onSelect={setSelectedCategory}
              />
            </div>
          </div>

          {/* Strategy Grid */}
          {filteredStrategies.length > 0 ? (
            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {filteredStrategies.map((strategy) => (
                <StrategyCard key={strategy.id} strategy={strategy} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10 sm:py-12 bg-[#f7f6f3] rounded-lg">
              <span className="text-3xl sm:text-4xl mb-3 block">🔍</span>
              <p className="text-[#6b6b6b] mb-3 text-sm sm:text-base">
                No strategies found matching your criteria.
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
                className="text-[#37352f] hover:underline text-sm"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
