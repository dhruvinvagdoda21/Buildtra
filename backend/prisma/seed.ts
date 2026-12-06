import { PrismaClient, Role, ProfessionalType, VerificationStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Buildtra development database...");

  // 1. Seed Admin (never publicly self-created)
  const adminPasswordHash = await bcrypt.hash("Admin@Buildtra2026!", 12);
  await prisma.user.upsert({
    where: { email: "admin@buildtra.com" },
    update: {},
    create: {
      fullName: "Platform Administrator",
      email: "admin@buildtra.com",
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      emailVerified: true,
      isDemo: true,
    },
  });

  // 2. Seed Demo Homeowner User
  const userPasswordHash = await bcrypt.hash("User@Buildtra2026!", 12);
  const demoUser = await prisma.user.upsert({
    where: { email: "homeowner@buildtra.com" },
    update: {},
    create: {
      fullName: "Aarav Mehta",
      email: "homeowner@buildtra.com",
      phone: "+1-555-0101",
      passwordHash: userPasswordHash,
      role: Role.USER,
      emailVerified: true,
      city: "Austin",
      area: "Downtown",
      pincode: "78701",
      propertyType: "Residential Villa",
      approximateBudget: 250000,
      isDemo: true,
    },
  });

  // 3. Seed Demo Verified Professionals (Combined Architect & Designer role)
  const proPasswordHash = await bcrypt.hash("Pro@Buildtra2026!", 12);

  const pro1User = await prisma.user.upsert({
    where: { email: "elena.vance@buildtra.com" },
    update: {},
    create: {
      fullName: "Elena Vance (Demo)",
      email: "elena.vance@buildtra.com",
      phone: "+1-555-0201",
      passwordHash: proPasswordHash,
      role: Role.PROFESSIONAL,
      emailVerified: true,
      city: "Austin",
      area: "Westlake",
      pincode: "78746",
      isDemo: true,
    },
  });

  await prisma.professional.upsert({
    where: { userId: pro1User.id },
    update: {},
    create: {
      userId: pro1User.id,
      professionalType: ProfessionalType.BOTH,
      qualification: "M.Arch, LEED AP",
      experienceYears: 11,
      specialization: "Modern Residential & Minimalist Interiors",
      bio: "Demo verified architect and interior designer specializing in sustainable residential homes and warm minimalist interiors.",
      pricingInfo: "$150/hr consultation • Full-home packages from $4,500",
      availability: "Available",
      licenseInfo: "Demo-TX-ARCH-4821",
      verificationStatus: VerificationStatus.VERIFIED,
      verifiedAt: new Date(),
      averageRating: 4.9,
      totalReviews: 24,
      isDemo: true,
      locations: {
        create: {
          city: "Austin",
          area: "Westlake",
          pincode: "78746",
          serviceRadius: 35,
          approxLat: 30.289,
          approxLng: -97.805,
        },
      },
      services: {
        create: [
          { category: "Architecture", serviceName: "Floor planning", basePrice: 1200 },
          { category: "Architecture", serviceName: "Building planning", basePrice: 2800 },
          { category: "Interior", serviceName: "Full-home design", basePrice: 4500 },
          { category: "Interior", serviceName: "Colour consultation", basePrice: 350 },
        ],
      },
    },
  });

  const pro2User = await prisma.user.upsert({
    where: { email: "marcus.chen@buildtra.com" },
    update: {},
    create: {
      fullName: "Marcus Chen (Demo)",
      email: "marcus.chen@buildtra.com",
      phone: "+1-555-0202",
      passwordHash: proPasswordHash,
      role: Role.PROFESSIONAL,
      emailVerified: true,
      city: "Austin",
      area: "Zilker",
      pincode: "78704",
      isDemo: true,
    },
  });

  await prisma.professional.upsert({
    where: { userId: pro2User.id },
    update: {},
    create: {
      userId: pro2User.id,
      professionalType: ProfessionalType.INTERIOR_DESIGNER,
      qualification: "B.F.A. Interior Architecture, NCIDQ",
      experienceYears: 8,
      specialization: "Scandinavian & Contemporary Living Spaces",
      bio: "Demo verified interior designer focused on space-efficient furniture planning and natural lighting.",
      pricingInfo: "$125/hr • Room design from $950",
      availability: "Available",
      licenseInfo: "Demo-NCIDQ-9910",
      verificationStatus: VerificationStatus.VERIFIED,
      verifiedAt: new Date(),
      averageRating: 4.8,
      totalReviews: 17,
      isDemo: true,
      locations: {
        create: {
          city: "Austin",
          area: "Zilker",
          pincode: "78704",
          serviceRadius: 25,
          approxLat: 30.256,
          approxLng: -97.768,
        },
      },
      services: {
        create: [
          { category: "Interior", serviceName: "Living room design", basePrice: 950 },
          { category: "Interior", serviceName: "Furniture planning", basePrice: 600 },
          { category: "Interior", serviceName: "3D visualization", basePrice: 800 },
        ],
      },
    },
  });

  // 4. Seed Materials & Material Prices (Admin-editable)
  const materialsData = [
    { name: "Cement (OPC 53 Grade)", category: "Structural", unit: "bags", wastagePct: 3, price: 8.5 },
    { name: "River Sand", category: "Structural", unit: "m³", wastagePct: 7, price: 42.0 },
    { name: "TMT Steel Rebar", category: "Structural", unit: "kg", wastagePct: 5, price: 0.95 },
    { name: "Clay Bricks / AAC Blocks", category: "Masonry", unit: "pieces", wastagePct: 6, price: 0.45 },
    { name: "Porcelain Floor Tiles", category: "Flooring", unit: "sq ft", wastagePct: 8, price: 4.2 },
    { name: "Interior Emulsion Paint", category: "Finishing", unit: "liters", wastagePct: 5, price: 11.0 },
    { name: "Coarse Aggregate (20mm)", category: "Structural", unit: "m³", wastagePct: 5, price: 38.0 },
  ];

  for (const m of materialsData) {
    const mat = await prisma.material.upsert({
      where: { name: m.name },
      update: {},
      create: {
        name: m.name,
        category: m.category,
        unit: m.unit,
        wastagePct: m.wastagePct,
      },
    });
    const existingPrice = await prisma.materialPrice.findFirst({
      where: { materialId: mat.id, region: "Default" },
    });
    if (!existingPrice) {
      await prisma.materialPrice.create({
        data: {
          materialId: mat.id,
          region: "Default",
          unitPrice: m.price,
          currency: "USD",
        },
      });
    }
  }

  // 5. Seed Furniture Catalog
  const furnitureCount = await prisma.furniture.count();
  if (furnitureCount === 0) {
    await prisma.furniture.createMany({
      data: [
        {
          name: "Nordic Linen 3-Seater Sofa",
          category: "Sofa",
          lengthFt: 7.2,
          widthFt: 3.1,
          heightFt: 2.8,
          style: "Scandinavian",
          colour: "Warm Oat",
          estimatedPrice: 1290,
          description: "Low-profile linen sofa with solid oak legs.",
        },
        {
          name: "Architectural Low Coffee Table",
          category: "Coffee table",
          lengthFt: 4.0,
          widthFt: 2.2,
          heightFt: 1.3,
          style: "Minimalist",
          colour: "Smoked Walnut",
          estimatedPrice: 480,
          description: "Clean-lined walnut table with recessed plinth.",
        },
        {
          name: "Atrium King Platform Bed",
          category: "Bed",
          lengthFt: 7.0,
          widthFt: 6.5,
          heightFt: 3.4,
          style: "Modern",
          colour: "Charcoal & Oak",
          estimatedPrice: 1650,
          description: "Upholstered headboard with floating timber frame.",
        },
        {
          name: "Linear 6-Seat Dining Table",
          category: "Dining table",
          lengthFt: 6.5,
          widthFt: 3.3,
          heightFt: 2.5,
          style: "Contemporary",
          colour: "Natural Ash",
          estimatedPrice: 1420,
          description: "Solid ash dining table with chamfered edges.",
        },
        {
          name: "Floating Media Console",
          category: "TV unit",
          lengthFt: 6.0,
          widthFt: 1.5,
          heightFt: 1.8,
          style: "Minimalist",
          colour: "Matte White & Oak",
          estimatedPrice: 720,
          description: "Wall-mounted media unit with concealed cable routing.",
        },
        {
          name: "Modular 3-Door Wardrobe",
          category: "Wardrobe",
          lengthFt: 6.0,
          widthFt: 2.0,
          heightFt: 7.0,
          style: "Modern",
          colour: "Warm Grey",
          estimatedPrice: 1580,
          description: "Full-height wardrobe with soft-close matte panels.",
        },
        {
          name: "Studio Architect Desk",
          category: "Study table",
          lengthFt: 4.5,
          widthFt: 2.2,
          heightFt: 2.5,
          style: "Industrial",
          colour: "Matte Black & Teak",
          estimatedPrice: 540,
          description: "Steel frame desk with solid teak top.",
        },
        {
          name: "Sculpted Accent Lounge Chair",
          category: "Chairs",
          lengthFt: 2.5,
          widthFt: 2.6,
          heightFt: 2.7,
          style: "Luxury",
          colour: "Cognac Leather",
          estimatedPrice: 690,
          description: "Ergonomic lounge chair with brushed brass accents.",
        },
        {
          name: "Vertical Architectural Shelving",
          category: "Storage",
          lengthFt: 3.5,
          widthFt: 1.2,
          heightFt: 6.5,
          style: "Contemporary",
          colour: "Matte Black",
          estimatedPrice: 460,
          description: "Open-grid shelving for books and decor.",
        },
      ],
    });
  }

  // 6. Seed Sample Project for Demo User
  const existingProj = await prisma.project.findFirst({ where: { userId: demoUser.id } });
  if (!existingProj) {
    await prisma.project.create({
      data: {
        userId: demoUser.id,
        name: "Oakridge Residence (Demo)",
        propertyType: "Residential Villa",
        plotAreaSqFt: 2400,
        builtUpAreaSqFt: 1850,
        floors: 2,
        bedrooms: 3,
        bathrooms: 3,
        city: "Austin",
        area: "Downtown",
        pincode: "78701",
        budget: 250000,
        constructionStage: "Planning",
        preferredStyle: "Modern",
      },
    });
  }

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
