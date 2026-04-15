"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import axios from "axios";
import { useState } from "react";
import { toast } from "react-toastify";

export default function NewsletterSection() {
  const [formData, setFormData] = useState({
    email: ""
  });

  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subscriber/subscribe`,
        formData
      );

      if (res.data.success) {
        toast.success(res.data.message);
        setStatusMessage("Subscribed ✔");
        setFormData({ email: "" });
      } else {
        setStatusMessage("Already Subscribed ✔");
        toast.info(res.data.message);
      }

      setLoading(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Subscription failed");
      setLoading(false);
    }
  };

  return (
    <section className="relative py-16 px-4">

      {/* Background Image */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="/newsletter/subscribe.jpg"
          alt="newsletter background"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/20"></div>
      </div>

      <div className="max-w-4xl mx-auto flex flex-col items-center text-center space-y-6">

        {/* Heading Animation */}
        <motion.h2
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-3xl sm:text-4xl font-bold text-white drop-shadow-lg"
        >
          Subscribe Our 
          <span className="text-orange-800"> Newsletter</span>
        </motion.h2>

        {/* Description */}
        <p className="text-white/90 text-sm sm:text-base max-w-xl">
          Subscribe to our newsletter to receive the latest updates, insights, and news directly in your inbox.
        </p>

        {/* Form - ISHMI Style */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-row items-center gap-3 bg-white px-2 sm:px-4 py-2 rounded-full shadow-lg w-full max-w-xl"
        >
          <input
            type="email"
            name="email"
            value={statusMessage || formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            disabled={statusMessage !== ""}
            className="flex-1 px-4 sm:px-6 py-2 sm:py-3 text-black outline-none rounded-full text-sm sm:text-lg"
          />

          <button
            type="submit"
            disabled={loading}
            className="px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-lg bg-[#8f6943] hover:bg-[#a78767] text-white font-semibold rounded-full shadow-md transition duration-300 whitespace-nowrap"
          >
            {loading ? "Submitting..." : "Subscribe"}
          </button>
        </form>

      </div>
    </section>
  );
}