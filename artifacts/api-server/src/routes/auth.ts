import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "../lib/logger";

const router = Router();

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { method, email, phone, name } = req.body;

    const identifier = email || `${phone}@otp.local`;
    const displayName = name || (email ? email.split("@")[0] : `User${phone?.slice(-4)}`);

    let user = await db.query.usersTable.findFirst({
      where: eq(usersTable.email, identifier),
    });

    if (!user) {
      const [newUser] = await db.insert(usersTable).values({
        name: displayName,
        email: identifier,
        phone: phone || null,
        role: "user",
        purposes: [],
        isVerified: false,
        totalListings: 0,
      }).returning();
      user = newUser;

      await db.execute(`
        INSERT INTO activity (type, description) VALUES ('user_joined', 'New user joined: ${displayName.replace(/'/g, "''")}')
      `);
    }

    const token = Buffer.from(`${user.id}:${Date.now()}`).toString("base64");

    return res.json({ user: formatUser(user), token });
  } catch (err) {
    logger.error({ err }, "Login error");
    return res.status(500).json({ error: "Login failed" });
  }
});

// GET /api/auth/me
router.get("/me", async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.id, userId),
    });

    if (!user) return res.status(401).json({ error: "User not found" });

    return res.json(formatUser(user));
  } catch (err) {
    logger.error({ err }, "Get me error");
    return res.status(500).json({ error: "Failed to get user" });
  }
});

// PATCH /api/auth/profile
router.patch("/profile", async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { name, bio, phone, avatar, purposes, preferredLanguage } = req.body;

    const [updated] = await db.update(usersTable)
      .set({
        ...(name !== undefined && { name }),
        ...(bio !== undefined && { bio }),
        ...(phone !== undefined && { phone }),
        ...(avatar !== undefined && { avatar }),
        ...(purposes !== undefined && { purposes }),
        ...(preferredLanguage !== undefined && { preferredLanguage }),
      })
      .where(eq(usersTable.id, userId))
      .returning();

    return res.json(formatUser(updated));
  } catch (err) {
    logger.error({ err }, "Update profile error");
    return res.status(500).json({ error: "Failed to update profile" });
  }
});

function formatUser(user: any) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar,
    bio: user.bio,
    role: user.role,
    purposes: user.purposes || [],
    preferredLanguage: user.preferredLanguage || "en",
    isVerified: user.isVerified,
    totalListings: user.totalListings,
    avgRating: user.avgRating,
    createdAt: user.createdAt?.toISOString() || new Date().toISOString(),
  };
}

export function getUserId(req: any): number | null {
  const auth = req.headers.authorization;
  if (!auth) return null;
  try {
    const token = auth.replace("Bearer ", "");
    const decoded = Buffer.from(token, "base64").toString();
    const userId = parseInt(decoded.split(":")[0]);
    return isNaN(userId) ? null : userId;
  } catch {
    return null;
  }
}

export default router;
