"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { groupFa } from "@/lib/money";
import {
  addCategoryWordAction,
  applyReguessAction,
  countReguessAction,
  removeCategoryWordAction,
  type WordState,
} from "../actions";
import type { StoredWord, WordSuggestion } from "../rules";
import type { ReguessItem } from "../service";

// «دسته‌بندی» part 2 (#33): a category's guess words in its ✎ card, «دوباره حدس بزن», and the words
// offered after a move.

function wordForm(categoryId: string, word: string, move: boolean) {
  const fd = new FormData();
  fd.set("categoryId", categoryId);
  fd.set("word", word);
  if (move) fd.set("move", "1");
  return fd;
}

/** The guess words of one category: tags with ✕, and «+ کلمه». */
export function WordsEditor({ categoryId, words }: { categoryId: string; words: StoredWord[] }) {
  const [text, setText] = useState("");
  const [state, setState] = useState<WordState & { word?: string }>({});
  const [pending, start] = useTransition();

  const add = (word: string, move: boolean) => {
    if (!word.trim()) return;
    setState({});
    start(async () => {
      try {
        const res = await addCategoryWordAction(wordForm(categoryId, word, move));
        if (res.ok) setText("");
        setState({ ...res, word });
      } catch {
        setState({ error: "ذخیره نشد؛ دوباره امتحان کنید" });
      }
    });
  };
  const remove = (id: string) => {
    const fd = new FormData();
    fd.set("id", id);
    setState({});
    start(async () => {
      try {
        setState(await removeCategoryWordAction(fd));
      } catch {
        setState({ error: "حذف نشد؛ دوباره امتحان کنید" });
      }
    });
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span>کلمه‌های حدس</span>
      <p className="text-muted-foreground text-xs">کالایی که یکی از این کلمه‌ها در اسمش باشد، به این دسته حدس زده می‌شود.</p>
      <div className="flex flex-wrap gap-1">
        {words.map((w) => (
          <span key={w.id} className="flex items-center gap-1 rounded-full border bg-white py-0.5 ps-2.5 pe-1 text-xs">
            {w.word}
            <button
              type="button"
              aria-label={`حذف ${w.word}`}
              title="حذف این کلمه"
              disabled={pending}
              className="text-muted-foreground hover:text-destructive rounded-full px-1"
              onClick={() => remove(w.id)}
            >
              ✕
            </button>
          </span>
        ))}
        {words.length === 0 && <span className="text-muted-foreground text-xs">هنوز کلمه‌ای ندارد.</span>}
      </div>
      <div className="flex gap-1.5">
        <Input
          value={text}
          onChange={(e) => setText(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              e.stopPropagation();
              add(text, false);
            }
          }}
          placeholder="کلمه‌ی تازه، مثلاً «لنت»"
          aria-label="کلمه‌ی حدس تازه"
          className="h-8 bg-white"
          disabled={pending}
        />
        <Button type="button" size="sm" variant="outline" disabled={pending || !text.trim()} onClick={() => add(text, false)}>
          + کلمه
        </Button>
      </div>
      {state.conflict && state.word ? (
        <div className="flex flex-wrap items-center gap-2 rounded-md bg-amber-50 p-2 text-xs">
          <span>
            {state.error} به این دسته منتقل شود؟
          </span>
          <Button type="button" size="sm" disabled={pending} onClick={() => add(state.word ?? "", true)}>
            بله
          </Button>
          <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => setState({})}>
            نه
          </Button>
        </div>
      ) : (
        state.error && <p className="text-destructive text-xs">{state.error}</p>
      )}
    </div>
  );
}

