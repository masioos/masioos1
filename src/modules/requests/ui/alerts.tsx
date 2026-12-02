"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { myUnseenCountAction, staffAlertsAction } from "../actions";
import type { StaffAlertRow, StaffAlerts } from "../service";
import { fa } from "./format";
import { messageSound, requestSound, shopperSound } from "./sounds";

/** Runs `check` every `ms` while the tab is open; checks at once when the tab comes back to front. */
function usePoll(check: () => Promise<void>, ms: number) {
  const ref = useRef(check);
  useEffect(() => {
    ref.current = check;
  });
  useEffect(() => {
    let busy = false;
    const run = async () => {
      if (busy) return;
      busy = true;
      try {
        await ref.current();
      } catch {
        // Offline or server restarting: try again next time.
      } finally {
        busy = false;
      }
    };
    const timer = setInterval(run, ms);
    const onVisible = () => document.visibilityState === "visible" && void run();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [ms]);
}

/**
 * Admin menu: the orange number beside «درخواست‌ها». Every 3 seconds it asks for new shopper steps
 * and unread shopper messages; a new message plays the message sound, a new request or step the
 * request sound. Hovering the number (or tapping it on a phone) opens a box saying what is new (#39).
 */
export function StaffAlert({ initial }: { initial: StaffAlerts }) {
  const router = useRouter();
  const [alerts, setAlerts] = useState(initial);
  const last = useRef(initial);
  usePoll(async () => {
    const now = await staffAlertsAction();
    const moreMessages = now.messages > last.current.messages;
    const moreSteps = now.steps > last.current.steps;
    if (moreMessages) messageSound();
    else if (moreSteps) requestSound();
    if (moreMessages || moreSteps) router.refresh();
    last.current = now;
    setAlerts(now);
  }, 3_000);
  if (alerts.total === 0) return null;
  return <AlertBox label={`${fa(alerts.total)} درخواست با خبر تازه`} rows={alerts.rows} more={alerts.more} moreHref="/admin/requests" />;
}

/**
 * An orange marker that opens a box on hover (or a tap on a phone) saying what is new (#39):
 * request number, shopper, the shopper's step and the first words of an unread message.
 * `children` is the marker's text (the count by default); each row links to its request.
 */
export function AlertBox({
  label,
  rows,
  more = 0,
  moreHref,
  children,
  className = "px-2",
}: {
  label: string;
  rows: StaffAlertRow[];
  more?: number;
  moreHref?: string;
  children?: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<{ style: CSSProperties; maxHeight: number; up: boolean } | null>(null);
  const box = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  // Wide screens: the box is drawn on top of the page next to the marker, so a table frame or the
  // page edge never cuts it; below when there is room, else above. Phones: across the screen (CSS).
  const measure = () => {
    const r = button.current?.getBoundingClientRect();
    if (!r || window.innerWidth < 640) return setPlace(null);
    const below = window.innerHeight - r.bottom - 8;
    const above = r.top - 8;
    const right = window.innerWidth - r.right;
    setPlace(
      below >= 240 || below >= above
        ? { style: { position: "fixed", top: r.bottom, right, left: "auto" }, maxHeight: below, up: false }
        : { style: { position: "fixed", bottom: window.innerHeight - r.top, right, left: "auto", top: "auto" }, maxHeight: above, up: true },
    );
  };
  // Shown boxes follow the marker when the page or a list scrolls.
  useEffect(() => {
    if (!place) return;
    document.addEventListener("scroll", measure, { capture: true, passive: true });
    window.addEventListener("resize", measure);
    return () => {
      document.removeEventListener("scroll", measure, { capture: true });
      window.removeEventListener("resize", measure);
    };
  });
  const close = () => {
    setOpen(false);
    // Focus also keeps the box open (keyboard); a tap or a click on a row ends it.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };
  // A tap outside closes the box opened by a tap.
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  return (
    <span ref={box} className="group relative inline-block" onPointerEnter={measure} onFocus={measure}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-label={label}
        onClick={() => {
          measure();
          if (open) close();
          else setOpen(true);
        }}
        className={`rounded-full bg-amber-500 text-xs font-normal text-white ${className}`}
      >
        {children ?? fa(rows.length + more)}
      </button>
      <span
        style={place?.style}
        className={`absolute top-full right-0 z-50 max-sm:fixed max-sm:inset-x-4 max-sm:top-16 group-focus-within:block group-hover:block ${place?.up ? "pb-1" : "pt-1"} ${open ? "block" : "hidden"}`}
      >
        <span
          style={place ? { maxHeight: place.maxHeight } : undefined}
          className="bg-background text-foreground flex max-h-[calc(100dvh-5rem)] w-80 flex-col overflow-y-auto rounded-lg border text-start text-sm font-normal shadow-lg max-sm:w-full"
        >
          {rows.map((r) => (
            <Link
              key={r.id}
              href={`/admin/requests/${r.id}`}
              onClick={close}
              className="hover:bg-muted flex flex-col gap-0.5 border-b px-3 py-2 last:border-b-0"
            >
              <span className="font-medium">
                درخواست {fa(r.number)}
                {r.customerName && <span className="text-muted-foreground font-normal"> · {r.customerName}</span>}
              </span>
              {r.step && <span className="text-amber-700">{r.step}</span>}
              {r.message !== null && (
                <span className="text-blue-700">
                  پیام تازه{r.message && <span className="text-foreground">: {r.message}</span>}
                </span>
              )}
            </Link>
          ))}
          {more > 0 && moreHref && (
            <Link href={moreHref} onClick={close} className="text-primary hover:bg-muted px-3 py-2">
              و {fa(more)} درخواست دیگر…
            </Link>
          )}
        </span>
      </span>
    </span>
  );
}

/** Shop pages of a signed-in shopper: a sound when the shop answers a request. */
export function ShopperAlert({ initial }: { initial: number }) {
  const router = useRouter();
  const last = useRef(initial);
  usePoll(async () => {
    const n = await myUnseenCountAction();
    if (n > last.current) {
      shopperSound();
      router.refresh();
    }
    last.current = n;
  }, 5_000);
  return null;
}
