CREATE TABLE "accounting_counterparties" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"warehouse_id" uuid,
	"name" text NOT NULL,
	"name_key" text NOT NULL,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "accounting_counterparties_warehouse_id_unique" UNIQUE("warehouse_id")
);
--> statement-breakpoint
CREATE TABLE "accounting_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"counterparty_id" uuid NOT NULL,
	"at" timestamp with time zone NOT NULL,
	"kind" text NOT NULL,
	"amount" bigint NOT NULL,
	"request_id" uuid,
	"request_number" bigint,
	"row_id" uuid,
	"payment_id" uuid,
	"refund_id" uuid,
	"description" text DEFAULT '' NOT NULL,
	"receipt_file" text,
	"voids_line_id" uuid,
	"unknown_cost" boolean DEFAULT false NOT NULL,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "accounting_lines_voids_line_id_unique" UNIQUE("voids_line_id")
);
--> statement-breakpoint
ALTER TABLE "requests_refunds" ADD COLUMN "counterparty_id" uuid;--> statement-breakpoint
ALTER TABLE "requests_requests" ADD COLUMN "paid_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "requests_rows" ADD COLUMN "counterparty_id" uuid;--> statement-breakpoint
ALTER TABLE "staff_users" ADD COLUMN "can_see_accounting" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "accounting_counterparties" ADD CONSTRAINT "accounting_counterparties_warehouse_id_warehouses_id_fk" FOREIGN KEY ("warehouse_id") REFERENCES "public"."warehouses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_counterparties" ADD CONSTRAINT "accounting_counterparties_created_by_staff_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."staff_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_lines" ADD CONSTRAINT "accounting_lines_counterparty_id_accounting_counterparties_id_fk" FOREIGN KEY ("counterparty_id") REFERENCES "public"."accounting_counterparties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_lines" ADD CONSTRAINT "accounting_lines_created_by_staff_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."staff_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "accounting_counterparties_person_name" ON "accounting_counterparties" USING btree ("name_key") WHERE "accounting_counterparties"."kind" = 'person';--> statement-breakpoint
CREATE INDEX "accounting_lines_account_idx" ON "accounting_lines" USING btree ("counterparty_id","at");--> statement-breakpoint
CREATE INDEX "accounting_lines_request_idx" ON "accounting_lines" USING btree ("request_id");--> statement-breakpoint
CREATE UNIQUE INDEX "accounting_lines_one_share" ON "accounting_lines" USING btree ("row_id") WHERE "accounting_lines"."kind" = 'order_share';--> statement-breakpoint
CREATE UNIQUE INDEX "accounting_lines_one_received" ON "accounting_lines" USING btree ("payment_id") WHERE "accounting_lines"."kind" = 'order_received';--> statement-breakpoint
CREATE UNIQUE INDEX "accounting_lines_one_refund" ON "accounting_lines" USING btree ("refund_id") WHERE "accounting_lines"."kind" = 'refund_cut';--> statement-breakpoint
ALTER TABLE "requests_refunds" ADD CONSTRAINT "requests_refunds_counterparty_id_accounting_counterparties_id_fk" FOREIGN KEY ("counterparty_id") REFERENCES "public"."accounting_counterparties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requests_rows" ADD CONSTRAINT "requests_rows_counterparty_id_accounting_counterparties_id_fk" FOREIGN KEY ("counterparty_id") REFERENCES "public"."accounting_counterparties"("id") ON DELETE no action ON UPDATE no action;