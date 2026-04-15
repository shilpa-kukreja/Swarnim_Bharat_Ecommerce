"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { User, UserCheck } from "lucide-react";
import { useShopContext } from "../context/ShopContext";
import { ShoppingBag, Heart, Menu, X, ChevronDown, Sparkles } from "lucide-react";
import { FaUser, FaBox, FaSignOutAlt } from "react-icons/fa";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const {
    getCartCount,
    getWishlistCount,
    openCartSidebar,
    openWishlistSidebar,
    openProfileSidebar,
  } = useShopContext();

  const isHome = pathname === "/";

  const [showDropdown, setShowDropdown] = useState(false);
  const [showDropdownlogin, setShowDropdownlogin] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [userInfo, setUserInfo] = useState({ name: "", email: "" });
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  /** Labels for the menu; slugs must match admin category/subcategory slugs on products. */
  const [shopByCategories, setShopByCategories] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, subRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/category/getall`),
          fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subcategory/getall`,
          ),
        ]);

        const catData = await catRes.json();
        const subData = await subRes.json();

        if (catData.success && subData.success) {
          const formatted = formatMenu(
            catData.categories,
            subData.subcategories,
          );
          setShopByCategories(formatted);
        }
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };

    fetchData();
  }, []);

  const formatMenu = (categories, subcategories) => {
    return categories.map((cat) => {
      const subs = subcategories
        .filter((sub) => sub.categories.some((c) => c._id === cat._id))
        .map((sub) => ({
          name: sub.name,
          slug: sub.slug,
        }));

      return {
        label: cat.name,
        slug: cat.slug,
        subs,
      };
    });
  };

  const profileDropdownRef = useRef(null);
  const shopDropdownRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsSignedIn(!!token);

    if (!token) {
      setUserInfo({ name: "", email: "" });
      return;
    }

    const formatNameFromEmail = (email) => {
      if (!email) return "Member";
      const base = email.split("@")[0] || "member";
      return base
        .replace(/[._-]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    const loadUserInfo = async () => {
      try {
        setIsProfileLoading(true);
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/single`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        const data = await res.json();
        const email = data?.email || data?.user?.email || "";
        const name =
          data?.name ||
          data?.fullName ||
          data?.username ||
          data?.user?.name ||
          data?.user?.fullName ||
          formatNameFromEmail(email);

        setUserInfo({
          name: name || "Member",
          email: email || "",
        });
      } catch (error) {
        setUserInfo((prev) => ({
          name: prev.name || "Member",
          email: prev.email || "",
        }));
      } finally {
        setIsProfileLoading(false);
      }
    };

    loadUserInfo();
  }, [pathname]);

  const cartCount = getCartCount();
  const wishlistCount = getWishlistCount();

  const goToCategory = (categorySlug) => {
    router.push(`/products/${categorySlug}`);
    setShowDropdown(false);
    setIsMobileMenuOpen(false);
  };

  const goToSubcategory = (categorySlug, subSlug) => {
    router.push(`/products/${categorySlug}/${subSlug}`);
    setShowDropdown(false);
    setIsMobileMenuOpen(false);
  };

  const logout = () => {
    router.push("/loginsignup");
    localStorage.removeItem("token");
    setIsSignedIn(false);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(e.target)
      ) {
        setShowDropdownlogin(false);
      }
      if (shopDropdownRef.current && !shopDropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <nav
        className={`w-full transition-all duration-300 z-50 ${
          isHome
            ? "sm:absolute sticky top-0  bg-black"
            : "bg-black border-b border-gray-100 sticky top-0 shadow-sm"
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 md:px-12 py-3">
          {/* Logo */}
          <Link href="/" className="hover:opacity-80 transition-opacity">
            <Image
              src="/navbar/image.png"
              width={120}
              height={60}
              alt="Logo"
              className="h-10 md:h-12 w-auto object-contain"
            />
          </Link>

          {/* Desktop Menu - Refined Typography */}
          <div className="hidden md:flex items-center space-x-10 text-[13px] uppercase tracking-widest font-semibold text-white">
            <Link href="/" className="hover:text-red-700 transition-colors text-red-600">
              Home
            </Link>
            <Link
              href="/products/shop-all"
              className="hover:text-red-600 transition-colors"
            >
              Shop All
            </Link>
            <Link
              href="/products/best-seller"
              className="hover:text-red-600 transition-colors"
            >
              Best Sellers
            </Link>
            <Link
              href="/products/newest"
              className="hover:text-red-600 transition-colors"
            >
              Newest
            </Link>

            {/* Premium Dropdown */}
            <div className="relative group" ref={shopDropdownRef}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-1.5 hover:text-red-600 transition-colors"
              >
                <span>SHOP BY</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${showDropdown ? "rotate-180" : ""}`}
                />
              </button>

              {showDropdown && (
                <div className="absolute top-full -left-24 mt-4 w-[620px] bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-[0_24px_50px_rgba(2,6,23,0.18)] animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                    <p className="text-[11px] tracking-[0.16em] font-semibold text-slate-500">
                      SHOP BY CATEGORIES
                    </p>
                    <span className="inline-flex items-center gap-1 text-[11px] text-blue-700 font-medium">
                      <Sparkles size={12} />
                      Curated picks
                    </span>
                  </div>

                  <div className="max-h-[420px] overflow-y-auto p-4 grid grid-cols-2 gap-3">
                    {shopByCategories.map(({ label, slug, subs }) => (
                      <div
                        key={slug}
                        className="border border-slate-200 rounded-xl p-3 bg-white hover:border-blue-200 hover:bg-blue-50/40 transition"
                      >
                        <p
                          className="text-xs font-semibold uppercase tracking-wide text-slate-900 cursor-pointer hover:text-blue-700 transition-colors"
                          onClick={() => goToCategory(slug)}
                        >
                          {label}
                        </p>

                        <div className="mt-2 space-y-1.5">
                          {subs.length > 0 ? (
                            subs.map((sub) => (
                              <p
                                key={sub.slug}
                                className="text-[12px] normal-case text-slate-600 cursor-pointer hover:text-blue-700 transition-colors"
                                onClick={() => goToSubcategory(slug, sub.slug)}
                              >
                                {sub.name}
                              </p>
                            ))
                          ) : (
                            <p className="text-[11px] text-slate-400 normal-case">No subcategories</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/blogs"
              className="hover:text-red-600 transition-colors"
            >
              Blogs
            </Link>
          </div>

          {/* Right Section - Icons */}
          <div className="flex items-center space-x-5 md:space-x-8">
            <div
              className={`hidden sm:flex items-center gap-1.5 text-[11px] font-medium px-2 py-1 rounded-full border ${
                isSignedIn
                  ? "text-green-300 border-green-500/60 bg-green-900/30"
                  : "text-amber-200 border-amber-500/60 bg-amber-900/30"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isSignedIn ? "bg-green-400 animate-pulse" : "bg-amber-300"
                }`}
              />
              <span>{isSignedIn ? "Logged in" : "Not logged in"}</span>
            </div>

            <div className="relative" ref={profileDropdownRef}>
              <button
                onClick={() => setShowDropdownlogin(!showDropdownlogin)}
                className="text-red-700 hover:text-amber-700 transition-colors"
              >
                {isSignedIn ? (
                  <UserCheck size={22} className="text-green-600" />
                ) : (
                  <User size={22} strokeWidth={1.5} />
                )}
              </button>

              {showDropdownlogin && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full mt-3 w-72 bg-white border border-slate-200 rounded-2xl shadow-[0_24px_50px_rgba(2,6,23,0.2)] p-2 z-50 transition-all duration-200 ease-out">
                  {isSignedIn ? (
                    <>
                      <div className="rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100 p-3 mb-2">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center text-sm font-semibold">
                            {(userInfo.name || "M").charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {isProfileLoading ? "Loading..." : userInfo.name || "Member"}
                            </p>
                            <p className="text-xs text-slate-600 truncate">
                              {isProfileLoading
                                ? "Fetching your account"
                                : userInfo.email || "Signed in account"}
                            </p>
                            <p className="mt-1 text-[11px] text-green-700 font-medium flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                              Active session
                            </p>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="w-full rounded-lg px-3 py-2 text-sm text-green-700 hover:bg-green-50 cursor-pointer flex items-center gap-2 transition-colors"
                        onClick={() => {
                          router.push("/dashboard");
                          setShowDropdownlogin(false);
                        }}
                      >
                        <FaUser size={14} />
                        Profile
                      </button>

                      <button
                        type="button"
                        className="w-full rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer flex items-center gap-2 transition-colors"
                        onClick={() => router.push("/orders")}
                      >
                        <FaBox size={14} />
                        Your Orders
                      </button>

                      <button
                        type="button"
                        className="w-full rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer flex items-center gap-2 transition-colors"
                        onClick={logout}
                      >
                        <FaSignOutAlt size={14} />
                        Logout
                      </button>
                    </>
                  ) : (
                    <div className="p-1">
                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 mb-2">
                        <p className="text-sm font-semibold text-amber-900">
                          You are not logged in
                        </p>
                        <p className="text-xs text-amber-800 mt-1">
                          Login to view your profile, orders, and faster checkout.
                        </p>
                      </div>
                      <button
                        type="button"
                        className="w-full rounded-lg px-3 py-2 text-sm bg-slate-900 text-white hover:bg-slate-800 cursor-pointer flex items-center justify-center gap-2 transition-colors"
                        onClick={() => router.push("/loginsignup")}
                      >
                        <FaUser size={14} />
                        Login / Signup
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Wishlist */}
            <button
              onClick={openWishlistSidebar}
              className="relative text-white hover:text-red-500 transition-colors"
            >
              <Heart size={22} strokeWidth={1.5} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              onClick={openCartSidebar}
              className="relative text-yellow-400 hover:text-amber-700 transition-colors"
            >
              <ShoppingBag size={22} strokeWidth={1.5} />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-black text-white text-[10px] flex items-center justify-center rounded-full">
                {cartCount}
              </span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-1"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <Menu size={24} />
            </button>
          </div>
        </div>

        {/* Refined Mobile Menu */}
        <div
          className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-100 transition-opacity duration-300 ${
            isMobileMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <div
          className={`fixed top-0 right-0 h-full w-[80%] max-w-sm bg-white z-101 shadow-2xl transform transition-transform duration-500 ease-out ${
            isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex justify-between items-center p-6 border-b">
            <span className="font-bold tracking-widest text-sm uppercase">
              Menu
            </span>
            <button onClick={() => setIsMobileMenuOpen(false)} className="p-1">
              <X size={24} />
            </button>
          </div>

          <div className="flex flex-col p-8 space-y-6 text-sm uppercase tracking-wider font-medium">
            <Link href="/shop" onClick={() => setIsMobileMenuOpen(false)}>
              Shop All
            </Link>
            <Link href="/bestseller" onClick={() => setIsMobileMenuOpen(false)}>
              Best Sellers
            </Link>
            <div className="space-y-4">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center justify-between w-full uppercase"
              >
                Shop By <ChevronDown size={16} />
              </button>
              {/* Simplified mobile category view */}
              {showDropdown && (
                <div className="pl-4 space-y-4 normal-case text-gray-600 border-l border-gray-100">
                  {shopByCategories.map(({ label, slug, subs }) => (
                    <div key={slug} className="space-y-2">
                      <p
                        className="text-sm font-semibold text-gray-900"
                        onClick={() => goToCategory(slug)}
                      >
                        {label}
                      </p>
                      <div className="pl-3 space-y-2">
                        {subs.map((sub) => (
                          <p
                            key={sub.slug}
                            className="text-sm text-gray-600"
                            onClick={() => goToSubcategory(slug, sub.slug)}
                          >
                            {sub.name}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <Link href="/blogs" onClick={() => setIsMobileMenuOpen(false)}>
              Blogs
            </Link>
            <Link href="/contact-us" onClick={() => setIsMobileMenuOpen(false)}>
              Contact Us
            </Link>
          </div>
        </div>
      </nav>
    </>
  );
}
