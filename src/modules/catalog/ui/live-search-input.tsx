"use client";

import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, useTransition, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";

/** How long typing must pause before the list updates (ms). */
const PAUSE_MS = 350;

/**
 * Searches with the whole form (text and filters) by changing the URL only: back to page 1,
 * no «جست‌وجو» or Enter needed, and the box being typed in keeps focus.
 */
function useLiveSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const search = (form: HTMLFormElement | null, delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (!form) return;
      const params = new URLSearchParams();
      for (const [k, v] of new FormData(form)) {
        if (typeof v === "string" && v.trim() !== "" && k !== "page") params.set(k, v.trim());
      }
      const target = new URL(form.action, window.location.href).pathname || pathname;
      start(() => router.replace(params.size > 0 ? `${target}?${params}` : target, { scroll: false }));
    }, delay);
  };
  return { pending, search };
}

/** The search box: the list updates a moment after typing stops. */
export function LiveSearchInput(props: Omit<ComponentProps<typeof Input>, "onChange">) {
  const { pending, search } = useLiveSearch();
  return <Input {...props} aria-busy={pending} onChange={(e) => search(e.currentTarget.form, PAUSE_MS)} />;
}

/** A filter (car, category, brand, country): the list updates as soon as one is picked. */
export function LiveFilterSelect(props: Omit<ComponentProps<"select">, "onChange">) {
  const { pending, search } = useLiveSearch();
  return <select {...props} aria-busy={pending} onChange={(e) => search(e.currentTarget.form, 0)} />;
}

type Tree = { id: string; name: string; cars: { id: string; name: string; types: { id: string; name: string }[] }[] }[];

/**
 * The shop's car boxes (#13): «کارخانه», then «خودرو» (cars of that maker), then «نوع» (types of
 * that car). Each searches at once; choosing a maker empties the car and type, a car empties the type.
 */
export function CarBoxes({
  tree,
  maker,
  car,
  type,
  className,
}: {
  tree: Tree;
  maker: string;
  car: string;
  type: string;
  className: string;
}) {
  const { pending, search } = useLiveSearch();
  const [m, setM] = useState(maker);
  const [c, setC] = useState(car);
  const [t, setT] = useState(type);
  const cars = tree.find((x) => x.id === m)?.cars ?? [];
  const types = cars.find((x) => x.id === c)?.types ?? [];
  const pick = (form: HTMLFormElement | null) => search(form, 0);
  return (
    <>
      <select
        name="maker"
        aria-label="کارخانه"
        aria-busy={pending}
        value={m}
        className={className}
        onChange={(e) => {
          setM(e.currentTarget.value);
          setC("");
          setT("");
          pick(e.currentTarget.form);
        }}
      >
        <option value="">کارخانه: همه</option>
        {tree.map((x) => (
          <option key={x.id} value={x.id}>
            {x.name}
          </option>
        ))}
      </select>
      <select
        name="car"
        aria-label="خودرو"
        value={c}
        disabled={!m}
        className={className}
        onChange={(e) => {
          setC(e.currentTarget.value);
          setT("");
          pick(e.currentTarget.form);
        }}
      >
        <option value="">خودرو: همه</option>
        {cars.map((x) => (
          <option key={x.id} value={x.id}>
            {x.name}
          </option>
        ))}
      </select>
      <select
        name="type"
        aria-label="نوع"
        value={t}
        disabled={!c}
        className={className}
        onChange={(e) => {
          setT(e.currentTarget.value);
          pick(e.currentTarget.form);
        }}
      >
        <option value="">نوع: همه</option>
        {types.map((x) => (
          <option key={x.id} value={x.id}>
            {x.name}
          </option>
        ))}
      </select>
    </>
  );
}
