"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Heart, Share2 } from "lucide-react";
import { FiTruck, FiShield, FiRefreshCw } from "react-icons/fi";

import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useShopContext } from "../../context/ShopContext";
import RecentlyViewed from "../../components/RecentlyViewed";
import RelatedProducts from "../../components/RelatedProducts";

const safeOffer = (price, discountedPrice) => {
  if (!price || !discountedPrice) return 0;
  const p = Number(price);
  const d = Number(discountedPrice);
  if (Number.isNaN(p) || Number.isNaN(d) || p <= 0) return 0;
  if (d >= p) return 0;
  return Math.round(((p - d) / p) * 100);
};

function toAbsoluteImageUrl(baseUrl, pathOrUrl) {
  if (!pathOrUrl) return "";
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://"))
    return pathOrUrl;
  if (!baseUrl) return pathOrUrl;
  return `${baseUrl}/${String(pathOrUrl).replace(/^\/+/, "")}`;
}

export default function ProductSlugPage() {
  const { slug } = useParams();

  const {
    addToCart,
    addToWishlist,
    removeFromWishlist,
    wishlist,
    openCartSidebar,
    openWishlistSidebar,
  } = useShopContext();

  const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  const [product, setProduct] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState("description");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const RECENT_KEY = "recentlyViewedProducts";
  const MAX_RECENTS = 5;

  const saveRecentlyViewedProduct = (productToSave) => {
    if (!productToSave) return;
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      const arr = Array.isArray(parsed) ? parsed : [];

      const newId = productToSave?._id ?? productToSave?.id ?? null;
      const newSlug = productToSave?.slug ?? null;

      const filtered = arr.filter((p) => {
        const id = p?._id ?? p?.id ?? null;
        const s = p?.slug ?? null;
        if (newId && id && String(id) === String(newId)) return false;
        if (!newId && newSlug && s && String(s) === String(newSlug))
          return false;
        if (!newId && !newSlug) return true;
        return !(newSlug && s && String(s) === String(newSlug));
      });

      filtered.unshift(productToSave);
      localStorage.setItem(
        RECENT_KEY,
        JSON.stringify(filtered.slice(0, MAX_RECENTS)),
      );
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!slug) return;

    const fetchProduct = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/product/getall`);
        const products = res?.data?.products ?? [];
        const found = products.find((p) => p?.slug === slug);
        if (found) saveRecentlyViewedProduct(found);
        setProduct(found || null);
      } catch (err) {
        console.error("Failed to fetch product by slug:", err);
        setProduct(null);
      }
    };

    fetchProduct();
  }, [slug, BASE_URL]);

  const images = useMemo(() => {
    if (!product) return [];

    const list = [];

    if (Array.isArray(product.galleryImg) && product.galleryImg.length > 0) {
      list.push(...product.galleryImg);
    }

    if (product.thumbImg) {
      list.unshift(product.thumbImg);
    } else if (Array.isArray(product.image) && product.image.length > 0) {
      // Fallback: sometimes APIs return `image` instead of `thumbImg/galleryImg`.
      const first = product.image?.[0];
      if (typeof first === "string") list.unshift(first);
    }

    const unique = Array.from(new Set(list.filter(Boolean)));
    return unique.map((p) => toAbsoluteImageUrl(BASE_URL, p));
  }, [product, BASE_URL]);

  const sizes = useMemo(() => {
    if (!product) return [];

    const variable =
      product.productType === "variable" &&
      Array.isArray(product.variant) &&
      product.variant.length > 0;

    if (variable) {
      return product.variant
        .map((v) => {
          const actual = Number(v?.price ?? v?.actualprice ?? 0);
          const discounted = Number(
            v?.discountPrice ?? v?.discountedPrice ?? 0,
          );
          return {
            size: String(v?.pack ?? "Default"),
            actualprice: actual,
            discountedprice: discounted,
            offer: safeOffer(actual, discounted),
          };
        })
        .filter((s) => s.size);
    }

    const actual = Number(product?.price ?? 0);
    const discounted = Number(product?.discountPrice ?? 0);
    return [
      {
        size: String(product?.pack ?? "Default"),
        actualprice: actual,
        discountedprice: discounted,
        offer: safeOffer(actual, discounted),
      },
    ];
  }, [product]);

  useEffect(() => {
    const len = images.length;
    if (len <= 1) return;

    const interval = setInterval(() => {
      setActiveImageIndex((prev) => (prev === len - 1 ? 0 : prev + 1));
    }, 3000); // 3 sec

    return () => clearInterval(interval);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    setActiveImageIndex(0);
    if (sizes.length > 0) setSelectedSize(sizes[0].size);
  }, [product, sizes]);

  const selected = useMemo(() => {
    if (!sizes.length) return null;
    return sizes.find((s) => s.size === selectedSize) ?? sizes[0];
  }, [sizes, selectedSize]);

  const isWishlisted = useMemo(() => {
    if (!product) return false;
    const id = product?._id;
    return (wishlist || []).some((w) => w?._id === id);
  }, [wishlist, product]);

  const handleAddToCart = (qty = 1) => {
    if (!product || !selectedSize) return;
    addToCart(product, selectedSize, qty);
    openCartSidebar();
  };

  const handleShareProduct = async () => {
    try {
      const shareUrl = `${window.location.origin}/product/${product?.slug || slug}`;

      if (navigator.share) {
        await navigator.share({
          title: product?.name || "Product",
          text: `Check out this product: ${product?.name || ""}`,
          url: shareUrl,
        });
        return;
      }

      await navigator.clipboard.writeText(shareUrl);
      alert("Product link copied. You can share it anywhere.");
    } catch {
      // User may cancel native share dialog; no action needed.
    }
  };

  if (!product) {
    return (
      <>
        <Navbar />
        <div className="flex justify-center items-center h-[60vh] text-lg bg-slate-50 text-slate-600">
          Loading product...
        </div>
        <Footer />
      </>
    );
  }

  const activeImageSrc = images[activeImageIndex] || images[0] || "";

  return (
    <>
      <Navbar />

      <div className="sm:pt-24 pt-8 max-w-7xl mx-auto px-4 md:px-8 pb-16">
        <div className="grid md:grid-cols-2 gap-12 items-start">
          {/* LEFT SIDE - IMAGES */}
          <div className="flex gap-4">
            {/* Main Image */}
            <div className="flex-1">
              <div className="relative rounded-3xl overflow-hidden border border-slate-200 shadow-[0_20px_55px_rgba(2,6,23,0.12)] bg-slate-100 group">
                {/* SLIDER */}
                <div
                  className="flex transition-transform duration-700 ease-in-out"
                  style={{
                    transform: `translateX(-${activeImageIndex * 100}%)`,
                  }}
                >
                  {images.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt={product?.name || "Product image"}
                      className="w-full h-[500px] object-cover shrink-0"
                    />
                  ))}
                </div>

                {/* LEFT BUTTON */}
                <button
                  onClick={() =>
                    setActiveImageIndex((prev) =>
                      prev === 0 ? images.length - 1 : prev - 1,
                    )
                  }
                  className="absolute top-1/2 left-3 -translate-y-1/2 bg-white/90 backdrop-blur p-3 rounded-full border border-slate-200 shadow-md opacity-0 group-hover:opacity-100 transition"
                >
                  <ChevronLeft className="w-5 h-5 text-slate-700" />
                </button>

                {/* RIGHT BUTTON */}
                <button
                  onClick={() =>
                    setActiveImageIndex((prev) =>
                      prev === images.length - 1 ? 0 : prev + 1,
                    )
                  }
                  className="absolute top-1/2 right-3 -translate-y-1/2 bg-white/90 backdrop-blur p-3 rounded-full border border-slate-200 shadow-md opacity-0 group-hover:opacity-100 transition"
                >
                  <ChevronRight className="w-5 h-5 text-slate-700" />
                </button>
              </div>

              {/* Bottom Gallery */}
              {images.length > 1 && (
                <div className="mt-4 flex gap-3 overflow-x-auto">
                  {images.map((src, idx) => (
                    <img
                      key={idx}
                      src={src}
                      alt={`${product?.name || "Product"} thumbnail ${idx + 1}`}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-24 h-24 rounded-xl cursor-pointer object-cover border transition ${
                        idx === activeImageIndex
                          ? "border-blue-600 border-2 shadow-md"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDE - DETAILS */}
          <div className="space-y-6 bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-[0_16px_45px_rgba(15,23,42,0.08)]">
            {/* Title + Wishlist */}
            <div className="flex justify-between items-start gap-4">
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight">
                {product.name}
              </h1>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (isWishlisted) removeFromWishlist(product._id);
                    else addToWishlist(product);
                    openWishlistSidebar();
                  }}
                  className="p-3 rounded-xl border border-slate-200 bg-white hover:shadow-lg hover:border-rose-300 transition"
                >
                  <Heart
                    className="w-5 h-5"
                    color={isWishlisted ? "#e11d48" : "#334155"}
                    fill={isWishlisted ? "#e11d48" : "transparent"}
                  />
                </button>
                <button
                  onClick={handleShareProduct}
                  className="p-3 rounded-xl border border-slate-200 bg-white hover:shadow-lg hover:border-blue-300 transition"
                  aria-label="Share product"
                  title="Share"
                >
                  <Share2 className="w-5 h-5 text-slate-700" />
                </button>
              </div>
            </div>

            {/* Short Description */}
            <p className="text-slate-600 text-base md:text-lg leading-relaxed">
              {product.shortDescription}
            </p>

            {/* Price */}
            {selected && (
              <div className="flex items-end gap-2">
                {/* Actual Price (Top) */}
                {selected.actualprice > selected.discountedprice && (
                  <p className="text-lg text-slate-400 line-through">
                    ₹{selected.actualprice}
                  </p>
                )}

                {/* Discounted Price (Below - Highlighted) */}
                <p className="text-4xl font-bold text-slate-900">
                  ₹{selected.discountedprice}
                </p>
                {selected.offer > 0 && (
                  <span className="mb-1 bg-blue-600 text-white text-xs px-3 py-1 rounded-full font-medium">
                    {selected.offer}% OFF
                  </span>
                )}

                {/* Offer Badge */}
                {/* {selected.offer > 0 && (
      <span className="bg-red-500 text-white text-xs px-3 py-1 rounded-full w-fit">
        {selected.offer}% OFF
      </span>
    )} */}
              </div>
            )}

            {/* Size */}
            {sizes.length > 0 && (
              <div>
                <p className="font-semibold text-slate-800 mb-2">Select Size</p>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((s) => (
                    <button
                      key={s.size}
                      onClick={() => setSelectedSize(s.size)}
                      className={`px-4 py-2 rounded-xl border text-sm font-medium transition ${
                        selectedSize === s.size
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {s.size}
                    </button>
                  ))}
                </div>
              </div>
            )}

          
            {/* Actions */}
            <div className="pt-3 space-y-4">
              {/* Row: Quantity + Add to Cart */}
              <div className="flex items-center gap-4">
                {/* Quantity Selector */}
                <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                  <button
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    className="px-4 py-2 text-lg text-slate-700 hover:bg-slate-200 transition"
                  >
                    -
                  </button>

                  <span className="px-5 py-2 text-lg font-semibold text-slate-900">
                    {quantity}
                  </span>

                  <button
                    onClick={() => setQuantity((prev) => prev + 1)}
                    className="px-4 py-2 text-lg text-slate-700 hover:bg-slate-200 transition"
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart Button (Right Side) */}
                <button
                  onClick={() => handleAddToCart(quantity)}
                  className="flex-1 bg-slate-900 text-white py-3 rounded-xl text-base font-semibold hover:bg-slate-800 transition shadow-md"
                >
                  Add To Cart
                </button>
              </div>

              {/* Buy Now (Below) */}
              {/* <Link
                href="/cart"
                className="block w-full bg-black text-orange-600 py-3 rounded-xl text-lg font-medium text-center hover:opacity-90 transition shadow-md"
              >
                Buy Now
              </Link> */}
              {/* Features */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 border-t border-slate-200">
                <div className="flex items-center space-x-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <FiTruck className="text-blue-600" size={20} />
                  <div>
                    <div className="font-semibold text-slate-900">
                      Free Shipping
                    </div>
                    <div className="text-sm text-slate-600">Above ₹499</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <FiShield className="text-blue-600" size={20} />
                  <div>
                    <div className="font-semibold text-slate-900">
                      Quality Guarantee
                    </div>
                    <div className="text-sm text-slate-600">1 Year Warranty</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <FiRefreshCw className="text-blue-600" size={20} />
                  <div>
                    <div className="font-semibold text-slate-900">
                      Easy Returns
                    </div>
                    <div className="text-sm text-slate-600">30 Days Policy</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION */}
        <div className="mt-20">
          {/* Tabs Header */}
          <div className="flex justify-center">
            <div className="flex bg-white border border-slate-200 rounded-full p-1.5 shadow-sm">
              <button
                onClick={() => setActiveTab("description")}
                className={`px-6 py-2.5 text-sm md:text-base font-medium rounded-full transition-all duration-300 ${
                  activeTab === "description"
                    ? "bg-slate-900 shadow text-white"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Description
              </button>

              <button
                onClick={() => setActiveTab("additionalinfo")}
                className={`px-6 py-2.5 text-sm md:text-base font-medium rounded-full transition-all duration-300 ${
                  activeTab === "additionalinfo"
                    ? "bg-slate-900 shadow text-white"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Additional Info
              </button>
            </div>
          </div>

          {/* Content Area */}
          <div className="mt-8 relative">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm text-slate-700 text-base md:text-lg leading-relaxed transition-all duration-500">
              {activeTab === "description" ? (
                <div
                  className="animate-fadeIn"
                  dangerouslySetInnerHTML={{
                    __html:
                      product.description || product.Shortdescription || "",
                  }}
                />
              ) : (
                <div
                  className="animate-fadeIn"
                  dangerouslySetInnerHTML={{
                    __html:
                      product.additionalInformation ||
                      product.AdditionalInformation ||
                      "",
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recently viewed products slider */}
      <div className="mt-16">
        <RecentlyViewed />
      </div>

      <div className="mt-16">
        <RelatedProducts
          category={product?.category}
          currentProductId={product?._id}
          currentProductSlug={product?.slug}
        />
      </div>

      <Footer />
    </>
  );
}
