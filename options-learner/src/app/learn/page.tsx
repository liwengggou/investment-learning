"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  glossaryTerms,
  termCategories,
  getTermsByCategory,
  searchTerms,
  getRelatedTerms,
  GlossaryTerm,
  TermCategory,
} from "@/lib/glossary";

export default function LearnPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<TermCategory | "all">("all");
  const [expandedTerm, setExpandedTerm] = useState<string | null>(null);

  const filteredTerms = useMemo(() => {
    let terms = glossaryTerms;

    if (searchQuery) {
      terms = searchTerms(searchQuery);
    }

    if (selectedCategory !== "all") {
      terms = terms.filter((term) => term.category === selectedCategory);
    }

    return terms;
  }, [searchQuery, selectedCategory]);

  const groupedTerms = useMemo(() => {
    const groups: { [key: string]: GlossaryTerm[] } = {};
    filteredTerms.forEach((term) => {
      if (!groups[term.category]) {
        groups[term.category] = [];
      }
      groups[term.category].push(term);
    });
    return groups;
  }, [filteredTerms]);

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-[#6b6b6b] hover:text-[#37352f] transition-colors mb-4 text-sm"
          >
            ← Back to Strategies
          </Link>

          <div className="flex items-center gap-3 mb-4">
            <span className="text-4xl">📚</span>
            <div>
              <h1 className="text-3xl font-bold text-[#37352f]">
                Options Learning Center
              </h1>
              <p className="text-[#6b6b6b]">
                Master options trading with our comprehensive glossary and educational resources
              </p>
            </div>
          </div>

          {/* Educational Disclaimer */}
          <div className="bg-[#f7f6f3] border border-[#e9e9e7] rounded-lg p-4 text-sm">
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0">⚠️</span>
              <div className="text-[#6b6b6b]">
                <strong className="text-[#37352f]">Educational Purpose Only:</strong> This content is for learning purposes and does not constitute financial advice. 
                Options trading involves significant risk of loss. Always do your own research and consider consulting a qualified 
                financial advisor before trading. Past performance does not guarantee future results.
              </div>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          <QuickLinkCard
            emoji="📖"
            title="Basics"
            description="Start here"
            onClick={() => setSelectedCategory("basics")}
            active={selectedCategory === "basics"}
          />
          <QuickLinkCard
            emoji="🔤"
            title="The Greeks"
            description="Delta, Theta, etc."
            onClick={() => setSelectedCategory("greeks")}
            active={selectedCategory === "greeks"}
          />
          <QuickLinkCard
            emoji="🎯"
            title="Strategies"
            description="Trading strategies"
            onClick={() => setSelectedCategory("strategies")}
            active={selectedCategory === "strategies"}
          />
          <QuickLinkCard
            emoji="🛡️"
            title="Risk"
            description="Risk management"
            onClick={() => setSelectedCategory("risk")}
            active={selectedCategory === "risk"}
          />
        </div>

        {/* Search and Filter */}
        <div className="mb-6 space-y-3">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9b9a97]">
              🔍
            </span>
            <input
              type="text"
              placeholder="Search terms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#f7f6f3] border border-[#e9e9e7] rounded-lg pl-10 pr-4 py-2.5 text-[#37352f] placeholder:text-[#9b9a97] focus:outline-none focus:ring-2 focus:ring-[#37352f]/20"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-3 py-1.5 text-xs rounded-full transition-colors ${
                selectedCategory === "all"
                  ? "bg-[#37352f] text-white"
                  : "bg-[#f7f6f3] text-[#6b6b6b] hover:bg-[#e9e9e7]"
              }`}
            >
              All ({glossaryTerms.length})
            </button>
            {termCategories.map((cat) => {
              const count = getTermsByCategory(cat.id).length;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 text-xs rounded-full transition-colors ${
                    selectedCategory === cat.id
                      ? "bg-[#37352f] text-white"
                      : "bg-[#f7f6f3] text-[#6b6b6b] hover:bg-[#e9e9e7]"
                  }`}
                >
                  {cat.emoji} {cat.name} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Results count */}
        <p className="text-sm text-[#6b6b6b] mb-4">
          Showing {filteredTerms.length} term{filteredTerms.length !== 1 ? "s" : ""}
        </p>

        {/* Terms List */}
        <div className="space-y-6">
          {selectedCategory === "all" ? (
            // Show grouped by category
            Object.entries(groupedTerms).map(([category, terms]) => {
              const categoryInfo = termCategories.find((c) => c.id === category);
              return (
                <div key={category} id={category}>
                  <h2 className="text-lg font-semibold text-[#37352f] mb-3 flex items-center gap-2 sticky top-0 bg-white py-2 z-10">
                    <span>{categoryInfo?.emoji}</span>
                    {categoryInfo?.name}
                  </h2>
                  <div className="space-y-2">
                    {terms.map((term) => (
                      <TermCard
                        key={term.id}
                        term={term}
                        isExpanded={expandedTerm === term.id}
                        onToggle={() =>
                          setExpandedTerm(
                            expandedTerm === term.id ? null : term.id
                          )
                        }
                      />
                    ))}
                  </div>
                </div>
              );
            })
          ) : (
            // Show flat list for specific category
            <div className="space-y-2">
              {filteredTerms.map((term) => (
                <TermCard
                  key={term.id}
                  term={term}
                  isExpanded={expandedTerm === term.id}
                  onToggle={() =>
                    setExpandedTerm(expandedTerm === term.id ? null : term.id)
                  }
                />
              ))}
            </div>
          )}

          {filteredTerms.length === 0 && (
            <div className="text-center py-12 bg-[#f7f6f3] rounded-lg">
              <span className="text-4xl mb-3 block">🔍</span>
              <p className="text-[#6b6b6b] mb-3">No terms found matching your search.</p>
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

        {/* CTA */}
        <div className="mt-12 p-6 bg-[#f7f6f3] rounded-lg border border-[#e9e9e7]">
          <div className="flex items-start gap-4">
            <span className="text-3xl">🎯</span>
            <div>
              <h3 className="text-lg font-semibold text-[#37352f] mb-2">
                Ready to Apply What You&apos;ve Learned?
              </h3>
              <p className="text-sm text-[#6b6b6b] mb-4">
                Practice with our interactive strategy calculators. See how these concepts
                work in real trading scenarios.
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-2 bg-[#37352f] text-white px-4 py-2 rounded-md text-sm hover:bg-[#2f2f2f] transition-colors"
              >
                📊 Explore Strategies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Quick Link Card
function QuickLinkCard({
  emoji,
  title,
  description,
  onClick,
  active,
}: {
  emoji: string;
  title: string;
  description: string;
  onClick: () => void;
  active: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`p-4 rounded-lg border text-left transition-all ${
        active
          ? "bg-[#37352f] border-[#37352f] text-white"
          : "bg-white border-[#e9e9e7] hover:bg-[#f7f6f3]"
      }`}
    >
      <span className="text-2xl mb-2 block">{emoji}</span>
      <h3 className={`font-semibold text-sm ${active ? "text-white" : "text-[#37352f]"}`}>
        {title}
      </h3>
      <p className={`text-xs ${active ? "text-white/70" : "text-[#6b6b6b]"}`}>
        {description}
      </p>
    </button>
  );
}

// Term Card Component
function TermCard({
  term,
  isExpanded,
  onToggle,
}: {
  term: GlossaryTerm;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const relatedTerms = getRelatedTerms(term.id);
  const categoryInfo = termCategories.find((c) => c.id === term.category);

  return (
    <div
      id={term.id}
      className={`bg-white rounded-lg border transition-all ${
        isExpanded ? "border-[#37352f] shadow-sm" : "border-[#e9e9e7]"
      }`}
    >
      <button
        onClick={onToggle}
        className="w-full p-4 text-left flex items-start justify-between gap-4"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-semibold text-[#37352f]">{term.term}</h3>
            <span className="text-[10px] px-1.5 py-0.5 bg-[#f7f6f3] text-[#6b6b6b] rounded">
              {categoryInfo?.emoji} {categoryInfo?.name}
            </span>
          </div>
          <p className="text-sm text-[#6b6b6b]">{term.shortDefinition}</p>
        </div>
        <span className="text-[#9b9a97] flex-shrink-0">
          {isExpanded ? "▼" : "▶"}
        </span>
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-[#e9e9e7] pt-4">
          {/* Full Definition */}
          <div>
            <h4 className="text-xs font-semibold text-[#37352f] mb-2">
              📖 Full Definition
            </h4>
            <p className="text-sm text-[#6b6b6b] leading-relaxed">
              {term.fullDefinition}
            </p>
          </div>

          {/* Example */}
          {term.example && (
            <div className="bg-[#f7f6f3] border border-[#e9e9e7] rounded-lg p-3">
              <h4 className="text-xs font-semibold text-[#37352f] mb-1">
                💡 Example
              </h4>
              <p className="text-sm text-[#6b6b6b]">{term.example}</p>
            </div>
          )}

          {/* Formula */}
          {term.formula && (
            <div className="bg-[#f7f6f3] border border-[#e9e9e7] rounded-lg p-3">
              <h4 className="text-xs font-semibold text-[#37352f] mb-1">
                📐 Formula
              </h4>
              <p className="text-sm font-mono text-[#37352f]">{term.formula}</p>
            </div>
          )}

          {/* Related Terms */}
          {relatedTerms.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-[#37352f] mb-2">
                🔗 Related Terms
              </h4>
              <div className="flex flex-wrap gap-2">
                {relatedTerms.map((related) => (
                  <a
                    key={related.id}
                    href={`#${related.id}`}
                    className="text-xs bg-[#f7f6f3] text-[#6b6b6b] px-2 py-1 rounded hover:bg-[#e9e9e7] transition-colors"
                  >
                    {related.term}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
