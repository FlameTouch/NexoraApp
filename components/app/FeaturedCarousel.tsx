"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Autoplay from "embla-carousel-autoplay";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn, formatPrice } from "@/lib/utils";
import type { FEATURED_PRODUCTS_QUERYResult } from "@/sanity.types";

type FeaturedProduct = FEATURED_PRODUCTS_QUERYResult[number];

interface FeaturedCarouselProps {
  products: FEATURED_PRODUCTS_QUERYResult;
}

export function FeaturedCarousel({ products }: FeaturedCarouselProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!api) return;
    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap());
    api.on("select", () => setCurrent(api.selectedScrollSnap()));
  }, [api]);

  const scrollTo = useCallback(
    (index: number) => api?.scrollTo(index),
    [api],
  );

  if (products.length === 0) return null;

  return (
    <div className="group/carousel relative w-full overflow-hidden bg-foreground">
      <Carousel
        setApi={setApi}
        opts={{ loop: true, align: "start" }}
        plugins={[
          Autoplay({ delay: 5500, stopOnInteraction: false, stopOnMouseEnter: true }),
        ]}
        className="w-full"
      >
        <CarouselContent className="ml-0">
          {products.map((product) => (
            <CarouselItem key={product._id} className="pl-0">
              <FeaturedSlide product={product} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {/* Custom nav arrows */}
      <button
        type="button"
        onClick={() => api?.scrollPrev()}
        className="absolute left-4 top-1/2 z-10 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white opacity-0 backdrop-blur-sm transition-all duration-200 hover:bg-black/50 group-hover/carousel:opacity-100 sm:left-6"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => api?.scrollNext()}
        className="absolute right-4 top-1/2 z-10 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white opacity-0 backdrop-blur-sm transition-all duration-200 hover:bg-black/50 group-hover/carousel:opacity-100 sm:right-6"
        aria-label="Next slide"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      {/* Dot indicators */}
      {count > 1 && (
        <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1.5">
          {Array.from({ length: count }).map((_, index) => (
            <button
              key={`dot-${index}`}
              type="button"
              onClick={() => scrollTo(index)}
              className={cn(
                "h-1 rounded-full transition-all duration-300",
                current === index ? "w-6 bg-white" : "w-1 bg-white/40 hover:bg-white/70",
              )}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FeaturedSlide({ product }: { product: FeaturedProduct }) {
  const mainImage = product.images?.[0]?.asset?.url;

  return (
    <div className="relative flex min-h-105 flex-col md:min-h-120 md:flex-row lg:min-h-130">
      {/* Image — full bleed */}
      <div className="relative h-56 w-full md:absolute md:inset-0 md:h-auto">
        {mainImage ? (
          <Image
            src={mainImage}
            alt={product.name ?? "Featured product"}
            fill
            className="object-cover"
            sizes="100vw"
            priority
          />
        ) : (
          <div className="h-full w-full bg-secondary" />
        )}
        {/* Dark gradient for text legibility */}
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-black/10 md:bg-linear-to-r md:from-black/75 md:via-black/40 md:to-transparent" />
      </div>

      {/* Content — overlaid on the image */}
      <div className="relative flex w-full flex-col justify-end px-6 pb-10 pt-6 md:w-1/2 md:justify-center md:py-16 md:pl-10 lg:pl-16">
        {product.category && (
          <span className="mb-4 inline-block w-fit rounded-md border border-white/25 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-widest text-white/80">
            {product.category.title}
          </span>
        )}

        <h2 className="text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
          {product.name}
        </h2>

        {product.description && (
          <p className="mt-3 line-clamp-2 text-sm text-white/70 sm:text-base">
            {product.description}
          </p>
        )}

        <p className="mt-5 text-2xl font-bold text-white lg:text-3xl">
          {formatPrice(product.price)}
        </p>

        <div className="mt-7">
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-white/90"
          >
            Shop Now
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
