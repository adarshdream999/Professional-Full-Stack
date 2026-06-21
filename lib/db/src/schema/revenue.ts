import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const revenueTable = pgTable("revenue", {
  id: serial("id").primaryKey(),
  source: text("source").notNull(), // commission | boost | listing_fee
  amount: real("amount").notNull(),
  description: text("description").notNull(),
  listingId: integer("listing_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRevenueSchema = createInsertSchema(revenueTable).omit({ id: true, createdAt: true });
export type InsertRevenue = z.infer<typeof insertRevenueSchema>;
export type Revenue = typeof revenueTable.$inferSelect;
