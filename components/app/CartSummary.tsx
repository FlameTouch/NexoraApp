"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import {
  useTotalPrice,
  useTotalItems,
  useCartActions,
} from "@/lib/store/cart-store-provider";

interface CartSummaryProps {
  hasStockIssues?: boolean;
}

export function CartSummary({ hasStockIssues = false }: CartSummaryProps) {
  const totalPrice = useTotalPrice();
  const totalItems = useTotalItems();
  const { closeCart } = useCartActions();

  if (totalItems === 0) return null;

  return (
    <div className="shrink-0 border-t border-border bg-card p-4">
      <div className="flex items-center justify-between text-sm font-semibold text-foreground">
        <span>Subtotal</span>
        <span className="text-base">{formatPrice(totalPrice)}</span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Shipping calculated at checkout
      </p>
      <div className="mt-4 space-y-2">
        {hasStockIssues ? (
          <Button disabled className="w-full text-sm">
            Resolve stock issues first
          </Button>
        ) : (
          <Button asChild className="w-full text-sm">
            <Link href="/checkout" onClick={() => closeCart()}>
              Proceed to Checkout
            </Link>
          </Button>
        )}
        <Link
          href="/"
          className="block text-center text-xs text-muted-foreground transition-colors hover:text-accent"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
