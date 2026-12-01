"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { groupFa } from "@/lib/money";
import { saveListItemAction } from "../actions";
import type { CategoryCount, StoredWord } from "../rules";
import { WordsEditor } from "./category-words";
import { selectClass } from "./options";

// «دسته‌بندی» (#27): the category tree. A click on a category shows only its goods; ✎ renames a
// category or moves it under another main one; «+» adds a main category or a sub-category.

export type TreeNode = { id: string; name: string; parentId: string | null; count: CategoryCount };

/** What the edit card is doing: renaming/moving a category, or adding one (under `parentId`). */
type Editing = { mode: "edit"; node: TreeNode } | { mode: "add"; parentId: string | null } | null;

function Pills({ c }: { c: CategoryCount }) {
  return (
    <span className="ms-auto flex shrink-0 items-center gap-1 text-[11px] tabular-nums">
      <span
        title="تأییدشده"
        className={`rounded-full px-1.5 py-0.5 ${c.confirmed ? "bg-green-100 text-green-800" : "text-muted-foreground bg-gray-100"}`}
      >
        ✅ {groupFa(c.confirmed)}
      </span>
      <span
        title="منتظر تأیید"
        className={`rounded-full px-1.5 py-0.5 ${c.guess ? "bg-amber-100 text-amber-800" : "text-muted-foreground bg-gray-100"}`}
      >
        ⏳ {groupFa(c.guess)}
      </span>
    </span>
  );
}

/** The card for adding or editing one category, with every field explained. */
function EditCard({
  editing,
  mains,
  hasSubs,
  words,
  close,
}: {
  editing: NonNullable<Editing>;
  mains: TreeNode[];
  /** A main category with sub-categories stays a main one (two levels). */
  hasSubs: boolean;
  /** This category's guess words (#33). */
  words: StoredWord[];
  close: () => void;
}) {
  const node = editing.mode === "edit" ? editing.node : null;
  const [name, setName] = useState(node?.name ?? "");
  const [parentId, setParentId] = useState<string>((node ? node.parentId : editing.mode === "add" ? editing.parentId : null) ?? "");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const parentName = mains.find((m) => m.id === parentId)?.name;

  const save = () => {
    const fd = new FormData();
    fd.set("kind", "categories");
    if (node) fd.set("id", node.id);
    fd.set("name", name);
    fd.set("parentId", parentId);
    setError("");
    start(async () => {
      try {
        const res = await saveListItemAction({}, fd);
        if (res.error) setError(res.error);
        else close();
      } catch {
        setError("ذخیره نشد؛ دوباره امتحان کنید");
      }
    });
  };

  return (
    <div className="flex flex-col gap-2 rounded-lg border-2 border-blue-300 bg-blue-50 p-3 text-sm">
      <p className="font-bold">
        {node ? `ویرایش «${node.name}»` : parentName ? `زیردسته‌ی تازه در «${parentName}»` : "دسته‌ی اصلی تازه"}
      </p>
      <label className="flex flex-col gap-1">
        <span>نام دسته</span>
        <Input
          autoFocus
          value={name}
          onChange={(e) => setName(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") close();
          }}
          placeholder="مثلاً: لنت ترمز"
          className="bg-white"
        />
      </label>
      {/* Two levels: a main category that has sub-categories stays a main one. */}
      {!hasSubs && (
        <label className="flex flex-col gap-1">
          <span>جای این دسته</span>
          <select value={parentId} onChange={(e) => setParentId(e.currentTarget.value)} className={`${selectClass} bg-white`}>
            <option value="">دسته‌ی اصلی (بالاترین سطح)</option>
            {mains
              .filter((m) => m.id !== node?.id)
              .map((m) => (
                <option key={m.id} value={m.id}>
                  زیردسته‌ی «{m.name}»
                </option>
              ))}
          </select>
        </label>
      )}
      {error && <p className="text-destructive">{error}</p>}
      {node && <WordsEditor categoryId={node.id} words={words} />}
      <div className="flex gap-2">
        <Button type="button" size="sm" disabled={pending || !name.trim()} onClick={save}>
          {pending ? "در حال ذخیره…" : node ? "ذخیره" : "افزودن"}
        </Button>
        <Button type="button" size="sm" variant="outline" disabled={pending} onClick={close}>
          انصراف
        </Button>
      </div>
    </div>
  );
}

