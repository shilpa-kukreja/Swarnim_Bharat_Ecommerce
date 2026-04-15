"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  UserCheck,
  Users,
  House,
  NotebookTabs,
  Images,
  Component,
  ChevronLeft,
  ChevronDown,
  Menu,
  BriefcaseBusiness,
  ShoppingCart,
  User,
  ShoppingBasket,
  Sparkles,
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // 🔥 DROPDOWN STATE
  const [openMenu, setOpenMenu] = useState(null);

  const toggleMenu = (menuName) => {
    setOpenMenu(openMenu === menuName ? null : menuName);
  };

  const isActive = (path) => pathname === path;

  return (
    <>
      {/* MOBILE TOP BAR */}
      <div className="md:hidden flex items-center justify-between h-14 bg-slate-900 text-white px-4 border-b border-slate-800">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="p-1.5 rounded-md hover:bg-white/10 transition-colors"
        >
          <Menu size={26} />
        </button>
        <p className="text-sm font-medium tracking-wide">Admin Panel</p>
        <span className="w-7" />
      </div>

      {/* MOBILE OVERLAY */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
        fixed md:relative z-50
        ${collapsed ? "w-[88px]" : "w-72"}
        ${mobileOpen ? "left-0" : "-left-full md:left-0"}
        min-h-screen
        bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white
        transition-all duration-300 p-4 border-r border-slate-800 shadow-2xl
      `}
      >
        {/* HEADER (ADMIN PROFILE) */}
        <div className="flex items-center justify-between mb-6 px-1">
          {!collapsed && (
            <div className="flex items-center gap-3">
              <div className="w-[44px] h-[44px] flex items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-600 text-white font-bold text-lg shadow-lg">
                A
              </div>

              <div className="leading-tight">
                <p className="text-sm font-semibold text-white">Admin</p>
                <p className="text-[11px] text-slate-300 flex items-center gap-1">
                  <Sparkles size={12} />
                  Verified access
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex w-8 h-8 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            <ChevronLeft
              className={`transition ${collapsed ? "rotate-180" : ""}`}
              size={18}
            />
          </button>
        </div>

        {/* MENU */}
        <nav className="space-y-1.5">
          {/* DASHBOARD */}
          <Link
            href="/admin/dashboard"
            className={`flex items-center gap-3 px-3 py-3 rounded-xl transition ${
              isActive("/admin/dashboard")
                ? "bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-lg"
                : "text-slate-200 hover:bg-white/10"
            }`}
          >
            <House size={20} />
            {!collapsed && <span className="text-sm font-medium">Dashboard</span>}
          </Link>

          {/* CATEGORY DROPDOWN */}
          <div>
            <button
              onClick={() => toggleMenu("category")}
              className="flex items-center justify-between w-full px-3 py-3 rounded-xl text-slate-200 hover:bg-white/10 transition"
              type="button"
            >
              <div className="flex items-center gap-3">
                <BriefcaseBusiness size={20} />
                {!collapsed && <span className="text-sm font-medium">Category</span>}
              </div>

              {!collapsed && (
                <ChevronDown
                  className={`transition ${
                    openMenu === "category" ? "rotate-180" : ""
                  }`}
                  size={18}
                />
              )}
            </button>

            {openMenu === "category" && !collapsed && (
              <div className="ml-7 mt-1 space-y-1 border-l border-white/15 pl-3">
                <Link
                  href="/admin/category"
                  className={`block px-3 py-2 rounded-lg text-sm ${
                    isActive("/admin/category")
                      ? "bg-red-500/90 text-white"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  Category
                </Link>
                <Link
                  href="/admin/sub-category"
                  className={`block px-3 py-2 rounded-lg text-sm ${
                    isActive("/admin/sub-category")
                      ? "bg-red-500/90 text-white"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  Subcategory
                </Link>
              </div>
            )}
          </div>

          {/* PRODUCTS DROPDOWN */}
          <div>
            <button
              onClick={() => toggleMenu("products")}
              className="flex items-center justify-between w-full px-3 py-3 rounded-xl text-slate-200 hover:bg-white/10 transition"
              type="button"
            >
              <div className="flex items-center gap-3">
                <ShoppingCart size={20} />
                {!collapsed && <span className="text-sm font-medium">Products</span>}
              </div>

              {!collapsed && (
                <ChevronDown
                  className={`transition ${
                    openMenu === "products" ? "rotate-180" : ""
                  }`}
                  size={18}
                />
              )}
            </button>

            {openMenu === "products" && !collapsed && (
              <div className="ml-7 mt-1 space-y-1 border-l border-white/15 pl-3">
                <Link
                  href="/admin/products/add"
                  className={`block px-3 py-2 rounded-lg text-sm ${
                    isActive("/admin/products/add")
                      ? "bg-red-500/90 text-white"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  Add Product
                </Link>
                <Link
                  href="/admin/products"
                  className={`block px-3 py-2 rounded-lg text-sm ${
                    isActive("/admin/products")
                      ? "bg-red-500/90 text-white"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  Product List
                </Link>
              </div>
            )}
          </div>

          {/* COUPON DROPDOWN */}
          <div>
            <button
              onClick={() => toggleMenu("coupon")}
              className="flex items-center justify-between w-full px-3 py-3 rounded-xl text-slate-200 hover:bg-white/10 transition"
              type="button"
            >
              <div className="flex items-center gap-3">
                <Component size={20} />
                {!collapsed && <span className="text-sm font-medium">Coupon</span>}
              </div>

              {!collapsed && (
                <ChevronDown
                  className={`transition ${
                    openMenu === "coupon" ? "rotate-180" : ""
                  }`}
                  size={18}
                />
              )}
            </button>

            {openMenu === "coupon" && !collapsed && (
              <div className="ml-7 mt-1 space-y-1 border-l border-white/15 pl-3">
                <Link
                  href="/admin/coupon/add"
                  className={`block px-3 py-2 rounded-lg text-sm ${
                    isActive("/admin/coupon/add")
                      ? "bg-red-500/90 text-white"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  Add Coupon
                </Link>
                <Link
                  href="/admin/coupon/list"
                  className={`block px-3 py-2 rounded-lg text-sm ${
                    isActive("/admin/coupon/list")
                      ? "bg-red-500/90 text-white"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  List Coupon
                </Link>
              </div>
            )}
          </div>

          {/* BLOG DROPDOWN */}
          <div>
            <button
              onClick={() => toggleMenu("blogs")}
              className="flex items-center justify-between w-full px-3 py-3 rounded-xl text-slate-200 hover:bg-white/10 transition"
              type="button"
            >
              <div className="flex items-center gap-3">
                <NotebookTabs size={20} />
                {!collapsed && <span className="text-sm font-medium">Blogs</span>}
              </div>

              {!collapsed && (
                <ChevronDown
                  className={`transition ${
                    openMenu === "blogs" ? "rotate-180" : ""
                  }`}
                  size={18}
                />
              )}
            </button>

            {openMenu === "blogs" && !collapsed && (
              <div className="ml-7 mt-1 space-y-1 border-l border-white/15 pl-3">
                <Link
                  href="/admin/blog"
                  className={`block px-3 py-2 rounded-lg text-sm ${
                    isActive("/admin/blog")
                      ? "bg-red-500/90 text-white"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  Add Blog
                </Link>
                <Link
                  href="/admin/bloglist"
                  className={`block px-3 py-2 rounded-lg text-sm ${
                    isActive("/admin/bloglist")
                      ? "bg-red-500/90 text-white"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  Blog List
                </Link>
              </div>
            )}
          </div>

          {/* SUBADMIN DROPDOWN */}
          <div>
            <button
              onClick={() => toggleMenu("subadmin")}
              className="flex items-center justify-between w-full px-3 py-3 rounded-xl text-slate-200 hover:bg-white/10 transition"
              type="button"
            >
              <div className="flex items-center gap-3">
                <Users size={20} />
                {!collapsed && <span className="text-sm font-medium">Subadmin</span>}
              </div>

              {!collapsed && (
                <ChevronDown
                  className={`transition ${
                    openMenu === "subadmin" ? "rotate-180" : ""
                  }`}
                  size={18}
                />
              )}
            </button>

            {openMenu === "subadmin" && !collapsed && (
              <div className="ml-7 mt-1 space-y-1 border-l border-white/15 pl-3">
                <Link
                  href="/admin/subadmin/add"
                  className={`block px-3 py-2 rounded-lg text-sm ${
                    isActive("/admin/subadmin/add")
                      ? "bg-red-500/90 text-white"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  Add Subadmin
                </Link>
                <Link
                  href="/admin/subadmin/list"
                  className={`block px-3 py-2 rounded-lg text-sm ${
                    isActive("/admin/subadmin/list")
                      ? "bg-red-500/90 text-white"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  List Subadmin
                </Link>
              </div>
            )}
          </div>

          {/* OTHER LINKS */}
          <Link
            href="/admin/users"
            className={`flex items-center gap-3 px-3 py-3 rounded-xl transition ${
              isActive("/admin/users")
                ? "bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-lg"
                : "text-slate-200 hover:bg-white/10"
            }`}
          >
            <User size={20} />
            {!collapsed && <span className="text-sm font-medium">Users</span>}
          </Link>

          <Link
            href="/admin/orders"
            className={`flex items-center gap-3 px-3 py-3 rounded-xl transition ${
              isActive("/admin/orders")
                ? "bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-lg"
                : "text-slate-200 hover:bg-white/10"
            }`}
          >
            <ShoppingBasket size={20} />
            {!collapsed && <span className="text-sm font-medium">Orders</span>}
          </Link>

          <Link
            href="/admin/contacts"
            className={`flex items-center gap-3 px-3 py-3 rounded-xl transition ${
              isActive("/admin/contacts")
                ? "bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-lg"
                : "text-slate-200 hover:bg-white/10"
            }`}
          >
            <Users size={20} />
            {!collapsed && <span className="text-sm font-medium">Contacts</span>}
          </Link>

          <Link
            href="/admin/subscribers"
            className={`flex items-center gap-3 px-3 py-3 rounded-xl transition ${
              isActive("/admin/subscribers")
                ? "bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-lg"
                : "text-slate-200 hover:bg-white/10"
            }`}
          >
            <UserCheck size={20} />
            {!collapsed && <span className="text-sm font-medium">Subscribers</span>}
          </Link>

          <Link
            href="/admin/sliders"
            className={`flex items-center gap-3 px-3 py-3 rounded-xl transition ${
              isActive("/admin/sliders")
                ? "bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-lg"
                : "text-slate-200 hover:bg-white/10"
            }`}
          >
            <Images size={20} />
            {!collapsed && <span className="text-sm font-medium">Sliders</span>}
          </Link>
        </nav>
      </aside>
    </>
  );
}
