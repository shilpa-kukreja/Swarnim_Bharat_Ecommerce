"use client";

import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay, Navigation } from "swiper/modules";
import { motion } from "framer-motion";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

const Video = () => {
  const videoSources = [
    "/video/video1.mp4",
    "/video/video2.mp4",
    "/video/video3.mp4",
    "/video/video4.mp4",
    "/video/video5.mp4",
  ];

  return (
    <div className="bg-gray-100 py-12 px-4">

      {/* Heading */}
      <motion.div
        className="text-center mb-12"
        initial={{ opacity: 0, y: 80 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        viewport={{ once: false }}
      >
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#1b3163]">
          Ecommerce  
          <span className="text-orange-800"> Videos </span>
          
        </h1>
        <div className="w-80 h-[2px] bg-gradient-to-r from-transparent via-[#8f6943] to-transparent mx-auto mt-3" />


        <p className="mt-4 text-gray-600 max-w-2xl mx-auto text-sm md:text-base">
          Discover insights, updates, and expert perspectives from Eric
          Solutions. Stay informed with our latest blogs covering industry
          trends, innovations, and valuable knowledge.
        </p>
      </motion.div>

      {/* Mobile Swiper Slider */}
      <div className="sm:hidden">
        <Swiper
          modules={[Pagination, Autoplay, Navigation]}
          spaceBetween={16}
          slidesPerView={1.4}
          pagination={{ clickable: true }}
          autoplay={{ delay: 3000 }}
          className="pb-6"
        >
          {videoSources.map((src, index) => (
            <SwiperSlide key={index}>
              <div className="rounded-lg overflow-hidden shadow-lg bg-white hover:shadow-2xl transition-shadow duration-300">
                <video
                  src={src}
                  className="w-full object-cover rounded-t-lg"
                  autoPlay
                  loop
                  muted
                  playsInline
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Desktop Grid Layout */}
      <div className="hidden sm:grid max-w-7xl mx-auto sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-4">
        {videoSources.map((src, index) => (
          <div
            key={index}
            className="w-full rounded-lg overflow-hidden shadow-lg bg-white hover:shadow-2xl transition-shadow duration-300"
          >
            <video
              src={src}
              className="w-full object-cover rounded-t-lg"
              autoPlay
              loop
              muted
              playsInline
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Video;