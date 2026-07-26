import { SignJWT, jwtVerify } from "jose";

const getSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET environment variable is strictly required in production");
    }
    console.warn("WARNING: Using fallback JWT_SECRET for development.");
    return "fallback-secret-change-in-production-minimum-32-chars";
  }
  return secret;
};

const JWT_SECRET = new TextEncoder().encode(getSecret());
const JWT_EXPIRY = process.env.JWT_EXPIRY || "72h";

export interface AdminJWTPayload {
  sub: "admin";
  iat: number;
  exp: number;
}

/**
 * Sign a JWT token for admin session.
 */
export async function signAdminToken(): Promise<string> {
  return await new SignJWT({ sub: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRY)
    .sign(JWT_SECRET);
}

/**
 * Verify a JWT token. Returns payload if valid, null if invalid/expired.
 */
export async function verifyAdminToken(token: string): Promise<AdminJWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    if (payload.sub !== "admin") return null;
    return payload as AdminJWTPayload;
  } catch {
    return null;
  }
}

export const ADMIN_COOKIE_NAME = "admin_token";
export const ADMIN_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 72 * 60 * 60, // 72 hours in seconds
};