/** «دوباره حدس بزن»: says how many goods change, then applies on «بله». */
export function ReguessButton() {
  const [step, setStep] = useState<
    | { kind: "idle" }
    | { kind: "ask"; count: number; items: ReguessItem[]; stamp: string }
    | { kind: "done"; count: number }
    | { kind: "error"; message?: string }
  >({ kind: "idle" });
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<void>) =>
    start(async () => {
      try {
        await fn();
      } catch {
        setStep({ kind: "error" });
      }
    });

  return (
    <div className={`flex flex-wrap items-center gap-2 text-sm ${step.kind === "ask" ? "basis-full" : ""}`}>
      {step.kind !== "ask" && (
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          title="کالاهای «منتظر تأیید» و «بدون حدس» با کلمه‌های فعلی دوباره حدس زده می‌شوند؛ «تأییدشده»‌ها عوض نمی‌شوند."
          onClick={() => run(async () => setStep({ kind: "ask", ...(await countReguessAction()) }))}
        >
          {pending ? "در حال شمردن…" : "🔄 دوباره حدس بزن"}
        </Button>
      )}
      {step.kind === "ask" &&
        (step.count === 0 ? (
          <span className="flex items-center gap-2 rounded-md bg-blue-50 px-2 py-1">
            با کلمه‌هایی که الان دارید، دسته‌ی پیشنهادی هیچ کالایی عوض نمی‌شود.
            <button type="button" className="text-primary underline" onClick={() => setStep({ kind: "idle" })}>
              باشه
            </button>
          </span>
        ) : (
          <div className="flex basis-full flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
            <p className="font-medium">
              با کلمه‌هایی که الان دارید، سایت برای {groupFa(step.count)} کالا دسته‌ی دیگری پیشنهاد می‌دهد:
            </p>
            {/* dir=ltr outside, rtl inside: the scrollbar sits on the right. */}
            <div dir="ltr" className="max-h-64 overflow-auto rounded-md border bg-white">
              <table dir="rtl" className="w-full text-xs">
                <thead className="bg-muted sticky top-0">
                  <tr className="text-right">
                    <th className="p-1.5">کالا</th>
                    <th className="p-1.5">دسته‌ی الان</th>
                    <th className="p-1.5">دسته‌ی تازه</th>
                  </tr>
                </thead>
                <tbody>
                  {step.items.map((it, i) => (
                    <tr key={i} className="border-t">
                      <td className="p-1.5">{it.name}</td>
                      <td className="text-muted-foreground p-1.5">{it.from ?? "بدون حدس"}</td>
                      <td className="p-1.5 font-medium">{it.to ?? "بدون حدس"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {step.count > step.items.length && (
              <p className="text-muted-foreground text-xs">
                و {groupFa(step.count - step.items.length)} کالای دیگر.
              </p>
            )}
            <p className="text-muted-foreground text-xs">
              فقط کالاهای «منتظر تأیید» و «بدون حدس» عوض می‌شوند؛ کالاهای «تأییدشده» دست نمی‌خورند.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <span>دسته‌ی پیشنهادی این کالاها عوض شود؟</span>
            <Button
              type="button"
              size="sm"
              disabled={pending}
              onClick={() =>
                run(async () => {
                  const res = await applyReguessAction(step.stamp);
                  setStep(res.error ? { kind: "error", message: res.error } : { kind: "done", count: res.count ?? 0 });
                })
              }
            >
              {pending ? "در حال انجام…" : "بله"}
            </Button>
            <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => setStep({ kind: "idle" })}>
              انصراف
            </Button>
            </div>
          </div>
        ))}
      {step.kind === "done" && <span className="text-green-700">✓ دسته‌ی پیشنهادی {groupFa(step.count)} کالا عوض شد</span>}
      {step.kind === "error" && <span className="text-destructive">{step.message ?? "انجام نشد؛ دوباره امتحان کنید"}</span>}
    </div>
  );
}

/** After «انتقال به…»: words from the moved goods' names, to add to the category with a tick. */
export function WordSuggestions({
  categoryId,
  categoryLabel,
  suggestions,
  ownerLabel,
  close,
}: {
  categoryId: string;
  categoryLabel: string;
  suggestions: WordSuggestion[];
  ownerLabel: (id: string) => string;
  close: () => void;
}) {
  const [ticked, setTicked] = useState<Set<string>>(() => new Set());
  // Words added from this box leave it.
  const [added, setAdded] = useState<Set<string>>(() => new Set());
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const [pending, start] = useTransition();
  const toggle = (w: string) => {
    const next = new Set(ticked);
    if (next.has(w)) next.delete(w);
    else next.add(w);
    setTicked(next);
  };
  const addAll = () =>
    start(async () => {
      const done = new Set(added);
      const errors: string[] = [];
      for (const word of ticked) {
        try {
          const owned = suggestions.some((s) => s.word === word && s.ownerId);
          const res = await addCategoryWordAction(wordForm(categoryId, word, owned));
          if (res.ok) done.add(word);
          else errors.push(`${word}: ${res.error}`);
        } catch {
          errors.push(`${word}: ذخیره نشد`);
        }
      }
      const count = done.size - added.size;
      setAdded(done);
      setTicked(new Set());
      setMsg({ ok: count ? `${groupFa(count)} کلمه اضافه شد` : undefined, error: errors.join(" · ") || undefined });
    });

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm">
      <p className="font-medium">
        این کلمه‌ها را به دسته‌ی «{categoryLabel}» اضافه کنم؟ کالاهای بعدی با این کلمه‌ها خودشان به این دسته حدس زده می‌شوند.
      </p>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {suggestions
          .filter((s) => !added.has(s.word))
          .map((s) => (
          <label key={s.word} className="flex cursor-pointer items-center gap-1.5">
            <input type="checkbox" className="size-4" checked={ticked.has(s.word)} disabled={pending} onChange={() => toggle(s.word)} />
            <span>{s.word}</span>
            {s.ownerId && <span className="text-xs text-amber-700">(از «{ownerLabel(s.ownerId)}» منتقل می‌شود)</span>}
          </label>
          ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          disabled={pending || ticked.size === 0}
          hidden={suggestions.every((s) => added.has(s.word))}
          onClick={addAll}
        >
          {pending ? "در حال افزودن…" : "افزودن"}
        </Button>
        <Button type="button" size="sm" variant="outline" disabled={pending} onClick={close}>
          {msg.ok ? "بستن" : "فقط همین کالا (استثنا)"}
        </Button>
        {msg.ok && <span className="text-green-700">✓ {msg.ok}</span>}
        {msg.error && <span className="text-destructive">{msg.error}</span>}
      </div>
      <p className="text-muted-foreground text-xs">
        «فقط همین کالا (استثنا)»: کلمه‌ای اضافه نمی‌شود؛ فقط کالاهایی که الان منتقل کردید در این دسته می‌مانند. این کالاها
        «تأییدشده» هستند و «دوباره حدس بزن» دسته‌شان را عوض نمی‌کند.
      </p>
    </div>
  );
}
