import { Router } from "express";
import { db, usersTable, listingsTable, bookingsTable, boostsTable, revenueTable, activityTable } from "@workspace/db";
import { eq, desc, sum, count, sql, gte } from "drizzle-orm";
import { logger } from "../lib/logger";

const router = Router();

// GET /api/admin/dashboard
router.get("/dashboard", async (req, res) => {
  try {
    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalUsersRes,
      totalListingsRes,
      activeListingsRes,
      totalRevenueRes,
      boostedRes,
      totalBookingsRes,
      monthlyRevenueRes,
    ] = await Promise.all([
      db.select({ count: count() }).from(usersTable),
      db.select({ count: count() }).from(listingsTable),
      db.select({ count: count() }).from(listingsTable).where(eq(listingsTable.status, "active")),
      db.select({ total: sum(revenueTable.amount) }).from(revenueTable),
      db.select({ count: count() }).from(boostsTable).where(eq(boostsTable.isActive, true)),
      db.select({ count: count() }).from(bookingsTable),
      db.select({ total: sum(revenueTable.amount) }).from(revenueTable).where(gte(revenueTable.createdAt, firstOfMonth)),
    ]);

    const categoryBreakdown = await db.select({
      category: listingsTable.category,
      count: count(),
    }).from(listingsTable).groupBy(listingsTable.category);

    const categoryRevenue = await Promise.all(
      ["affordable", "land", "luxury"].map(async (cat) => {
        const listings = await db.select({ id: listingsTable.id }).from(listingsTable).where(eq(listingsTable.category, cat));
        const ids = listings.map(l => l.id);
        let revenue = 0;
        if (ids.length > 0) {
          const revRes = await db.select({ total: sum(revenueTable.amount) }).from(revenueTable)
            .where(sql`listing_id = ANY(ARRAY[${sql.raw(ids.join(","))}]::int[])`);
          revenue = Number(revRes[0]?.total || 0);
        }
        const catCount = categoryBreakdown.find(c => c.category === cat);
        return { category: cat, count: Number(catCount?.count || 0), revenue };
      })
    );

    const recentActivity = await db.select().from(activityTable)
      .orderBy(desc(activityTable.createdAt)).limit(10);

    return res.json({
      totalUsers: Number(totalUsersRes[0]?.count || 0),
      totalListings: Number(totalListingsRes[0]?.count || 0),
      activeListings: Number(activeListingsRes[0]?.count || 0),
      totalRevenue: Number(totalRevenueRes[0]?.total || 0),
      boostedListings: Number(boostedRes[0]?.count || 0),
      totalBookings: Number(totalBookingsRes[0]?.count || 0),
      monthlyRevenue: Number(monthlyRevenueRes[0]?.total || 0),
      categoryBreakdown: categoryRevenue,
      recentActivity: recentActivity.map(a => ({
        id: a.id,
        type: a.type,
        description: a.description,
        amount: a.amount,
        createdAt: a.createdAt?.toISOString(),
      })),
    });
  } catch (err) {
    logger.error({ err }, "Admin dashboard error");
    return res.status(500).json({ error: "Failed to get dashboard" });
  }
});

// GET /api/admin/users
router.get("/users", async (req, res) => {
  try {
    const users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));
    return res.json(users.map(u => ({
      id: u.id, name: u.name, email: u.email, phone: u.phone, avatar: u.avatar,
      bio: u.bio, role: u.role, purposes: u.purposes || [],
      preferredLanguage: u.preferredLanguage, isVerified: u.isVerified,
      totalListings: u.totalListings, avgRating: u.avgRating,
      createdAt: u.createdAt?.toISOString(),
    })));
  } catch (err) {
    logger.error({ err }, "Admin get users error");
    return res.status(500).json({ error: "Failed to get users" });
  }
});

// GET /api/admin/listings
router.get("/listings", async (req, res) => {
  try {
    const listings = await db.select().from(listingsTable).orderBy(desc(listingsTable.createdAt));
    return res.json(listings.map(l => ({
      ...l,
      images: l.images || [],
      amenities: l.amenities || [],
      seller: null,
      avgRating: l.avgRating,
      reviewCount: l.reviewCount || 0,
      viewCount: l.viewCount || 0,
      isTrending: l.isTrending,
      isFeatured: l.isFeatured,
      isVerified: l.isVerified,
      commissionAccepted: l.commissionAccepted,
      boostExpiresAt: l.boostExpiresAt?.toISOString() || null,
      createdAt: l.createdAt?.toISOString(),
      updatedAt: l.updatedAt?.toISOString(),
    })));
  } catch (err) {
    logger.error({ err }, "Admin get listings error");
    return res.status(500).json({ error: "Failed to get listings" });
  }
});

// GET /api/admin/revenue
router.get("/revenue", async (req, res) => {
  try {
    const entries = await db.select().from(revenueTable).orderBy(desc(revenueTable.createdAt));
    return res.json(entries.map(e => ({
      id: e.id, source: e.source, amount: e.amount,
      description: e.description, listingId: e.listingId,
      createdAt: e.createdAt?.toISOString(),
    })));
  } catch (err) {
    logger.error({ err }, "Revenue history error");
    return res.status(500).json({ error: "Failed to get revenue history" });
  }
});

export default router;
