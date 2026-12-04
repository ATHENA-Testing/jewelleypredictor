import { Capacitor } from "@capacitor/core";
import { nativeAuthRoute } from "./nativeAuth";

export const isNative = () => Capacitor.isNativePlatform();

export async function enableNativeNotifications(userId: string): Promise<boolean> {
  if (!isNative()) return false;

  try {
    const { LocalNotifications } = await import("@capacitor/local-notifications");
    const permission = await LocalNotifications.requestPermissions();
    if (permission.display !== "granted") return false;

    // Local notification permission is not an FCM push-registration token.
    // Do not populate the push-token table with fabricated device identifiers.
    return true;
  } catch {
    return false;
  }
}

/**
 * Initialise native-only behaviour (status bar, splash screen, hardware back button).
 * Safe to call on the web — it no-ops there.
 */
export async function initNative() {
  if (!isNative()) return;

  try {
    const { StatusBar, Style } = await import("@capacitor/status-bar");
    await StatusBar.setStyle({ style: Style.Dark });
    if (Capacitor.getPlatform() === "android") {
      await StatusBar.setBackgroundColor({ color: "#7c3aed" });
    }
  } catch {
    /* status bar plugin unavailable */
  }

  try {
    const { SplashScreen } = await import("@capacitor/splash-screen");
    await SplashScreen.hide();
  } catch {
    /* splash plugin unavailable */
  }

  try {
    const { App } = await import("@capacitor/app");
    const handleUrl = async (url: string) => {
      const target = nativeAuthRoute(url);
      if (!target) return;
      const parsed = new URL(url);
      if (parsed.protocol !== "metalpredict:" || parsed.hostname !== "auth") return;
      if (!["/callback", "/reset-password"].includes(parsed.pathname)) return;
      const params = new URLSearchParams(parsed.hash.replace(/^#/, ""));
      const accessToken = params.get("access_token");
      const refreshToken = params.get("refresh_token");
      if (accessToken && refreshToken) {
        const { supabase } = await import("@/integrations/supabase/client");
        const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
        if (error) return;
      }
      const code = parsed.searchParams.get("code");
      if (code) {
        const { supabase } = await import("@/integrations/supabase/client");
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) return;
      }
      window.history.replaceState({}, "", target);
      window.dispatchEvent(new PopStateEvent("popstate"));
    };
    App.addListener("appUrlOpen", ({ url }) => { void handleUrl(url).catch(() => undefined); });
    const launchUrl = await App.getLaunchUrl();
    if (launchUrl?.url) await handleUrl(launchUrl.url);
    App.addListener("backButton", ({ canGoBack }) => {
      if (canGoBack) window.history.back();
      else App.exitApp();
    });
  } catch {
    /* app plugin unavailable */
  }
}
