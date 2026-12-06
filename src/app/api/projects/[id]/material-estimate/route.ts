import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const project = await prisma.project.findFirst({
    where: { id, userId: session.userId },
  });
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  // Fetch admin-managed materials & prices from PostgreSQL
  const materials = await prisma.material.findMany({
    include: { prices: { where: { region: "Default" }, take: 1 } },
  });

  const area = project.builtUpAreaSqFt;
  const floors = project.floors;

  // Standard preliminary thumb-rule ratios per sq ft of built-up area
  const ratios: Record<string, number> = {
    "Cement (OPC 53 Grade)": 0.42, // bags per sq ft
    "River Sand": 0.052, // m3 per sq ft
    "TMT Steel Rebar": 4.0, // kg per sq ft
    "Clay Bricks / AAC Blocks": 8.5, // pieces per sq ft
    "Porcelain Floor Tiles": 1.05, // sq ft per sq ft
    "Interior Emulsion Paint": 0.18, // liters per sq ft
    "Coarse Aggregate (20mm)": 0.038, // m3 per sq ft
  };

  const items = materials.map((m) => {
    const baseRatio = ratios[m.name] ?? 0.5;
    const rawQty = area * baseRatio * (1 + (floors - 1) * 0.08);
    const qtyWithWastage = Math.ceil(rawQty * (1 + m.wastagePct / 100));
    const unitPrice = m.prices[0]?.unitPrice ?? 10;
    const estimatedCost = Math.round(qtyWithWastage * unitPrice);

    return {
      material: m.name,
      category: m.category,
      quantity: qtyWithWastage,
      unit: m.unit,
      unitPrice,
      wastagePct: m.wastagePct,
      estimatedCost,
    };
  });

  const totalCost = items.reduce((acc, item) => acc + item.estimatedCost, 0);
  const assumptions = `Based on ${area} sq ft built-up area across ${floors} floor(s), including material-specific wastage allowances (3%–8%).`;

  const estimate = await prisma.materialEstimate.create({
    data: {
      projectId: project.id,
      items,
      totalCost,
      assumptions,
    },
  });

  return NextResponse.json({ estimate }, { status: 201 });
}
