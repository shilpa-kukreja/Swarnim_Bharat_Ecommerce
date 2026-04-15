"use client";

import { useMemo } from "react";
import { ShoppingBag } from "lucide-react";
import { useShopContext } from "../../context/ShopContext";

const safePrefixImage = (baseUrl, img) => {
  if (!img) return "";
  if (img.startsWith("http://") || img.startsWith("https://")) return img;
  if (!baseUrl) return img;
  return `${baseUrl}/${img}`;
};

export default function CartSidebar() {
  const {
    isCartSidebarOpen,
    closeCartSidebar,
    cartItems,
    currency,
    updateQuantity,
    getCartAmount,
    getDeliveryFee,
    navigate,
  } = useShopContext();

  const cartLines = useMemo(() => {
    const lines = [];
    for (const [productId, item] of Object.entries(cartItems || {})) {
      const sizes = item?.sizes || {};
      for (const [sizeKey, sizeDetails] of Object.entries(sizes)) {
        const qty = Number(sizeDetails?.quantity ?? 0);
        if (qty <= 0) continue;
        lines.push({
          productId,
          sizeKey,
          name: item?.name ?? "",
          image: item?.image ?? "",
          quantity: qty,
          discountedprice: Number(sizeDetails?.discountedprice ?? 0),
          actualprice: Number(sizeDetails?.actualprice ?? 0),
        });
      }
    }
    return lines;
  }, [cartItems]);

  const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "";
  const cartAmount = getCartAmount();
  const deliveryFee = getDeliveryFee();
  const total = cartAmount + deliveryFee;

  return (
    <aside
      className={`fixed top-0 right-0 z-[70] h-full w-[385px] max-w-[95vw] bg-slate-50 shadow-2xl transform transition-transform duration-200 ${
        isCartSidebarOpen ? "translate-x-0" : "translate-x-full"
      } ${isCartSidebarOpen ? "pointer-events-auto" : "pointer-events-none"}`}
      aria-hidden={!isCartSidebarOpen}
    >
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-white flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Your Cart</h2>
            <p className="text-xs text-slate-500 mt-1">
              {cartLines.length} item{cartLines.length === 1 ? "" : "s"} ready
            </p>
          </div>
          <button
            onClick={closeCartSidebar}
            className="text-slate-500 hover:text-slate-900 rounded-full px-2 py-1 transition-colors"
            type="button"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto p-4">
          {cartLines.length === 0 ? (
            <div className="text-center py-16 text-slate-600 bg-white border border-slate-200 rounded-2xl">
              <ShoppingBag className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="font-medium text-slate-900">Your cart is empty.</p>
              <p className="text-sm text-slate-500 mt-1">
                Add products to continue with checkout.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {cartLines.map((line) => (
                <div
                  key={`${line.productId}_${line.sizeKey}`}
                  className="border border-slate-200 rounded-2xl p-4 flex gap-4 bg-white shadow-sm hover:shadow-md transition-shadow"
                >
                  <img
                    className="w-20 h-20 object-cover rounded-xl border border-slate-200 bg-slate-50"
                    src={safePrefixImage(BASE_URL, line.image)}
                    alt={line.name}
                  />

                  <div className="flex-1">
                    <p className="font-semibold text-slate-900">
                      {line.name}
                    </p>

                    <div className="mt-2 flex items-center gap-3">
                      <p className="text-rose-600 font-bold">
                        {currency}
                        {line.discountedprice}
                      </p>
                      <p className="text-slate-400 line-through text-sm">
                        {currency}
                        {line.actualprice}
                      </p>
                    </div>

                    {line.sizeKey && line.sizeKey !== "Default" && (
                      <p className="mt-2 inline-block px-2 py-1 rounded-full bg-slate-100 text-xs text-slate-700">
                        Size: {line.sizeKey}
                      </p>
                    )}

                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              line.productId,
                              line.sizeKey,
                              Math.max(1, line.quantity - 1)
                            )
                          }
                          className="px-4 py-2 text-lg bg-slate-100 hover:bg-slate-200 transition-colors"
                        >
                          -
                        </button>

                        <span className="px-5 py-2 text-base font-semibold text-slate-800">
                          {line.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              line.productId,
                              line.sizeKey,
                              line.quantity + 1
                            )
                          }
                          className="px-4 py-2 text-lg bg-slate-100 hover:bg-slate-200 transition-colors"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(line.productId, line.sizeKey, 0)
                        }
                        className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-white">
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between text-slate-700">
              <span>Subtotal</span>
              <span className="font-semibold">
                {currency}
                {cartAmount}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-700">
              <span>Delivery</span>
              <span className="font-semibold">
                {currency}
                {deliveryFee}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-900 pt-2 border-t border-slate-200">
              <span className="font-bold">Total</span>
              <span className="font-bold text-lg">
                {currency}
                {total}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={cartLines.length === 0}
            onClick={() => {
              try {
                const token =
                  typeof window !== "undefined"
                    ? localStorage.getItem("token")
                    : null;

                closeCartSidebar();

                if (!token) {
                  // Not signed in, send to login page
                  navigate("/loginsignup?redirect=/place-order");
                } else {
                  // Signed in, proceed to place order / checkout flow
                  navigate("/place-order");
                }
              } catch (err) {
                // If anything goes wrong reading localStorage, fall back to login
                closeCartSidebar();
                navigate("/loginsignup?redirect=/place-order");
              }
            }}
            className="mt-4 w-full bg-slate-900 text-white py-3 rounded-xl hover:bg-slate-800 transition disabled:opacity-50 text-sm font-semibold tracking-wide"
          >
            PROCEED TO CHECKOUT
          </button>
        </div>
      </div>
    </aside>
  );
}
