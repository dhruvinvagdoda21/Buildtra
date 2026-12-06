import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { VerificationStatus, ProfessionalType } from "@prisma/client";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city")?.trim();
  const type = searchParams.get("type") as ProfessionalType | null;
  const service = searchParams.get("service")?.trim();

  const professionals = await prisma.professional.findMany({
    where: {
      verificationStatus: VerificationStatus.VERIFIED,
      ...(type ? { professionalType: type } : {}),
      ...(city
        ? {
            locations: {
              some: {
                city: { contains: city },
              },
            },
          }
        : {}),
      ...(service
        ? {
            services: {
              some: {
                serviceName: { contains: service },
              },
            },
          }
        : {}),
    },
    include: {
      user: { select: { id: true, fullName: true, phone: true, email: true, city: true, area: true } },
      locations: { select: { city: true, area: true, serviceRadius: true } },
      services: { select: { category: true, serviceName: true, basePrice: true } },
    },
    orderBy: [{ averageRating: "desc" }, { experienceYears: "desc" }],
  });

  return NextResponse.json({ professionals });
}
