"use client";

import Link from "next/link";
import { Package, ShoppingBag, Sparkles, User } from "lucide-react";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { useCartActions, useTotalItems } from "@/lib/store/cart-store-provider";
import { useChatActions, useIsChatOpen } from "@/lib/store/chat-store-provider";

export function Header() {
  const { openCart } = useCartActions();
  const { openChat } = useChatActions();
  const isChatOpen = useIsChatOpen();
  const totalItems = useTotalItems();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary transition-opacity group-hover:opacity-80">
            <span className="text-xs font-bold text-primary-foreground tracking-tight">N</span>
          </div>
          <span className="text-base font-semibold tracking-tight text-foreground">
            Nexora
          </span>
        </Link>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          <SignedIn>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden gap-1.5 text-sm sm:flex"
            >
              <Link href="/orders">
                <Package className="h-4 w-4" />
                Orders
              </Link>
            </Button>
          </SignedIn>

          {!isChatOpen && (
            <Button
              onClick={openChat}
              size="sm"
              className="gap-1.5 bg-accent text-accent-foreground hover:bg-accent/90 shadow-sm"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="text-sm">Ask AI</span>
            </Button>
          )}

          {/* Cart */}
          <Button
            variant="ghost"
            size="icon"
            className="relative h-9 w-9"
            onClick={openCart}
          >
            <ShoppingBag className="h-4.5 w-4.5" />
            {totalItems > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground">
                {totalItems > 99 ? "99+" : totalItems}
              </span>
            )}
            <span className="sr-only">Cart ({totalItems})</span>
          </Button>

          {/* User */}
          <SignedIn>
            <UserButton
              afterSwitchSessionUrl="/"
              appearance={{ elements: { avatarBox: "h-8 w-8" } }}
            >
              <UserButton.MenuItems>
                <UserButton.Link
                  label="My Orders"
                  labelIcon={<Package className="h-4 w-4" />}
                  href="/orders"
                />
              </UserButton.MenuItems>
            </UserButton>
          </SignedIn>
          <SignedOut>
            <SignInButton mode="modal">
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <User className="h-4 w-4" />
                <span className="sr-only">Sign in</span>
              </Button>
            </SignInButton>
          </SignedOut>
        </div>
      </div>
    </header>
  );
}
