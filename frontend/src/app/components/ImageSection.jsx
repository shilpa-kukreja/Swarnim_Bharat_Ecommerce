"use client";

import Image from "next/image";
import { motion } from "framer-motion";

export default function Images() {

  const images = [
    "/imagesection/image1.webp",
    "/imagesection/image2.webp",
    "/imagesection/image1.webp",
    "/imagesection/image2.webp",
  ];

  return (
    <div className="sm:px-8 px-5 py-12 bg-white text-center">

      <div className="space-y-3 max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#1b3163]">
          Embrace The

            <span className="text-orange-800"> Timeless</span>
          </h2>
          <div className="w-80 h-[2px] bg-gradient-to-r from-transparent via-[#8f6943] to-transparent mx-auto mt-6" />
          <p className="mt-4 text-gray-500 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
          Glow Of Nature With Ecommerce Beauty Food

          </p>
        </motion.div>
      </div>




      {/* Images Grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">

        {images.map((src, index) => (
          <div
            key={index}
            className="relative h-[320px] rounded-xl overflow-hidden shadow-lg"
          >
            <Image
              src={src}
              alt={`Image ${index + 1}`}
              fill
              className="object-cover hover:scale-105 transition duration-300"
            />
          </div>
        ))}

      </div>

    </div>
  );
}