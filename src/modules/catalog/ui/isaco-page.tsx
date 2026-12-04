import { faDateTime } from "@/lib/date";
import { groupFa } from "@/lib/money";
import { BIG_JUMP_PERCENT, MAX_JUMPS_WITHOUT_APPROVAL } from "../rules";
import { isacoWaiting, isacoWarehouseChoice, lastIsacoRun, listIsacoRobotRuns } from "../service";
import { PriceList, Summary } from "./import-form";
import { ApproveIsacoForm, IsacoRobotButton, IsacoUploadForm } from "./isaco-forms";

/** «به‌روز کردن قیمت» of the ISACO warehouse (#8): the last upload, big jumps waiting, a new upload. */
export async function IsacoPrices() {
  const [choice, run, robot] = await Promise.all([isacoWarehouseChoice(), lastIsacoRun(), listIsacoRobotRuns()]);
  const waiting = run && run.waiting > 0 && !run.approvedAt ? await isacoWaiting(run.id) : [];

  return (
    <div className="flex flex-col gap-6">
      <section id="isaco-robot" className="flex scroll-mt-4 flex-col gap-3 rounded-xl border bg-white p-4">
        <h2 className="text-lg font-bold">ربات ایساکو</h2>
        <p className="text-muted-foreground text-sm">
          روی سرور، هر روز ساعت ۸ و ۱۴ خودش وارد سایت ایساکو می‌شود و فایل قیمت را می‌گیرد. اگر نشد، فایل را پایین همین صفحه دستی بگذارید.
        </p>
        <IsacoRobotButton disabled={!choice.current} />
        {robot.length === 0 ? (
          <p className="text-muted-foreground text-sm">ربات هنوز کار نکرده است.</p>
        ) : (
          <ul className="flex flex-col gap-1 text-sm">
            {robot.map((r) => (
              <li key={r.id} className="flex flex-wrap gap-x-2">
                <span className="text-muted-foreground whitespace-nowrap">{faDateTime(r.at)}</span>
                <span>{r.trigger === "button" ? `دکمه${r.staffName ? ` (${r.staffName})` : ""}` : "خودکار"}</span>
                {!r.finishedAt ? (
                  <span className="text-amber-700">در حال کار…</span>
                ) : r.ok ? (
                  <span className="text-green-700">
                    موفق — {groupFa(r.changed ?? 0)} قیمت عوض شد{r.waiting ? `، ${groupFa(r.waiting)} تغییر بزرگ` : ""}
                  </span>
                ) : (
                  <span className="text-red-700">ناموفق — {r.error}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {run && (
        <section className="flex flex-col gap-3 rounded-xl border bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">آخرین به‌روزرسانی قیمت</h2>
            <a href="/admin/isaco/report" className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50">
              دانلود گزارش (Excel)
            </a>
          </div>
          <p className="text-sm">
            {faDateTime(run.at)}
            {run.staffName ? ` — ${run.staffName}` : !run.staffId ? " — ربات ایساکو" : ""} — ردیف‌های فایل: {groupFa(run.fileRows)}
          </p>
          <Summary
            rows={[
              { label: "قیمت عوض شد", n: run.changed, tone: "green" },
              { label: "قیمت همان بود", n: run.unchanged, tone: "blue" },
              { label: "در فایل نبود (قیمت قبلی ماند)", n: run.missing, tone: "amber" },
              { label: "قیمت صفر در فایل (قیمت قبلی ماند)", n: run.noPrice, tone: "amber" },
              { label: run.approvedAt ? "تغییر بزرگ، تأیید شد" : "تغییر بزرگ، منتظر تأیید", n: run.waiting, tone: "red" },
            ]}
          />
        </section>
      )}

      {run && waiting.length > 0 && (
        <section className="flex flex-col gap-3 rounded-xl border border-red-300 bg-red-50 p-4">
          <h2 className="text-lg font-bold text-red-800">تغییرهای بزرگ منتظر تأیید شما</h2>
          <p className="text-sm">
            قیمت {groupFa(waiting.length)} کالا بیشتر از {groupFa(BIG_JUMP_PERCENT)}٪ عوض شده است (بیشتر از{" "}
            {groupFa(MAX_JUMPS_WITHOUT_APPROVAL)} کالا). این قیمت‌ها هنوز عوض نشده‌اند؛ اگر فایل درست است، تأیید کنید.
          </p>
          <PriceList title="تغییرهای بزرگ" rows={waiting} />
          <ApproveIsacoForm runId={run.id} />
        </section>
      )}

      <section className="flex flex-col gap-3 rounded-xl border bg-white p-4">
        <h2 className="text-lg font-bold">فایل قیمت ایساکو</h2>
        <IsacoUploadForm disabled={!choice.current} />
      </section>
    </div>
  );
}
