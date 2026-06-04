"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useEffect } from "react";
import { X, SlidersHorizontal } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { COLORS, MATERIALS, SORT_OPTIONS } from "@/lib/constants/filters";
import { cn } from "@/lib/utils";
import type { ALL_CATEGORIES_QUERYResult } from "@/sanity.types";

interface FilterOption {
  value: string;
  label: string;
}

interface ProductFiltersProps {
  categories: ALL_CATEGORIES_QUERYResult;
  colors?: FilterOption[];
  materials?: FilterOption[];
}

export function ProductFilters({ categories, colors: colorsProp, materials: materialsProp }: ProductFiltersProps) {
  const colorsOptions = colorsProp ?? COLORS;
  const materialsOptions = materialsProp ?? MATERIALS;
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentSearch = searchParams.get("q") ?? "";
  const currentCategory = searchParams.get("category") ?? "";
  const currentColors = (searchParams.get("color") ?? "").split(",").filter(Boolean);
  const currentMaterials = (searchParams.get("material") ?? "").split(",").filter(Boolean);
  const currentSort = searchParams.get("sort") ?? "name";
  const urlMinPrice = Number(searchParams.get("minPrice")) || 0;
  const urlMaxPrice = Number(searchParams.get("maxPrice")) || 5000;
  const currentInStock = searchParams.get("inStock") === "true";

  const [priceRange, setPriceRange] = useState<[number, number]>([urlMinPrice, urlMaxPrice]);

  useEffect(() => {
    setPriceRange([urlMinPrice, urlMaxPrice]);
  }, [urlMinPrice, urlMaxPrice]);

  const isSearchActive = !!currentSearch;
  const isCategoryActive = !!currentCategory;
  const isColorActive = currentColors.length > 0;
  const isMaterialActive = currentMaterials.length > 0;
  const isPriceActive = urlMinPrice > 0 || urlMaxPrice < 5000;
  const isInStockActive = currentInStock;

  const activeFilterCount = [
    isSearchActive,
    isCategoryActive,
    isColorActive,
    isMaterialActive,
    isPriceActive,
    isInStockActive,
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  const updateParams = useCallback(
    (updates: Record<string, string | number | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "" || value === 0) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      }
      router.push(`?${params.toString()}`, { scroll: false });
    },
    [router, searchParams],
  );

  const toggleMultiFilter = useCallback(
    (key: string, value: string, current: string[]) => {
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      updateParams({ [key]: next.length > 0 ? next.join(",") : null });
    },
    [updateParams],
  );

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = formData.get("search") as string;
    updateParams({ q: q || null });
  };

  const clearSingleFilter = (key: string) => {
    if (key === "price") {
      updateParams({ minPrice: null, maxPrice: null });
    } else {
      updateParams({ [key]: null });
    }
  };

  return (
    <div className="space-y-5 rounded-xl border border-border bg-card p-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {hasActiveFilters && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-accent-foreground">
              {activeFilterCount}
            </span>
          )}
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => router.push("/", { scroll: false })}
            className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-accent"
          >
            <X className="h-3.5 w-3.5" />
            Clear all
          </button>
        )}
      </div>

      {/* Divider */}
      <div className="h-px bg-border" />

      {/* Search */}
      <FilterSection label="Search" isActive={isSearchActive} onClear={() => clearSingleFilter("q")}>
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <Input
            name="search"
            placeholder="Search products…"
            defaultValue={currentSearch}
            className={cn("h-9 flex-1 text-sm", isSearchActive && "border-accent ring-1 ring-accent")}
          />
          <Button type="submit" size="sm" className="h-9 px-3 text-xs">
            Go
          </Button>
        </form>
      </FilterSection>

      {/* Category */}
      <FilterSection label="Category" isActive={isCategoryActive} onClear={() => clearSingleFilter("category")}>
        <Select
          value={currentCategory || "all"}
          onValueChange={(v) => updateParams({ category: v === "all" ? null : v })}
        >
          <SelectTrigger className={cn("h-9 text-sm", isCategoryActive && "border-accent ring-1 ring-accent")}>
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat._id} value={cat.slug ?? ""}>{cat.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterSection>

      {/* Color */}
      <FilterSection
        label={isColorActive ? `Color (${currentColors.length})` : "Color"}
        isActive={isColorActive}
        onClear={() => clearSingleFilter("color")}
      >
        <div className="flex flex-wrap gap-1.5">
          {colorsOptions.map((c) => {
            const selected = currentColors.includes(c.value);
            return (
              <button
                key={c.value}
                type="button"
                onClick={() => toggleMultiFilter("color", c.value, currentColors)}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                  selected
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border bg-background text-muted-foreground hover:border-accent/60 hover:text-foreground",
                )}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Material */}
      <FilterSection
        label={isMaterialActive ? `Material (${currentMaterials.length})` : "Material"}
        isActive={isMaterialActive}
        onClear={() => clearSingleFilter("material")}
      >
        <div className="flex flex-wrap gap-1.5">
          {materialsOptions.map((m) => {
            const selected = currentMaterials.includes(m.value);
            return (
              <button
                key={m.value}
                type="button"
                onClick={() => toggleMultiFilter("material", m.value, currentMaterials)}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                  selected
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border bg-background text-muted-foreground hover:border-accent/60 hover:text-foreground",
                )}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Price Range */}
      <FilterSection label={`Price: $${priceRange[0]} – $${priceRange[1]}`} isActive={isPriceActive} onClear={() => clearSingleFilter("price")}>
        <Slider
          min={0}
          max={5000}
          step={100}
          value={priceRange}
          onValueChange={(v) => setPriceRange(v as [number, number])}
          onValueCommit={([min, max]) =>
            updateParams({ minPrice: min > 0 ? min : null, maxPrice: max < 5000 ? max : null })
          }
          className="mt-3"
        />
      </FilterSection>

      {/* In Stock */}
      <FilterSection label="Availability" isActive={isInStockActive} onClear={() => clearSingleFilter("inStock")}>
        <label className="flex cursor-pointer items-center gap-2.5">
          <div className="relative">
            <input
              type="checkbox"
              checked={currentInStock}
              onChange={(e) => updateParams({ inStock: e.target.checked ? "true" : null })}
              className="peer sr-only"
            />
            <div className="h-5 w-5 rounded border border-input bg-background transition-colors peer-checked:border-accent peer-checked:bg-accent" />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 peer-checked:opacity-100">
              <svg className="h-3 w-3 text-accent-foreground" viewBox="0 0 12 12" fill="none">
                <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <span className="text-sm text-foreground">In stock only</span>
        </label>
      </FilterSection>

      {/* Sort */}
      <div className="h-px bg-border" />
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Sort by</p>
        <Select value={currentSort} onValueChange={(v) => updateParams({ sort: v })}>
          <SelectTrigger className="h-9 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

function FilterSection({
  label,
  isActive,
  onClear,
  children,
}: {
  label: string;
  isActive: boolean;
  onClear: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className={cn("text-xs font-medium uppercase tracking-wide", isActive ? "text-accent" : "text-muted-foreground")}>
          {label}
        </p>
        {isActive && (
          <button
            type="button"
            onClick={onClear}
            className="text-muted-foreground transition-colors hover:text-accent"
            aria-label={`Clear ${label} filter`}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {children}
    </div>
  );
}
