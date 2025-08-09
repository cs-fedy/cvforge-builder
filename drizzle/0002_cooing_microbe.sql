ALTER TABLE "contact_submissions" RENAME COLUMN "name" TO "full_name";--> statement-breakpoint
ALTER TABLE "contact_submissions" ADD COLUMN "subject" text;--> statement-breakpoint
ALTER TABLE "contact_submissions" ADD COLUMN "status" text DEFAULT 'new' NOT NULL;--> statement-breakpoint
ALTER TABLE "contact_submissions" ADD COLUMN "processed_by" uuid;--> statement-breakpoint
ALTER TABLE "contact_submissions" ADD COLUMN "processed_at" timestamp;