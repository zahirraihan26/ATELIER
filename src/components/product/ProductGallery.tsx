"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";

interface GalleryImage {
  url: string;
  alt?: string;
}

export function ProductGallery({ images }: { images: GalleryImage[] }) {
  const [current, setCurrent] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  if (!images || images.length === 0) {
    return (
      <div className="aspect-[3/4] bg-stone-200 flex items-center justify-center">
        <span className="text-sm text-stone-400">No images</span>
      </div>
    );
  }

  const prev = () =>
    setCurrent((c) => (c === 0 ? images.length - 1 : c - 1));
  const next = () =>
    setCurrent((c) => (c === images.length - 1 ? 0 : c + 1));

  return (
    <div className="flex flex-col-reverse md:flex-row gap-4">
      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-y-auto md:max-h-[600px] no-scrollbar">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrent(idx)}
              className={`relative w-16 h-20 md:w-20 md:h-24 shrink-0 border-2 overflow-hidden transition-all cursor-pointer ${
                current === idx ? "border-stone-900" : "border-transparent opacity-60 hover:opacity-100"
              }`}
              aria-label={`View image ${idx + 1}`}
            >
              <Image
                src={img.url}
                alt={img.alt || `Product image ${idx + 1}`}
                fill
                className="object-cover"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}

      {/* Main Image */}
      <div className="relative flex-1 aspect-[3/4] bg-stone-100 overflow-hidden group">
        <Image
          src={images[current].url}
          alt={images[current].alt || "Product image"}
          fill
          priority
          className={`object-cover transition-transform duration-500 ${zoomed ? "scale-150 cursor-zoom-out" : "cursor-zoom-in group-hover:scale-105"}`}
          sizes="(max-width: 768px) 100vw, 55vw"
          onClick={() => setZoomed((z) => !z)}
        />

        {!zoomed && (
          <button
            type="button"
            onClick={() => setZoomed(true)}
            className="absolute top-3 right-3 p-2 bg-white/90 opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Zoom image"
          >
            <ZoomIn className="w-4 h-4 text-stone-700" />
          </button>
        )}

        {images.length > 1 && !zoomed && (
          <>
            <button
              type="button"
              onClick={prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-white/90 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={next}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/90 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Dots */}
        {images.length > 1 && !zoomed && (
          <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrent(idx)}
                className={`w-1.5 h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === current ? "bg-white w-4" : "bg-white/50"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
