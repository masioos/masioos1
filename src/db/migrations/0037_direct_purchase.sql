ALTER TABLE "warehouses" ADD COLUMN "direct_purchase" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "requests_requests" ADD COLUMN "direct" boolean DEFAULT false NOT NULL;