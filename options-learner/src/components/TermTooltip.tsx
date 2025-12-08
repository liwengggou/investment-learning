"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { getTermById, GlossaryTerm } from "@/lib/glossary";

interface TermTooltipProps {
  termId: string;
  children?: React.ReactNode;
  className?: string;
}

/**
 * TermTooltip - Shows a definition tooltip when hovering/clicking on a term
 * Usage: <TermTooltip termId="delta">Delta</TermTooltip>
 */
export default function TermTooltip({
  termId,
  children,
  className = "",
}: TermTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<"top" | "bottom">("bottom");
  const tooltipRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);

  const term = getTermById(termId);

  useEffect(() => {
    if (isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      
      // If less than 200px below, show tooltip above
      if (spaceBelow < 200 && spaceAbove > spaceBelow) {
        setPosition("top");
      } else {
        setPosition("bottom");
      }
    }
  }, [isOpen]);

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        tooltipRef.current &&
        !tooltipRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  if (!term) {
    return <span className={className}>{children || termId}</span>;
  }

  return (
    <span className="relative inline-block">
      <span
        ref={triggerRef}
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        className={`border-b border-dashed border-[#9b9a97] text-[#37352f] cursor-help hover:text-[#6b6b6b] hover:border-[#6b6b6b] transition-colors ${className}`}
      >
        {children || term.term}
      </span>

      {isOpen && (
        <div
          ref={tooltipRef}
          className={`absolute z-50 w-72 sm:w-80 p-3 bg-white rounded-lg shadow-lg border border-[#e9e9e7] ${
            position === "top" ? "bottom-full mb-2" : "top-full mt-2"
          } left-1/2 -translate-x-1/2`}
          onMouseEnter={() => setIsOpen(true)}
          onMouseLeave={() => setIsOpen(false)}
        >
          {/* Arrow */}
          <div
            className={`absolute left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-[#e9e9e7] rotate-45 ${
              position === "top"
                ? "bottom-[-6px] border-r border-b"
                : "top-[-6px] border-l border-t"
            }`}
          />

          <div className="relative">
            <div className="flex items-start justify-between mb-2">
              <h4 className="font-semibold text-[#37352f] text-sm">
                {term.term}
              </h4>
              <span className="text-[10px] px-1.5 py-0.5 bg-[#f7f6f3] text-[#6b6b6b] rounded">
                {term.category}
              </span>
            </div>

            <p className="text-xs text-[#6b6b6b] mb-2">{term.shortDefinition}</p>

            {term.example && (
              <div className="text-xs bg-[#f7f6f3] text-[#6b6b6b] p-2 rounded mb-2">
                <span className="font-medium text-[#37352f]">💡 Example:</span> {term.example}
              </div>
            )}

            {term.formula && (
              <div className="text-xs bg-[#f7f6f3] text-[#37352f] p-2 rounded font-mono mb-2">
                {term.formula}
              </div>
            )}

            <Link
              href={`/learn#${term.id}`}
              className="text-xs text-[#37352f] hover:underline flex items-center gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              📚 Learn more →
            </Link>
          </div>
        </div>
      )}
    </span>
  );
}

/**
 * TermHighlight - A simpler inline term that just highlights without tooltip
 */
export function TermHighlight({
  termId,
  children,
}: {
  termId: string;
  children?: React.ReactNode;
}) {
  const term = getTermById(termId);
  return (
    <Link
      href={`/learn#${termId}`}
      className="text-[#37352f] hover:text-[#6b6b6b] hover:underline"
    >
      {children || term?.term || termId}
    </Link>
  );
}

/**
 * Helper component to render text with automatic term detection and tooltips
 */
interface AutoTermsProps {
  text: string;
  terms: string[]; // Array of term IDs to highlight in the text
}

export function AutoTerms({ text, terms }: AutoTermsProps) {
  // Build a map of term names to IDs
  const termMap = new Map<string, string>();
  terms.forEach((termId) => {
    const term = getTermById(termId);
    if (term) {
      termMap.set(term.term.toLowerCase(), termId);
    }
  });

  // Simple word-by-word replacement (could be improved with better parsing)
  const words = text.split(/(\s+)/);
  
  return (
    <>
      {words.map((word, index) => {
        const cleanWord = word.toLowerCase().replace(/[.,!?;:]/g, "");
        const termId = termMap.get(cleanWord);
        
        if (termId) {
          const punctuation = word.match(/[.,!?;:]+$/)?.[0] || "";
          const actualWord = word.slice(0, word.length - punctuation.length);
          return (
            <span key={index}>
              <TermTooltip termId={termId}>{actualWord}</TermTooltip>
              {punctuation}
            </span>
          );
        }
        
        return <span key={index}>{word}</span>;
      })}
    </>
  );
}
