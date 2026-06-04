import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { writeClient, client } from "@/sanity/lib/client";
import { EXISTING_USER_REVIEW_QUERY } from "@/lib/sanity/queries/reviews";

export async function POST(request: Request) {
  // Authentication required
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { error: "You must be signed in to leave a review" },
      { status: 401 },
    );
  }

  try {
    const body = await request.json();
    const { productId, rating, text, customerName } = body;

    if (!productId || !rating || !text || !customerName) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    if (typeof rating !== "number" || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be between 1 and 5" },
        { status: 400 },
      );
    }

    if (typeof text !== "string" || text.trim().length < 10) {
      return NextResponse.json(
        { error: "Review must be at least 10 characters" },
        { status: 400 },
      );
    }

    if (typeof customerName !== "string" || !customerName.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    // One review per user per product
    const existing = await client.fetch(EXISTING_USER_REVIEW_QUERY, {
      productId,
      clerkUserId: userId,
    });

    if (existing) {
      return NextResponse.json(
        { error: "You have already reviewed this product" },
        { status: 409 },
      );
    }

    const review = await writeClient.create({
      _type: "review",
      product: { _type: "reference", _ref: productId },
      customerName: customerName.trim().slice(0, 100),
      rating: Math.round(rating),
      text: text.trim().slice(0, 1000),
      clerkUserId: userId,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, id: review._id });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit review" },
      { status: 500 },
    );
  }
}
