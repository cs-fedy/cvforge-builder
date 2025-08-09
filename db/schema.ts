import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const waitlistSubmissions = pgTable("waitlist_submissions", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  email: text("email").notNull(),
  fullName: text("full_name"),
  role: text("role"),
  notes: text("notes"),
  status: text("status")
    .notNull()
    .default("pending")
    .$type<"pending" | "accepted" | "rejected">(),
  rejectionReason: text("rejection_reason"),
  acceptedUserId: uuid("accepted_user_id"),
  processedBy: uuid("processed_by"),
  processedAt: timestamp("processed_at"),
  createdAt: timestamp("created_at")
    .default(sql`now()`)
    .notNull(),
});

export const contactSubmissions = pgTable("contact_submissions", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  email: text("email").notNull(),
  fullName: text("full_name"),
  subject: text("subject"),
  message: text("message").notNull(),
  status: text("status")
    .notNull()
    .default("new")
    .$type<"new" | "reviewed">(),
  processedBy: uuid("processed_by"),
  processedAt: timestamp("processed_at"),
  createdAt: timestamp("created_at")
    .default(sql`now()`)
    .notNull(),
});

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(),
  email: text("email").notNull(),
  fullName: text("full_name"),
  role: text("role").notNull().default("user").$type<"admin" | "user">(),
  createdAt: timestamp("created_at")
    .default(sql`now()`)
    .notNull(),
  updatedAt: timestamp("updated_at")
    .default(sql`now()`)
    .notNull(),
});

export type WaitlistSubmission = typeof waitlistSubmissions.$inferSelect;
export type NewWaitlistSubmission = typeof waitlistSubmissions.$inferInsert;
export type ContactSubmission = typeof contactSubmissions.$inferSelect;
export type NewContactSubmission = typeof contactSubmissions.$inferInsert;
export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
