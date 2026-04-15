"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

export default function HomePage() {
  return (
    <section className="relative w-full overflow-hidden bg-white">

      {/* Background Glow */}
      <div className="absolute inset-0 opacity-30 blur-3xl bg-[radial-gradient(circle_at_top,_#f3d9c1,_transparent_60%)]"></div>

      <div className="relative max-w-7xl mx-auto px-6 md:px-12 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">

        {/* LEFT CONTENT */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center md:text-left space-y-6"
        >
          {/* Tagline */}
          <p className="text-sm tracking-widest text-[#8f6943]
font-semibold uppercase">
            Ayurvedic Skincare & Wellness
          </p>

          {/* Heading */}
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 leading-tight">
            Welcome To{" "}
            <span className="bg-gradient-to-r from-orange-500 to-orange-300 text-transparent bg-clip-text">
              Ecommerce – Beauty That Heals
            </span>
          </h1>

          {/* Description */}
          <p className="text-gray-600 text-base md:text-lg leading-relaxed max-w-xl mx-auto md:mx-0">
            Rooted in Ancient Ayurveda and crafted by experts, ISHMI offers
            skincare and wellness products that nourish, heal, and restore your
            natural glow.
          </p>

          {/* Sub line */}
          <p className="text-gray-800 font-medium">
            Healing You, Naturally, Every Day — Because You Deserve True Ayurveda.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start pt-2">
            <Link
              href="/products/shop-all"
              className="px-6 py-3 bg-black text-orange-500 rounded-full font-medium shadow-md hover:shadow-lg hover:scale-105 transition"
            >
              Shop Now
            </Link>

            <Link
              href="/products/best-seller"
              className="px-6 py-3 border bg-black text-orange-500 border-gray-300 rounded-full font-medium hover:bg-gray-100 transition"
            >
              Explore Best Sellers
            </Link>
          </div>

          {/* Bottom tagline */}
          <p className="text-lg italic text-gray-700 pt-4">
            Be radiant.{" "}
            <span className="text-[#8f6943] font-semibold">Be nourished.</span>{" "}
            <span className="text-[#8f6943] font-semibold">Be ISHMI!</span>
          </p>
        </motion.div>

        {/* RIGHT IMAGE */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="relative flex justify-center"
        >
          <div className="relative w-[280px] md:w-[400px] h-[350px] md:h-[500px] rounded-[40px] overflow-hidden shadow-2xl">
            <Image
              src="/aboutsection/about.png" // replace with your hero image
              alt="ISHMI Products"
              fill
              className="object-cover"
            />
          </div>

          {/* Floating Badge */}
          <div className="absolute -bottom-6 bg-white shadow-lg rounded-xl px-5 py-3 text-sm font-medium">
            🌿 100% Ayurvedic
          </div>
        </motion.div>
      </div>
    </section>
  );
}