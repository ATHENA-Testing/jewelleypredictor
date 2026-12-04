export function nativeAuthRoute(url: string): "/auth/callback" | "/reset-password" | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "metalpredict:" || parsed.hostname !== "auth") return null;
    if (parsed.pathname === "/callback") return "/auth/callback";
    if (parsed.pathname === "/reset-password") return "/reset-password";
    return null;
  } catch { return null; }
}
