"use client";

import Link from "next/link";
import Image from "next/image";
import { Grid2x2 } from "lucide-react";
import { useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import type { ALL_CATEGORIES_QUERYResult } from "@/sanity.types";

interface CategoryTilesProps {
  categories: ALL_CATEGORIES_QUERYResult;
  activeCategory?: string;
}

export function CategoryTiles({ categories, activeCategory }: CategoryTilesProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <div
      ref={scrollRef}
      className="flex gap-3 overflow-x-auto py-4 pl-4 pr-4 sm:pl-6 lg:pl-8 scrollbar-hide scroll-smooth"
    >
      {/* All Products */}
      <Link
        href="/"
        className={cn(
          "group relative shrink-0 overflow-hidden rounded-lg transition-all duration-200",
          !activeCategory
            ? "ring-2 ring-accent ring-offset-2 ring-offset-background"
            : "hover:ring-1 hover:ring-border hover:ring-offset-1",
        )}
      >
        <div className="relative h-28 w-48 sm:h-44 sm:w-72">
          <div className="absolute inset-0 bg-foreground" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Grid2x2 className="h-10 w-10 text-background/50 transition-transform duration-300 group-hover:scale-110" />
          </div>
          <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-3">
            <span className="text-sm font-semibold text-white">All Products</span>
          </div>
          {!activeCategory && (
            <div className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent" />
          )}
        </div>
      </Link>

      {/* Category tiles */}
      {categories.map((category) => {
        const isActive = activeCategory === category.slug;
        const imageUrl = category.image?.asset?.url;

        return (
          <Link
            key={category._id}
            href={`/?category=${category.slug}`}
            className={cn(
              "group relative shrink-0 overflow-hidden rounded-lg transition-all duration-200",
              isActive
                ? "ring-2 ring-accent ring-offset-2 ring-offset-background"
                : "hover:ring-1 hover:ring-border hover:ring-offset-1",
            )}
          >
            <div className="relative h-28 w-48 sm:h-44 sm:w-72">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={category.title ?? "Category"}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-accent/80" />
              )}
              <div className="absolute inset-0 bg-linear-to-t from-black/65 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3">
                <span className="text-sm font-semibold text-white">
                  {category.title}
                </span>
              </div>
              {isActive && (
                <div className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent" />
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
