"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { Plus, Minus } from "lucide-react";

export default function FAQs() {
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleAnswer = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const faqs = [
    {
      question: "What makes ishmibeautyfoodproducts different from others?",
      answer:
        "Our products are rooted in Ayurveda and made using 100% natural, herbal, and chemical-free ingredients. We focus on internal wellness and external beauty by using time-tested herbs.",
    },
    {
      question: "Are your products safe for all skin types and ages?",
      answer:
        "Yes, our formulations are gentle and suitable for most skin types. However, we recommend a patch test and consulting your doctor if needed.",
    },
    {
      question: "Are ishmibeautyfoodproducts completely chemical-free?",
      answer:
        "Absolutely. We do not use synthetic chemicals, artificial fragrances, or preservatives.",
    },
    {
      question: "Do you offer international shipping?",
      answer:
        "Currently, we ship within India. International shipping is coming soon.",
    },
    {
      question: "How do I place an order?",
      answer:
        "You can order through our Instagram page or website (coming soon).",
    },
    {
      question: "Can I return or exchange a product?",
      answer:
        "Returns are not available for opened products. For damaged items, contact us within 48 hours.",
    },
    {
      question: "How do I place an order?",
      answer:
        "You can order through our Instagram page or website (coming soon).",
    },
    {
      question: "Can I return or exchange a product?",
      answer:
        "Returns are not available for opened products. For damaged items, contact us within 48 hours.",
    },
  ];

  return (
    <>
    <Navbar/>
     <div className="bg-[#FEF0E1] min-h-screen">

      {/* 🔥 Banner */}
      <div className="relative w-full h-[220px] sm:h-[320px]">
        <Image
          src={"/FAQs/banner.jpg"}
          alt="FAQ Banner"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-white text-3xl sm:text-5xl font-bold"
          >
            Help & Support
          </motion.h1>
        </div>
      </div>

      {/* ✨ Content */}
      <div className="max-w-6xl mx-auto px-4 py-12">

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-600 mt-3 max-w-xl mx-auto">
            Everything you need to know about our products and services.
          </p>
        </motion.div>

        {/* FAQ Grid */}
        <div className="grid md:grid-cols-2 gap-6">

          {faqs.map((faq, index) => {
            const isActive = activeIndex === index;

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-md p-5 hover:shadow-xl transition-all"
              >
                {/* Question */}
                <button
                  onClick={() => toggleAnswer(index)}
                  className="w-full flex items-center justify-between text-left"
                >
                  <span className="font-semibold text-gray-900 text-lg">
                    {faq.question}
                  </span>

                  <motion.span
                    animate={{ rotate: isActive ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-[#c2905c]"
                  >
                    {isActive ? <Minus /> : <Plus />}
                  </motion.span>
                </button>

                {/* Answer */}
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      className="overflow-hidden"
                    >
                      <p className="mt-4 text-gray-600 leading-relaxed text-sm sm:text-base">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}

        </div>
      </div>
    </div>
    <Footer/>
    </>
   
  );
}