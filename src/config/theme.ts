/**
 * The two themes: night (the default, the Lanterna's own) and day. The
 * choice is kept in localStorage and set on <html data-theme> before the
 * page paints, by the script below, so the page never flashes the wrong one.
 */
export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "theme";

/** The browser chrome's colour (meta theme-color) in each theme. */
export const THEME_COLORS: Record<Theme, string> = {
  dark: "#0a1430",
  light: "#f4f7fb",
};

/** Runs in <head> before the body: applies a remembered day theme. */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY
)});if(t!=="light"&&t!=="dark")return;var d=document.documentElement;d.setAttribute("data-theme",t);d.style.colorScheme=t}catch(e){}})();`;
