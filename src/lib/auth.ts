import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "creova_session";
export const SESSION_DURATION = 60 * 60 * 24 * 7;

// Compare credentials securely.
function secureCompare(a: string, b: string): boolean {
  const first = Buffer.from(a);
  const second = Buffer.from(b);

  if (first.length !== second.length) {
    return false;
  }

  return timingSafeEqual(first, second);
}

// Validate reviewer credentials.
export function validateCredentials(
  username: string,
  password: string
): boolean {
  const expectedUsername = process.env.AUTH_USERNAME;
  const expectedPassword = process.env.AUTH_PASSWORD;

  if (!expectedUsername || !expectedPassword) {
    return false;
  }

  const usernameValid = secureCompare(username, expectedUsername);
  const passwordValid = secureCompare(password, expectedPassword);

  return usernameValid && passwordValid;
}

// Retrieve the server-side signing secret.
function getSecret(): string {
  const secret = process.env.AUTH_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET is missing or too short.");
  }

  return secret;
}

// Generate a signed session token.
export function createSession(): string {
  const expiresAt = Date.now() + SESSION_DURATION * 1000;

  const payload = Buffer.from(
    JSON.stringify({ expiresAt })
  ).toString("base64url");

  const signature = createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

// Verify session signature and expiration.
export function verifySession(token?: string): boolean {
  if (!token) return false;

  try {
    const parts = token.split(".");

    if (parts.length !== 2) return false;

    const [payload, signature] = parts;

    const expectedSignature = createHmac("sha256", getSecret())
      .update(payload)
      .digest("base64url");

    if (!secureCompare(signature, expectedSignature)) {
      return false;
    }

    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );

    return (
      typeof session.expiresAt === "number" &&
      Number.isFinite(session.expiresAt) &&
      session.expiresAt > Date.now()
    );
  } catch {
    return false;
  }
}