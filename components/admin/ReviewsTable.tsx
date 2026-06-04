"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StarRating } from "@/components/app/StarRating";
import { formatDate } from "@/lib/utils";
interface ReviewItem {
  _id: string;
  customerName: string | null;
  rating: number | null;
  text: string | null;
  createdAt: string | null;
  clerkUserId: string | null;
  product: {
    _id: string;
    name: string | null;
    slug: string | null;
  } | null;
}

interface ReviewsTableProps {
  reviews: ReviewItem[];
}

export function ReviewsTable({ reviews }: ReviewsTableProps) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this review? This cannot be undone.")) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Failed to delete");
      }

      toast.success("Review deleted");
      startTransition(() => router.refresh());
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete review");
    } finally {
      setDeletingId(null);
    }
  };

  if (reviews.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card px-6 py-16 text-center">
        <p className="text-sm text-muted-foreground">No reviews yet.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Customer
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Product
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Rating
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Review
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Date
              </th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {reviews.map((review: ReviewItem) => (
              <tr
                key={review._id}
                className="transition-colors hover:bg-muted/20"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold uppercase">
                      {(review.customerName ?? "?").charAt(0)}
                    </div>
                    <span className="font-medium">{review.customerName}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  {review.product ? (
                    <Link
                      href={`/products/${review.product.slug}`}
                      target="_blank"
                      className="flex items-center gap-1 text-primary hover:underline"
                    >
                      {review.product.name}
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <StarRating value={review.rating ?? 0} readonly size="xs" />
                    <span className="text-xs text-muted-foreground">
                      ({review.rating}/5)
                    </span>
                  </div>
                </td>
                <td className="max-w-xs px-4 py-3">
                  <p className="line-clamp-2 text-muted-foreground">
                    {review.text}
                  </p>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                  {review.createdAt
                    ? formatDate(review.createdAt, "short")
                    : "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => handleDelete(review._id)}
                    disabled={deletingId === review._id}
                  >
                    {deletingId === review._id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                    <span className="sr-only">Delete review</span>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
