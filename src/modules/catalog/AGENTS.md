# Module: catalog

Owns the goods (products) of every warehouse and the lists that describe them: cars, brands,
countries of origin, categories (two levels) and part groups. Issue #1.

| File               | What                                                                          |
| ------------------ | ----------------------------------------------------------------------------- |
| `index.ts`         | public surface (server-only)                                                  |
| `schema.ts`        | `catalog_*` tables                                                            |
| `rules.ts`         | shop price, Rial→Toman, search text, stock-sheet parser, form schemas + tests |
| `service.ts`       | lists, products, photos, Excel import, shop and admin reads                   |
| `actions.ts`       | server actions for the admin forms                                            |
| `ui/`              | admin (`admin-products`, `list-manager`, `import-form`, `photo-manager`) and shop (`shop`, `product-card`) |

## Rules (from the brief)

- A product belongs to exactly one warehouse. Its technical code is unique (normalized: ASCII digits,
  no spaces or dashes).
- Shop price = purchase price × (1 + warehouse profit), rounded **down** to 1,000 Toman
  (`shopPriceToman`). Profit comes from `@/modules/warehouses` (`getWarehouseProfits`), in basis
  points. Computed on read, so a profit change shows at once. Moves to `pricing` with #8.
- Shop reads (`searchProducts`, `getProductByCode`, `listOtherModels`) return active products only
  and never the purchase price, profit, warehouse or stock.
