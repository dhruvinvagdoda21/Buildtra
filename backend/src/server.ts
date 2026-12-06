import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { PrismaClient, Role, ProfessionalType, VerificationStatus } from "@prisma/client";

const app = express();
const prisma = new PrismaClient();
const PORT = Number(process.env.PORT) || 4000;
const FRONTEND_URL = process.env.CORS_ORIGIN || process.env.FRONTEND_URL || "http://localhost:3000";
const isProd = process.env.NODE_ENV === "production";
const cookieOpts = {
  httpOnly: true,
  sameSite: (isProd ? "none" : "lax") as "none" | "lax",
  secure: isProd,
  maxAge: 365 * 86400 * 1000,
};
const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "buildtra-dev-secret-key-change-in-production-32chars"
);

app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

async function getAuthUser(req: express.Request) {
  const token = req.cookies?.buildtra_session;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return {
      userId: String(payload.userId),
      email: String(payload.email),
      role: payload.role as Role,
      fullName: String(payload.fullName),
    };
  } catch {
    return null;
  }
}

app.get("/", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "BUILDTRA Backend API",
    health: "/api/health",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.post("/api/auth/signup", async (req, res) => {
  try {
    const { fullName, email, phone, password, accountType, city, area, pincode, professionalType, qualification, experienceYears, specialization, licenseInfo } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ error: "Missing required fields." });
    }
    const existing = await prisma.user.findUnique({ where: { email: String(email).toLowerCase() } });
    if (existing) return res.status(409).json({ error: "Email already exists." });

    const passwordHash = await bcrypt.hash(password, 12);
    const role: Role = accountType === "PROFESSIONAL" ? Role.PROFESSIONAL : Role.USER;

    const user = await prisma.user.create({
      data: { fullName, email: String(email).toLowerCase(), phone, passwordHash, role, city, area, pincode },
    });

    if (role === Role.PROFESSIONAL) {
      await prisma.professional.create({
        data: {
          userId: user.id,
          professionalType: (professionalType as ProfessionalType) || ProfessionalType.BOTH,
          qualification: qualification || "Not specified",
          experienceYears: Number(experienceYears) || 1,
          specialization: specialization || "Architecture & Interior Design",
          licenseInfo,
          verificationStatus: VerificationStatus.PENDING,
        },
      });
    }

    const token = await new SignJWT({ userId: user.id, email: user.email, role: user.role, fullName: user.fullName })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("365d")
      .sign(SECRET);

    res.cookie("buildtra_session", token, cookieOpts);
    res.status(201).json({ user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Signup failed." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email: String(email || "").toLowerCase() } });
  if (!user || !(await bcrypt.compare(String(password || ""), user.passwordHash))) {
    return res.status(401).json({ error: "Invalid email or password." });
  }
  const token = await new SignJWT({ userId: user.id, email: user.email, role: user.role, fullName: user.fullName })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(SECRET);
  res.cookie("buildtra_session", token, { httpOnly: true, sameSite: "lax", maxAge: 7 * 86400 * 1000 });
  res.json({ user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role } });
});

app.post("/api/auth/logout", (_req, res) => {
  res.clearCookie("buildtra_session");
  res.json({ success: true });
});

app.get("/api/projects", async (req, res) => {
  const session = await getAuthUser(req);
  if (!session) return res.status(401).json({ error: "Unauthorized" });
  const projects = await prisma.project.findMany({ where: { userId: session.userId }, orderBy: { updatedAt: "desc" } });
  res.json({ projects });
});

app.get("/api/professionals", async (req, res) => {
  const city = typeof req.query.city === "string" ? req.query.city.trim() : "";
  const professionals = await prisma.professional.findMany({
    where: {
      verificationStatus: VerificationStatus.VERIFIED,
      ...(city ? { locations: { some: { city: { contains: city } } } } : {}),
    },
    include: { user: { select: { id: true, fullName: true, city: true, area: true } }, locations: true, services: true },
  });
  res.json({ professionals });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`BUILDTRA backend running on http://0.0.0.0:${PORT}`);
});
