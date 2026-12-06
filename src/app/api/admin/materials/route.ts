import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const materials = await prisma.material.findMany({
    include: { prices: { where: { region: "Default" }, take: 1 } },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ materials });
}

const updatePriceSchema = z.object({
  materialId: z.string(),
  unitPrice: z.number().positive(),
});

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = updatePriceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid price" }, { status: 400 });
  }

  const existing = await prisma.materialPrice.findFirst({
    where: { materialId: parsed.data.materialId, region: "Default" },
  });

  if (existing) {
    await prisma.materialPrice.update({
      where: { id: existing.id },
      data: { unitPrice: parsed.data.unitPrice },
    });
  } else {
    await prisma.materialPrice.create({
      data: {
        materialId: parsed.data.materialId,
        region: "Default",
        unitPrice: parsed.data.unitPrice,
      },
    });
  }

  await prisma.adminAuditLog.create({
    data: {
      adminId: session.userId,
      action: "UPDATE_MATERIAL_PRICE",
      entity: "Material",
      entityId: parsed.data.materialId,
      details: { unitPrice: parsed.data.unitPrice },
    },
  });

  return NextResponse.json({ success: true });
}
