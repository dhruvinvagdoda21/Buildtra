import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createBookingSchema = z.object({
  professionalId: z.string(),
  projectId: z.string().optional(),
  service: z.string().min(2),
  description: z.string().min(5),
  preferredDate: z.string(),
  preferredTime: z.string(),
  budget: z.number().positive().optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (session.role === "PROFESSIONAL") {
    const pro = await prisma.professional.findUnique({ where: { userId: session.userId } });
    if (!pro) return NextResponse.json({ bookings: [] });
    const bookings = await prisma.booking.findMany({
      where: { professionalId: pro.id },
      include: {
        user: { select: { id: true, fullName: true, city: true, area: true } },
        project: { select: { id: true, name: true, propertyType: true, plotAreaSqFt: true, builtUpAreaSqFt: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ bookings });
  }

  const bookings = await prisma.booking.findMany({
    where: { userId: session.userId },
    include: {
      professional: {
        include: { user: { select: { fullName: true } } },
      },
      project: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ bookings });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = createBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid booking details." }, { status: 400 });
  }

  const booking = await prisma.booking.create({
    data: {
      userId: session.userId,
      professionalId: parsed.data.professionalId,
      projectId: parsed.data.projectId || null,
      service: parsed.data.service,
      description: parsed.data.description,
      preferredDate: new Date(parsed.data.preferredDate),
      preferredTime: parsed.data.preferredTime,
      budget: parsed.data.budget,
    },
  });

  return NextResponse.json({ booking }, { status: 201 });
}
