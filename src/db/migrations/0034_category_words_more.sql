-- More guess words (#27), after reading the first guesses. «گیج» alone is dropped: most «گیج» goods are the engine oil dipstick.
DELETE FROM "catalog_category_words" WHERE "word" = 'گیج';
--> statement-breakpoint
-- Category seed (#27), from src/modules/catalog/data/categories.json
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name") VALUES ('موتور') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('واشر و کاسه نمد', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('واشر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'واشر و کاسه نمد')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('واشر سرسیلندر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'واشر و کاسه نمد')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('واشر منیفولد', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'واشر و کاسه نمد')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('واشر درب سوپاپ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'واشر و کاسه نمد')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('گسکت', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'واشر و کاسه نمد')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('اورینگ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'واشر و کاسه نمد')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کاسه نمد', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'واشر و کاسه نمد')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('تسمه، غلتک و تایمینگ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('تسمه', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'تسمه، غلتک و تایمینگ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('تسمه تایم', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'تسمه، غلتک و تایمینگ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('تسمه دینام', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'تسمه، غلتک و تایمینگ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('تسمه پروانه', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'تسمه، غلتک و تایمینگ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کیت تایم', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'تسمه، غلتک و تایمینگ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دنده تایمینگ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'تسمه، غلتک و تایمینگ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دنده سرمیل', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'تسمه، غلتک و تایمینگ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('غلتک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'تسمه، غلتک و تایمینگ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('غلطک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'تسمه، غلتک و تایمینگ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پولی', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'تسمه، غلتک و تایمینگ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('زنجیر موتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'تسمه، غلتک و تایمینگ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('قاب روی تسمه', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'تسمه، غلتک و تایمینگ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('قاب بالایی روی تسمه', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'تسمه، غلتک و تایمینگ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('قاب تسمه', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'تسمه، غلتک و تایمینگ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('قطعات داخلی موتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پیستون', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('رینگ پیستون', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('رینگ موتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شاتون', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('میل لنگ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('میل سوپاپ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سوپاپ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('یاتاقان', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سرسیلندر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('بلوک سیلندر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('اسبک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('تایپیت', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('استکان تایپیت', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('فلایویل', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کارتل', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پمپ روغن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('درب سوپاپ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('درب روغن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('اویل پمپ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('گیج روغن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('لوله گیج', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('لوله روغن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('لوله مکش روغن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('لوله بخار روغن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('گژنپین', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیر تنظیم فشار تهویه', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'قطعات داخلی موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('دسته موتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دسته موتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'دسته موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پایه موتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'دسته موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('ضربگیر موتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'موتور') AND "name" = 'دسته موتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name") VALUES ('جلوبندی') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('بلبرینگ چرخ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('بلبرینگ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'بلبرینگ چرخ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('بلبرینگ چرخ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'بلبرینگ چرخ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کیت بلبرینگ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'بلبرینگ چرخ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('رولبرینگ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'بلبرینگ چرخ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('توپی', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'بلبرینگ چرخ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('توپی چرخ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'بلبرینگ چرخ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('کمک فنر و فنر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کمک فنر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'کمک فنر و فنر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('توپی سر کمک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'کمک فنر و فنر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('فنر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'کمک فنر و فنر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('فنرلول', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'کمک فنر و فنر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('فنر لول', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'کمک فنر و فنر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('ضربگیر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'کمک فنر و فنر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('لاستیک ضربه گیر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'کمک فنر و فنر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('سیبک، طبق و بوش', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سیبک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('طبق', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('بازویی مثلثی', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('بوش', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('بوش طبق', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('بوش اکسل', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('میل رابط', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('میل موجگیر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('میل تعادل', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('لاستیک تعادل', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('میل پیچشی', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سگدست', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('اکسل', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('موجگیر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('لوازم موجگیر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('واسطه موجگیر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('چاکدار', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('لاستیک چاکدار', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'سیبک، طبق و بوش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('فرمان', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('جعبه فرمان', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'فرمان')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پمپ هیدرولیک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'فرمان')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیلنگ هیدرولیک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'فرمان')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('میل فرمان', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'فرمان')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پمپ فرمان', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'فرمان')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('غربیلک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'فرمان')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('ستون فرمان', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'فرمان')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سیلندر کمک فرمان', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'فرمان')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیر هیدرولیک فرمان', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'فرمان')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('مخزن روغن هیدرولیک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'فرمان')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیلنگ فشار', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'فرمان')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('پلوس و گردگیر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پلوس', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'پلوس و گردگیر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سرپلوس', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'پلوس و گردگیر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('گردگیر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'جلوبندی') AND "name" = 'پلوس و گردگیر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name") VALUES ('ترمز') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('لنت ترمز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('لنت', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'لنت ترمز')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('دیسک و کاسه چرخ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دیسک چرخ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'دیسک و کاسه چرخ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دیسک ترمز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'دیسک و کاسه چرخ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کاسه چرخ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'دیسک و کاسه چرخ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کاسه ترمز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'دیسک و کاسه چرخ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دیسک ریو', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'دیسک و کاسه چرخ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('سیلندر، شیلنگ و کابل ترمز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('ترمز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'سیلندر، شیلنگ و کابل ترمز')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سیلندر ترمز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'سیلندر، شیلنگ و کابل ترمز')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سیلندر چرخ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'سیلندر، شیلنگ و کابل ترمز')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کابل ترمز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'سیلندر، شیلنگ و کابل ترمز')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیلنگ ترمز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'سیلندر، شیلنگ و کابل ترمز')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('اهرم ترمز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'سیلندر، شیلنگ و کابل ترمز')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کفشک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'سیلندر، شیلنگ و کابل ترمز')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('بوستر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'سیلندر، شیلنگ و کابل ترمز')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پمپ ترمز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'سیلندر، شیلنگ و کابل ترمز')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('خود تنظیم', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ترمز') AND "name" = 'سیلندر، شیلنگ و کابل ترمز')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name") VALUES ('برق و الکترونیک') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('سنسور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سنسور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'سنسور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('فشنگی', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'سنسور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پتانسیومتر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'سنسور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('استارت و دینام', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('استارت', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'استارت و دینام')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دینام', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'استارت و دینام')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('آلترناتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'استارت و دینام')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('ذغال', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'استارت و دینام')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('مجموعه ذغال', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'استارت و دینام')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('اتومات استارت', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'استارت و دینام')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('شمع، کویل و وایر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شمع', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'شمع، کویل و وایر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کویل', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'شمع، کویل و وایر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('وایر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'شمع، کویل و وایر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('رله، فیوز، کلید و سیم', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('رله', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'رله، فیوز، کلید و سیم')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('فیوز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'رله، فیوز، کلید و سیم')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('جعبه فیوز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'رله، فیوز، کلید و سیم')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کلید', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'رله، فیوز، کلید و سیم')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سوییچ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'رله، فیوز، کلید و سیم')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سوئیچ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'رله، فیوز، کلید و سیم')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دکمه', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'رله، فیوز، کلید و سیم')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دسته راهنما', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'رله، فیوز، کلید و سیم')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دسته سیم', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'رله، فیوز، کلید و سیم')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سیم', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'رله، فیوز، کلید و سیم')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('مقاومت', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'رله، فیوز، کلید و سیم')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سوکت', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'رله، فیوز، کلید و سیم')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کانکتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'رله، فیوز، کلید و سیم')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('یونیت', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'رله، فیوز، کلید و سیم')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('چراغ و بوق', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('چراغ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'چراغ و بوق')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('لامپ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'چراغ و بوق')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('بوق', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'چراغ و بوق')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('باتری', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('باتری', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'باتری')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کابل منفی', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'باتری')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کابل باتری', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'برق و الکترونیک') AND "name" = 'باتری')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name") VALUES ('بدنه') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('قفل، دستگیره و لولا', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('قفل', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قفل، دستگیره و لولا')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('قفل درب', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قفل، دستگیره و لولا')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دستگیره', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قفل، دستگیره و لولا')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('لولا', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قفل، دستگیره و لولا')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('لولای', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قفل، دستگیره و لولا')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('شیشه، آینه و برف‌پاک‌کن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیشه', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'شیشه، آینه و برف‌پاک‌کن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیشه بالابر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'شیشه، آینه و برف‌پاک‌کن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('بالابر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'شیشه، آینه و برف‌پاک‌کن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('آینه', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'شیشه، آینه و برف‌پاک‌کن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('تیغه', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'شیشه، آینه و برف‌پاک‌کن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('لاستیک تیغه', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'شیشه، آینه و برف‌پاک‌کن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('برف پاک کن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'شیشه، آینه و برف‌پاک‌کن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('بازویی برف پاک کن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'شیشه، آینه و برف‌پاک‌کن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('موتور برف پاک کن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'شیشه، آینه و برف‌پاک‌کن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('قطعات بدنه', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سپر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قطعات بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('گلگیر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قطعات بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کاپوت', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قطعات بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('جلو پنجره', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قطعات بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('قاب', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قطعات بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('نوار', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قطعات بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('آرم', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قطعات بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('رکاب', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قطعات بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('زه', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قطعات بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('جک در صندوق', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قطعات بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('جک اتاق بار', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قطعات بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('میله جک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قطعات بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('ضربه گیر درب', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'بدنه') AND "name" = 'قطعات بدنه')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name") VALUES ('گیربکس و کلاچ') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('کلاچ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کلاچ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'کلاچ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کیت کلاچ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'کلاچ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('صفحه کلاچ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'کلاچ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دیسک کلاچ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'کلاچ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کابل کلاچ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'کلاچ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('بلبرینگ کلاچ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'کلاچ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پدال کلاچ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'کلاچ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سیلندر کلاچ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'کلاچ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دوشاخه کلاچ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'کلاچ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('گیربکس و دنده', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('گیربکس', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دنده', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دسته دنده', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کابل دنده', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سنکرونایزر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('مکانیزم', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('مکانیظم', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شفت', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پینیون', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کرانویل', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('هوزینگ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('ماهک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دیفرانسیل', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('چهار شاخه گاردان', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('گاردان', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('رام زیرگیربکس', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'گیربکس و کلاچ') AND "name" = 'گیربکس و دنده')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name") VALUES ('خنک‌کاری') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('رادیاتور و فن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('رادیاتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'رادیاتور و فن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('درب رادیاتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'رادیاتور و فن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیلنگ رادیاتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'رادیاتور و فن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('فن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'رادیاتور و فن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('موتور فن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'رادیاتور و فن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پروانه', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'رادیاتور و فن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('واترپمپ و ترموستات', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('واتر پمپ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'واترپمپ و ترموستات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('واترپمپ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'واترپمپ و ترموستات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پمپ آب', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'واترپمپ و ترموستات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('ترموستات', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'واترپمپ و ترموستات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('واشر ترموستات', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'واترپمپ و ترموستات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('واشرترموستات', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'واترپمپ و ترموستات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پوسته ترموستات', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'واترپمپ و ترموستات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('درب ترموستات', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'واترپمپ و ترموستات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('هوزینگ ترموستات', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'واترپمپ و ترموستات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پوسته هوزینگ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'واترپمپ و ترموستات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('شیلنگ و منبع آب', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیلنگ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'شیلنگ و منبع آب')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیلنگ آب', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'شیلنگ و منبع آب')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('منبع انبساط', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'شیلنگ و منبع آب')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('منبع آب', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'شیلنگ و منبع آب')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('درب منبع', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'شیلنگ و منبع آب')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سه راهی آب', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'شیلنگ و منبع آب')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دوراهی آب', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'شیلنگ و منبع آب')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دوراهی ورودی آب', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'شیلنگ و منبع آب')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('چهار راهی آب', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'خنک‌کاری') AND "name" = 'شیلنگ و منبع آب')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name") VALUES ('سوخت‌رسانی و هوا') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('پمپ بنزین و انژکتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پمپ بنزین', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'پمپ بنزین و انژکتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('انژکتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'پمپ بنزین و انژکتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('ریل سوخت', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'پمپ بنزین و انژکتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('رگلاتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'پمپ بنزین و انژکتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('باک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'پمپ بنزین و انژکتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('درب باک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'پمپ بنزین و انژکتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیر برقی', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'پمپ بنزین و انژکتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('منبع ذخیره بخار بنزین', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'پمپ بنزین و انژکتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیرسوختگیری', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'پمپ بنزین و انژکتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('مجموعه شیرسوختگیری', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'پمپ بنزین و انژکتور')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('دریچه گاز و هواکش', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('دریچه گاز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'دریچه گاز و هواکش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کابل گاز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'دریچه گاز و هواکش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('هواکش', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'دریچه گاز و هواکش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('استپر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'دریچه گاز و هواکش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('منیفولد هوا', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'دریچه گاز و هواکش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کابل مکانیکی گاز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'دریچه گاز و هواکش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیلنگ هوا', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'سوخت‌رسانی و هوا') AND "name" = 'دریچه گاز و هواکش')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name") VALUES ('اگزوز') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('اگزوز و منیفولد', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'اگزوز')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('اگزوز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'اگزوز') AND "name" = 'اگزوز و منیفولد')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('منبع اگزوز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'اگزوز') AND "name" = 'اگزوز و منیفولد')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('بست اگزوز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'اگزوز') AND "name" = 'اگزوز و منیفولد')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('منیفولد', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'اگزوز') AND "name" = 'اگزوز و منیفولد')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('منیفولد دود', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'اگزوز') AND "name" = 'اگزوز و منیفولد')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کاتالیست', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'اگزوز') AND "name" = 'اگزوز و منیفولد')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name") VALUES ('فیلتر و روغن') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('فیلتر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('فیلتر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن') AND "name" = 'فیلتر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('فیلترهوا', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن') AND "name" = 'فیلتر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('فیلترروغن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن') AND "name" = 'فیلتر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('فیلتر هوا', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن') AND "name" = 'فیلتر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('فیلتر روغن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن') AND "name" = 'فیلتر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('فیلتر بنزین', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن') AND "name" = 'فیلتر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('فیلتر کابین', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن') AND "name" = 'فیلتر')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('روغن و مایعات', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('روغن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن') AND "name" = 'روغن و مایعات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('روغن موتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن') AND "name" = 'روغن و مایعات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('روغن ترمز', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن') AND "name" = 'روغن و مایعات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('روغن گیربکس', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن') AND "name" = 'روغن و مایعات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('روغن هیدرولیک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن') AND "name" = 'روغن و مایعات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('ضدیخ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن') AND "name" = 'روغن و مایعات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('ضد یخ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'فیلتر و روغن') AND "name" = 'روغن و مایعات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name") VALUES ('داخل خودرو') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('کولر و بخاری', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کولر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'کولر و بخاری')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کمپرسور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'کولر و بخاری')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('تسمه کولر', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'کولر و بخاری')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('بخاری', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'کولر و بخاری')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیلنگ بخاری', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'کولر و بخاری')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیلنگ بخار', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'کولر و بخاری')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('شیر بخاری', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'کولر و بخاری')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('اواپراتور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'کولر و بخاری')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کندانسور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'کولر و بخاری')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('داشبورد، صندلی و پدال', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('داشبورد', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'داشبورد، صندلی و پدال')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('صندلی', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'داشبورد، صندلی و پدال')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کمربند', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'داشبورد، صندلی و پدال')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پدال', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'داشبورد، صندلی و پدال')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('فندک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'داشبورد، صندلی و پدال')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('روکش', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'داشبورد، صندلی و پدال')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کفپوش', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'داشبورد، صندلی و پدال')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('رادیو', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'داشبورد، صندلی و پدال')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('رادیو پخش', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'داشبورد، صندلی و پدال')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پخش', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'داخل خودرو') AND "name" = 'داشبورد، صندلی و پدال')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name") VALUES ('اتصالات') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('پیچ، مهره و بست', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'اتصالات')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پیچ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'اتصالات') AND "name" = 'پیچ، مهره و بست')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('مهره', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'اتصالات') AND "name" = 'پیچ، مهره و بست')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('بست', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'اتصالات') AND "name" = 'پیچ، مهره و بست')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('خار', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'اتصالات') AND "name" = 'پیچ، مهره و بست')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پین', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'اتصالات') AND "name" = 'پیچ، مهره و بست')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('پولک', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'اتصالات') AND "name" = 'پیچ، مهره و بست')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('گل پیچ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'اتصالات') AND "name" = 'پیچ، مهره و بست')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name") VALUES ('ابزار و لوازم جانبی') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_categories" ("name", "parent_id") VALUES ('ابزار و لوازم جانبی', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ابزار و لوازم جانبی')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('آچار', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ابزار و لوازم جانبی') AND "name" = 'ابزار و لوازم جانبی')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('جک دستی', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ابزار و لوازم جانبی') AND "name" = 'ابزار و لوازم جانبی')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('جک خودرو', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ابزار و لوازم جانبی') AND "name" = 'ابزار و لوازم جانبی')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('ابزار', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ابزار و لوازم جانبی') AND "name" = 'ابزار و لوازم جانبی')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('زنجیر چرخ', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ابزار و لوازم جانبی') AND "name" = 'ابزار و لوازم جانبی')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('کاور', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ابزار و لوازم جانبی') AND "name" = 'ابزار و لوازم جانبی')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('آنتن', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ابزار و لوازم جانبی') AND "name" = 'ابزار و لوازم جانبی')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "catalog_category_words" ("word", "category_id") VALUES ('سرب بالانس', (SELECT "id" FROM "catalog_categories" WHERE "parent_id" = (SELECT "id" FROM "catalog_categories" WHERE "parent_id" IS NULL AND "name" = 'ابزار و لوازم جانبی') AND "name" = 'ابزار و لوازم جانبی')) ON CONFLICT DO NOTHING;
--> statement-breakpoint
-- Guess again with the new words: only goods the manager has not confirmed.
UPDATE "catalog_products" SET "category_id" = NULL, "category_state" = NULL WHERE "category_state" = 'guess';
--> statement-breakpoint
UPDATE "catalog_products" SET "category_state" = NULL WHERE "category_state" = 'none';
