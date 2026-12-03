import type { PayeeForecastView } from "@/modules/accounting";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toman } from "./format";
import { PayeeSuggestions } from "./payment-forms";

// «حساب انبارها» beside the payee card (#45): today's balances, this invoice's shares, the balances
// after the order for each card it could be paid to, and the two suggestions.

export type PayeeForecastData = PayeeForecastView & { largest: string | null };

/** A balance in words: + we owe them (red), − they owe us (green). */
function Balance({ amount }: { amount: number }) {
  if (amount === 0) return <span className="text-muted-foreground">صفر</span>;
  return amount > 0 ? (
    <span className="text-red-800">بدهکاری ما {toman(amount)}</span>
  ) : (
    <span className="text-green-800">بستانکاری ما {toman(-amount)}</span>
  );
}

export function PayeeForecast({
  requestId,
  forecast,
  cards,
  payeeCard,
}: {
  requestId: string;
  forecast: PayeeForecastData;
  cards: { id: string; name: string; cardNumber: string }[];
  payeeCard: string | null;
}) {
  const nameOf = (warehouseId: string) => cards.find((c) => c.id === warehouseId)?.name ?? "";
  const current = cards.find((c) => c.cardNumber === payeeCard)?.id ?? null;
  const suggestions = [
    { label: "بیشترین سهم", warehouseId: forecast.largest },
    { label: "صاف کردن بدهی", warehouseId: forecast.settle },
  ].flatMap((s) => (s.warehouseId ? [{ label: s.label, warehouseId: s.warehouseId, name: nameOf(s.warehouseId) }] : []));
  if (forecast.lines.length === 0) return null;
  return (
    <div className="flex flex-col gap-2 rounded-lg border p-3">
      <p className="text-sm font-bold">حساب انبارها</p>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>طرف حساب</TableHead>
              <TableHead>امروز</TableHead>
              <TableHead>سهم این فاکتور</TableHead>
              {forecast.candidates.map((c) => (
                <TableHead key={c.warehouseId} className={c.warehouseId === current ? "bg-blue-50" : undefined}>
                  اگر به کارت {nameOf(c.warehouseId)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {forecast.lines.map((l) => (
              <TableRow key={l.counterpartyId}>
                <TableCell className="font-medium">{forecast.names[l.counterpartyId] ?? ""}</TableCell>
                <TableCell className="whitespace-nowrap">
                  <Balance amount={l.balance} />
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {toman(l.share)}
                  {l.unknownCost && <span className="ms-2 rounded bg-red-100 px-1 text-xs text-red-800">قیمت خرید نامعلوم</span>}
                </TableCell>
                {forecast.candidates.map((c) => (
                  <TableCell key={c.warehouseId} className={`whitespace-nowrap ${c.warehouseId === current ? "bg-blue-50" : ""}`}>
                    <Balance amount={l.after[c.warehouseId]} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="text-muted-foreground text-xs">
        سهم = قیمت خرید کالاهای همان انبار. اگر کل مبلغ به کارت یک انبار ریخته شود، همان مبلغ از حساب او کم می‌شود. ستون آبی = کارت فعلی.
      </p>
      {forecast.lines.some((l) => l.unknownCost) && (
        <p className="w-fit rounded-md bg-red-100 px-3 py-2 text-xs text-red-800">
          قیمت خرید بعضی کالاها معلوم نیست و سهمشان صفر حساب شده؛ تا قیمت خرید را ننویسید، «صاف کردن بدهی» ممکن است درست نباشد.
        </p>
      )}
      {suggestions.length > 0 && <PayeeSuggestions requestId={requestId} suggestions={suggestions} current={current} />}
    </div>
  );
}
