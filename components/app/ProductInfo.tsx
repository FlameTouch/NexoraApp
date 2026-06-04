import Link from "next/link";
import { AddToCartButton } from "@/components/app/AddToCartButton";
import { AskAISimilarButton } from "@/components/app/AskAISimilarButton";
import { StockBadge } from "@/components/app/StockBadge";
import { StarRating } from "@/components/app/StarRating";
import { formatPrice } from "@/lib/utils";
import type { PRODUCT_BY_SLUG_QUERYResult } from "@/sanity.types";

type BaseProduct = NonNullable<PRODUCT_BY_SLUG_QUERYResult>;
type ProductWithReviews = BaseProduct & {
  reviewCount?: number;
  reviewAvg?: number | null;
};

interface ProductInfoProps {
  product: ProductWithReviews;
}

export function ProductInfo({ product }: ProductInfoProps) {
  const imageUrl = product.images?.[0]?.asset?.url;

  const materialStr = Array.isArray(product.material)
    ? product.material.join(", ")
    : (product.material as string | null | undefined) ?? "";
  const colorStr = Array.isArray(product.color)
    ? product.color.join(", ")
    : (product.color as string | null | undefined) ?? "";

  const specs = [
    materialStr && { label: "Material", value: materialStr },
    colorStr && { label: "Color", value: colorStr },
    product.dimensions && { label: "Dimensions", value: product.dimensions },
    product.assemblyRequired !== null && {
      label: "Assembly",
      value: product.assemblyRequired ? "Required" : "Not required",
    },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <div className="flex flex-col gap-6">
      {/* Category breadcrumb */}
      {product.category && (
        <Link
          href={`/?category=${product.category.slug}`}
          className="text-xs font-medium uppercase tracking-widest text-muted-foreground transition-colors hover:text-accent"
        >
          {product.category.title}
        </Link>
      )}

      {/* Title */}
      <h1 className="text-3xl font-bold leading-tight tracking-tight text-foreground lg:text-4xl">
        {product.name}
      </h1>

      {/* Rating summary */}
      {product.reviewCount != null && product.reviewCount > 0 ? (
        <div className="flex items-center gap-2">
          <StarRating
            value={Math.round(product.reviewAvg ?? 0)}
            readonly
            size="sm"
          />
          <span className="text-sm text-muted-foreground">
            {(product.reviewAvg ?? 0).toFixed(1)} · {product.reviewCount}{" "}
            {product.reviewCount === 1 ? "review" : "reviews"}
          </span>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No reviews yet</p>
      )}

      {/* Price */}
      <p className="text-2xl font-bold text-foreground">
        {formatPrice(product.price)}
      </p>

      {/* Description */}
      {product.description && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          {product.description}
        </p>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-2.5">
        <StockBadge productId={product._id} stock={product.stock ?? 0} />
        <AddToCartButton
          productId={product._id}
          name={product.name ?? "Unknown Product"}
          price={product.price ?? 0}
          image={imageUrl ?? undefined}
          stock={product.stock ?? 0}
        />
        <AskAISimilarButton productName={product.name ?? "this product"} />
      </div>

      {/* Specs table */}
      {specs.length > 0 && (
        <dl className="divide-y divide-border border-t border-border pt-6">
          {specs.map(({ label, value }) => (
            <div key={label} className="flex justify-between py-3 text-sm">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium capitalize text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
