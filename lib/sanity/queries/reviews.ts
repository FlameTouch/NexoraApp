import { defineQuery } from "next-sanity";

export const REVIEWS_BY_PRODUCT_QUERY = defineQuery(`
  *[_type == "review" && product._ref == $productId] | order(createdAt desc) {
    _id,
    customerName,
    rating,
    text,
    createdAt,
    clerkUserId
  }
`);

export const ALL_REVIEWS_QUERY = defineQuery(`
  *[_type == "review"] | order(createdAt desc) {
    _id,
    customerName,
    rating,
    text,
    createdAt,
    clerkUserId,
    "product": product->{
      _id,
      name,
      "slug": slug.current
    }
  }
`);

export const EXISTING_USER_REVIEW_QUERY = defineQuery(`
  *[_type == "review" && product._ref == $productId && clerkUserId == $clerkUserId][0] {
    _id
  }
`);

export const REVIEW_BY_ID_QUERY = defineQuery(`
  *[_type == "review" && _id == $id][0] {
    _id,
    customerName,
    rating,
    text,
    createdAt,
    "product": product->{
      _id,
      name,
      "slug": slug.current
    }
  }
`);
