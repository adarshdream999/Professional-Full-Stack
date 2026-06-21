import { Router } from "express";
import { db, bookingsTable, listingsTable, usersTable, revenueTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import { logger } from "../lib/logger";
import { getUserId } from "./auth";

const router = Router();

async function enrichBooking(booking: any) {
  const [listing, buyer] = await Promise.all([
    db.query.listingsTable.findFirst({ where: eq(listingsTable.id, booking.listingId) }),
    db.query.usersTable.findFirst({ where: eq(usersTable.id, booking.buyerId) }),
  ]);

  const seller = listing ? await db.query.usersTable.findFirst({ where: eq(usersTable.id, listing.sellerId) }) : null;

  return {
    ...booking,
    moveInDate: booking.moveInDate || null,
    listing: listing ? {
      ...listing,
      images: listing.images || [],
      amenities: listing.amenities || [],
      seller: seller ? {
        id: seller.id, name: seller.name, email: seller.email, phone: seller.phone,
        avatar: seller.avatar, bio: seller.bio, role: seller.role,
        purposes: seller.purposes || [], preferredLanguage: seller.preferredLanguage,
        isVerified: seller.isVerified, totalListings: seller.totalListings,
        avgRating: seller.avgRating, createdAt: seller.createdAt?.toISOString(),
      } : null,
      avgRating: listing.avgRating, reviewCount: listing.reviewCount,
      viewCount: listing.viewCount, isTrending: listing.isTrending,
      isFeatured: listing.isFeatured, isVerified: listing.isVerified,
      commissionAccepted: listing.commissionAccepted,
      boostExpiresAt: listing.boostExpiresAt?.toISOString() || null,
      createdAt: listing.createdAt?.toISOString(), updatedAt: listing.updatedAt?.toISOString(),
    } : null,
    buyer: buyer ? {
      id: buyer.id, name: buyer.name, email: buyer.email, phone: buyer.phone,
      avatar: buyer.avatar, bio: buyer.bio, role: buyer.role,
      purposes: buyer.purposes || [], preferredLanguage: buyer.preferredLanguage,
      isVerified: buyer.isVerified, totalListings: buyer.totalListings,
      avgRating: buyer.avgRating, createdAt: buyer.createdAt?.toISOString(),
    } : null,
    createdAt: booking.createdAt?.toISOString(),
  };
}

// GET /api/bookings
router.get("/", async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const bookings = await db.select().from(bookingsTable)
      .where(eq(bookingsTable.buyerId, userId))
      .orderBy(desc(bookingsTable.createdAt));

    const enriched = await Promise.all(bookings.map(enrichBooking));
    return res.json(enriched);
  } catch (err) {
    logger.error({ err }, "Get bookings error");
    return res.status(500).json({ error: "Failed to get bookings" });
  }
});

// POST /api/bookings
router.post("/", async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { listingId, message, moveInDate } = req.body;

    const listing = await db.query.listingsTable.findFirst({ where: eq(listingsTable.id, listingId) });
    if (!listing) return res.status(404).json({ error: "Listing not found" });

    // Calculate commission amount
    let commissionAmount = null;
    if (listing.category === "affordable" && listing.priceType === "monthly" && listing.price >= 8000) {
      commissionAmount = listing.price * 0.04;
    }

    const [booking] = await db.insert(bookingsTable).values({
      listingId,
      buyerId: userId,
      status: "pending",
      message,
      moveInDate: moveInDate || null,
      commissionAmount,
    }).returning();

    await db.execute(sql`INSERT INTO activity (type, description, amount) VALUES ('booking_made', ${`New booking for: ${listing.title}`}, ${commissionAmount})`);

    if (commissionAmount) {
      await db.insert(revenueTable).values({
        source: "commission",
        amount: commissionAmount,
        description: `Booking commission: ${listing.title}`,
        listingId,
      });
    }

    return res.status(201).json(await enrichBooking(booking));
  } catch (err) {
    logger.error({ err }, "Create booking error");
    return res.status(500).json({ error: "Failed to create booking" });
  }
});

// PATCH /api/bookings/:id/status
router.patch("/:id/status", async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const id = parseInt(req.params.id);
    const { status } = req.body;

    const [updated] = await db.update(bookingsTable)
      .set({ status })
      .where(eq(bookingsTable.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(await enrichBooking(updated));
  } catch (err) {
    logger.error({ err }, "Update booking status error");
    return res.status(500).json({ error: "Failed to update booking status" });
  }
});

export default router;
