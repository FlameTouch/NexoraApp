import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { sanityFetch } from "@/sanity/lib/live";
import { client } from "@/sanity/lib/client";
import { PRODUCT_BY_SLUG_QUERY } from "@/lib/sanity/queries/products";
import { REVIEWS_BY_PRODUCT_QUERY, EXISTING_USER_REVIEW_QUERY } from "@/lib/sanity/queries/reviews";
import { ProductGallery } from "@/components/app/ProductGallery";
import { ProductInfo } from "@/components/app/ProductInfo";
import { ReviewList } from "@/components/app/ReviewList";
import { ReviewForm } from "@/components/app/ReviewForm";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const { data: product } = await sanityFetch({
    query: PRODUCT_BY_SLUG_QUERY,
    params: { slug },
  });

  if (!product) {
    notFound();
  }

  const [{ data: reviews }, { userId }] = await Promise.all([
    sanityFetch({
      query: REVIEWS_BY_PRODUCT_QUERY,
      params: { productId: product._id },
    }),
    auth(),
  ]);

  // Check if current user already left a review (server-side, non-live fetch)
  let hasReviewed = false;
  if (userId) {
    const existing = await client.fetch(EXISTING_USER_REVIEW_QUERY, {
      productId: product._id,
      clerkUserId: userId,
    });
    hasReviewed = !!existing;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Product section */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <ProductGallery images={product.images} productName={product.name} />
          <ProductInfo product={product} />
        </div>
      </div>

      {/* Reviews section */}
      <div className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
            {/* Review list */}
            <div>
              <h2 className="mb-8 text-xl font-semibold tracking-tight">
                Customer Reviews
              </h2>
              <ReviewList reviews={reviews ?? []} />
            </div>

            {/* Review form */}
            <div>
              <div className="sticky top-24 rounded-xl border border-border bg-card p-6">
                <h3 className="mb-6 text-base font-semibold">Write a Review</h3>
                <ReviewForm
                  productId={product._id}
                  hasReviewed={hasReviewed}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
