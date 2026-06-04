import { Star } from "lucide-react";
import { sanityFetch } from "@/sanity/lib/live";
import { ALL_REVIEWS_QUERY } from "@/lib/sanity/queries/reviews";
import { ReviewsTable } from "@/components/admin/ReviewsTable";

export default async function ReviewsPage() {
  const { data: reviews } = await sanityFetch({ query: ALL_REVIEWS_QUERY });

  const totalReviews = reviews?.length ?? 0;
  const avgRating =
    totalReviews > 0
      ? (reviews ?? []).reduce(
          (sum: number, r: { rating: number | null }) => sum + (r.rating ?? 0),
          0,
        ) / totalReviews
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Reviews
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage customer product reviews
          </p>
        </div>
        {totalReviews > 0 && (
          <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-2.5">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <div className="text-sm">
              <span className="font-semibold">{avgRating.toFixed(1)}</span>
              <span className="ml-1 text-muted-foreground">
                avg · {totalReviews}{" "}
                {totalReviews === 1 ? "review" : "reviews"}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <ReviewsTable reviews={reviews ?? []} />
    </div>
  );
}
