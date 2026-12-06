import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie, getDashboardPathForRole } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { Role, ProfessionalType, VerificationStatus } from "@prisma/client";

const signupSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(7).max(20).optional(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain an uppercase letter")
    .regex(/[0-9]/, "Password must contain a number"),
  accountType: z.enum(["USER", "PROFESSIONAL"]).default("USER"),
  // Optional user property fields
  city: z.string().optional(),
  area: z.string().optional(),
  pincode: z.string().optional(),
  propertyType: z.string().optional(),
  approximateBudget: z.number().optional(),
  // Professional fields (when accountType === "PROFESSIONAL")
  professionalType: z.enum(["ARCHITECT", "INTERIOR_DESIGNER", "BOTH"]).optional(),
  qualification: z.string().optional(),
  experienceYears: z.number().int().min(0).max(70).optional(),
  specialization: z.string().optional(),
  pricingInfo: z.string().optional(),
  licenseInfo: z.string().optional(),
  serviceRadius: z.number().int().min(1).max(500).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rl = checkRateLimit(`signup:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many signup attempts. Please try again later." }, { status: 429 });
    }

    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const passwordHash = await hashPassword(data.password);
    // Security: Admin accounts can NEVER be self-created
    const role: Role = data.accountType === "PROFESSIONAL" ? Role.PROFESSIONAL : Role.USER;

    const user = await prisma.user.create({
      data: {
        fullName: data.fullName.trim(),
        email: data.email.toLowerCase().trim(),
        phone: data.phone,
        passwordHash,
        role,
        city: data.city,
        area: data.area,
        pincode: data.pincode,
        propertyType: data.propertyType,
        approximateBudget: data.approximateBudget,
      },
    });

    if (role === Role.PROFESSIONAL) {
      await prisma.professional.create({
        data: {
          userId: user.id,
          professionalType: (data.professionalType as ProfessionalType) || ProfessionalType.BOTH,
          qualification: data.qualification || "Not specified",
          experienceYears: data.experienceYears ?? 1,
          specialization: data.specialization || "Architecture & Interior Design",
          pricingInfo: data.pricingInfo,
          licenseInfo: data.licenseInfo,
          verificationStatus: VerificationStatus.VERIFIED,
          locations:
            data.city && data.area
              ? {
                  create: {
                    city: data.city,
                    area: data.area,
                    pincode: data.pincode,
                    serviceRadius: data.serviceRadius ?? 25,
                  },
                }
              : undefined,
        },
      });
    }

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    });

    return NextResponse.json(
      {
        user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role },
        redirectTo: getDashboardPathForRole(user.role),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Unable to create account. Please try again." }, { status: 500 });
  }
}
