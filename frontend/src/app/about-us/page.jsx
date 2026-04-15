"use client";

import Image from "next/image";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { motion, useInView, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef } from "react";

export default function AboutPage() {

  function Counter({ value }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, { duration: 2 });

  useEffect(() => {
    if (isInView) {
      motionValue.set(value);
    }
  }, [isInView, value, motionValue]);

  useEffect(() => {
    springValue.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = Math.floor(latest);
      }
    });
  }, [springValue]);

  return <span ref={ref}>0</span>;
}
  return (

    <>
    <Navbar/>
    <div className="bg-white text-gray-800">

    {/* HERO SECTION */}
<section className="relative py-20">

  {/* Background Image */}
  <div className="absolute inset-0">
    <img
      src="/about/banner.jpeg" // put your image in /public
      alt="banner"
      className="w-full h-full object-cover"
    />
    {/* Overlay */}
    <div className="absolute inset-0 bg-black/40"></div>
  </div>

  {/* Content */}
  <div className="relative container mx-auto px-4 text-center text-white">
    <h1 className="text-4xl md:text-5xl font-semibold mb-2">
      About Us
    </h1>
    <p className="text-sm text-gray-200">
      Home &gt; About Us
    </p>
  </div>

</section>

      {/* ABOUT SECTION */}
      <section className="py-16">
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-10 items-center">

          {/* IMAGE */}
          <div className="relative rounded-xl overflow-hidden shadow-lg">
            <Image
              src="/about/about.jpeg"
              alt="about"
              width={600}
              height={400}
              className="w-full h-auto object-cover"
            />

            {/* Quote Card */}
            <div className="absolute top-6 right-6 bg-white p-4 shadow-md text-sm w-[180px]">
              <p className="italic">
                Life is short for making reason want to be different then try
                something different.
              </p>
              <p className="mt-2 text-xs font-semibold">ERICA STEWART</p>
            </div>
          </div>

          {/* TEXT */}
          <div>
            <p className="text-sm text-gray-400 uppercase mb-2">Who we are</p>
            <h2 className="text-3xl font-semibold mb-4">
              Fashion is about passion, not just clothes
            </h2>

            <p className="text-gray-500 mb-4">
              Interdum scelerisque urna libero vulputate diam tristique pulvinar
              amet. Consequat pede hac tempor dapibus risus gravida adipiscing
              purus.
            </p>

            <div className="mb-4">
              <h4 className="font-semibold">Personalized Design</h4>
              <p className="text-sm text-gray-500">
                Sagittis ipsum erat porta tempus consequat felis ante.
              </p>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold">Fashion Trendsetter</h4>
              <p className="text-sm text-gray-500">
                Sagittis ipsum erat porta tempus consequat felis ante.
              </p>
            </div>

            <button className="bg-[#8f6943] rounded-xl text-white px-6 py-2 text-sm hover:bg-green-700">
              Discover More
            </button>
          </div>
        </div>
      </section>

      {/* STATS */}
     <section className="border-t border-b py-10">
  <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 text-center gap-6">

    {[
      [1400, "Product Sold", "+"],
      [720, "Completed Projects", "+"],
      [899, "Happy Customer", "+"],
      [15, "Years Experience", "+"],
    ].map((item, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: i * 0.2 }}
        viewport={{ once: true }}
      >
        <h3 className="text-2xl font-semibold text-[#8f6943]">
          <Counter value={item[0]} />
          {item[2]}
        </h3>
        <p className="text-sm text-gray-500">{item[1]}</p>
      </motion.div>
    ))}
    
  </div>
</section>
      {/* CTA SECTION */}
      <section className="relative py-20">
        <Image
          src="/about/cta.jpg"
          alt="cta"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/50"></div>

        <div className="relative container mx-auto px-4 text-center text-white">
          <p className="uppercase text-sm mb-2">Get Started</p>
          <h2 className="text-3xl font-semibold mb-4">
            Do styling your fashion with our best-personalized designs
          </h2>
          <p className="max-w-xl mx-auto text-sm mb-6">
            Facilisi luctus finibus habitasse massa ex sodales consectetur
            ligula placerat.
          </p>

          <button className="bg-[#8f6943] rounded-xl px-6 py-2 text-sm hover:bg-[#915f2e]">
            Discover More
          </button>
        </div>
      </section>

      {/* SERVICES */}
      <section className="py-12 -mt-16 relative z-10">
        <div className="container mx-auto px-4 grid md:grid-cols-3 gap-6 ">

          {[
            "Design for Personal",
            "Massive Production",
            "Special Event Styling",
          ].map((title, i) => (
            <div
              key={i}
              className="bg-white shadow-md p-6 text-center border border-gray-100 rounded-2xl"
            >
              <div className="mb-4 text-[#8f6943] text-xl">⬤</div>
              <h3 className="font-semibold mb-2">{title}</h3>
              <p className="text-sm text-gray-500">
                Parturient vulputate cursus scelerisque consequat lacinia
                maecenas.
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* TEAM */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 text-center">

          <p className="text-sm uppercase text-gray-400 mb-2">
            Meet Our Team
          </p>

          <h2 className="text-3xl font-semibold mb-10">
            We serve uniqueness because you are unique to us
          </h2>

          <div className="grid md:grid-cols-4 gap-6 ">
            {[
              "Erica Stewart",
              "Melissa Shafer",
              "Claudia Stephens",
              "Hector Furman",
            ].map((name, i) => (
              <div key={i} className="bg-white shadow-md p-4 border border-gray-100 rounded-xl">
                <Image
                  // src={`/team${i + 1}.jpg`}
                  src={'/about/team.jpg'}
                  alt={name}
                  width={300}
                  height={300}
                  className="w-full h-64 object-cover mb-4 border border-gray-100 rounded-xl "
                />
                <h3 className="font-semibold">{name}</h3>
                <p className="text-sm text-gray-500">Fashion Designer</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CLIENTS */}
      <section className="py-10">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm mb-6">Our Amazing Clients Worldwide :</p>

          <div className="flex flex-wrap justify-center gap-8 opacity-60">
            {["logo1.png", "logo2.png", "logo3.png", "logo4.png", "logo5.png"].map(
              (logo, i) => (
                <Image
                  key={i}
                  // src={`/${logo}`}
                  src={'/about/logo.jpg'}
                  alt="client"
                  width={120}
                  height={60}
                  className="broder border-gray-100 rounded-2xl"
                />
              )
            )}
          </div>
        </div>
      </section>
    </div>

    <Footer/>
    </>
    
  );
}