export function CategoryTree({
  nodes,
  selected,
  onSelect,
  total,
  words,
}: {
  nodes: TreeNode[];
  /** Every guess word (#33). */
  words: StoredWord[];
  /** The chosen category id, "-" for goods with no category, "" for all. */
  selected: string;
  onSelect: (id: string) => void;
  /** Goods in the current work list. */
  total: number;
}) {
  const mains = nodes.filter((n) => !n.parentId);
  const subsOf = (id: string) => nodes.filter((n) => n.parentId === id);
  const selectedMain = nodes.find((n) => n.id === selected)?.parentId ?? selected;
  const [open, setOpen] = useState<Set<string>>(() => new Set(selectedMain ? [selectedMain] : []));
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Editing>(null);

  const term = q.trim();
  const hit = (n: TreeNode) => n.name.includes(term);
  const shownMains = term ? mains.filter((m) => hit(m) || subsOf(m.id).some(hit)) : mains;
  const isOpen = (id: string) => !!term || open.has(id);
  const toggle = (id: string) => {
    const next = new Set(open);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setOpen(next);
  };
  // «باز شدن درخت»: ticked while every main category is open.
  const allOpen = mains.length > 0 && mains.every((m) => open.has(m.id));
  const editingId = editing?.mode === "edit" ? editing.node.id : null;
  const card = editing && (
    <EditCard
      key={JSON.stringify(editing)}
      editing={editing}
      mains={mains}
      hasSubs={editing.mode === "edit" && subsOf(editing.node.id).length > 0}
      words={editing.mode === "edit" ? words.filter((w) => w.categoryId === editing.node.id) : []}
      close={() => setEditing(null)}
    />
  );

  const row = (n: TreeNode, isMain: boolean) =>
    editingId === n.id ? (
      card
    ) : (
      <div
        className={`group flex items-center gap-1.5 rounded-md px-1.5 py-1 ${selected === n.id ? "bg-blue-100 ring-1 ring-blue-300" : "hover:bg-[#f3ece2]"}`}
      >
        {isMain ? (
          <button
            type="button"
            aria-label={isOpen(n.id) ? "بستن" : "باز کردن"}
            className="text-muted-foreground w-4 shrink-0 text-xs"
            onClick={() => toggle(n.id)}
          >
            {isOpen(n.id) ? "▾" : "◂"}
          </button>
        ) : (
          <span className="w-4 shrink-0" />
        )}
        <button
          type="button"
          className={`min-w-0 flex-1 truncate text-start ${isMain ? "font-medium" : ""}`}
          title="فقط کالاهای این دسته"
          onClick={() => {
            onSelect(selected === n.id ? "" : n.id);
            if (isMain && !open.has(n.id)) toggle(n.id);
          }}
        >
          {n.name}
        </button>
        <Pills c={n.count} />
        <button
          type="button"
          title="تغییر نام یا جای دسته"
          aria-label={`ویرایش ${n.name}`}
          className="text-muted-foreground hover:text-primary shrink-0 rounded px-1 text-sm opacity-60 group-hover:opacity-100"
          onClick={() => setEditing({ mode: "edit", node: n })}
        >
          ✎
        </button>
      </div>
    );

  return (
    <section className="flex flex-col gap-2 rounded-xl border bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-bold">دسته‌ها</h2>
        <Button type="button" size="sm" variant="outline" onClick={() => setEditing({ mode: "add", parentId: null })}>
          + دسته‌ی اصلی
        </Button>
      </div>
      {editing?.mode === "add" && editing.parentId === null && card}
      <Input type="search" value={q} onChange={(e) => setQ(e.currentTarget.value)} placeholder="جست‌وجوی دسته" aria-label="جست‌وجوی دسته" className="h-8" />
      <div className="flex flex-col gap-0.5 text-sm">
        <button
          type="button"
          className={`flex items-center rounded-md px-1.5 py-1 text-start ${selected === "" ? "bg-blue-100 ring-1 ring-blue-300" : "hover:bg-[#f3ece2]"}`}
          onClick={() => onSelect("")}
        >
          <span className="font-medium">همه‌ی کالاهای این فهرست</span>
          <span className="text-muted-foreground ms-auto text-xs">{groupFa(total)}</span>
        </button>
        <button
          type="button"
          className={`flex items-center rounded-md px-1.5 py-1 text-start ${selected === "-" ? "bg-blue-100 ring-1 ring-blue-300" : "hover:bg-[#f3ece2]"}`}
          onClick={() => onSelect(selected === "-" ? "" : "-")}
        >
          <span>بدون دسته</span>
        </button>
        <label className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 hover:bg-[#f3ece2]">
          <input
            type="checkbox"
            className="size-4"
            checked={allOpen}
            onChange={() => setOpen(allOpen ? new Set() : new Set(mains.map((m) => m.id)))}
          />
          <span>باز شدن درخت</span>
        </label>
      </div>
      {/* dir=ltr outside, rtl inside: the scrollbar sits on the right. */}
      <div dir="ltr" className="max-h-[60vh] overflow-auto border-t pt-2">
        <ul dir="rtl" className="flex flex-col gap-0.5 text-sm">
          {shownMains.map((m) => (
            <li key={m.id}>
              {row(m, true)}
              {isOpen(m.id) && (
                <ul className="ms-5 flex flex-col gap-0.5 border-s ps-1">
                  {subsOf(m.id)
                    .filter((s) => !term || hit(m) || hit(s))
                    .map((s) => (
                      <li key={s.id}>{row(s, false)}</li>
                    ))}
                  <li>
                    {editing?.mode === "add" && editing.parentId === m.id ? (
                      card
                    ) : (
                      <button
                        type="button"
                        className="text-primary px-1.5 py-1 text-xs hover:underline"
                        onClick={() => setEditing({ mode: "add", parentId: m.id })}
                      >
                        + زیردسته در «{m.name}»
                      </button>
                    )}
                  </li>
                </ul>
              )}
            </li>
          ))}
          {shownMains.length === 0 && <li className="text-muted-foreground p-2">دسته‌ای پیدا نشد.</li>}
        </ul>
      </div>
      <p className="text-muted-foreground border-t pt-2 text-xs leading-6">
        روی اسم دسته بزنید تا فقط کالاهای آن بیاید. ✎ برای عوض کردن اسم یا جای دسته است.
        <br />✅ تأییدشده · ⏳ منتظر تأیید
      </p>
    </section>
  );
}
