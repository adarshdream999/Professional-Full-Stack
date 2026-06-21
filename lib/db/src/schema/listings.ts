import { pgTable, text, serial, timestamp, boolean, integer, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const listingsTable = pgTable("listings", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(), // affordable | land | luxury
  price: real("price").notNull(),
  priceType: text("price_type").notNull().default("monthly"), // monthly | total | sqft
  priceLabel: text("price_label"),
  bedrooms: integer("bedrooms"),
  bathrooms: integer("bathrooms"),
  area: real("area"),
  areaUnit: text("area_unit"),
  address: text("address"),
  city: text("city").notNull(),
  state: text("state"),
  country: text("country").notNull().default("India"),
  images: jsonb("images").$type<string[]>().default([]),
  amenities: jsonb("amenities").$type<string[]>().default([]),
  sellerId: integer("seller_id").notNull().references(() => usersTable.id),
  status: text("status").notNull().default("draft"), // draft | pending | active | sold | rented
  commissionAccepted: boolean("commission_accepted").notNull().default(false),
  commissionRate: real("commission_rate"),
  isTrending: boolean("is_trending").notNull().default(false),
  isFeatured: boolean("is_featured").notNull().default(false),
  isVerified: boolean("is_verified").notNull().default(false),
  avgRating: real("avg_rating"),
  reviewCount: integer("review_count").notNull().default(0),
  viewCount: integer("view_count").notNull().default(0),
  boostExpiresAt: timestamp("boost_expires_at", { withTimezone: true }),
  contactPhone: text("contact_phone"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertListingSchema = createInsertSchema(listingsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertListing = z.infer<typeof insertListingSchema>;
export type Listing = typeof listingsTable.$inferSelect;
