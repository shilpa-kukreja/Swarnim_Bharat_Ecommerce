"use client";

import { useParams } from "next/navigation";
import ProductCatalog from "../../components/ProductCatalog";

export default function CategoryProductsPage() {
  const params = useParams();
  const categorySlug = params?.categorySlug;
  const slug =
    typeof categorySlug === "string"
      ? categorySlug
      : Array.isArray(categorySlug)
        ? categorySlug[0]
        : null;

  return <ProductCatalog categorySlug={slug} />;
}
