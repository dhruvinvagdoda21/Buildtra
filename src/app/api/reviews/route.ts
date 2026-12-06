import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const reviewSchema = z.object({
  professionalId: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(2).max(500),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please provide a 1-5 rating and a comment." }, { status: 400 });
  }

  const review = await prisma.review.create({
    data: {
      userId: session.userId,
      professionalId: parsed.data.professionalId,
      rating: parsed.data.rating,
      comment: parsed.data.comment.trim(),
    },
  });

  const stats = await prisma.review.aggregate({
    where: { professionalId: parsed.data.professionalId },
    _avg: { rating: true },
    _count: { rating: true },
  });

  await prisma.professional.update({
    where: { id: parsed.data.professionalId },
    data: {
      averageRating: Number((stats._avg.rating || parsed.data.rating).toFixed(1)),
      totalReviews: stats._count.rating,
    },
  });

  return NextResponse.json({ review }, { status: 201 });
}
