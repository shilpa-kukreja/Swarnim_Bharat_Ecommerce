"use client";

import { useMemo, useState } from "react";
import { HeartOff, Trash2, Sparkles } from "lucide-react";
import { useShopContext } from "../../context/ShopContext";

const safePrefixImage = (baseUrl, img) => {
  if (!img) return "";
  if (img.startsWith("http://") || img.startsWith("https://")) return img;
  if (!baseUrl) return img;
  return `${baseUrl}/${img}`;
};

export default function WishlistSidebar() {
  const {
    isWishlistSidebarOpen,
    closeWishlistSidebar,
    openCartSidebar,
    wishlist,
    currency,
    removeFromWishlist,
    addToCart,
  } = useShopContext();

  const [selectedSizeById, setSelectedSizeById] = useState({});
  const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  const wishlistItems = wishlist || [];

  const getSizesForItem = (item) => {
    const isVariable =
      item?.productType === "variable" &&
      Array.isArray(item?.variant) &&
      item.variant.length > 0;

    if (!isVariable) {
      return [{ size: "Default" }];
    }

    return item.variant.map((v) => ({
      size: String(v?.pack ?? "Default"),
      discountedprice: Number(v?.discountPrice ?? v?.discountedPrice ?? 0),
      actualprice: Number(v?.price ?? v?.actualprice ?? 0),
    }));
  };

  const getPriceForItem = (item, sizeKey) => {
    const sizes = getSizesForItem(item);
    if (sizes.length === 1 && sizes[0].size === "Default") {
      const discountedprice = Number(item?.discountPrice ?? 0);
      const actualprice = Number(item?.price ?? 0);
      return { discountedprice, actualprice };
    }

    const found = sizes.find((s) => s.size === sizeKey) ?? sizes[0];
    return {
      discountedprice: Number(found?.discountedprice ?? 0),
      actualprice: Number(found?.actualprice ?? 0),
    };
  };

  const content = useMemo(() => {
    return wishlistItems.map((item) => {
      const sizes = getSizesForItem(item);
      const selectedSizeKey =
        selectedSizeById[item?._id] ??
        (sizes.length ? sizes[0].size : "Default");

      const price = getPriceForItem(item, selectedSizeKey);

      return {
        item,
        sizes,
        selectedSizeKey,
        price,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wishlistItems, selectedSizeById]);

  return (
    <aside
      className={`fixed top-0 right-0 z-[70] h-full w-[385px] max-w-[95vw] bg-slate-50 shadow-2xl transform transition-transform duration-200 ${
        isWishlistSidebarOpen ? "translate-x-0" : "translate-x-full"
      } ${isWishlistSidebarOpen ? "pointer-events-auto" : "pointer-events-none"}`}
      aria-hidden={!isWishlistSidebarOpen}
    >
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-white flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Your Wishlist</h2>
            <p className="text-xs text-slate-500 mt-1">
              {content.length} saved item{content.length === 1 ? "" : "s"}
            </p>
          </div>
          <button
            onClick={closeWishlistSidebar}
            className="text-slate-500 hover:text-slate-900 rounded-full px-2 py-1 transition-colors"
            type="button"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto p-4">
          {content.length === 0 ? (
            <div className="text-center py-16 text-slate-600 bg-white border border-slate-200 rounded-2xl">
              <HeartOff className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="font-medium text-slate-900">Your wishlist is empty.</p>
              <p className="text-sm text-slate-500 mt-1">
                Save products you love and shop them later.
              </p>
              <button
                type="button"
                onClick={() => closeWishlistSidebar()}
                className="mt-6 inline-flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl text-sm font-medium hover:bg-slate-800 transition"
              >
                <Sparkles className="w-4 h-4" />
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {content.map(({ item, sizes, selectedSizeKey, price }) => {
                const productId = item?._id ?? item?.id;
                const image = item?.thumbImg ?? item?.image ?? "";
                const isVariable =
                  item?.productType === "variable" &&
                  Array.isArray(item?.variant) &&
                  item.variant.length > 0;

                return (
                  <div
                    key={productId}
                    className="border border-slate-200 rounded-2xl p-4 flex gap-4 bg-white shadow-sm hover:shadow-md transition-shadow"
                  >
                    <img
                      className="w-20 h-20 object-cover rounded-xl border border-slate-200 bg-slate-50"
                      src={safePrefixImage(BASE_URL, image)}
                      alt={item?.name ?? "item"}
                    />

                    <div className="flex-1">
                      <p className="font-semibold text-slate-900">
                        {item?.name}
                      </p>

                      <div className="mt-2 flex items-center gap-3">
                        <p className="text-rose-600 font-bold">
                          {currency}
                          {price.discountedprice}
                        </p>
                        <p className="text-slate-400 line-through text-sm">
                          {currency}
                          {price.actualprice}
                        </p>
                      </div>

                      {isVariable && (
                        <div className="mt-3">
                          <p className="text-sm text-slate-600 mb-2">
                            Size
                          </p>
                          <select
                            className="border border-slate-200 rounded-xl px-3 py-2 w-full bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                            value={selectedSizeKey}
                            onChange={(e) =>
                              setSelectedSizeById((prev) => ({
                                ...prev,
                                [productId]: e.target.value,
                              }))
                            }
                          >
                            {sizes.map((s) => (
                              <option key={s.size} value={s.size}>
                                {s.size}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {!isVariable && (
                        <p className="mt-3 inline-block px-2 py-1 rounded-full bg-slate-100 text-xs text-slate-700">
                          Size: Default
                        </p>
                      )}

                      <div className="mt-4 flex gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            if (isVariable) {
                              addToCart(item, selectedSizeKey);
                            } else {
                              addToCart(item, null);
                            }
                            removeFromWishlist(productId);
                            closeWishlistSidebar();
                            openCartSidebar();
                          }}
                          className="flex-1 bg-slate-900 text-white py-2 rounded-xl hover:bg-slate-800 transition disabled:opacity-50 text-sm font-medium"
                        >
                          Add to Cart
                        </button>

                        <button
                          type="button"
                          onClick={() => removeFromWishlist(productId)}
                          className="px-3 py-2 rounded-xl bg-rose-600 text-white hover:bg-rose-700 transition flex items-center justify-center"
                          title="Remove from wishlist"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
