"use client";

import { useParams } from "next/navigation";
import ProductCatalog from "../../../components/ProductCatalog";

export default function SubcategoryProductsPage() {
  const params = useParams();
  const categorySlug = params?.categorySlug;
  const subSlug = params?.subSlug;

  const cat =
    typeof categorySlug === "string"
      ? categorySlug
      : Array.isArray(categorySlug)
        ? categorySlug[0]
        : null;
  const sub =
    typeof subSlug === "string"
      ? subSlug
      : Array.isArray(subSlug)
        ? subSlug[0]
        : null;

  return <ProductCatalog categorySlug={cat} subSlug={sub} />;
}
