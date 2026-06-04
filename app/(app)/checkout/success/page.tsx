import { redirect } from "next/navigation";
import { SuccessClient } from "./SuccessClient";
import {
  getCheckoutSession,
  createOrderFromSession,
} from "@/lib/actions/checkout";

export const metadata = {
  title: "Order Confirmed | Nexora",
  description: "Your order has been placed successfully",
};

interface SuccessPageProps {
  searchParams: Promise<{ session_id?: string }>;
}

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
  const params = await searchParams;
  const sessionId = params.session_id;

  if (!sessionId) {
    redirect("/");
  }

  // Fallback: create the order from session data if the Stripe webhook
  // hasn't fired yet (common in local dev without Stripe CLI).
  // The function is idempotent — safe to call even if webhook already ran.
  await createOrderFromSession(sessionId);

  const result = await getCheckoutSession(sessionId);

  if (!result.success || !result.session) {
    redirect("/");
  }

  return <SuccessClient session={result.session} />;
}