- No purchase price → «برای قیمت تماس بگیرید». Unavailable → «ناموجود», `canAddToCart` is false.
- Excel import (#2), in steps: `previewStockSheetAction` reads the sheet, keeps it in
  `UPLOAD_DIR/imports` (removed after a day) and shows what changes; `applyStockSheetAction` reads the
  kept file again (rows never come from the browser) and writes it. `rules.planStockImport` decides:
  - new code → listed; created only when ticked (`newCode`), with the sheet price, or without price
    when the warehouse is «فقط موجودی» (`warehouses.sheet_mode = stock_only`, never touches a price);
  - same code in the same warehouse → `from_sheet` true, purchase price (only «موجودی و قیمت»), car
    link; available again if a sheet had made it «ناموجود» (`unavailable_source = sheet`);
  - a `from_sheet` good of this warehouse missing from the sheet → «ناموجود» (`sheet`); goods made
    unavailable by hand (`hand`, set by `setProductFlag`) or never in a sheet are left alone;
  - more than half of the warehouse's sheet goods going «ناموجود» → «مطمئنم» needed;
  - code in another warehouse → skipped and reported. Names are never changed; nothing is deleted.
- `search_text` = `normalizeSearch(name + code + brand)`, written on every save and on brand rename.
  Search splits the query into words; each must be in `search_text` (ILIKE).

## Photos

Files live in `UPLOAD_DIR` (`./uploads` in dev, the `uploads` volume in production — back it up).
Names are `<uuid>.<jpg|png|webp>`; the type comes from the file bytes. Max 5 MB, 6 per product.
Served by `src/app/media/[file]/route.ts` through `readPhoto`.

## Car tree (#13)

- `catalog_cars` is a tree: `kind` maker › car › type (`parent_id`), unique (parent, name). Makers have
  `is_visible` («نمایش در سایت», all off at first); only those show in the shop's three boxes
  (`visibleTree`). Goods link to a car or a type; a choice covers `carMatchIds` (maker → its cars and
  types, car → itself and types, type → itself and its car).
- The list came from `data/cars.json` (119 makers from khodrobank.com, main Iranian models), loaded by
  migration 0019 (`scripts/cars-seed-sql.mjs`); the 17 first cars were moved under their makers.
- Imports find cars by name **at car level**; an unknown one becomes a car with no maker («بدون کارخانه»).
- «فهرست‌ها» › «خودروها» (`ui/car-tree.tsx`): search, a closed row per maker with its tick, rename/add
  at every level, the English code on cars (`saveCarNode`, `parentFits`).

## PDF price lists (#3)

- The panel's «به‌روز کردن موجودی» takes an Excel stock sheet **or** a readable PDF price list (≤ 10 MB).
  `pdf-list.ts` reads its text with `unpdf` (pdf.js) line by line; `rules.parsePriceListLines` takes
  «نام کالا» · «واحد» · «فی ریال» under the header of each page and car headings between goods
  (shape of رفیع نیا's lists). `fixLamAlef` fixes the «لا» those PDFs store as «ال» (known words only).
- No technical code in such lists: each row gets `list_key` (normalized name | car) and a temporary
  code (`L` + 9 hex of sha256). A good the warehouse already has with that key gives the row its code
  (`resolveListRows`), so the same name + car is the same good every month; a changed name is new.
- New goods get a readable code `RF.P405.001` = warehouse `code_prefix` . car `short_code` . number
  (`makeListCodes`; no car → `GEN`). Missing prefix or car codes → `codeProblem` in the preview,
  «تأیید و ورود» off. The warehouse is the brand and ends the name (`withBrand`, «… - رفیع نیا»).
  Goods made with a temporary code are converted on the next import (`oldListGoods`).
- Then it is the #2 import as is (ticks, «ناموجود», price history `sheet`). Purchase = list price, Rial → Toman.
- The shop shows every name with its technical code at the end (`shopName`).
- Every good that comes from a warehouse file (Excel stock sheet or PDF list) has the warehouse as brand
  and at the end of its name; goods made before that rule get it when a later file has them.
- A PDF with no text (scanned pictures) → «این PDF عکس است…» (#25 will read those).

## ISACO prices (#8)

- One warehouse is the ISACO warehouse (`settings.getIsacoWarehouseId`, chosen with «قیمت این انبار از فایل ایساکو بیاید»
  in a warehouse's panel on «انبارها», `WarehousePanel`; no menu item of its own). Its stock sheet
  then changes only stock (`sheetModeFor`). ISACO's full price file changes the purchase price of that warehouse's
  goods only. Purchase price = «قیمت خرده فروشی» (Rial → Toman); shop price as always.
- The file is ~17 MB (47k rows), above the server-action limit, so it is posted to the route handler
  `src/app/admin/isaco/route.ts` → `uploadIsacoFile` (`isaco-upload.ts`: requireManager, ≤ 30 MB).
- `rules.parseIsacoSheet` reads it; `rules.planIsacoPrices` decides: missing goods and price 0 keep
  their price; no good is created; more than 50 goods moving over 30% → those wait in
  `catalog_isaco_waiting` for «تأیید تغییرهای بزرگ» (`approveIsacoWaiting`, newest run only, skips a
  good whose price changed since). Each upload is a `catalog_isaco_runs` row.
- Price history (`catalog_price_history`): every purchase-price change — by hand (`updateProduct`),
  stock sheet, ISACO — with old / new price, source and staff. Shown on the product edit page.
- The ISACO robot (#22, `isaco-robot.ts`, npm `playwright-core`): a headless Chromium (`ISACO_BROWSER_PATH`)
  signs in to b2b.isaco.ir (`ISACO_AGENCY_CODE` / `ISACO_USERNAME` / `ISACO_PASSWORD`, env only), opens
  `/PriceList`, presses «گزارش EXCEL لیست قیمت» and catches the download from the new tab, then runs the same
  `parseIsacoSheet` → `importIsacoPrices(null, …)` (null = robot). ISACO encrypts its API bodies, so the robot
  only clicks; a captcha or bot check → it stops («captcha»), never works around it. Errors are Persian
  (`ISACO_ROBOT_ERRORS`) and `maskSecrets` keeps sign-in values out of every text and log.
- Every robot run is a `catalog_isaco_robot_runs` row (trigger, staff, ok, error, the price run it made).
  Schedule: `src/instrumentation.ts` → `startIsacoSchedule` when `ISACO_ROBOT=on` (the server only): every
  minute `rules.isacoSlotDue` (08:00 and 14:00 Tehran, every day, up to 2 h late); the slot key is unique, so
  a slot runs once even after a restart. One run at a time (process flag + an unfinished row < 10 min old).
- «ربات ایساکو» section at the top of «قیمت ایساکو»: «همین الان قیمت بگیر» (manager, `runIsacoRobotAction`)
  and the last 10 runs. `IsacoBanners` (admin layout): red for all staff while the newest finished robot
  run failed; yellow for the manager while the newest price run has unapproved big changes.

## Not here yet

Price lists per warehouse (#3), Torob (#7). Robots for other warehouses. No delete of products or list items.

## Goods table (#29)

- «کالاها» loads every product at once (`listAllProductsAdmin`) and `ui/goods-table.tsx` filters and sorts in the browser (`filterGoods`, `sortGoodsByName`). Fine for a few thousand goods; past that, move filters to the server.
- The manager edits name and technical code in place (`saveProductCellAction`, autosave); sellers get read-only cells.
- A good from a warehouse file (`from_sheet` or `list_key`) keeps « - <warehouse>» at the end of its name (`nameForSave`).

## «مناسبه» (#30)

- `catalog_products.fits_checked_at`: null = «❌ ناقص»; set the first time the manager presses «تکمیل شد» in the window (`ui/fits-window.tsx`, `saveProductFitsAction`). The ticked cars and types replace the product's `catalog_product_cars`.
- Ticks only on cars and types (`fitsIdsOk`); makers just open and close.
- The good's edit page (#50) opens the same window from «خودروهای مناسب» (`ProductFits`). The product form has no cars: creating or saving a good never touches `catalog_product_cars`; the window is the only place that does.
- Imports never add a file's car to a product that is «✅ تکمیل»: the manager's ticks win.

## «دسته‌بندی» (#27)

- Page `/admin/catalog/categories` (`ui/categories-page.tsx`, `ui/category-queue.tsx`), manager only;
  menu link after «کالاها» in `staff/ui/pages.tsx`. Categories are edited here, no longer in «فهرست‌ها».
- `catalog_products.category_state`: null = not guessed yet, `none` = no word matched («بدون حدس»),
  `guess` = `category_id` is the site's guess («منتظر تأیید»), `confirmed` = the manager's («تأییدشده»).
  A guess sits in `category_id` itself, so the shop's «دسته» filter shows it with no extra code.
- Guess words: table `catalog_category_words` (word → sub-category), loaded from
  `data/categories.json` by `scripts/categories-seed-sql.mjs` (migrations 0033, 0034).
  `guessCategory` in `rules.ts`: the word found earliest in the name wins, then the longest.
- Warehouse switched off (#4): the shop reads (`searchProducts`, `getProductByCode`,
  `listOtherModels`) use `shopSwitch()` instead of «active only» and the good's own «ناموجود»;
  `getCartProducts` applies `effectiveShopState`, so the cart blocks those goods. Staff reads
  (`getProductForStaff`, admin tables) and imports use the goods' own flags.
- `guessPendingCategories` guesses every product with a null state. It runs at the end of each
  stock-sheet / price-list import and each time «دسته‌بندی» opens (all old goods on the first visit).
  It never touches `confirmed`.
- Product form: a category changed there becomes `confirmed` (emptied → `none`); left as loaded,
  the state stays.

## Guess words, re-guess, learning (#33)

- `ui/category-words.tsx`: `WordsEditor` (tags in the ✎ card), `ReguessButton`, `WordSuggestions`.
- One word, one category: compared after `normalizeSearch` (`wordOwner`), under an advisory lock.
  A word of another category moves only with `move=1` (the manager said «بله»).
- «دوباره حدس بزن»: `countReguess` (read only), then `applyReguess`; both use `reguessChanges`, which
  never lists `confirmed` goods.
- After «انتقال به…», `moveToCategory` returns `suggestWords` (first word, first two words of the
  moved names); nothing is added until the manager ticks and presses «افزودن».
