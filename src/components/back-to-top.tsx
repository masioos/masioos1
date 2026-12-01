"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A green «↑» in the corner of long pages (#36). It shows after scrolling down about a screen — the
 * page itself, or a list that scrolls in its own box («کالاها», «دسته‌بندی») — and takes that back
 * to the top.
 */
export function BackToTop() {
  const [shown, setShown] = useState(false);
  // The box scrolled last; null = the page.
  const box = useRef<Element | null>(null);
  useEffect(() => {
    const check = (e?: Event) => {
      const t = e?.target;
      const el = t instanceof Element && t !== document.documentElement ? t : null;
      const top = el ? el.scrollTop : window.scrollY;
      const height = el ? el.clientHeight : window.innerHeight;
      box.current = el;
      setShown(top > height);
    };
    // Capture: scroll events of inner boxes do not bubble up to the document.
    document.addEventListener("scroll", check, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", check, { capture: true });
  }, []);
  if (!shown) return null;
  return (
    <button
      type="button"
      aria-label="برگشت به بالای صفحه"
      title="برگشت به بالای صفحه"
      onClick={() => {
        box.current?.scrollTo({ top: 0, behavior: "smooth" });
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      // The left (end) side covers less of a right-to-left row.
      className="fixed bottom-5 left-16 z-50 flex size-12 items-center justify-center rounded-full bg-green-600 text-2xl text-white shadow-lg transition hover:bg-green-700 focus-visible:ring-4 focus-visible:ring-green-300 focus-visible:outline-none"
    >
      ↑
    </button>
  );
}
