import jwt from "jsonwebtoken";

export const COOKIE_NAME = "token";
export const TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7 days, in seconds

export type AuthPayload = {
  id: string;
  username: string;
};

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Please define JWT_SECRET in .env.local");
  }
  return secret;
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, getSecret(), { expiresIn: TOKEN_MAX_AGE });
}

export function verifyToken(token: string): AuthPayload | null {
  const secret = getSecret();
  try {
    const decoded = jwt.verify(token, secret);
    if (typeof decoded === "string") return null;
    return { id: decoded.id, username: decoded.username };
  } catch {
    return null;
  }
}