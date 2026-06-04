"use client";

import { useState } from "react";
import { Loader2, Send, LogIn, CheckCircle } from "lucide-react";
import { useUser, SignInButton } from "@clerk/nextjs";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { StarRating } from "@/components/app/StarRating";
import { cn } from "@/lib/utils";

interface ReviewFormProps {
  productId: string;
  hasReviewed?: boolean;
  onSuccess?: () => void;
  className?: string;
}

export function ReviewForm({
  productId,
  hasReviewed = false,
  onSuccess,
  className,
}: ReviewFormProps) {
  const { isSignedIn, user } = useUser();
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [name, setName] = useState(
    user ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() : "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Not signed in
  if (!isSignedIn) {
    return (
      <div className={cn("flex flex-col items-center gap-4 py-6 text-center", className)}>
        <LogIn className="h-8 w-8 text-muted-foreground/50" />
        <div>
          <p className="text-sm font-medium">Sign in to write a review</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Only verified customers can leave reviews
          </p>
        </div>
        <SignInButton mode="modal">
          <Button size="sm" className="gap-2">
            <LogIn className="h-4 w-4" />
            Sign In
          </Button>
        </SignInButton>
      </div>
    );
  }

  // Already reviewed
  if (hasReviewed || submitted) {
    return (
      <div className={cn("flex flex-col items-center gap-3 py-6 text-center", className)}>
        <CheckCircle className="h-8 w-8 text-accent" />
        <div>
          <p className="text-sm font-medium">Review submitted</p>
          <p className="mt-1 text-xs text-muted-foreground">
            You have already reviewed this product. Thank you!
          </p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (rating === 0) {
      toast.error("Please select a star rating");
      return;
    }
    if (!name.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (text.trim().length < 10) {
      toast.error("Review must be at least 10 characters");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating,
          text: text.trim(),
          customerName: name.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Failed to submit review");
      }

      toast.success("Review submitted — thank you!");
      setSubmitted(true);
      onSuccess?.();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit review",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cn("space-y-5", className)}>
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Your Rating</label>
        <StarRating value={rating} onChange={setRating} size="lg" />
        {rating > 0 && (
          <p className="text-xs text-muted-foreground">
            {["", "Poor", "Fair", "Good", "Very good", "Excellent"][rating]}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="review-name" className="text-sm font-medium text-foreground">
          Your Name
        </label>
        <Input
          id="review-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Jane Smith"
          maxLength={100}
          required
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="review-text" className="text-sm font-medium text-foreground">
          Your Review
        </label>
        <Textarea
          id="review-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Share your honest experience with this product…"
          rows={4}
          maxLength={1000}
          required
        />
        <p className="text-right text-xs text-muted-foreground">
          {text.length}/1000
        </p>
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full gap-2">
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting…
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Submit Review
          </>
        )}
      </Button>
    </form>
  );
}
