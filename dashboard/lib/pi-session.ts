/** Client-only session flag for the demo auth flow (replace with real auth later). */
export const PI_SESSION_KEY = "pi_optout_signed_in";

export function setSignedIn(): void {
  try {
    sessionStorage.setItem(PI_SESSION_KEY, "1");
  } catch {
    // ignore
  }
}

export function clearSignedIn(): void {
  try {
    sessionStorage.removeItem(PI_SESSION_KEY);
  } catch {
    // ignore
  }
}

export function isSignedIn(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(PI_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}
