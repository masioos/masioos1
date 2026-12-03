# Module: accounting

Counterparty accounts (#43): what we owe each warehouse or person, and what they owe us.
Depends on `warehouses`, `settings`, `staff` through their `index.ts`. `requests` depends on it and
writes order lines through the `record…` functions inside its own transactions; accounting never
imports requests (it keeps request ids and numbers, no foreign key).

| File          | What                                                                                   |
| ------------- | -------------------------------------------------------------------------------------- |
| `schema.ts`   | `accounting_counterparties`, `accounting_lines`                                        |
| `rules.ts`    | `balanceBoxes`, `orderShares`, `refundCut`, `payeeForecast` (#45), names (`normalizeName`, `nameMatch`), forms, `canVoid` + tests |
| `service.ts`  | counterparties (warehouses synced lazily), accounts, manual lines, void, receipts, writers for requests |
| `actions.ts`  | create person (any staff: free rows need it), manual line (accounting permission), void (manager) |
| `ui/`         | accounts list, account page, manual line form, `CounterpartyPicker`                    |

Rules:
- One sign: a line's amount is + when we owe them more, − when they owe us more. Balance = sum.
  Shown as «مبلغ بدهکاری ما» / «مبلغ بستانکاری ما» (`balanceBoxes`).
- Paid order (requests' `decide`, first time paid): each supplier gets + purchase price × quantity
  (`order_share`, one per row; discounts only cut our profit); each confirmed payment form gives
  − its amount to the warehouse whose card number it was paid to (`order_received`). A card of no
  warehouse counts to no one. A form confirmed before the order is fully paid writes its
  `order_received` at once (the money is on that card even if the order is cancelled). No purchase price and no typed profit → 0, `unknown_cost`.
- «لغو و برگشت پول»: `share_reversed` takes back what is left of each share. A partial refund names
  its supplier (no default) → `refund_cut`, never more than the share left. «عوض کردن تأمین‌کننده»:
  `supplier_change` − on whoever holds the row, + on the new supplier. A refund already cut from the
  old supplier stays refunded: they give back only what is left, the new share is less by it (`shareToMove`).
- An order paid before «تاریخ شروع حسابداری» stays outside: its refunds, cancel and supplier changes
  write no lines (`paidBeforeStart`). A person may not take a name already used (warehouses too).
- The staff order page flags «کارت ناشناس» (confirmed form to a card of no warehouse) and
  «قیمت خرید نامعلوم» rows; the supplier change writes «<row>: از <old> به <new>» in the history note.
- Manual lines (date, amount, who paid, description, receipt in `UPLOAD_DIR/accounting-receipts`).
  Lines are never edited or deleted; the manager voids a manual line → an opposite `void` line, same date.
- «تاریخ شروع حسابداری» (settings): lines dated before it are left out of every sum and list.
- Who: the manager; sellers with the «حسابداری» switch (`canSee(staff, "accounting")`) see accounts and
  add manual lines. Any staff may create a person from a free row's picker.
- No backfill: orders paid before #43 shipped have no lines.
- Payee forecast (#45, `forecastPayee`, reads only): for an unpaid order, each supplier's balance today,
  its share, and its balance after the order for every warehouse card (with a row in the invoice) the
  whole total could be paid to. «صاف کردن بدهی» = the card with the smallest sum of |balance after|;
  a tie → the larger sale share, then the earlier row.
