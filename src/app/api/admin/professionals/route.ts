import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { VerificationStatus } from "@prisma/client";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const professionals = await prisma.professional.findMany({
    include: {
      user: { select: { fullName: true, email: true, city: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ professionals });
}

const patchSchema = z.object({
  professionalId: z.string(),
  status: z.enum(["PENDING", "VERIFIED", "REJECTED", "SUSPENDED"]),
  notes: z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const updated = await prisma.professional.update({
    where: { id: parsed.data.professionalId },
    data: {
      verificationStatus: parsed.data.status as VerificationStatus,
      verificationNotes: parsed.data.notes,
      verifiedAt: parsed.data.status === "VERIFIED" ? new Date() : null,
    },
  });

  await prisma.adminAuditLog.create({
    data: {
      adminId: session.userId,
      action: `PROFESSIONAL_${parsed.data.status}`,
      entity: "Professional",
      entityId: updated.id,
      details: { notes: parsed.data.notes },
    },
  });

  return NextResponse.json({ professional: updated });
}
