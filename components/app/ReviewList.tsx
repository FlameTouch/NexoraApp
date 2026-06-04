import { MessageSquare } from "lucide-react";
import { StarRating } from "@/components/app/StarRating";
import { formatDate } from "@/lib/utils";

interface Review {
  _id: string;
  customerName: string | null;
  rating: number | null;
  text: string | null;
  createdAt: string | null;
  clerkUserId?: string | null;
}

interface ReviewListProps {
  reviews: Review[];
}

export function ReviewList({ reviews }: ReviewListProps) {
  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center">
        <MessageSquare className="h-10 w-10 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">
          No reviews yet. Be the first to share your experience.
        </p>
      </div>
    );
  }

  const avg =
    reviews.reduce((sum: number, r: Review) => sum + (r.rating ?? 0), 0) / reviews.length;
  const rounded = Math.round(avg * 10) / 10;

  return (
    <div className="space-y-8">
      {/* Summary row */}
      <div className="flex items-center gap-5 border-b border-border pb-6">
        <div className="text-center">
          <p className="text-5xl font-bold tracking-tight">{rounded.toFixed(1)}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">out of 5</p>
        </div>
        <div className="flex flex-col gap-1">
          <StarRating value={Math.round(avg)} readonly size="md" />
          <p className="text-sm text-muted-foreground">
            Based on {reviews.length}{" "}
            {reviews.length === 1 ? "review" : "reviews"}
          </p>
        </div>
      </div>

      {/* Individual reviews */}
      <div className="divide-y divide-border">
        {reviews.map((review) => (
          <article key={review._id} className="py-6 first:pt-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold uppercase text-secondary-foreground">
                  {(review.customerName ?? "?").charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold leading-none">
                    {review.customerName}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {review.createdAt
                      ? formatDate(review.createdAt, "long")
                      : "Unknown date"}
                  </p>
                </div>
              </div>
              <StarRating
                value={review.rating ?? 0}
                readonly
                size="xs"
                className="mt-0.5 shrink-0"
              />
            </div>
            <p className="mt-3 pl-12 text-sm leading-relaxed text-muted-foreground">
              {review.text}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
