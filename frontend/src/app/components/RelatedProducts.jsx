"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";

import { useShopContext } from "../context/ShopContext";

import "swiper/css";
import "swiper/css/navigation";

const safeOffer = (price, discountedPrice) => {
  if (!price || !discountedPrice) return 0;
  const p = Number(price);
  const d = Number(discountedPrice);
  if (Number.isNaN(p) || Number.isNaN(d) || p <= 0) return 0;
  if (d >= p) return 0;
  return Math.round(((p - d) / p) * 100);
};

const normalizeCategories = (category) => {
  // category can be:
  // - array of { _id, slug, name } (populated)
  // - array of strings (ids or slugs)
  // - string
  const arr = Array.isArray(category) ? category : category ? [category] : [];

  return arr
    .map((c) => {
      if (!c) return null;
      if (typeof c === "string") {
        return { slug: c, id: c, name: null };
      }
      return { slug: c?.slug ?? null, id: c?._id ?? null, name: c?.name ?? null };
    })
    .filter(Boolean);
};

const categoriesMatch = (productCategory, targetCats) => {
  if (!targetCats.length) return false;
  const productCats = normalizeCategories(productCategory);

  // Prefer matching by slug or id if present.
  for (const t of targetCats) {
    const sameSlug = t.slug && productCats.some((pc) => pc.slug === t.slug);
    const sameId = t.id && productCats.some((pc) => pc.id === t.id);
    if (sameSlug || sameId) return true;
  }
  return false;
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
          v?.discountPrice ?? v?.discountedPrice ?? v?.discountedprice ?? 0
        ),
        offer: safeOffer(v?.price, v?.discountPrice),
      }))
      .filter((s) => s.size);
  }

  return [
    {
      size: product?.pack ? String(product.pack) : "Default",
      actualprice: Number(product?.price ?? 0),
      discountedprice: Number(product?.discountPrice ?? 0),
      offer: safeOffer(product?.price, product?.discountPrice),
    },
  ];
};

export default function RelatedProducts({
  category,
  currentProductId,
  currentProductSlug,
}) {
  const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  const {
    addToCart,
    wishlist,
    addToWishlist,
    removeFromWishlist,
    openCartSidebar,
    openWishlistSidebar,
  } = useShopContext();

  const [related, setRelated] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const targetCats = useMemo(() => normalizeCategories(category), [category]);

  useEffect(() => {
    const fetchRelated = async () => {
      if (!targetCats.length) {
        setRelated([]);
        return;
      }

      setIsLoading(true);
      try {
        const res = await axios.get(`${BASE_URL}/api/product/getall`);
        const products = res?.data?.products ?? [];

        const filtered = products.filter((p) => {
          const pId = p?._id ?? p?.id ?? null;
          const pSlug = p?.slug ?? null;

          if (currentProductId && pId && String(pId) === String(currentProductId)) {
            return false;
          }
          if (currentProductSlug && pSlug && String(pSlug) === String(currentProductSlug)) {
            return false;
          }

          return categoriesMatch(p?.category, targetCats);
        });

        setRelated(filtered);
      } catch (e) {
        console.error("Failed to fetch related products:", e);
        setRelated([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRelated();
  }, [BASE_URL, targetCats, currentProductId, currentProductSlug]);

  const content = related || [];

  const handleSizeChange = (productId, sizeObj) => {
    setSelectedSizes((prev) => ({
      ...prev,
      [productId]: sizeObj,
    }));
  };

  if (isLoading) return null;
  if (!content.length) return null;

  return (
    <div className="w-full bg-gradient-to-b from-[#faf7f2] to-white mx-auto sm:px-16 px-6 py-16">
      <div className="space-y-3 max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#1b3163]">
            Related Products
          </h2>
          <div className="w-80 h-[2px] bg-gradient-to-r from-transparent via-[#8f6943] to-transparent mx-auto mt-6" />
        </motion.div>
      </div>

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
              (w) => w?._id === product?._id
            );

            const selectedSizeKey = selectedSizes[product._id]?.size ?? sizes?.[0]?.size ?? "";
            const selectedPrice = sizes.find((s) => s.size === selectedSizeKey) ?? sizes?.[0];

            return (
              <SwiperSlide key={product._id ?? product.slug}>
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  whileHover={{ y: -8 }}
                  className="group bg-white/70 backdrop-blur-lg border border-gray-100 rounded-2xl h-full flex flex-col shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.12)] transition-all duration-300"
                >
                  <div className="relative w-full h-[240px] overflow-hidden rounded-t-2xl">
                    <Link href={`/product/${product.slug}`} className="block w-full h-full">
                      <img
                        src={`${BASE_URL}/${product.thumbImg}`}
                        alt={product.name}
                        className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                        onError={(e) => {
                          e.target.src = `${BASE_URL}/placeholder.jpg`;
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition" />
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
                      className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/80 backdrop-blur-md shadow-md hover:scale-110 transition"
                    >
                      <Heart
                        className="w-5 h-5 transition"
                        fill={isWishlisted ? "#e11d48" : "transparent"}
                        color={isWishlisted ? "#e11d48" : "#111827"}
                      />
                    </button>
                  </div>

                  <div className="p-4 flex flex-col grow justify-between text-center">
                    <div>
                      <h3 className="text-[15px] md:text-base font-semibold text-gray-900 line-clamp-2">
                        {product.name}
                      </h3>
                      <p className="text-gray-500 text-xs mt-1 line-clamp-2">
                        {product.shortDescription}
                      </p>

                      {sizes.length > 0 && (
                         <div className="mt-4 flex justify-center">
                         <div className="relative w-[150px] group">
 
                           <select
                             value={selectedSizes[product._id]?.size || ""}
                             onChange={(e) => {
                               const selected = sizes.find(
                                 (s) => s.size === e.target.value
                               );
                               handleSizeChange(product._id, selected);
                             }}
                             className="
         w-full appearance-none
         bg-white/80 backdrop-blur-lg
         border border-gray-200
         rounded-full
         px-5 py-2.5
         text-sm text-gray-700
         shadow-sm
 
         hover:border-[#8f6943]/40
         focus:outline-none
         focus:ring-2 focus:ring-[#8f6943]/30
         focus:border-[#8f6943]
 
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
                           <div className="
       pointer-events-none
       absolute inset-y-0 right-4 flex items-center
       text-gray-400 group-hover:text-[#8f6943]
       transition
     ">
                             <svg
                               xmlns="http://www.w3.org/2000/svg"
                               className="h-4 w-4 transition-transform duration-300 group-focus-within:rotate-180"
                               fill="none"
                               viewBox="0 0 24 24"
                               stroke="currentColor"
                               strokeWidth={2}
                             >
                               <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                             </svg>
                           </div>
 
                         </div>
                       </div>
                      )}

                      {selectedPrice && (
                        <div className="mt-3 flex justify-center items-center gap-2">
                          <span className="text-lg font-bold text-red-600">
                            ₹{selectedPrice.discountedprice}
                          </span>
                          {selectedPrice.actualprice >
                            selectedPrice.discountedprice && (
                            <span className="text-sm text-gray-400 line-through">
                              ₹{selectedPrice.actualprice}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        addToCart(product, selectedSizeKey);
                        openCartSidebar();
                      }}
                      className="mt-4 w-full bg-gradient-to-r from-black to-black hover:opacity-90 text-white py-2.5 rounded-full font-medium tracking-wide shadow-md hover:shadow-lg transition-all duration-300"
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
