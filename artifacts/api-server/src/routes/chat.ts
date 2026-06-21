import { Router } from "express";
import { logger } from "../lib/logger";

const router = Router();

const KNOWLEDGE_BASE: Record<string, { reply: string; suggestions: string[] }> = {
  list: {
    reply: "To list a property on GlobalEstate: 1) Go to the Sell tab, 2) Fill in your property details (title, price, location, photos), 3) Review and accept the commission structure, 4) Your listing goes live instantly! For rooms under ₹8,000/month, listing is completely FREE.",
    suggestions: ["What are the commission rates?", "How do I add photos?", "How to boost my listing?"],
  },
  commission: {
    reply: "Commission rates on GlobalEstate:\n• Affordable Rooms under ₹8,000/month: FREE\n• Rooms above ₹8,000/month: 4% commission upon booking\n• Land up to ₹5 Lakhs: 3%\n• Land up to ₹10 Lakhs: 4%\n• Land up to ₹1 Crore: 6%\n• Land & Luxury above ₹1 Crore: 8%\nPayment split: 95% goes directly to the seller, the rest is the platform fee.",
    suggestions: ["How to list for free?", "How does payment work?", "What is Trending Boost?"],
  },
  boost: {
    reply: "The Trending Boost feature pins your property at the top of the marketplace for 70 days! Cost: ₹1,000 flat fee. Your listing gets the orange 'Trending' badge, priority placement in search results, and higher visibility to thousands of active buyers. Go to your Seller Dashboard and click 'Boost to Trending'.",
    suggestions: ["How long does boost last?", "What are commission rates?", "How to list a property?"],
  },
  room: {
    reply: "To find rooms & PGs on GlobalEstate: Visit the Marketplace and filter by 'Affordable Rooms & PGs'. You can filter by city, price range, and amenities. Each listing shows verified photos, exact location, and direct contact with the owner via the 'Call Owner' button.",
    suggestions: ["How to contact a landlord?", "What areas are available?", "How to book a room?"],
  },
  luxury: {
    reply: "Our Luxury Estates category features ultra-premium mansions, heritage palaces, and billionaire properties. These are verified listings for high-net-worth individuals. Each estate comes with detailed documentation, professional photography, and dedicated concierge support. Commission: 8% of transaction value.",
    suggestions: ["What commission for luxury?", "How are luxury estates verified?", "Find luxury in Mumbai"],
  },
  land: {
    reply: "The Land & Real Estate category covers agricultural fields, residential plots, commercial land, and mixed-use properties. Each listing shows square footage, complete address, ownership verification status, and satellite imagery links. Filter by plot size, location, and price per square foot.",
    suggestions: ["What commission for land?", "How to verify land ownership?", "Find plots near me"],
  },
};

function getSmartReply(message: string): { reply: string; suggestions: string[] } {
  const lower = message.toLowerCase();

  if (lower.includes("list") || lower.includes("sell") || lower.includes("landlord")) return KNOWLEDGE_BASE.list;
  if (lower.includes("commission") || lower.includes("fee") || lower.includes("rate") || lower.includes("price")) return KNOWLEDGE_BASE.commission;
  if (lower.includes("boost") || lower.includes("trend") || lower.includes("promote")) return KNOWLEDGE_BASE.boost;
  if (lower.includes("room") || lower.includes("pg") || lower.includes("rent") || lower.includes("hostel")) return KNOWLEDGE_BASE.room;
  if (lower.includes("luxury") || lower.includes("mansion") || lower.includes("palace") || lower.includes("estate") || lower.includes("billionaire")) return KNOWLEDGE_BASE.luxury;
  if (lower.includes("land") || lower.includes("plot") || lower.includes("field") || lower.includes("acre")) return KNOWLEDGE_BASE.land;

  return {
    reply: `Welcome to GlobalEstate! I'm your AI property assistant. I can help you with:\n\n• **Finding properties** — rooms, land, or luxury estates\n• **Listing your property** — step-by-step guidance\n• **Commission & fees** — transparent pricing breakdown\n• **Trending Boost** — get maximum visibility\n• **Booking & contact** — connect with owners directly\n\nWhat would you like to know?`,
    suggestions: ["How to list a property?", "Check commission rates", "Find rooms near me"],
  };
}

// POST /api/chat/message
router.post("/message", async (req, res) => {
  try {
    const { message } = req.body;
    const response = getSmartReply(message || "");
    return res.json(response);
  } catch (err) {
    logger.error({ err }, "Chat error");
    return res.status(500).json({ error: "Chat failed" });
  }
});

export default router;
