"use client";

import { useShopContext } from "../context/ShopContext";
import CartSidebar from "./pages/Cart";
import WishlistSidebar from "./pages/Wishlist";
import ProfileSidebar from "./pages/ProfileSidebar";

export default function ShopSidebarHost() {
  const {
    isCartSidebarOpen,
    isWishlistSidebarOpen,
    isProfileSidebarOpen,
    closeCartSidebar,
    closeWishlistSidebar,
    closeProfileSidebar,
  } = useShopContext();

  const isAnyOpen = isCartSidebarOpen || isWishlistSidebarOpen || isProfileSidebarOpen;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={() => {
          closeCartSidebar();
          closeWishlistSidebar();
          closeProfileSidebar();
        }}
        className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-200 ${
          isAnyOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      <CartSidebar />
      <WishlistSidebar />
      <ProfileSidebar />
    </>
  );
}

