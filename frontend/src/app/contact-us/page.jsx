"use client";

import { useState } from "react";
import axios from "axios";
import Image from "next/image";
import { FaPhoneAlt, FaWhatsapp, FaEnvelope, FaStore } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axios.post("/api/contact/add", form);
      alert("Message sent successfully!");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      alert("Something went wrong!");
    }

    setLoading(false);
  };

  return (
    <>
    <Navbar/>
     <div className="bg-white">

      {/* HERO */}
      <section className="bg-[#e7efe6]  pb-6 text-center relative">

          {/* Bread Image */}
        <div className="relative w-full h-[250px] md:h-[320px]">
          <Image
            src="/contact/banner.jpeg"
            alt="bread"
            fill
            className="object-cover"
          />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-[#8f6943] p-6">
          Contact Us
        </h1>
        <p className="text-gray-500 max-w-xl mx-auto mb-10 px-4">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut elit tellus,
          luctus nec ullamcorper mattis.
        </p>

      
      </section>

      {/* MAIN */}
      <section className="py-16 bg-[#f7f5f2]">
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-10">

          {/* LEFT */}
          <div>
            <div className="grid grid-cols-2 gap-6 mb-6">

              {/* CARD */}
              <div className="bg-white p-6 rounded-lg shadow text-center">
                <FaPhoneAlt className="mx-auto text-xl mb-3 text-[#8f6943]" />
                <h3 className="font-semibold text-[#8f6943]">Phone</h3>
                <p className="text-sm text-gray-500">207-8767-452</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow text-center">
                <FaWhatsapp className="mx-auto text-xl mb-3 text-[#8f6943]" />
                <h3 className="font-semibold text-[#8f6943]">Whatsapp</h3>
                <p className="text-sm text-gray-500">082-123-234-345</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow text-center">
                <FaEnvelope className="mx-auto text-xl mb-3 text-[#8f6943]" />
                <h3 className="font-semibold text-[#8f6943]">Email</h3>
                <p className="text-sm text-gray-500">
                  support@yoursite.com
                </p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow text-center">
                <FaStore className="mx-auto text-xl mb-3 text-[#8f6943]" />
                <h3 className="font-semibold text-[#8f6943]">Our Shop</h3>
                <p className="text-sm text-gray-500">
                  2443 Oak Ridge Omaha, QA 45065
                </p>
              </div>
            </div>

            {/* MAP */}
            <div className="w-full h-[250px] rounded-lg overflow-hidden">
              <iframe
                src="https://maps.google.com/maps?q=London&t=&z=13&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full border-0"
                loading="lazy"
              ></iframe>
            </div>
          </div>

          {/* RIGHT FORM */}
          <div>
            <h2 className="text-5xl font-bold mb-4 text-[#8f6943]">Get In Touch</h2>
            <p className="text-gray-500 mb-8 text-lg">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut elit
              tellus, luctus nec ullamcorper mattis.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">

              <input
                type="text"
                name="name"
                placeholder="Name"
                value={form.name}
                onChange={handleChange}
                className="w-full border p-4 rounded-md outline-none"
                required
              />

              <input
                type="email"
                name="email"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                className="w-full border p-4 rounded-md outline-none"
                required
              />



              <textarea
                name="message"
                placeholder="Message"
                rows="5"
                value={form.message}
                onChange={handleChange}
                className="w-full border p-4 rounded-md outline-none"
                required
              ></textarea>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#c27b52] text-white py-3 rounded-full hover:opacity-90"
              >
                {loading ? "Sending..." : "Send Now"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
    <Footer/>
    </>
   
  );
}