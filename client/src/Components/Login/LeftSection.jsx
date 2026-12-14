import React, { useState, useEffect } from "react";
import { getSlideImage } from "../../config/iconRegistry";

// Slides (title, description, image key) and the rotation interval come from the server config.
export default function LeftSection({ logo, slides = [], intervalMs }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (slides.length < 2 || !intervalMs) return undefined;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [slides.length, intervalMs]);

  const { title, description, image } = slides[currentSlide] || {};

  return (
    <div className="flex flex-col justify-center items-center bg-white p-10 transition-all duration-500">
      <div className="mb-6">
        <img src={logo} alt="logo" className="w-auto h-24 mb-3" />
      </div>
      <img src={getSlideImage(image)} alt="Illustration" className="w-auto h-72 mb-6" />
      <h2 className="text-2xl font-bold text-gray-800 text-center mb-4 tracking-wide">
        {title}
      </h2>
      <p className="text-gray-600 tracking-wide text-center max-w-md">
        {description}
      </p>
      <div className="flex mt-4 space-x-2">
        {slides.map((_, index) => (
          <span
            key={index}
            className={`h-2 ${
              index === currentSlide ? "w-8 bg-blue-600" : "w-2 bg-gray-400"
            } rounded-full transition-all duration-300`}
          ></span>
        ))}
      </div>
    </div>
  );
}
