import { Suspense } from "react";
import { CategoryTiles } from "@/components/app/CategoryTiles";
import { FeaturedCarousel } from "@/components/app/FeaturedCarousel";
import { FeaturedCarouselSkeleton } from "@/components/app/FeaturedCarouselSkeleton";
import { ProductSection } from "@/components/app/ProductSection";
import { sanityFetch } from "@/sanity/lib/live";
import { ALL_CATEGORIES_QUERY } from "@/lib/sanity/queries/categories";
import {
  FEATURED_PRODUCTS_QUERY,
  FILTER_PRODUCTS_BY_NAME_QUERY,
  FILTER_PRODUCTS_BY_PRICE_ASC_QUERY,
  FILTER_PRODUCTS_BY_PRICE_DESC_QUERY,
  FILTER_PRODUCTS_BY_RELEVANCE_QUERY,
} from "@/lib/sanity/queries/products";
import { FILTER_CONFIG_QUERY } from "@/lib/sanity/queries/filterConfig";

interface PageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    color?: string;
    material?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    inStock?: string;
  }>;
}

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams;
  const searchQuery = params.q ?? "";
  const categorySlug = params.category ?? "";
  const colors = params.color ? params.color.split(",").filter(Boolean) : [];
  const materials = params.material ? params.material.split(",").filter(Boolean) : [];
  const minPrice = Number(params.minPrice) || 0;
  const maxPrice = Number(params.maxPrice) || 0;
  const sort = params.sort ?? "name";
  const inStock = params.inStock === "true";

  const getQuery = () => {
    if (searchQuery && sort === "relevance") return FILTER_PRODUCTS_BY_RELEVANCE_QUERY;
    switch (sort) {
      case "price_asc": return FILTER_PRODUCTS_BY_PRICE_ASC_QUERY;
      case "price_desc": return FILTER_PRODUCTS_BY_PRICE_DESC_QUERY;
      case "relevance": return FILTER_PRODUCTS_BY_RELEVANCE_QUERY;
      default: return FILTER_PRODUCTS_BY_NAME_QUERY;
    }
  };

  const [{ data: products }, { data: categories }, { data: featuredProducts }, { data: filterConfig }] =
    await Promise.all([
      sanityFetch({
        query: getQuery(),
        params: { searchQuery, categorySlug, colors, materials, minPrice, maxPrice, inStock },
      }),
      sanityFetch({ query: ALL_CATEGORIES_QUERY }),
      sanityFetch({ query: FEATURED_PRODUCTS_QUERY }),
      sanityFetch({ query: FILTER_CONFIG_QUERY }),
    ]);

  const heading = categorySlug
    ? (categories?.find((c) => c.slug === categorySlug)?.title ?? categorySlug)
    : "All Products";

  return (
    <div>
      {/* Hero carousel */}
      <Suspense fallback={<FeaturedCarouselSkeleton />}>
        <FeaturedCarousel products={featuredProducts} />
      </Suspense>

      {/* Category bar */}
      <div className="border-b border-border bg-card">
        <CategoryTiles
          categories={categories}
          activeCategory={categorySlug || undefined}
        />
      </div>

      {/* Shop section header */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex items-baseline gap-3">
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            {heading}
          </h1>
          {searchQuery && (
            <span className="text-sm text-muted-foreground">
              for &ldquo;{searchQuery}&rdquo;
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Premium furniture for your home
        </p>
      </div>

      {/* Products grid + filters */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <ProductSection
          categories={categories}
          products={products}
          searchQuery={searchQuery}
          colors={filterConfig?.colors ?? undefined}
          materials={filterConfig?.materials ?? undefined}
        />
      </div>
    </div>
  );
}
