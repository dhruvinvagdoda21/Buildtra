import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createProjectSchema = z.object({
  name: z.string().min(2).max(120),
  propertyType: z.string().min(2),
  plotAreaSqFt: z.number().positive(),
  builtUpAreaSqFt: z.number().positive(),
  floors: z.number().int().min(1).max(50).default(1),
  bedrooms: z.number().int().min(0).max(50).default(2),
  bathrooms: z.number().int().min(0).max(50).default(2),
  city: z.string().min(2),
  area: z.string().optional(),
  pincode: z.string().optional(),
  budget: z.number().positive().optional(),
  constructionStage: z.string().default("Planning"),
  preferredStyle: z.string().default("Modern"),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const projects = await prisma.project.findMany({
    where: { userId: session.userId },
    include: {
      materialEstimates: { orderBy: { createdAt: "desc" }, take: 1 },
      _count: { select: { designs: true, files: true, bookings: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ projects });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid project data" }, { status: 400 });
  }

  const project = await prisma.project.create({
    data: {
      ...parsed.data,
      userId: session.userId,
    },
  });

  return NextResponse.json({ project }, { status: 201 });
}
