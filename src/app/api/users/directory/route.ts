import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const users = await prisma.user.findMany({
    where: {
      id: { not: session.userId },
      role: { in: ["USER", "PROFESSIONAL"] },
    },
    select: {
      id: true,
      fullName: true,
      role: true,
      city: true,
      professional: {
        select: { professionalType: true },
      },
    },
    orderBy: { fullName: "asc" },
  });

  return NextResponse.json({ users });
}
