"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { IoIosCall } from "react-icons/io";
import { FaFacebook, FaInstagram } from "react-icons/fa";
import { FaSquareXTwitter } from "react-icons/fa6";
import { FaWhatsapp } from "react-icons/fa";
import { useShopContext } from "../context/ShopContext";
import { FaYoutube } from "react-icons/fa6";



export default function Footer() {
  const pathname = usePathname();
  const { isCartSidebarOpen, isWishlistSidebarOpen } = useShopContext();
  const isAnySidebarOpen = isCartSidebarOpen || isWishlistSidebarOpen;

  const [openSections, setOpenSections] = useState({
    usefulLinks: false,
    helpCenter: false,
    knowledge: false,
  });

  const toggleSection = (section) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const links = [
    { name: "My Account", path: "/loginsignup" },
    { name: "Our Products", path: "/shop" },
    { name: "My Cart", path: "/cart" },
    { name: "My Wishlist", path: "/wishlist" },
  ];

 const helpLinks = [
  { name: "About Us", path: "/about-us" },
  { name: "Blogs", path: "/blogs" },
  { name: "FAQs", path: "/faqs" },
  { name: "Contact Us", path: "/contact-us" },
];
  const knowledgeLinks = [
    { name:"Terms & Conditions", path: "/terms-&-conditions" },
    { name:"Privacy Policy", path: "/privacy-policy" },
    { name:"Return & Refund Policy", path: "/return-&-refund-policy" },
    { name:"Shipping Policy", path: "/shipping-policy" },
  ];

  return (
    <footer className="bg-black text-white shadow py-12 px-6 md:px-16 bg-[url('/footer.jpg')] bg-cover bg-center relative">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

        {/* Brand */}
        <div className="space-y-4">
          <Link href="/">
            <Image
              src="/navbar/image.png"
              width={140}
              height={60}
              alt="Logo"
            />
          </Link>

          <p className="text-sm leading-relaxed pt-4">
            Rooted in Ayurveda, we craft luxurious skincare, potent remedies,
            and healing chocolates—pure, natural, and made with love for your
            skin and soul.
          </p>

          <div className="flex gap-4 mt-2 text-2xl">
            <a href="#">
             
              <span className="cursor-pointer text-[#1877F2] hover:scale-110 transition">
              <FaFacebook />
            </span>
            </a>

            <a href="#">
             
              <span className="cursor-pointer text-[#E4405F] hover:scale-110 transition">
              <FaInstagram />
            </span>
            </a>

            <a href="#">
               <span className="cursor-pointer text-white hover:scale-110 transition">
              <FaSquareXTwitter />
            </span>
            </a>

             <a href="#">
               <span className="cursor-pointer text-red-500 hover:scale-110 transition">
               <FaYoutube size={28}/>
            </span>
            </a>
            
          </div>
        </div>

        {/* Mobile Accordion */}
        <div className="md:hidden">

          {/* Useful Links */}
          <div className="border-b border-[#8f6943] pb-2 mb-4">
            <button
              onClick={() => toggleSection("usefulLinks")}
              className="w-full flex justify-between items-center"
            >
              <h2 className="text-lg font-semibold">Useful Links</h2>
              <span className="text-xl">
                {openSections.usefulLinks ? "−" : "+"}
              </span>
            </button>

            <div
              className={`overflow-hidden transition-all duration-300 ${
                openSections.usefulLinks ? "max-h-96" : "max-h-0"
              }`}
            >
              <ul className="space-y-2 text-sm pt-2 pl-4">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.path}
                      className={`block py-1 ${
                        pathname === link.path
                          ? "font-bold text-[#5c442c]"
                          : "text-[#8f6943]"
                      }`}
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Help Center */}
          <div className="border-b border-[#8f6943] pb-2 mb-4">
            <button
              onClick={() => toggleSection("helpCenter")}
              className="w-full flex justify-between items-center"
            >
              <h2 className="text-lg font-semibold">Help Center</h2>
              <span className="text-xl">
                {openSections.helpCenter ? "−" : "+"}
              </span>
            </button>

            <div
              className={`overflow-hidden transition-all duration-300 ${
                openSections.helpCenter ? "max-h-96" : "max-h-0"
              }`}
            >
              <ul className="space-y-2 text-sm pt-2 pl-4">
                {helpLinks.map((link) => (
                      <li key={link.name}>
                        <Link
                   href={link.path}
                    className={`block py-1 ${
                 pathname === link.path ? "font-bold text-[#5c442c]" : ""
                     }`}
               >
                     {link.name}
                   </Link>
               </li>
              ))}
              </ul>
            </div>
          </div>

          {/* Knowledge */}
           <div className="border-b border-[#8f6943] pb-2 mb-4">
            <button
              onClick={() => toggleSection("knowledge")}
              className="w-full flex justify-between items-center"
            >
            <h2 className="text-lg font-semibold">Knowledge</h2>
              <span className="text-xl">
                {openSections.knowledge ? "−" : "+"}
              </span>
            </button>

            <div
              className={`overflow-hidden transition-all duration-300 ${
                openSections.knowledge ? "max-h-96" : "max-h-0"
              }`}
            >
              <ul className="space-y-2 text-sm pt-2 pl-4">
                {knowledgeLinks.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.path}
                      className={`block py-1 ${
                        pathname === link.path
                          ? "font-bold text-[#5c442c]"
                          : "text-[#8f6943]"
                      }`}
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Desktop Sections */}

        <div className="hidden md:block">
          <h2 className="text-lg font-semibold mb-3">Useful Links</h2>

          <ul className="space-y-2 text-sm">
            {links.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.path}
                  className={`${
                    pathname === link.path
                      ? "font-bold text-[#5c442c]"
                      : ""
                  }`}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="hidden md:block">
          <h2 className="text-lg font-semibold mb-3">Help Center</h2>

          <ul className="space-y-2 text-sm">
            {helpLinks.map((link) => (
          <li key={link.name}>
           <Link
             href={link.path}
                  className={`${
                  pathname === link.path ? "font-bold text-[#5c442c]" : ""
               }`}
             >
               {link.name}
               </Link>
               </li>
             ))}
          </ul>
        </div>

        <div className="hidden md:block">
          <h2 className="text-lg font-semibold mb-3">Knowledge</h2>

          <ul className="space-y-2 text-sm">
            {knowledgeLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.path}
                  className={`${
                    pathname === link.path
                      ? "font-bold text-[#5c442c]"
                      : ""
                  }`}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <hr className="my-8 border-gray-700" />

      <div className="text-center text-sm">
        <p>© {new Date().getFullYear()} ISHMI. All rights reserved.</p>
      </div>

      {/* Floating Buttons */}

   <div
    className={`fixed bottom-6 right-6 flex flex-col gap-4 z-50 transition-opacity duration-200 ${
      isAnySidebarOpen ? "opacity-0 pointer-events-none" : "opacity-100"
    }`}
   >

  {/* Call */}
  <a
    href="tel:+916261775040"
    className="bg-[#1b1916] hover:bg-[#302d29] w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition duration-300"
  >
    <IoIosCall className="text-white text-2xl" />
  </a>

  {/* WhatsApp */}
  <a
    href="https://wa.me/916261775040"
    className="bg-green-500 hover:bg-green-600 w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition duration-300"
  >
    <FaWhatsapp className="text-white text-2xl" />
  </a>

</div>
    </footer>
  );
}