"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** The chat's message list: opens at the newest message, and goes there again when one arrives. */
export function ChatScroll({ count, className, children }: { count: number; className: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [count]);
  return (
    <div ref={box} className={className}>
      {children}
    </div>
  );
}
