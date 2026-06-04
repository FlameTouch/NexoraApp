"use client";

import { Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCartActions, useCartItem } from "@/lib/store/cart-store-provider";
import { cn } from "@/lib/utils";

interface AddToCartButtonProps {
  productId: string;
  name: string;
  price: number;
  image?: string;
  stock: number;
  className?: string;
}

export function AddToCartButton({
  productId,
  name,
  price,
  image,
  stock,
  className,
}: AddToCartButtonProps) {
  const { addItem, updateQuantity } = useCartActions();
  const cartItem = useCartItem(productId);

  const quantityInCart = cartItem?.quantity ?? 0;
  const isOutOfStock = stock <= 0;
  const isAtMax = quantityInCart >= stock;

  const handleAdd = () => {
    if (quantityInCart < stock) {
      addItem({ productId, name, price, image }, 1);
      toast.success(`Added to cart`);
    }
  };

  const handleDecrement = () => {
    if (quantityInCart > 0) {
      updateQuantity(productId, quantityInCart - 1);
    }
  };

  if (isOutOfStock) {
    return (
      <Button disabled variant="secondary" className={cn("h-10 w-full text-sm", className)}>
        Out of Stock
      </Button>
    );
  }

  if (quantityInCart === 0) {
    return (
      <Button onClick={handleAdd} className={cn("h-10 w-full gap-2 text-sm", className)}>
        <ShoppingBag className="h-4 w-4" />
        Add to Cart
      </Button>
    );
  }

  return (
    <div
      className={cn(
        "flex h-10 w-full items-center overflow-hidden rounded-lg border border-border bg-card",
        className,
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        className="h-full flex-1 rounded-none border-r border-border"
        onClick={handleDecrement}
        aria-label="Remove one"
      >
        <Minus className="h-3.5 w-3.5" />
      </Button>
      <span className="flex-1 text-center text-sm font-semibold tabular-nums">
        {quantityInCart}
      </span>
      <Button
        variant="ghost"
        size="icon"
        className="h-full flex-1 rounded-none border-l border-border disabled:opacity-30"
        onClick={handleAdd}
        disabled={isAtMax}
        aria-label="Add one more"
      >
        <Plus className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
