"use client";

import { Button } from "@/components/ui/button";

/** «چاپ / ذخیره PDF»: the browser's print window (pick «Save as PDF» there). Hidden on paper. */
export function PrintButton() {
  return (
    <Button type="button" className="print:hidden" onClick={() => window.print()}>
      چاپ / ذخیره PDF
    </Button>
  );
}
