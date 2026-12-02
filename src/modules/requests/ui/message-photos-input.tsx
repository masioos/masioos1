"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { MAX_MESSAGE_PHOTO_BYTES, PHOTO_LIMIT_TEXT, shrinkSize } from "../rules";
import { fa } from "./format";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const BAD = "عکس باید jpg، png یا webp و کمتر از ۱۰ مگابایت باشد";

type Photo = { file: File; url: string };

/** The photo as something a canvas can draw: an ImageBitmap where the browser has it, else an <img>. */
async function decode(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; done: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      // Phone photos keep their rotation.
      const b = await createImageBitmap(file, { imageOrientation: "from-image" });
      return { source: b, width: b.width, height: b.height, done: () => b.close() };
    } catch {
      // Older browsers: fall through to <img>.
    }
  }
  const url = URL.createObjectURL(file);
  const img = document.createElement("img");
  img.src = url;
  await img.decode();
  return { source: img, width: img.naturalWidth, height: img.naturalHeight, done: () => URL.revokeObjectURL(url) };
}

/** Draws the photo at most 1600 px on its longest side as JPEG; the original when that is not possible. */
async function shrink(file: File): Promise<File> {
  try {
    const pic = await decode(file);
    const { width, height } = shrinkSize(pic.width, pic.height);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    ctx.fillStyle = "#fff"; // a transparent PNG gets a white background
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(pic.source, 0, 0, width, height);
    pic.done();
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.85));
    if (!blob) throw new Error("no blob");
    return new File([blob], "photo.jpg", { type: "image/jpeg" });
  } catch {
    // Not shrunk: it is still a jpg/png/webp under 10 MB; the server checks it again.
    return file;
  }
}

/**
 * The photos picked for one message form (#11). They live here, not in a file box, so a failed
 * send (React clears the form) never drops them: the form adds them with `withPhotos`.
 * `sent` is the form's answer: a good send clears them, an error keeps them for the next try.
 */
export function useMessagePhotos(sent: { ok?: boolean; attempt?: number }) {
  const [photos, setList] = useState<Photo[]>([]);
  // A good send clears the list once (React's "adjust state while rendering"); an error keeps it.
  const [clearedFor, setClearedFor] = useState<number | undefined>(undefined);
  if (sent.ok && sent.attempt !== clearedFor) {
    setClearedFor(sent.attempt);
    setList([]);
  }
  const setPhotos = (change: (list: Photo[]) => Photo[]) => setList(change);
  const urls = useRef<string[]>([]);
  useEffect(() => {
    urls.current = photos.map((p) => p.url);
  }, [photos]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  return {
    photos,
    setPhotos,
    withPhotos: (fd: FormData) => {
      fd.delete("photos");
      for (const p of photos) fd.append("photos", p.file);
      return fd;
    },
  };
}

/** «افزودن عکس» (#11): picks photos, makes them smaller, shows them with «×». Never more than `left`. */
export function MessagePhotosInput({ left, state }: { left: number; state: ReturnType<typeof useMessagePhotos> }) {
  const { photos, setPhotos } = state;
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const room = left - photos.length;

  const add = async (picked: File[]) => {
    if (picked.length === 0) return;
    setError("");
    if (picked.length > room) setError(room <= 0 ? PHOTO_LIMIT_TEXT : `فقط ${fa(room)} عکس دیگر می‌شود فرستاد`);
    setBusy(true);
    const made: Photo[] = [];
    for (const f of picked.slice(0, Math.max(0, room))) {
      if (!TYPES.includes(f.type) || f.size > MAX_MESSAGE_PHOTO_BYTES) {
        setError(BAD);
        continue;
      }
      const small = await shrink(f);
      made.push({ file: small, url: URL.createObjectURL(small) });
    }
    setBusy(false);
    setPhotos((p) => [...p, ...made]);
  };

  return (
    <div className="grid gap-2">
      <input
        ref={picker}
        type="file"
        accept={TYPES.join(",")}
        multiple
        hidden
        onChange={(e) => {
          // Copy first: clearing the box (so the same photo can be picked again) empties its list.
          const files = [...(e.currentTarget.files ?? [])];
          e.currentTarget.value = "";
          void add(files);
        }}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant="outline" disabled={room <= 0 || busy} onClick={() => picker.current?.click()}>
          {busy ? "در حال آماده کردن عکس…" : "افزودن عکس"}
        </Button>
        <span className="text-muted-foreground text-xs">
          {left <= 0 ? PHOTO_LIMIT_TEXT : `این درخواست روی هم ۴ عکس می‌گیرد؛ ${fa(Math.max(0, room))} عکس دیگر`}
        </span>
      </div>
      {photos.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {photos.map((p, i) => (
            <li key={p.url} className="relative">
              <Image src={p.url} alt={`عکس ${fa(i + 1)}`} width={72} height={72} unoptimized className="size-18 rounded-md border object-cover" />
              <button
                type="button"
                aria-label={`برداشتن عکس ${fa(i + 1)}`}
                onClick={() => {
                  URL.revokeObjectURL(p.url);
                  setPhotos((all) => all.filter((x) => x !== p));
                  setError("");
                }}
                className="bg-destructive absolute -top-2 -left-2 flex size-6 items-center justify-center rounded-full text-sm text-white"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="text-destructive text-sm">{error}</p>}
    </div>
  );
}
