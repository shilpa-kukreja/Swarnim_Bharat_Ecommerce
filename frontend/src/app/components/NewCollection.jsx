"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import Link from "next/link";
import { motion } from "framer-motion";
import { useShopContext } from "../context/ShopContext";
import { Heart } from "lucide-react";

import "swiper/css";
import "swiper/css/navigation";

export default function Newcollection() {
  const [products, setProducts] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState({});
  const {
    addToCart,
    wishlist,
    addToWishlist,
    removeFromWishlist,
    openCartSidebar,
    openWishlistSidebar,
  } = useShopContext();

  const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  // 🔥 Fetch products
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/product/getall`);

      // ✅ FILTER NEWEST PRODUCTS
      const newestProducts = res.data.products.filter(
        (p) => p.type === "newest",
      );

      setProducts(newestProducts);
    } catch (error) {
      console.log(error);
      setProducts([]);
    }
  };

  const handleSizeChange = (productId, sizeObj) => {
    setSelectedSizes((prev) => ({
      ...prev,
      [productId]: sizeObj,
    }));
  };

  // for truncating the short description to show only 10 words
  const truncateWords = (text, limit) => {
    if (!text) return "";
    const words = text.split(" ");
    return words.length > limit
      ? words.slice(0, limit).join(" ") + "..."
      : text;
  };

  // 🔥 Convert backend → UI format
  const formatSizes = (product) => {
    const safeOffer = (price, discountedPrice) => {
      if (!price || !discountedPrice) return 0;
      if (price <= 0) return 0;
      if (discountedPrice >= price) return 0;
      return Math.round(((price - discountedPrice) / price) * 100);
    };

    // ✅ FIX: handle "variable"
    if (product.productType === "variable" && product.variant?.length > 0) {
      return product.variant.map((v) => {
        const offer = safeOffer(v.price, v.discountPrice);

        return {
          size: v.pack || "Default",
          actualprice: v.price,
          discountedprice: v.discountPrice,
          offer,
        };
      });
    }

    // Simple product
    const offer = safeOffer(product.price, product.discountPrice);

    return [
      {
        size: product.pack || "Default",
        actualprice: product.price,
        discountedprice: product.discountPrice,
        offer,
      },
    ];
  };

  return (
    <div className="w-full bg-gradient-to-b from-slate-50 via-white to-white mx-auto sm:px-16 px-5 py-14 md:py-16">
      {/* HEADER */}

      <div className="space-y-3 max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#1b3163]">
          New
            <span className="text-orange-800"> Collection</span>
          </h2>
          <div className="w-80 h-[2px] bg-gradient-to-r from-transparent via-[#8f6943] to-transparent mx-auto mt-6" />
          <p className="mt-4 text-gray-500 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
          Discover our latest arrivals crafted with modern design and premium
          quality.          </p>
        </motion.div>
      </div>


      {/* <div className="max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-10 md:mb-12 bg-white/80 border border-slate-200 rounded-3xl p-8 md:p-10 shadow-[0_12px_45px_rgba(2,6,23,0.06)]"
          initial={{ opacity: 0, y: 80 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        >
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-blue-700 uppercase bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
            Just Arrived
          </p>
          <h1 className="mt-4 text-4xl md:text-6xl font-bold tracking-tight text-slate-900">
            
            <span className="text-blue-700"> </span>
          </h1>
          <div className="w-64 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent mx-auto mt-5" />

          <p className="mt-4 text-slate-600 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
           
          </p>
        </motion.div>
      </div> */}

      {/* SLIDER */}
      <div className="relative max-w-7xl mt-8 mx-auto">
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
          {products.map((product) => {
            const sizes = formatSizes(product);
            const isWishlisted = (wishlist || []).some(
              (w) => w?._id === product?._id,
            );

            return (
              <SwiperSlide key={product._id}>
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  whileHover={{ y: -8 }}
                  className="group bg-white border border-slate-200 rounded-2xl h-full flex flex-col shadow-[0_8px_24px_rgba(2,6,23,0.06)] hover:shadow-[0_16px_40px_rgba(2,6,23,0.12)] transition-all duration-300"
                >
                  {/* IMAGE */}
                  <div className="relative w-full h-[240px] overflow-hidden rounded-t-2xl">
                    <Link
                      href={`/product/${product.slug}`}
                      className="block w-full h-full"
                    >
                      <img
                        src={`${BASE_URL}/${product.thumbImg}`}
                        alt={product.name}
                        className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/15 to-transparent opacity-0 group-hover:opacity-100 transition" />

                      {/* OFFER */}
                      {(() => {
                        const offer =
                          selectedSizes[product._id]?.offer ??
                          sizes[0]?.offer ??
                          0;
                        if (offer <= 0) return null;
                        return (
                          <span className="absolute top-3 left-3 bg-blue-600/90 backdrop-blur text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
                            {offer}% OFF
                          </span>
                        );
                      })()}
                    </Link>

                    {/* WISHLIST */}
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

                  {/* DETAILS */}
                  <div className="p-5 flex flex-col grow justify-between text-center">
                    <div>
                      <h3 className="text-[15px] md:text-base font-semibold text-slate-900 line-clamp-2 min-h-[44px]">
                        {product.name}
                      </h3>

                      <p className="text-slate-500 text-xs mt-1 min-h-[34px]">
                        {truncateWords(product.shortDescription, 10)}
                      </p>
                      
                      {/* SIZE DROPDOWN */}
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

                      {/* PRICE */}
                      <div className="mt-3 flex justify-center items-center gap-2">
                        <span className="text-xl font-bold text-red-600">
                          ₹
                          {selectedSizes[product._id]?.discountedprice ??
                            sizes[0]?.discountedprice}
                        </span>

                        <span className="text-sm text-slate-400 line-through">
                          ₹
                          {selectedSizes[product._id]?.actualprice ??
                            sizes[0]?.actualprice}
                        </span>
                      </div>
                    </div>

                    {/* BUTTON */}
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(product, selectedSizes[product._id]?.size);
                        openCartSidebar();
                      }}
                      className="mt-5 w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-full font-semibold transition"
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

      {/* BUTTON */}
      <div className="flex justify-center pt-8">
        <Link href="/products/newest">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-10 py-3 text-sm font-semibold text-white bg-slate-900 rounded-full shadow-md hover:bg-slate-800 hover:shadow-lg transition"
          >
            View Full Collection
          </motion.button>
        </Link>
      </div>
    </div>
  );
}
