import { Router } from "express";
import { db, boostsTable, listingsTable, revenueTable } from "@workspace/db";
import { eq, desc, and, gte } from "drizzle-orm";
import { logger } from "../lib/logger";
import { getUserId } from "./auth";
import { sql } from "drizzle-orm";

const router = Router();

async function enrichBoost(boost: any) {
  const listing = await db.query.listingsTable.findFirst({ where: eq(listingsTable.id, boost.listingId) });
  const seller = listing ? await db.query.usersTable.findFirst() : null;
  return {
    ...boost,
    startedAt: boost.startedAt?.toISOString(),
    expiresAt: boost.expiresAt?.toISOString(),
    listing: listing ? {
      ...listing,
      images: listing.images || [],
      amenities: listing.amenities || [],
      seller: seller || null,
      avgRating: listing.avgRating,
      reviewCount: listing.reviewCount || 0,
      viewCount: listing.viewCount || 0,
      isTrending: listing.isTrending,
      isFeatured: listing.isFeatured,
      isVerified: listing.isVerified,
      commissionAccepted: listing.commissionAccepted,
      boostExpiresAt: listing.boostExpiresAt?.toISOString() || null,
      createdAt: listing.createdAt?.toISOString(),
      updatedAt: listing.updatedAt?.toISOString(),
    } : null,
  };
}

// GET /api/boosts
router.get("/", async (req, res) => {
  try {
    const now = new Date();
    const boosts = await db.select().from(boostsTable)
      .where(and(eq(boostsTable.isActive, true), gte(boostsTable.expiresAt, now)))
      .orderBy(desc(boostsTable.startedAt));
    const enriched = await Promise.all(boosts.map(enrichBoost));
    return res.json(enriched);
  } catch (err) {
    logger.error({ err }, "Get boosts error");
    return res.status(500).json({ error: "Failed to get boosts" });
  }
});

// POST /api/boosts/listing/:listingId
router.post("/listing/:listingId", async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const listingId = parseInt(req.params.listingId);
    const listing = await db.query.listingsTable.findFirst({ where: eq(listingsTable.id, listingId) });
    if (!listing) return res.status(404).json({ error: "Listing not found" });

    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + 70 * 24 * 60 * 60 * 1000); // 70 days

    const [boost] = await db.insert(boostsTable).values({
      listingId,
      fee: 1000,
      startedAt,
      expiresAt,
      isActive: true,
    }).returning();

    // Mark listing as trending
    await db.update(listingsTable).set({ isTrending: true, boostExpiresAt: expiresAt }).where(eq(listingsTable.id, listingId));

    // Record revenue
    await db.insert(revenueTable).values({
      source: "boost",
      amount: 1000,
      description: `Trending boost for: ${listing.title}`,
      listingId,
    });

    await db.execute(sql`INSERT INTO activity (type, description, amount) VALUES ('boost_paid', ${`Boost activated: ${listing.title}`}, 1000)`);

    return res.status(201).json(await enrichBoost(boost));
  } catch (err) {
    logger.error({ err }, "Create boost error");
    return res.status(500).json({ error: "Failed to create boost" });
  }
});

export default router;
