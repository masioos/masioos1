"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { createPersonAction } from "../actions";
import { nameMatch, normalizeName } from "../rules";
import { inputClass } from "./format";

export type PickerChoice = { id: string; name: string; kind: "warehouse" | "person" };

/**
 * «طرف حساب» box (#43). Staff type a name: a close existing name asks «منظورتان … است؟»; «نه» (or
 * no close name) opens the list, with «ثبت به‌عنوان طرف حساب جدید» at its top. The choice goes
 * into the form as a hidden `name` field.
 */
export function CounterpartyPicker({
  name,
  people,
  initial,
  label = "طرف حساب",
}: {
  name: string;
  people: PickerChoice[];
  initial?: PickerChoice | null;
  label?: string;
}) {
  const [list, setList] = useState(people);
  const [chosen, setChosen] = useState<PickerChoice | null>(initial ?? null);
  const [typed, setTyped] = useState("");
  const [step, setStep] = useState<"type" | "ask" | "list">("type");
  const [guess, setGuess] = useState<PickerChoice | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const check = () => {
    setError("");
    if (normalizeName(typed).length < 2) {
      setError("نام طرف حساب را بنویسید");
      return;
    }
    const m = nameMatch(typed, list);
    setGuess(m);
    setStep(m ? "ask" : "list");
  };

  const createNew = () =>
    start(async () => {
      const res = await createPersonAction(typed);
      if (res.error || !res.id || !res.name) {
        setError(res.error ?? "ثبت نشد");
        return;
      }
      const made: PickerChoice = { id: res.id, name: res.name, kind: "person" };
      setList((l) => [...l, made]);
      setChosen(made);
      setStep("type");
    });

  if (chosen) {
    return (
      <div className="grid gap-1 text-xs">
        <span>{label}</span>
        <input type="hidden" name={name} value={chosen.id} />
        <span className="flex items-center gap-2">
          <span className="rounded-md bg-sky-100 px-2 py-1 text-sm font-medium text-sky-900">{chosen.name}</span>
          <Button type="button" size="xs" variant="ghost" onClick={() => { setChosen(null); setTyped(""); setStep("type"); }}>
            عوض کردن
          </Button>
        </span>
      </div>
    );
  }

  const filtered = list.filter((p) => !typed.trim() || normalizeName(p.name).includes(normalizeName(typed)));
  return (
    <div className="grid gap-1 text-xs">
      <span>{label} (اجباری)</span>
      <input type="hidden" name={name} value="" />
      <span className="flex items-center gap-1">
        <input
          value={typed}
          onChange={(e) => {
            setTyped(e.currentTarget.value);
            if (step !== "list") setStep("type");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              check();
            }
          }}
          placeholder="نام دقیق، مثل رضایی بازار"
          className={`${inputClass} w-48`}
        />
        <Button type="button" size="sm" variant="outline" onClick={check}>
          ادامه
        </Button>
      </span>
      {step === "ask" && guess && (
        <div className="flex flex-wrap items-center gap-2 rounded-md border border-amber-300 bg-amber-50 p-2 text-sm">
          منظورتان «{guess.name}» است؟
          <Button type="button" size="xs" onClick={() => setChosen(guess)}>
            بله
          </Button>
          <Button type="button" size="xs" variant="outline" onClick={() => setStep("list")}>
            نه
          </Button>
        </div>
      )}
      {step === "list" && (
        <div className="grid max-h-56 w-72 min-w-72 gap-1 overflow-x-hidden overflow-y-auto rounded-md border bg-white p-2 text-sm shadow-sm">
          <Button type="button" size="sm" disabled={pending} onClick={createNew} className="justify-start">
            ثبت به‌عنوان طرف حساب جدید: «{typed.trim()}»
          </Button>
          {(filtered.length > 0 ? filtered : list).map((p) => (
            <button key={p.id} type="button" onClick={() => setChosen(p)} className="hover:bg-muted rounded px-2 py-1 text-start">
              {p.name}
              <span className="text-muted-foreground ms-2 text-xs">{p.kind === "warehouse" ? "انبار" : "شخص"}</span>
            </button>
          ))}
        </div>
      )}
      {error && <span className="text-destructive">{error}</span>}
    </div>
  );
}
