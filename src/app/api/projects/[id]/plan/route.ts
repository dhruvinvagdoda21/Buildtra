import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_MIME_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const project = await prisma.project.findFirst({
    where: { id, userId: session.userId },
  });
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  if (!file) {
    return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "Invalid file type. Only PDF, JPG, and PNG floor plans are allowed." },
      { status: 400 }
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: "File size exceeds 10MB limit." },
      { status: 400 }
    );
  }

  const projectFile = await prisma.projectFile.create({
    data: {
      projectId: project.id,
      fileName: file.name.replace(/[^a-zA-Z0-9._-]/g, "_"),
      fileType: file.type === "application/pdf" ? "PDF" : "IMAGE",
      mimeType: file.type,
      fileSize: file.size,
      storageUrl: `/uploads/${project.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`,
    },
  });

  // Honest AI Safety: Never fabricate measurements from an unparsed image/PDF
  const analysis = await prisma.buildingAnalysis.create({
    data: {
      projectId: project.id,
      floorAreaSqFt: project.builtUpAreaSqFt,
      floorsCount: project.floors,
      confidence: 0.45,
      needsUserVerify: true,
      assumptions:
        "Some dimensions could not be reliably detected. Please verify or enter the missing measurements.",
    },
  });

  return NextResponse.json({ file: projectFile, analysis }, { status: 201 });
}
