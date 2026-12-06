import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";

const chatSchema = z.object({
  message: z.string().min(1).max(1000),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
  }

  const q = parsed.data.message.toLowerCase();

  let reply =
    "I can help with preliminary construction cost estimates (₹/sq ft), interior design concepts, material ratios, and market value guidance. What would you like to know?";

  if (q.includes("cost") || q.includes("price") || q.includes("budget") || q.includes("rate") || q.includes("sq ft")) {
    reply =
      "Preliminary Construction Cost (India, INR):\n• Standard finish: ₹1,600 – ₹1,900 / sq ft\n• Mid-range / Modern: ₹2,000 – ₹2,500 / sq ft\n• Luxury / Custom: ₹2,800 – ₹4,000+ / sq ft\n\nNote: These are preliminary estimates. Always verify with a qualified architect or civil engineer for your specific city and soil conditions.";
  } else if (q.includes("market") || q.includes("value") || q.includes("resale") || q.includes("roi")) {
    reply =
      "Market Value & ROI Guidance:\n• Well-planned 2–3 BHK homes with natural ventilation and modular kitchens typically command 10%–18% higher resale/rental value.\n• Investing in durable flooring, waterproofing, and energy-efficient lighting improves long-term property valuation.";
  } else if (q.includes("design") || q.includes("interior") || q.includes("colour") || q.includes("color") || q.includes("furniture")) {
    reply =
      "Interior & Architectural Design Tip:\n• Keep 2.5–3 ft walking clearance around major furniture.\n• Pair warm neutral walls (#F5F5F4) with natural wood and 3000K warm LED lighting for a spacious, timeless look.\n• Use the Interior Design & Colour Engine tabs in your dashboard for room-specific palettes.";
  } else if (q.includes("material") || q.includes("cement") || q.includes("steel") || q.includes("brick")) {
    reply =
      "Preliminary Material Thumb-Rules (per sq ft built-up):\n• Cement: ~0.42 bags\n• Steel: ~4.0 kg\n• River Sand: ~0.052 m³\n• Bricks/Blocks: ~8.5 pieces\n\nUse the Material Estimate tab in your dashboard to calculate exact project totals in ₹ INR.";
  }

  return NextResponse.json({ reply });
}
