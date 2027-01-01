"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

/** Muted looping video that fills the image panel of WorkCard and WorkImageCard. Plays only while
 *  on screen; with reduced motion it stays on the poster frame. */
export default function WorkCardVideo({ src, poster, alt }: { src: string; poster: string; alt: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video || reduceMotion) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // play() rejects if the browser blocks it (e.g. low-power mode) or a
        // pause interrupts it; the poster/current frame simply stays.
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.4 }
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [reduceMotion]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      aria-label={alt}
      muted
      loop
      playsInline
      preload="none"
      className="absolute inset-0 h-full w-full object-cover object-left"
    />
  );
}
