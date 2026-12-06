import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  projectId: z.string().optional(),
  roomType: z.string().min(2),
  roomLengthFt: z.number().positive(),
  roomWidthFt: z.number().positive(),
  budget: z.number().positive(),
  style: z.enum(["Modern", "Minimalist", "Luxury", "Traditional", "Scandinavian", "Industrial", "Contemporary"]),
  lighting: z.string().default("Natural + Warm LED"),
  existingFurniture: z.string().optional(),
  preferredColours: z.string().optional(),
});

const STYLE_PALETTES: Record<string, { primary: string; secondary: string; accent: string; ceiling: string; materials: string }> = {
  Modern: { primary: "#F5F5F4", secondary: "#44403C", accent: "#B45309", ceiling: "#FFFFFF", materials: "Engineered oak, matte black steel, linen" },
  Minimalist: { primary: "#FAFAF9", secondary: "#D6D3D1", accent: "#292524", ceiling: "#FFFFFF", materials: "Microcement, pale ash, brushed nickel" },
  Luxury: { primary: "#F5F0EB", secondary: "#1C1917", accent: "#C29B61", ceiling: "#FAF8F5", materials: "Honed marble, walnut veneer, brushed brass" },
  Traditional: { primary: "#FDFBF7", secondary: "#78350F", accent: "#991B1B", ceiling: "#FFFDF9", materials: "Teak wood, woven cotton, antique bronze" },
  Scandinavian: { primary: "#FFFFFF", secondary: "#E7E5E4", accent: "#64748B", ceiling: "#FFFFFF", materials: "Birch, bouclé fabric, ceramic" },
  Industrial: { primary: "#E5E5E5", secondary: "#262626", accent: "#B45309", ceiling: "#D4D4D4", materials: "Exposed brick, blackened steel, distressed leather" },
  Contemporary: { primary: "#F8FAFC", secondary: "#334155", accent: "#0F766E", ceiling: "#FFFFFF", materials: "Terrazzo, fluted glass, matte lacquer" },
};

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid interior design parameters." }, { status: 400 });
  }

  const d = parsed.data;
  const palette = STYLE_PALETTES[d.style] || STYLE_PALETTES.Modern;
  const area = Math.round(d.roomLengthFt * d.roomWidthFt);

  const concept = `${d.style} ${d.roomType} (${area} sq ft) designed around ${d.lighting.toLowerCase()} with balanced circulation and ${palette.materials.toLowerCase()}.`;
  const layoutNotes = `Maintain at least 2.5–3 ft primary walkway clearance across the ${d.roomLengthFt}ft × ${d.roomWidthFt}ft footprint. Anchor seating or main focal piece opposite the primary light source.`;
  const lightingNotes = `Layer ambient (3000K recessed), task (pendant/desk), and accent lighting to complement ${d.lighting}.`;

  let savedDesign = null;
  if (d.projectId) {
    const project = await prisma.project.findFirst({ where: { id: d.projectId, userId: session.userId } });
    if (project) {
      savedDesign = await prisma.design.create({
        data: {
          projectId: project.id,
          roomType: d.roomType,
          style: d.style,
          concept,
          layoutNotes,
          colourPalette: palette,
          lightingNotes,
          materialsNotes: palette.materials,
          estimatedBudget: d.budget,
          imageUrl: null, // Never pretend an AI image was generated if image generation is not configured
        },
      });
    }
  }

  return NextResponse.json({
    design: savedDesign || {
      roomType: d.roomType,
      style: d.style,
      concept,
      layoutNotes,
      colourPalette: palette,
      lightingNotes,
      materialsNotes: palette.materials,
      estimatedBudget: d.budget,
      imageUrl: null,
    },
    imageGenerationAvailable: Boolean(process.env.AI_API_KEY),
  });
}
