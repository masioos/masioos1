CREATE TABLE "requests_message_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"message_id" uuid NOT NULL,
	"request_id" uuid NOT NULL,
	"file_name" text NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "requests_message_photos_file_name_unique" UNIQUE("file_name")
);
--> statement-breakpoint
ALTER TABLE "requests_message_photos" ADD CONSTRAINT "requests_message_photos_message_id_requests_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."requests_messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requests_message_photos" ADD CONSTRAINT "requests_message_photos_request_id_requests_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."requests_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "requests_message_photos_request_idx" ON "requests_message_photos" USING btree ("request_id");