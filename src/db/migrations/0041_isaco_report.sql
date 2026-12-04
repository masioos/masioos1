CREATE TABLE "catalog_isaco_report_rows" (
	"run_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"old_toman" bigint,
	"new_toman" bigint,
	CONSTRAINT "catalog_isaco_report_rows_run_id_product_id_pk" PRIMARY KEY("run_id","product_id")
);
--> statement-breakpoint
ALTER TABLE "catalog_isaco_report_rows" ADD CONSTRAINT "catalog_isaco_report_rows_run_id_catalog_isaco_runs_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."catalog_isaco_runs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catalog_isaco_report_rows" ADD CONSTRAINT "catalog_isaco_report_rows_product_id_catalog_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."catalog_products"("id") ON DELETE cascade ON UPDATE no action;