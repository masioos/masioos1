#!/usr/bin/env node
// `node scripts/cars-seed-sql.mjs` — prints the SQL that loads src/modules/catalog/data/cars.json
// into catalog_cars (#13): makers (not shown in the shop yet), cars under them, types under cars.
// A car that already exists at car level with the same name (the 17 from the first files) is moved
// under its maker, so its goods and English code stay. Safe to run twice. Used to write
// migrations 0019, 0020 (more cars for every maker) 0021 (Peugeots) 0022 (BMW) 0023 (Toyota) 0024 (JAC) 0025 (Kia) 0028 (Mercedes) 0029 (Hyundai) and 0030 (Saipa); kept so the list can be loaded again into a fresh database.

import { readFileSync } from "node:fs";

const data = JSON.parse(readFileSync(new URL("../src/modules/catalog/data/cars.json", import.meta.url), "utf8"));
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const out = ["-- Car tree seed (#13), from src/modules/catalog/data/cars.json"];

data.makers.forEach((m, mi) => {
  out.push(
    `INSERT INTO "catalog_cars" ("name", "kind", "is_visible", "position") VALUES (${q(m.name)}, 'maker', false, ${mi}) ON CONFLICT DO NOTHING;`,
  );
  const maker = `(SELECT "id" FROM "catalog_cars" WHERE "kind" = 'maker' AND "name" = ${q(m.name)})`;
  m.cars.forEach((c, ci) => {
    // An existing car (no maker yet) moves under its maker; otherwise a new one is made.
    out.push(
      `UPDATE "catalog_cars" SET "parent_id" = ${maker}, "position" = ${ci} WHERE "kind" = 'car' AND "parent_id" IS NULL AND "name" = ${q(c.name)};`,
      `INSERT INTO "catalog_cars" ("name", "kind", "parent_id", "position") SELECT ${q(c.name)}, 'car', ${maker}, ${ci} WHERE NOT EXISTS (SELECT 1 FROM "catalog_cars" WHERE "kind" = 'car' AND "name" = ${q(c.name)});`,
    );
    const car = `(SELECT "id" FROM "catalog_cars" WHERE "kind" = 'car' AND "name" = ${q(c.name)} LIMIT 1)`;
    c.types.forEach((t, ti) => {
      out.push(
        `INSERT INTO "catalog_cars" ("name", "kind", "parent_id", "position") VALUES (${q(t)}, 'type', ${car}, ${ti}) ON CONFLICT DO NOTHING;`,
      );
    });
  });
});

console.log(out.join("--> statement-breakpoint\n"));
