import { Router } from "express";
import { db, listingsTable, usersTable, boostsTable } from "@workspace/db";
import { eq, desc, and, gte, lte, sql, inArray } from "drizzle-orm";
import { logger } from "../lib/logger";
import { getUserId } from "./auth";

const router = Router();

function calcCommission(category: string, price: number, priceType: string) {
  if (category === "affordable") {
    if (priceType === "monthly" && price < 8000) {
      return { rate: 0, amount: 0, isFree: true, description: "FREE listing (rent under ₹8,000/month)", breakdown: "No commission charged" };
    }
    return { rate: 4, amount: price * 0.04, isFree: false, description: "4% commission upon booking", breakdown: "95% to landlord + 4% platform fee" };
  }
  if (category === "land") {
    if (price <= 500000) return { rate: 3, amount: price * 0.03, isFree: false, description: "3% commission (up to ₹5 Lakhs)", breakdown: `₹${(price * 0.97).toFixed(0)} to seller + ₹${(price * 0.03).toFixed(0)} platform fee` };
    if (price <= 1000000) return { rate: 4, amount: price * 0.04, isFree: false, description: "4% commission (up to ₹10 Lakhs)", breakdown: `₹${(price * 0.96).toFixed(0)} to seller + ₹${(price * 0.04).toFixed(0)} platform fee` };
    if (price <= 10000000) return { rate: 6, amount: price * 0.06, isFree: false, description: "6% commission (up to ₹1 Crore)", breakdown: `₹${(price * 0.94).toFixed(0)} to seller + ₹${(price * 0.06).toFixed(0)} platform fee` };
    return { rate: 8, amount: price * 0.08, isFree: false, description: "8% commission (above ₹1 Crore)", breakdown: `₹${(price * 0.92).toFixed(0)} to seller + ₹${(price * 0.08).toFixed(0)} platform fee` };
  }
  return { rate: 8, amount: price * 0.08, isFree: false, description: "8% luxury estate commission", breakdown: `95% to seller + 8% platform luxury fee` };
}

async function enrichListing(listing: any) {
  if (!listing) return null;
  const seller = await db.query.usersTable.findFirst({ where: eq(usersTable.id, listing.sellerId) });
  return {
    ...listing,
    price: listing.price,
    priceLabel: listing.priceLabel || formatPrice(listing.price, listing.priceType),
    images: listing.images || [],
    amenities: listing.amenities || [],
    seller: seller ? {
      id: seller.id, name: seller.name, email: seller.email, phone: seller.phone,
      avatar: seller.avatar, bio: seller.bio, role: seller.role,
      purposes: seller.purposes || [], preferredLanguage: seller.preferredLanguage,
      isVerified: seller.isVerified, totalListings: seller.totalListings,
      avgRating: seller.avgRating, createdAt: seller.createdAt?.toISOString(),
    } : null,
    avgRating: listing.avgRating,
    reviewCount: listing.reviewCount || 0,
    viewCount: listing.viewCount || 0,
    isTrending: listing.isTrending || false,
    isFeatured: listing.isFeatured || false,
    isVerified: listing.isVerified || false,
    commissionAccepted: listing.commissionAccepted || false,
    boostExpiresAt: listing.boostExpiresAt?.toISOString() || null,
    createdAt: listing.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: listing.updatedAt?.toISOString() || new Date().toISOString(),
  };
}

