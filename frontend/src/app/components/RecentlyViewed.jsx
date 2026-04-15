/* eslint-disable react/prop-types */
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import { Heart } from "lucide-react";
import { useShopContext } from "../context/ShopContext";

import "swiper/css";
import "swiper/css/navigation";

const RECENT_KEY = "recentlyViewedProducts";
const MAX_RECENTS = 5;

const safeOffer = (price, discountedPrice) => {
  if (!price || !discountedPrice) return 0;
  const p = Number(price);
  const d = Number(discountedPrice);
  if (Number.isNaN(p) || Number.isNaN(d) || p <= 0) return 0;
  if (d >= p) return 0;
  return Math.round(((p - d) / p) * 100);
};

const formatSizes = (product) => {
  if (!product) return [];

  const variable =
    product.productType === "variable" &&
    Array.isArray(product.variant) &&
    product.variant.length > 0;

  if (variable) {
    return product.variant
      .map((v) => ({
        size: v?.pack ? String(v.pack) : "Default",
        actualprice: Number(v?.price ?? v?.actualprice ?? 0),
        discountedprice: Number(
          v?.discountPrice ?? v?.discountedPrice ?? v?.discountedprice ?? 0,
        ),
        offer: safeOffer(v?.price, v?.discountPrice),
      }))
      .filter((s) => s.size);
  }

  return [
    {
      size: product?.pack ? String(product.pack) : "Default",
      actualprice: Number(product?.price ?? 0),
      discountedprice: Number(
        product?.discountPrice ?? product?.discountPrice ?? 0,
      ),
      offer: safeOffer(product?.price, product?.discountPrice),
    },
  ];
};

export default function RecentlyViewed() {
  const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  const {
    addToCart,
    wishlist,
    addToWishlist,
    removeFromWishlist,
    openCartSidebar,
    openWishlistSidebar,
  } = useShopContext();

  const [recentProducts, setRecentProducts] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      if (!raw) return setRecentProducts([]);

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return setRecentProducts([]);
      setRecentProducts(parsed.slice(0, MAX_RECENTS));
    } catch {
      setRecentProducts([]);
    }
  }, []);

  const handleSizeChange = (productId, sizeObj) => {
    setSelectedSizes((prev) => ({
      ...prev,
      [productId]: sizeObj,
    }));
  };

  const content = useMemo(() => {
    return recentProducts.filter((p) => p?.slug);
  }, [recentProducts]);

  if (content.length === 0) return null;

  const truncateWords = (text, limit) => {
    if (!text) return "";
    const words = text.split(" ");
    return words.length > limit
      ? words.slice(0, limit).join(" ") + "..."
      : text;
  };

  return (
    <div className="w-full bg-gradient-to-b from-slate-50 via-white to-white mx-auto sm:px-16 px-5 py-12 md:py-14">
      <div className="space-y-3 max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#1b3163]">
            Recently
            <span className="text-orange-800"> Viewed</span>
          </h2>
          <div className="w-80 h-[2px] bg-gradient-to-r from-transparent via-[#8f6943] to-transparent mx-auto mt-6" />
          <p className="mt-4 text-gray-500 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
            Browse products you've recently shown interest in
          </p>
        </motion.div>
      </div>

      {/* <div className="max-w-7xl mx-auto">
          <motion.div
            className="text-center mb-10 md:mb-12 bg-white/80 border border-slate-200 rounded-3xl p-8 md:p-10 shadow-[0_12px_45px_rgba(2,6,23,0.06)]"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            viewport={{ once: true }}
          >
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-blue-700 uppercase bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
              Keep Exploring
            </p>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
              Recently
              <span className="text-blue-700"> Viewed</span>
            </h2>
            <div className="w-64 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent mx-auto mt-5" />
            <p className="mt-4 text-slate-600 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
              
            </p>
          </motion.div>
        </div> */}

      <div className="relative max-w-7xl mx-auto">
        <Swiper
          modules={[Navigation]}
          slidesPerView={2}
          spaceBetween={16}
          navigation
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 4 },
          }}
          className="pb-12"
        >
          {content.map((product) => {
            const sizes = formatSizes(product);
            const isWishlisted = (wishlist || []).some(
              (w) => w?._id === product?._id,
            );

            const selected = selectedSizes[product._id]?.size
              ? selectedSizes[product._id]?.size
              : (sizes?.[0]?.size ?? "");

            const priceForSelected =
              sizes.find((s) => s.size === selected) ?? sizes?.[0];

            return (
              <SwiperSlide key={product._id ?? product.slug}>
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  whileHover={{ y: -8 }}
                  className="group bg-white border border-slate-200 rounded-2xl h-full flex flex-col shadow-[0_8px_24px_rgba(2,6,23,0.06)] hover:shadow-[0_16px_40px_rgba(2,6,23,0.12)] transition-all duration-300"
                >
                  <div className="relative w-full h-[240px] overflow-hidden rounded-t-2xl">
                    <Link
                      href={`/product/${product.slug}`}
                      className="block w-full h-full"
                    >
                      <img
                        src={`${BASE_URL}/${product.thumbImg}`}
                        alt={product.name}
                        className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                        onError={(e) => {
                          e.target.src = `${BASE_URL}/placeholder.jpg`;
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/15 to-transparent opacity-0 group-hover:opacity-100 transition" />
                    </Link>

                    <button
                      type="button"
                      aria-label="Toggle wishlist"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (isWishlisted) removeFromWishlist(product._id);
                        else addToWishlist(product);
                        openWishlistSidebar();
                      }}
                      className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 backdrop-blur-md border border-slate-200 shadow-sm hover:scale-110 transition"
                    >
                      <Heart
                        className="w-5 h-5 transition"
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

                      {sizes.length > 0 && (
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

                            {/* Custom Arrow */}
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
                      )}

                      {priceForSelected && (
                        <div className="mt-3 flex justify-center items-center gap-2">
                          <span className="text-xl font-bold text-red-600">
                            ₹{priceForSelected.discountedprice}
                          </span>
                          {priceForSelected.actualprice >
                            priceForSelected.discountedprice && (
                            <span className="text-sm text-slate-400 line-through">
                              ₹{priceForSelected.actualprice}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        addToCart(product, selected);
                        openCartSidebar();
                      }}
                      className="mt-5 w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-full font-semibold tracking-wide transition-all duration-300"
                    >
                      Add to Cart
                    </button>
                  </div>
                </motion.div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>
    </div>
  );
}
