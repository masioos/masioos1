CREATE TABLE "catalog_isaco_robot_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"slot" text,
	"trigger" text NOT NULL,
	"staff_id" uuid,
	"ok" boolean DEFAULT false NOT NULL,
	"error" text DEFAULT '' NOT NULL,
	"isaco_run_id" uuid
);
--> statement-breakpoint
ALTER TABLE "catalog_isaco_robot_runs" ADD CONSTRAINT "catalog_isaco_robot_runs_staff_id_staff_users_id_fk" FOREIGN KEY ("staff_id") REFERENCES "public"."staff_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catalog_isaco_robot_runs" ADD CONSTRAINT "catalog_isaco_robot_runs_isaco_run_id_catalog_isaco_runs_id_fk" FOREIGN KEY ("isaco_run_id") REFERENCES "public"."catalog_isaco_runs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "catalog_isaco_robot_runs_slot" ON "catalog_isaco_robot_runs" USING btree ("slot");--> statement-breakpoint
CREATE INDEX "catalog_isaco_robot_runs_at_idx" ON "catalog_isaco_robot_runs" USING btree ("at");