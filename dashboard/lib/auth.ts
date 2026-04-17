/** JWT from /api/v1/auth/* — stored client-side (add secure httpOnly cookies + HTTPS in production). */

export const PI_ACCESS_TOKEN_KEY = "pi_access_token";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(PI_ACCESS_TOKEN_KEY);
}

export function setAccessToken(token: string): void {
  localStorage.setItem(PI_ACCESS_TOKEN_KEY, token);
}

export function clearAccessToken(): void {
  localStorage.removeItem(PI_ACCESS_TOKEN_KEY);
}

export function authHeaderRecord(): Record<string, string> {
  const t = getAccessToken();
  if (!t) return {};
  return { Authorization: `Bearer ${t}` };
}
