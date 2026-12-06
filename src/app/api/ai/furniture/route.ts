import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  roomType: z.string().min(2),
  roomLengthFt: z.number().positive(),
  roomWidthFt: z.number().positive(),
  style: z.string().optional(),
  budget: z.number().positive().optional(),
  category: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid room dimensions." }, { status: 400 });
  }

  const { roomLengthFt, roomWidthFt, style, budget, category } = parsed.data;
  const clearanceFt = 2.5; // Minimum walking/door clearance
  const maxItemLength = Math.max(0, roomLengthFt - clearanceFt);
  const maxItemWidth = Math.max(0, roomWidthFt - clearanceFt);

  const allFurniture = await prisma.furniture.findMany({
    where: {
      ...(category && category !== "All" ? { category } : {}),
      ...(style && style !== "All" ? { style } : {}),
      ...(budget ? { estimatedPrice: { lte: budget } } : {}),
    },
  });

  // Filter out furniture that cannot physically fit with clearance
  const fitting = allFurniture
    .filter((f) => f.lengthFt <= maxItemLength && f.widthFt <= maxItemWidth)
    .map((f) => ({
      ...f,
      fitReason: `Fits ${roomLengthFt}ft × ${roomWidthFt}ft room with at least ${clearanceFt}ft movement clearance.`,
    }));

  return NextResponse.json({
    recommendations: fitting,
    roomAreaSqFt: Math.round(roomLengthFt * roomWidthFt),
    clearanceAppliedFt: clearanceFt,
  });
}
