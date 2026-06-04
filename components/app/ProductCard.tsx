"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn, formatPrice } from "@/lib/utils";
import { AddToCartButton } from "@/components/app/AddToCartButton";
import { StockBadge } from "@/components/app/StockBadge";
import { StarRating } from "@/components/app/StarRating";
import type { FILTER_PRODUCTS_BY_NAME_QUERYResult } from "@/sanity.types";

type BaseProduct = FILTER_PRODUCTS_BY_NAME_QUERYResult[number];
type Product = BaseProduct & { reviewCount?: number; reviewAvg?: number | null };

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [hoveredImageIndex, setHoveredImageIndex] = useState<number | null>(null);

  const images = product.images ?? [];
  const mainImageUrl = images[0]?.asset?.url;
  const displayedImageUrl =
    hoveredImageIndex !== null ? images[hoveredImageIndex]?.asset?.url : mainImageUrl;

  const stock = product.stock ?? 0;
  const isOutOfStock = stock <= 0;
  const hasMultipleImages = images.length > 1;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/products/${product.slug}`} className="block">
        <div
          className={cn(
            "relative overflow-hidden bg-secondary",
            hasMultipleImages ? "aspect-square" : "aspect-4/5",
          )}
        >
          {displayedImageUrl ? (
            <Image
              src={displayedImageUrl}
              alt={product.name ?? "Product image"}
              fill
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground/30">
              <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}

          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/5" />

          {/* Out of stock badge */}
          {isOutOfStock && (
            <div className="absolute left-0 right-0 top-0 flex items-center justify-center bg-foreground/80 py-1.5 backdrop-blur-sm">
              <span className="text-xs font-medium tracking-wide text-background uppercase">
                Out of Stock
              </span>
            </div>
          )}

          {/* Category chip */}
          {product.category && !isOutOfStock && (
            <span className="absolute left-2.5 top-2.5 rounded-md bg-card/90 px-2 py-0.5 text-[11px] font-medium text-foreground backdrop-blur-sm">
              {product.category.title}
            </span>
          )}
        </div>
      </Link>

      {/* Thumbnail strip */}
      {hasMultipleImages && (
        <div className="flex gap-1.5 border-t border-border bg-muted/30 p-2">
          {images.map((image, index) => (
            <button
              key={image._key ?? index}
              type="button"
              className={cn(
                "relative h-12 flex-1 overflow-hidden rounded-md transition-all duration-200",
                hoveredImageIndex === index
                  ? "ring-2 ring-accent ring-offset-1"
                  : "opacity-40 hover:opacity-80",
              )}
              onMouseEnter={() => setHoveredImageIndex(index)}
              onMouseLeave={() => setHoveredImageIndex(null)}
            >
              {image.asset?.url && (
                <Image
                  src={image.asset.url}
                  alt={`${product.name} view ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Content */}
      <div className="flex grow flex-col gap-3 p-4">
        <div className="flex-1">
          <Link href={`/products/${product.slug}`} className="block">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
              {product.name}
            </h3>
          </Link>

          {/* Rating row */}
          {product.reviewCount != null && product.reviewCount > 0 ? (
            <div className="mt-1.5 flex items-center gap-1.5">
              <StarRating
                value={Math.round(product.reviewAvg ?? 0)}
                readonly
                size="xs"
              />
              <span className="text-[11px] text-muted-foreground">
                ({product.reviewCount})
              </span>
            </div>
          ) : (
            <p className="mt-1.5 text-[11px] text-muted-foreground/60">No reviews yet</p>
          )}

          <div className="mt-2 flex items-baseline justify-between">
            <p className="text-lg font-bold tracking-tight text-foreground">
              {formatPrice(product.price)}
            </p>
            <StockBadge productId={product._id} stock={stock} />
          </div>
        </div>

        <AddToCartButton
          productId={product._id}
          name={product.name ?? "Unknown Product"}
          price={product.price ?? 0}
          image={mainImageUrl ?? undefined}
          stock={stock}
        />
      </div>
    </article>
  );
}
