export const SESSION_COOKIE_NAME = "imessing_session";

function isLocalhost(headers: Headers): boolean {
  const host = headers.get("host") || "";
  return host.startsWith("localhost:") || host.startsWith("127.0.0.1:");
}

// Session cookie mirrors the JWT stored in localStorage. It exists purely so
// that <img>/<audio> tags (which cannot send a custom Authorization header)
// can still authenticate against the /uploads/* file-serving route. It is
// httpOnly so page JavaScript (and therefore any XSS) can never read it.
export function buildSessionCookie(headers: Headers, token: string): string {
  const localhost = isLocalhost(headers);
  const maxAge = 60 * 60 * 24 * 30; // 30 days, matches JWT expiry
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    `Max-Age=${maxAge}`,
    "HttpOnly",
    `SameSite=${localhost ? "Lax" : "Strict"}`,
  ];
  if (!localhost) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearSessionCookie(headers: Headers): string {
  const localhost = isLocalhost(headers);
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    "Max-Age=0",
    "HttpOnly",
    `SameSite=${localhost ? "Lax" : "Strict"}`,
  ];
  if (!localhost) parts.push("Secure");
  return parts.join("; ");
}

export function parseCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader
    .split(";")
    .map((p) => p.trim())
    .find((p) => p.startsWith(`${name}=`));
  if (!match) return null;
  return decodeURIComponent(match.slice(name.length + 1));
}
