"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { motion } from "framer-motion";
import { useShopContext } from "../context/ShopContext";
import { ChevronDown, ChevronUp, Heart, Search, SlidersHorizontal } from "lucide-react";
import Navbar from "./Navbar";
import Footer from "./Footer";

const safeOffer = (price, discountedPrice) => {
  if (!price || !discountedPrice) return 0;
  if (price <= 0) return 0;
  if (discountedPrice >= price) return 0;
  return Math.round(((price - discountedPrice) / price) * 100);
};

const normalizeTaxonomy = (field) => {
  const arr = Array.isArray(field) ? field : field ? [field] : [];
  return arr.filter(Boolean).map((item) => {
    if (typeof item === "string") return { slug: item, _id: item };
    return { slug: item?.slug, _id: item?._id, name: item?.name };
  });
};

const slugToLabel = (slug) => {
  if (!slug || typeof slug !== "string") return "";
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
};

export default function ProductCatalog({
  categorySlug = null,
  subSlug = null,
  pageTitle,
  pageSubtitle,
}) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
  const [selectedSubcategoryIds, setSelectedSubcategoryIds] = useState([]);
  const [selectedPackSizes, setSelectedPackSizes] = useState([]);
  const [maxPrice, setMaxPrice] = useState(10000);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [openSections, setOpenSections] = useState({
    categories: true,
    subcategories: true,
    packs: true,
    price: true,
  });
  const [isLoading, setIsLoading] = useState(true);
  const {
    addToCart,
    wishlist,
    addToWishlist,
    removeFromWishlist,
    openCartSidebar,
    openWishlistSidebar,
  } = useShopContext();

  const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  const resolvedTitle =
    pageTitle ??
    (subSlug
      ? slugToLabel(subSlug)
      : categorySlug
        ? slugToLabel(categorySlug)
        : "Shop All");

  const resolvedSubtitle =
    pageSubtitle ??
    (categorySlug || subSlug
      ? subSlug
        ? `Products in ${slugToLabel(categorySlug)} · ${slugToLabel(subSlug)}`
        : `All products in ${slugToLabel(categorySlug)}`
      : "Explore our complete collection with dynamic pricing based on size selection.");

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      const [res, categoryRes, subcategoryRes] = await Promise.all([
        axios.get(`${BASE_URL}/api/product/getall`),
        axios.get(`${BASE_URL}/api/category/getall`),
        axios.get(`${BASE_URL}/api/subcategory/getall`),
      ]);
      const allProducts = res?.data?.products ?? [];
      setProducts(allProducts);
      setCategories(categoryRes?.data?.categories ?? []);
      setSubcategories(subcategoryRes?.data?.subcategories ?? []);
    } catch (error) {
      console.log(error);
      setProducts([]);
      setCategories([]);
      setSubcategories([]);
    } finally {
      setIsLoading(false);
    }
  };
  const truncateWords = (text, limit) => {
    if (!text) return "";
    const words = text.split(" ");
    return words.length > limit
      ? words.slice(0, limit).join(" ") + "..."
      : text;
  };

  const filteredProducts = useMemo(() => {
    if (!categorySlug) return products;
    return products.filter((p) => {
      const cats = normalizeTaxonomy(p.category);
      const inCat = cats.some((c) => c.slug === categorySlug);
      if (!inCat) return false;
      if (!subSlug) return true;
      const subs = normalizeTaxonomy(p.subcategories);
      return subs.some((s) => s.slug === subSlug);
    });
  }, [products, categorySlug, subSlug]);

  const productHasCategory = (product, categoryId) => {
    const productCategories = Array.isArray(product.category)
      ? product.category
      : product.category
        ? [product.category]
        : [];

    return productCategories.some((cat) =>
      typeof cat === "string" ? cat === categoryId : cat?._id === categoryId,
    );
  };

  const productHasSubcategory = (product, subcategoryId) => {
    const productSubcategories = Array.isArray(product.subcategories)
      ? product.subcategories
      : product.subcategories
        ? [product.subcategories]
        : [];

    return productSubcategories.some((sub) =>
      typeof sub === "string" ? sub === subcategoryId : sub?._id === subcategoryId,
    );
  };

  const getProductPacks = (product) => {
    if (product.productType === "variable" && Array.isArray(product.variant)) {
      return product.variant.map((v) => v?.pack).filter(Boolean);
    }
    return product.pack ? [product.pack] : [];
  };

  const getMinDiscountedPrice = (product) => {
    if (product.productType === "variable" && Array.isArray(product.variant)) {
      const variantPrices = product.variant
        .map((v) => Number(v?.discountPrice))
        .filter((price) => Number.isFinite(price));
      return variantPrices.length ? Math.min(...variantPrices) : 0;
    }
    return Number(product.discountPrice) || 0;
  };

  const packOptions = useMemo(() => {
    const unique = new Set();
    filteredProducts.forEach((product) => {
      getProductPacks(product).forEach((pack) => unique.add(pack));
    });
    return Array.from(unique);
  }, [filteredProducts]);

  const baseCategoryIds = useMemo(() => {
    const ids = new Set();
    filteredProducts.forEach((product) => {
      const productCategories = Array.isArray(product.category)
        ? product.category
        : product.category
          ? [product.category]
          : [];
      productCategories.forEach((cat) => {
        if (typeof cat === "string") ids.add(cat);
        else if (cat?._id) ids.add(cat._id);
      });
    });
    return ids;
  }, [filteredProducts]);

  const availableCategories = useMemo(() => {
    return categories.filter((category) => baseCategoryIds.has(category._id));
  }, [categories, baseCategoryIds]);

  const visibleSubcategories = useMemo(() => {
    const source = subcategories.filter((sub) => {
      const parentCategories = Array.isArray(sub.categories) ? sub.categories : [];
      return parentCategories.some((cat) => {
        const id = typeof cat === "string" ? cat : cat?._id;
        return baseCategoryIds.has(id);
      });
    });

    if (!selectedCategoryIds.length) return source;

    return source.filter((sub) => {
      const parentCategories = Array.isArray(sub.categories) ? sub.categories : [];
      return parentCategories.some((cat) => {
        const id = typeof cat === "string" ? cat : cat?._id;
        return selectedCategoryIds.includes(id);
      });
    });
  }, [selectedCategoryIds, subcategories, baseCategoryIds]);

  const fullyFilteredProducts = useMemo(() => {
    return filteredProducts.filter((product) => {
      const matchesCategory =
        selectedCategoryIds.length === 0 ||
        selectedCategoryIds.some((id) => productHasCategory(product, id));
      if (!matchesCategory) return false;

      const matchesSubcategory =
        selectedSubcategoryIds.length === 0 ||
        selectedSubcategoryIds.some((id) => productHasSubcategory(product, id));
      if (!matchesSubcategory) return false;

      const packs = getProductPacks(product);
      const matchesPack =
        selectedPackSizes.length === 0 || packs.some((pack) => selectedPackSizes.includes(pack));
      if (!matchesPack) return false;

      const discountedPrice = getMinDiscountedPrice(product);
      return discountedPrice >= 0 && discountedPrice <= maxPrice;
    });
  }, [filteredProducts, selectedCategoryIds, selectedSubcategoryIds, selectedPackSizes, maxPrice]);

  const displayedProducts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    const searchedProducts = fullyFilteredProducts.filter((product) => {
      if (!normalizedSearch) return true;
      const searchableText =
        `${product?.name || ""} ${product?.shortDescription || ""}`.toLowerCase();
      return searchableText.includes(normalizedSearch);
    });

    return [...searchedProducts].sort((a, b) => {
      if (sortBy === "name-asc") {
        return (a?.name || "").localeCompare(b?.name || "");
      }
      if (sortBy === "price-low-high") {
        return getMinDiscountedPrice(a) - getMinDiscountedPrice(b);
      }
      if (sortBy === "price-high-low") {
        return getMinDiscountedPrice(b) - getMinDiscountedPrice(a);
      }

      const aDate = new Date(a?.createdAt || 0).getTime();
      const bDate = new Date(b?.createdAt || 0).getTime();
      return bDate - aDate;
    });
  }, [fullyFilteredProducts, searchTerm, sortBy]);

  const toggleCheckboxValue = (value, setter) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value],
    );
  };

  const toggleSection = (sectionKey) => {
    setOpenSections((prev) => ({ ...prev, [sectionKey]: !prev[sectionKey] }));
  };

  const clearAllFilters = () => {
    setSelectedCategoryIds([]);
    setSelectedSubcategoryIds([]);
    setSelectedPackSizes([]);
    setMaxPrice(10000);
  };

  const handleSizeChange = (productId, sizeObj) => {
    setSelectedSizes((prev) => ({
      ...prev,
      [productId]: sizeObj,
    }));
  };

  const formatSizes = (product) => {
    if (product.productType === "variable" && product.variant?.length > 0) {
      return product.variant.map((v) => ({
        size: v.pack || "Default",
        actualprice: v.price,
        discountedprice: v.discountPrice,
        offer: safeOffer(v.price, v.discountPrice),
      }));
    }

    return [
      {
        size: product.pack || "Default",
        actualprice: product.price,
        discountedprice: product.discountPrice,
        offer: safeOffer(product.price, product.discountPrice),
      },
    ];
  };

  return (
    <>
      <Navbar />
      <div className="w-full bg-gradient-to-b from-slate-50 via-white to-white mx-auto sm:px-16 px-5 py-14 md:py-16">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="text-center mb-10 md:mb-12 bg-white/80 border border-slate-200 rounded-3xl p-8 md:p-10 shadow-[0_12px_45px_rgba(2,6,23,0.06)]"
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            
            <h1 className="mt-1 text-4xl md:text-6xl font-bold tracking-tight text-slate-900">
              {resolvedTitle}
            </h1>

            <div className="w-80 h-[2px] bg-gradient-to-r from-transparent via-[#8f6943] to-transparent mx-auto mt-6" />
            <p className="mt-4 text-slate-600 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
              {resolvedSubtitle}
            </p>
          </motion.div>
        </div>

        <div className="max-w-7xl mx-auto mb-8">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row gap-4 lg:items-end lg:justify-between shadow-[0_8px_30px_rgba(15,23,42,0.05)]">
            <div className="flex-1">
              <label className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Search Products
              </label>
              <div className="mt-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by product name..."
                  className="w-full border border-slate-200 bg-slate-50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="w-full lg:w-[280px]">
              <label className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="mt-2 w-full border border-slate-200 bg-slate-50 rounded-xl px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              >
                <option value="newest">Newest First</option>
                <option value="name-asc">Name A-Z</option>
                <option value="price-low-high">Price Low to High</option>
                <option value="price-high-low">Price High to Low</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
              <SlidersHorizontal className="w-4 h-4 text-blue-600" />
              <span>{displayedProducts.length} products</span>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8 items-start">
          <aside className="bg-white rounded-2xl border border-slate-200 p-5 sticky top-24 shadow-[0_10px_35px_rgba(2,6,23,0.06)]">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-900">Filters</h2>
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-blue-600 text-sm font-semibold hover:text-blue-700"
              >
                Clear All
              </button>
            </div>

            <div className="mt-5 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase mb-2">
                Active Filters
              </p>
              <div className="flex flex-wrap gap-2 min-h-8">
                {selectedCategoryIds.map((id) => {
                  const name =
                    availableCategories.find((cat) => cat._id === id)?.name || "Category";
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleCheckboxValue(id, setSelectedCategoryIds)}
                      className="px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-700 font-medium"
                    >
                      {name} x
                    </button>
                  );
                })}
                {selectedSubcategoryIds.map((id) => {
                  const name =
                    subcategories.find((sub) => sub._id === id)?.name || "Subcategory";
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleCheckboxValue(id, setSelectedSubcategoryIds)}
                      className="px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-700 font-medium"
                    >
                      {name} x
                    </button>
                  );
                })}
                {selectedPackSizes.map((pack) => (
                  <button
                    key={pack}
                    type="button"
                    onClick={() => toggleCheckboxValue(pack, setSelectedPackSizes)}
                    className="px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-700 font-medium"
                  >
                    {pack} x
                  </button>
                ))}
                {!selectedCategoryIds.length &&
                  !selectedSubcategoryIds.length &&
                  !selectedPackSizes.length && (
                    <span className="text-sm text-slate-400">No filters selected</span>
                  )}
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <div className="border border-slate-200 rounded-xl p-3">
                <button
                  type="button"
                  onClick={() => toggleSection("categories")}
                  className="w-full flex items-center justify-between text-left"
                >
                  <span className="text-sm font-semibold text-slate-800">Categories</span>
                  {openSections.categories ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {openSections.categories && (
                  <div className="mt-3 max-h-52 overflow-y-auto space-y-3 pr-1">
                    {availableCategories.map((category) => (
                      <label key={category._id} className="flex items-center gap-3 text-sm text-slate-700">
                        <input
                          type="checkbox"
                          checked={selectedCategoryIds.includes(category._id)}
                          onChange={() =>
                            toggleCheckboxValue(category._id, setSelectedCategoryIds)
                          }
                          className="accent-blue-600 h-4 w-4"
                        />
                        <span>{category.name}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="border border-slate-200 rounded-xl p-3">
                <button
                  type="button"
                  onClick={() => toggleSection("subcategories")}
                  className="w-full flex items-center justify-between text-left"
                >
                  <span className="text-sm font-semibold text-slate-800">Subcategories</span>
                  {openSections.subcategories ? (
                    <ChevronUp size={18} />
                  ) : (
                    <ChevronDown size={18} />
                  )}
                </button>
                {openSections.subcategories && (
                  <div className="mt-3 max-h-52 overflow-y-auto space-y-3 pr-1">
                    {visibleSubcategories.map((subcategory) => (
                      <label
                        key={subcategory._id}
                        className="flex items-center gap-3 text-sm text-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={selectedSubcategoryIds.includes(subcategory._id)}
                          onChange={() =>
                            toggleCheckboxValue(subcategory._id, setSelectedSubcategoryIds)
                          }
                          className="accent-blue-600 h-4 w-4"
                        />
                        <span>{subcategory.name}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="border border-slate-200 rounded-xl p-3">
                <button
                  type="button"
                  onClick={() => toggleSection("packs")}
                  className="w-full flex items-center justify-between text-left"
                >
                  <span className="text-sm font-semibold text-slate-800">Size (Pack)</span>
                  {openSections.packs ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {openSections.packs && (
                  <div className="mt-3 max-h-44 overflow-y-auto space-y-3 pr-1">
                    {packOptions.map((pack) => (
                      <label key={pack} className="flex items-center gap-3 text-sm text-slate-700">
                        <input
                          type="checkbox"
                          checked={selectedPackSizes.includes(pack)}
                          onChange={() => toggleCheckboxValue(pack, setSelectedPackSizes)}
                          className="accent-blue-600 h-4 w-4"
                        />
                        <span>{pack}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="border border-slate-200 rounded-xl p-3">
                <button
                  type="button"
                  onClick={() => toggleSection("price")}
                  className="w-full flex items-center justify-between text-left"
                >
                  <span className="text-sm font-semibold text-slate-800">Discounted Price</span>
                  {openSections.price ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {openSections.price && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-slate-700 text-sm">
                      <span>₹0</span>
                      <span>₹{maxPrice}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={10000}
                      step={50}
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Number(e.target.value))}
                      className="w-full mt-3 accent-blue-600 cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </div>
          </aside>

          <div>
            {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white/60 backdrop-blur-lg border border-gray-100 rounded-2xl overflow-hidden animate-pulse"
                >
                  <div className="h-[240px] bg-gray-200" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-4/5 mx-auto" />
                    <div className="h-3 bg-gray-200 rounded w-2/3 mx-auto" />
                    <div className="h-9 bg-gray-200 rounded-full w-[140px] mx-auto" />
                    <div className="h-10 bg-gray-200 rounded-full w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : displayedProducts.length === 0 ? (
            <p className="text-center text-slate-500 py-16 bg-white border border-slate-200 rounded-2xl">No products found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {displayedProducts.map((product) => {
                const sizes = formatSizes(product);

                const offer =
                  selectedSizes[product._id]?.offer ?? sizes[0]?.offer ?? 0;

                const discountedPrice =
                  selectedSizes[product._id]?.discountedprice ??
                  sizes[0]?.discountedprice;

                const actualPrice =
                  selectedSizes[product._id]?.actualprice ??
                  sizes[0]?.actualprice;

                const isWishlisted = (wishlist || []).some(
                  (w) => w?._id === product?._id,
                );

                return (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -8 }}
                    transition={{ duration: 0.4 }}
                    className="group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-[0_8px_24px_rgba(2,6,23,0.06)] hover:shadow-[0_16px_40px_rgba(2,6,23,0.12)] flex flex-col transition-all duration-300"
                  >
                    <div className="relative w-full h-[240px] overflow-hidden">
                      <Link
                        href={`/product/${product.slug}`}
                        className="block w-full h-full"
                      >
                        <img
                          src={`${BASE_URL}/${product.thumbImg}`}
                          alt={product.name}
                          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition" />

                        {offer > 0 && (
                          <span className="absolute top-3 left-3 bg-blue-600/90 backdrop-blur text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
                            {offer}% OFF
                          </span>
                        )}
                      </Link>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (isWishlisted) {
                            removeFromWishlist(product._id);
                          } else {
                            addToWishlist(product);
                          }
                          openWishlistSidebar();
                        }}
                        className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 backdrop-blur-md border border-slate-200 shadow-sm hover:scale-110 transition"
                      >
                        <Heart
                          className="w-5 h-5"
                          fill={isWishlisted ? "#e11d48" : "transparent"}
                          color={isWishlisted ? "#e11d48" : "#111827"}
                        />
                      </button>
                    </div>

                    <div className="p-5 flex flex-col grow justify-between text-center">
                      <div>
                        <h3 className="text-[15px] md:text-base font-semibold text-slate-900 line-clamp-2 min-h-[44px]">
                          {product.name}
                        </h3>

                        <p className="text-slate-500 text-xs mt-1 min-h-[34px]">
                          {truncateWords(product.shortDescription, 10)}
                        </p>

                        <div className="mt-4 flex justify-center">
                          <div className="relative w-[150px] group">
                            <select
                              value={selectedSizes[product._id]?.size || ""}
                              onChange={(e) => {
                                const selected = sizes.find(
                                  (s) => s.size === e.target.value,
                                );
                                handleSizeChange(product._id, selected);
                              }}
                              className="
        w-full appearance-none
        bg-slate-50
        border border-slate-200
        rounded-full
        px-5 py-2.5
        text-sm text-slate-700
        shadow-sm

        hover:border-blue-300
        focus:outline-none
        focus:ring-2 focus:ring-blue-100
        focus:border-blue-500

        transition-all duration-300
        cursor-pointer
      "
                            >
                              <option value="" disabled>
                                Select Size
                              </option>

                              {sizes.map((size) => (
                                <option key={size.size} value={size.size}>
                                  {size.size}
                                </option>
                              ))}
                            </select>

                            <div
                              className="
      pointer-events-none
      absolute inset-y-0 right-4 flex items-center
      text-slate-400 group-hover:text-blue-500
      transition
    "
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 transition-transform duration-300 group-focus-within:rotate-180"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M19 9l-7 7-7-7"
                                />
                              </svg>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 flex justify-center items-center gap-2">
                          <span className="text-xl font-bold text-red-600">
                            ₹{discountedPrice}
                          </span>

                          <span className="text-sm text-slate-400 line-through">
                            ₹{actualPrice}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          addToCart(product, selectedSizes[product._id]?.size);
                          openCartSidebar();
                        }}
                        className="mt-5 w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-full font-medium transition"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
