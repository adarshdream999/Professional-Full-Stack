import { pgTable, serial, timestamp, integer, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { listingsTable } from "./listings";

export const boostsTable = pgTable("boosts", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").notNull().references(() => listingsTable.id),
  fee: real("fee").notNull().default(1000),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
});

export const insertBoostSchema = createInsertSchema(boostsTable).omit({ id: true });
export type InsertBoost = z.infer<typeof insertBoostSchema>;
export type Boost = typeof boostsTable.$inferSelect;