function formatPrice(price: number, priceType: string) {
  if (priceType === "monthly") return `₹${price.toLocaleString("en-IN")}/mo`;
  if (priceType === "sqft") return `₹${price.toLocaleString("en-IN")}/sqft`;
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(1)} L`;
  return `₹${price.toLocaleString("en-IN")}`;
}

// GET /api/listings
router.get("/", async (req, res) => {
  try {
    const { category, city, minPrice, maxPrice, page = "1", limit = "12" } = req.query as any;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions = [eq(listingsTable.status, "active")];
    if (category) conditions.push(eq(listingsTable.category, category));
    if (city) conditions.push(eq(listingsTable.city, city));
    if (minPrice) conditions.push(gte(listingsTable.price, parseFloat(minPrice)));
    if (maxPrice) conditions.push(lte(listingsTable.price, parseFloat(maxPrice)));

    const [allRows, countResult] = await Promise.all([
      db.select().from(listingsTable)
        .where(and(...conditions))
        .orderBy(desc(listingsTable.isTrending), desc(listingsTable.createdAt))
        .limit(limitNum).offset(offset),
      db.select({ count: sql<number>`count(*)` }).from(listingsTable).where(and(...conditions)),
    ]);

    const enriched = await Promise.all(allRows.map(enrichListing));
    return res.json({ listings: enriched, total: Number(countResult[0]?.count || 0), page: pageNum, limit: limitNum });
  } catch (err) {
    logger.error({ err }, "Get listings error");
    return res.status(500).json({ error: "Failed to get listings" });
  }
});

// POST /api/listings
router.post("/", async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { title, description, category, price, priceType, bedrooms, bathrooms, area, areaUnit, address, city, state, images, amenities, contactPhone } = req.body;

    const comm = calcCommission(category, price, priceType);

    const [listing] = await db.insert(listingsTable).values({
      title, description, category, price, priceType,
      bedrooms, bathrooms, area, areaUnit, address, city, state,
      images: images || [], amenities: amenities || [],
      sellerId: userId, status: "draft",
      commissionAccepted: false, commissionRate: comm.rate,
      contactPhone,
    }).returning();

    await db.update(usersTable).set({ totalListings: sql`total_listings + 1` }).where(eq(usersTable.id, userId));
    await db.execute(sql`INSERT INTO activity (type, description) VALUES ('listing_created', ${`New listing: ${title}`})`);

    return res.status(201).json(await enrichListing(listing));
  } catch (err) {
    logger.error({ err }, "Create listing error");
    return res.status(500).json({ error: "Failed to create listing" });
  }
});

// GET /api/listings/trending
router.get("/trending", async (req, res) => {
  try {
    const rows = await db.select().from(listingsTable)
      .where(and(eq(listingsTable.isTrending, true), eq(listingsTable.status, "active")))
      .orderBy(desc(listingsTable.boostExpiresAt))
      .limit(10);
    const enriched = await Promise.all(rows.map(enrichListing));
    return res.json(enriched);
  } catch (err) {
    logger.error({ err }, "Get trending error");
    return res.status(500).json({ error: "Failed to get trending" });
  }
});

// GET /api/listings/featured
router.get("/featured", async (req, res) => {
  try {
    const rows = await db.select().from(listingsTable)
      .where(and(eq(listingsTable.category, "luxury"), eq(listingsTable.status, "active")))
      .orderBy(desc(listingsTable.isFeatured), desc(listingsTable.price))
      .limit(6);
    const enriched = await Promise.all(rows.map(enrichListing));
    return res.json(enriched);
  } catch (err) {
    logger.error({ err }, "Get featured error");
    return res.status(500).json({ error: "Failed to get featured" });
  }
});

// GET /api/listings/stats
router.get("/stats", async (req, res) => {
  try {
    const [total, affordable, land, luxury, trending, avgP] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(listingsTable).where(eq(listingsTable.status, "active")),
      db.select({ count: sql<number>`count(*)` }).from(listingsTable).where(and(eq(listingsTable.category, "affordable"), eq(listingsTable.status, "active"))),
      db.select({ count: sql<number>`count(*)` }).from(listingsTable).where(and(eq(listingsTable.category, "land"), eq(listingsTable.status, "active"))),
      db.select({ count: sql<number>`count(*)` }).from(listingsTable).where(and(eq(listingsTable.category, "luxury"), eq(listingsTable.status, "active"))),
      db.select({ count: sql<number>`count(*)` }).from(listingsTable).where(and(eq(listingsTable.isTrending, true), eq(listingsTable.status, "active"))),
      db.select({ avg: sql<number>`avg(price)` }).from(listingsTable).where(eq(listingsTable.status, "active")),
    ]);

    const cities = await db.select({ city: listingsTable.city, count: sql<number>`count(*)` })
      .from(listingsTable).where(eq(listingsTable.status, "active"))
      .groupBy(listingsTable.city).orderBy(desc(sql`count(*)`)).limit(5);

    return res.json({
      totalListings: Number(total[0]?.count || 0),
      affordableCount: Number(affordable[0]?.count || 0),
      landCount: Number(land[0]?.count || 0),
      luxuryCount: Number(luxury[0]?.count || 0),
      trendingCount: Number(trending[0]?.count || 0),
      avgPrice: Number(avgP[0]?.avg || 0),
      topCities: cities.map(c => ({ city: c.city, count: Number(c.count) })),
    });
  } catch (err) {
    logger.error({ err }, "Get stats error");
    return res.status(500).json({ error: "Failed to get stats" });
  }
});

// GET /api/listings/user/:userId
router.get("/user/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const rows = await db.select().from(listingsTable)
      .where(eq(listingsTable.sellerId, userId))
      .orderBy(desc(listingsTable.createdAt));
    const enriched = await Promise.all(rows.map(enrichListing));
    return res.json(enriched);
  } catch (err) {
    logger.error({ err }, "Get user listings error");
    return res.status(500).json({ error: "Failed to get user listings" });
  }
});

// GET /api/listings/:id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const listing = await db.query.listingsTable.findFirst({ where: eq(listingsTable.id, id) });
    if (!listing) return res.status(404).json({ error: "Not found" });

    // Increment view count
    await db.update(listingsTable).set({ viewCount: sql`view_count + 1` }).where(eq(listingsTable.id, id));

    return res.json(await enrichListing(listing));
  } catch (err) {
    logger.error({ err }, "Get listing error");
    return res.status(500).json({ error: "Failed to get listing" });
  }
});

// PATCH /api/listings/:id
router.patch("/:id", async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const id = parseInt(req.params.id);
    const { title, description, price, address, city, images, amenities, status } = req.body;

    const [updated] = await db.update(listingsTable)
      .set({
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price }),
        ...(address !== undefined && { address }),
        ...(city !== undefined && { city }),
        ...(images !== undefined && { images }),
        ...(amenities !== undefined && { amenities }),
        ...(status !== undefined && { status }),
      })
      .where(and(eq(listingsTable.id, id), eq(listingsTable.sellerId, userId)))
      .returning();

    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(await enrichListing(updated));
  } catch (err) {
    logger.error({ err }, "Update listing error");
    return res.status(500).json({ error: "Failed to update listing" });
  }
});

// DELETE /api/listings/:id
router.delete("/:id", async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const id = parseInt(req.params.id);
    await db.delete(listingsTable).where(and(eq(listingsTable.id, id), eq(listingsTable.sellerId, userId)));
    return res.status(204).send();
  } catch (err) {
    logger.error({ err }, "Delete listing error");
    return res.status(500).json({ error: "Failed to delete listing" });
  }
});

// GET /api/listings/:id/commission
router.get("/:id/commission", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const listing = await db.query.listingsTable.findFirst({ where: eq(listingsTable.id, id) });
    if (!listing) return res.status(404).json({ error: "Not found" });
    const comm = calcCommission(listing.category, listing.price, listing.priceType);
    return res.json(comm);
  } catch (err) {
    logger.error({ err }, "Get commission info error");
    return res.status(500).json({ error: "Failed to get commission info" });
  }
});

// POST /api/listings/:id/accept-commission
router.post("/:id/accept-commission", async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const id = parseInt(req.params.id);
    const listing = await db.query.listingsTable.findFirst({ where: eq(listingsTable.id, id) });
    if (!listing) return res.status(404).json({ error: "Not found" });

    const comm = calcCommission(listing.category, listing.price, listing.priceType);

    const [updated] = await db.update(listingsTable)
      .set({ commissionAccepted: true, commissionRate: comm.rate, status: "active" })
      .where(eq(listingsTable.id, id))
      .returning();

    if (comm.amount > 0) {
      await db.execute(sql`INSERT INTO revenue (source, amount, description, listing_id) VALUES ('commission', ${comm.amount}, ${`Commission accepted for: ${listing.title}`}, ${id})`);
    }

    return res.json(await enrichListing(updated));
  } catch (err) {
    logger.error({ err }, "Accept commission error");
    return res.status(500).json({ error: "Failed to accept commission" });
  }
});

export default router;
