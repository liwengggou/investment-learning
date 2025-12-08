"use client";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  value,
  onChange,
  placeholder = "Search strategies...",
}: SearchBarProps) {
  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-base">🔍</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-[#f7f6f3] border border-[#e9e9e7] rounded-md pl-10 pr-4 py-2 text-[#37352f] placeholder-[#9b9a97] focus:outline-none focus:ring-2 focus:ring-[#37352f]/20 focus:border-[#37352f]/30 transition-all text-sm"
      />
    </div>
  );
}
