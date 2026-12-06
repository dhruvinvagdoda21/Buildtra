import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      city: true,
      area: true,
      pincode: true,
      propertyType: true,
      approximateBudget: true,
      emailVerified: true,
      professional: {
        select: {
          id: true,
          professionalType: true,
          verificationStatus: true,
          averageRating: true,
        },
      },
    },
  });

  return NextResponse.json({ user });
}
