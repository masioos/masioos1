#!/usr/bin/env node
// `node scripts/categories-seed-sql.mjs` — prints the SQL that loads src/modules/catalog/data/categories.json
// (#27): main categories, their subs, and the guess words (word → sub). An existing category with the
// same name and parent is kept (e.g. «جلوبندی › بلبرینگ چرخ»). Safe to run twice. Used to write
// migrations 0033 and 0034; kept so the list can be loaded again into a fresh database.

import { readFileSync } from "node:fs";

const data = JSON.parse(readFileSync(new URL("../src/modules/catalog/data/categories.json", import.meta.url), "utf8"));
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const out = ["-- Category seed (#27), from src/modules/catalog/data/categories.json"];
const seen = new Set();

for (const main of data.categories) {
  out.push(`INSERT INTO "catalog_categories" ("name") VALUES (${q(main.name)}) ON CONFLICT DO NOTHING;`);
  const mainId = `(SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = ${q(main.name)})`;
  for (const sub of main.subs) {
    out.push(
      `INSERT INTO "catalog_categories" ("name", "parent_id") VALUES (${q(sub.name)}, ${mainId}) ON CONFLICT DO NOTHING;`,
    );
    const subId = `(SELECT "id" FROM "catalog_categories" WHERE "parent_id" = ${mainId} AND "name" = ${q(sub.name)})`;
    for (const word of sub.words) {
      if (seen.has(word)) throw new Error(`word twice: ${word}`);
      seen.add(word);
      out.push(
        `INSERT INTO "catalog_category_words" ("word", "category_id") VALUES (${q(word)}, ${subId}) ON CONFLICT DO NOTHING;`,
      );
    }
  }
}

console.log(out.join("\n--> statement-breakpoint\n"));
