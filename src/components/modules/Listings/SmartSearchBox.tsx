"use client";

import { useState } from "react";
import { Loader2, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IListingFilters } from "@/types/listing.types";
import {
  isSmartSearchEnabled,
  parseSmartSearch,
} from "@/services/ai.services";

interface SmartSearchBoxProps {
  onApplyParsedFilters: (filters: IListingFilters, usedAI: boolean) => void;
  onRemoveChip: (key: keyof IListingFilters) => void;
}

interface FilterChip {
  key: keyof IListingFilters;
  label: string;
}

const buildChips = (filters: IListingFilters): FilterChip[] => {
  const chips: FilterChip[] = [];
  if (filters.type) chips.push({ key: "type", label: `Type: ${filters.type}` });
  if (filters.area) chips.push({ key: "area", label: `Area: ${filters.area}` });
  if (filters.genderPreference) {
    chips.push({
      key: "genderPreference",
      label: `For: ${filters.genderPreference}`,
    });
  }
  if (filters.minPrice !== undefined) {
    chips.push({ key: "minPrice", label: `Min: ৳${filters.minPrice}` });
  }
  if (filters.maxPrice !== undefined) {
    chips.push({ key: "maxPrice", label: `Max: ৳${filters.maxPrice}` });
  }
  if (filters.hasDiscount) {
    chips.push({ key: "hasDiscount", label: "Student Discount" });
  }
  if (filters.sortBy) {
    chips.push({
      key: "sortBy",
      label: `Sort: ${filters.sortBy} (${filters.sortOrder || "asc"})`,
    });
  }
  if (filters.search) {
    chips.push({ key: "search", label: `Keyword: ${filters.search}` });
  }
  return chips;
};

export default function SmartSearchBox({
  onApplyParsedFilters,
  onRemoveChip,
}: SmartSearchBoxProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [chips, setChips] = useState<FilterChip[]>([]);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  if (!isSmartSearchEnabled) return null;

  const handleSmartSearch = async () => {
    const trimmed = query.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setStatusNote(null);

    try {
      const result = await parseSmartSearch(trimmed);
      setChips(buildChips(result.filters));
      setStatusNote(
        result.usedAI
          ? "AI extracted filters below — click any chip to remove or adjust below."
          : "Applied standard text search."
      );
      onApplyParsedFilters(result.filters, result.usedAI);
    } finally {
      setLoading(false);
    }
  };

  const handleChipRemove = (key: keyof IListingFilters) => {
    setChips((prev) => prev.filter((c) => c.key !== key));
    onRemoveChip(key);
  };

  return (
    <div className="space-y-2 pb-4 border-b border-slate-200 dark:border-slate-700">
      <Label className="text-slate-700 dark:text-slate-300 text-sm flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
        Smart Search (EN / বাংলা)
      </Label>
      <div className="flex gap-1.5">
        <Input
          placeholder="e.g. 5000 takar moddhe Mirpur e girls seat"
          value={query}
          maxLength={300}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSmartSearch()}
          className="text-xs"
        />
        <Button
          type="button"
          size="sm"
          onClick={handleSmartSearch}
          disabled={loading || !query.trim()}
          className="bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 px-2.5"
          title="Parse with AI"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
        </Button>
      </div>

      {statusNote && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {statusNote}
        </p>
      )}

      {chips.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {chips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
            >
              {chip.label}
              <button
                type="button"
                onClick={() => handleChipRemove(chip.key)}
                className="hover:text-red-500"
                aria-label={`Remove ${chip.label}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
