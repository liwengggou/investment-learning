"use client";

import { useState, useMemo } from "react";
import { strategies, getCategories } from "@/lib/strategies";
import StrategyCard from "@/components/StrategyCard";
import SearchBar from "@/components/SearchBar";
import CategoryFilter from "@/components/CategoryFilter";

export default function StrategiesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [riskFilter, setRiskFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const categories = useMemo(() => getCategories(), []);

  const filteredStrategies = useMemo(() => {
    return strategies.filter((strategy) => {
      const matchesSearch =
        searchQuery === "" ||
        strategy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        strategy.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        strategy.view.toLowerCase().includes(searchQuery.toLowerCase()) ||
        strategy.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === "all" || strategy.category === selectedCategory;

      const matchesRisk =
        riskFilter === "all" || strategy.riskLevel === riskFilter;

      return matchesSearch && matchesCategory && matchesRisk;
    });
  }, [searchQuery, selectedCategory, riskFilter]);

  const groupedByCategory = useMemo(() => {
    const grouped: { [key: string]: typeof strategies } = {};
    filteredStrategies.forEach((strategy) => {
      if (!grouped[strategy.category]) {
        grouped[strategy.category] = [];
      }
      grouped[strategy.category].push(strategy);
    });
    return grouped;
  }, [filteredStrategies]);

  return (
    <div className="min-h-screen py-6 sm:py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header - Notion style */}
        <div className="mb-6 sm:mb-10">
          <span className="text-4xl sm:text-5xl mb-3 sm:mb-4 block">📚</span>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#37352f] mb-2 sm:mb-3 tracking-tight">
            Options Strategies Library
          </h1>
          <p className="text-sm sm:text-base text-[#6b6b6b]">
            Browse our complete collection of {strategies.length} options
            trading strategies with interactive calculators.
          </p>
        </div>

        {/* Filters - Notion style */}
        <div className="bg-[#f7f6f3] rounded-lg border border-[#e9e9e7] p-3 sm:p-4 mb-4 sm:mb-6">
          <div className="flex flex-col gap-3 mb-3">
            <div className="w-full">
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search strategies..."
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              {/* Risk Filter */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-sm">⚠️</span>
                <select
                  value={riskFilter}
                  onChange={(e) => setRiskFilter(e.target.value)}
                  className="bg-white border border-[#e9e9e7] rounded-md px-2 sm:px-3 py-1.5 text-[#37352f] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#37352f]/20"
                >
                  <option value="all">All Risk</option>
                  <option value="low">🟢 Low</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="high">🟠 High</option>
                  <option value="very-high">🔴 Very High</option>
                </select>
              </div>

              {/* View Toggle */}
              <div className="flex items-center bg-white rounded-md border border-[#e9e9e7] p-0.5">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`px-2 py-1 rounded text-sm transition-colors ${
                    viewMode === "grid"
                      ? "bg-[#37352f] text-white"
                      : "text-[#6b6b6b] hover:bg-[#f7f6f3]"
                  }`}
                  aria-label="Grid view"
                >
                  ⊞
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`px-2 py-1 rounded text-sm transition-colors ${
                    viewMode === "list"
                      ? "bg-[#37352f] text-white"
                      : "text-[#6b6b6b] hover:bg-[#f7f6f3]"
                  }`}
                  aria-label="List view"
                >
                  ☰
                </button>
              </div>
            </div>
          </div>

          {/* Category Filter */}
          <div className="overflow-x-auto hide-scrollbar pb-1 -mx-3 px-3 sm:mx-0 sm:px-0">
            <CategoryFilter
              categories={categories}
              selected={selectedCategory}
              onSelect={setSelectedCategory}
            />
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <p className="text-xs sm:text-sm text-[#9b9a97]">
            Showing{" "}
            <span className="text-[#37352f] font-medium">
              {filteredStrategies.length}
            </span>{" "}
            of {strategies.length} strategies
          </p>
          {(searchQuery || selectedCategory !== "all" || riskFilter !== "all") && (
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setRiskFilter("all");
              }}
              className="text-xs sm:text-sm text-[#37352f] hover:underline"
            >
              Clear ✕
            </button>
          )}
        </div>

        {/* Strategies Display */}
        {selectedCategory === "all" && searchQuery === "" ? (
          // Grouped by category view
          <div className="space-y-6 sm:space-y-10">
            {Object.entries(groupedByCategory).map(
              ([category, categoryStrategies]) => (
                <div key={category}>
                  <h2 className="text-base sm:text-lg font-semibold text-[#37352f] mb-3 sm:mb-4 flex items-center gap-2 border-b border-[#e9e9e7] pb-2">
                    <span>📁</span>
                    {category}
                    <span className="text-[#9b9a97] text-xs sm:text-sm font-normal">
                      ({categoryStrategies.length})
                    </span>
                  </h2>
                  <div
                    className={
                      viewMode === "grid"
                        ? "grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4"
                        : "space-y-2 sm:space-y-3"
                    }
                  >
                    {categoryStrategies.map((strategy) => (
                      <StrategyCard key={strategy.id} strategy={strategy} />
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        ) : (
          // Flat grid/list view
          <>
            {filteredStrategies.length > 0 ? (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4"
                    : "space-y-2 sm:space-y-3"
                }
              >
                {filteredStrategies.map((strategy) => (
                  <StrategyCard key={strategy.id} strategy={strategy} />
                ))}
              </div>
            ) : (
              <div className="text-center py-10 sm:py-16 bg-[#f7f6f3] rounded-lg">
                <span className="text-3xl sm:text-4xl mb-3 block">🔍</span>
                <p className="text-sm sm:text-base text-[#6b6b6b] mb-3">
                  No strategies found matching your criteria
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                    setRiskFilter("all");
                  }}
                  className="text-sm text-[#37352f] hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
