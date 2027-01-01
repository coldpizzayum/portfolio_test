"use client";

import { useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import Button from "./Button";
import { CHAT_ENTRY_VISIBLE } from "./ChatWidgetProvider";

/** Floating button, bottom right, that appears once the page has been scrolled
 *  by a full screen. On phones it sits above Header's bottom nav, and on
 *  desktop above the chat trigger whenever that one is switched on. */
export default function BackToTop() {
  const { scrollY } = useScroll();
  const [isShown, setIsShown] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setIsShown(y > window.innerHeight));

  return (
    <div
      className={cn(
        "fixed right-5 bottom-[max(80px,calc(env(safe-area-inset-bottom)+64px))] z-40 rounded-lg shadow-float transition-[opacity,translate,visibility] duration-300 md:right-8",
        CHAT_ENTRY_VISIBLE ? "md:bottom-28" : "md:bottom-8",
        !isShown && "invisible translate-y-2 opacity-0 motion-reduce:translate-y-0"
      )}
    >
      {/* Smooth or instant follows html's scroll-behavior in globals.css. */}
      <Button variant="secondary" square ariaLabel="Back to top" onClick={() => window.scrollTo({ top: 0 })}>
        <ArrowUp aria-hidden="true" className="size-4" />
      </Button>
    </div>
  );
}
