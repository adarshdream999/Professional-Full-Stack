import { Router } from "express";
import { db, reviewsTable, listingsTable, usersTable } from "@workspace/db";
import { eq, avg, count, sql } from "drizzle-orm";
import { logger } from "../lib/logger";
import { getUserId } from "./auth";

const router = Router();

// GET /api/reviews/listing/:listingId
router.get("/listing/:listingId", async (req, res) => {
  try {
    const listingId = parseInt(req.params.listingId);
    const reviews = await db.select().from(reviewsTable).where(eq(reviewsTable.listingId, listingId));

    const enriched = await Promise.all(reviews.map(async (r) => {
      const reviewer = await db.query.usersTable.findFirst({ where: eq(usersTable.id, r.reviewerId) });
      return {
        ...r,
        reviewer: reviewer ? {
          id: reviewer.id, name: reviewer.name, email: reviewer.email, phone: reviewer.phone,
          avatar: reviewer.avatar, bio: reviewer.bio, role: reviewer.role,
          purposes: reviewer.purposes || [], preferredLanguage: reviewer.preferredLanguage,
          isVerified: reviewer.isVerified, totalListings: reviewer.totalListings,
          avgRating: reviewer.avgRating, createdAt: reviewer.createdAt?.toISOString(),
        } : null,
        createdAt: r.createdAt?.toISOString(),
      };
    }));

    return res.json(enriched);
  } catch (err) {
    logger.error({ err }, "Get reviews error");
    return res.status(500).json({ error: "Failed to get reviews" });
  }
});

// POST /api/reviews/listing/:listingId
router.post("/listing/:listingId", async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const listingId = parseInt(req.params.listingId);
    const { rating, comment } = req.body;

    const [review] = await db.insert(reviewsTable).values({
      listingId,
      reviewerId: userId,
      rating,
      comment,
    }).returning();

    // Update listing avg rating
    const [aggResult] = await db.select({
      avgRating: avg(reviewsTable.rating),
      total: count(),
    }).from(reviewsTable).where(eq(reviewsTable.listingId, listingId));

    await db.update(listingsTable).set({
      avgRating: parseFloat(String(aggResult.avgRating || 0)),
      reviewCount: Number(aggResult.total),
    }).where(eq(listingsTable.id, listingId));

    await db.execute(sql`INSERT INTO activity (type, description) VALUES ('review_added', ${`New review on listing #${listingId}`})`);

    const reviewer = await db.query.usersTable.findFirst({ where: eq(usersTable.id, userId) });

    return res.status(201).json({
      ...review,
      reviewer: reviewer ? {
        id: reviewer.id, name: reviewer.name, email: reviewer.email, phone: reviewer.phone,
        avatar: reviewer.avatar, bio: reviewer.bio, role: reviewer.role,
        purposes: reviewer.purposes || [], preferredLanguage: reviewer.preferredLanguage,
        isVerified: reviewer.isVerified, totalListings: reviewer.totalListings,
        avgRating: reviewer.avgRating, createdAt: reviewer.createdAt?.toISOString(),
      } : null,
      createdAt: review.createdAt?.toISOString(),
    });
  } catch (err) {
    logger.error({ err }, "Create review error");
    return res.status(500).json({ error: "Failed to create review" });
  }
});

export default router;
