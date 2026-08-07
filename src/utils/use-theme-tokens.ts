import { useCallback, useEffect, useState } from "react";

/**
 * Reads design tokens as resolved colour strings.
 *
 * Canvas-based libraries (Highcharts) can't consume `var(--token)`, so they
 * need concrete values. This resolves them from the document and refreshes
 * when the OS colour scheme changes, keeping the chart in step with the
 * rest of the UI instead of being locked to a white background.
 */
export interface ThemeTokens {
  surface: string;
  ground: string;
  line: string;
  ink: string;
  ink2: string;
  ink3: string;
  turf: string;
  /** True when the resolved palette is the dark one. */
  isDark: boolean;
}

/**
 * Resolves the active theme the same way the CSS does: an explicit
 * data-theme wins, otherwise fall back to the OS preference.
 */
const resolveIsDark = (): boolean => {
  const forced = document.documentElement.getAttribute("data-theme");
  if (forced === "dark") return true;
  if (forced === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
};

const readTokens = (): ThemeTokens => {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) =>
    styles.getPropertyValue(name).trim() || fallback;

  return {
    surface: read("--surface", "#ffffff"),
    ground: read("--ground", "#f5f6f2"),
    line: read("--line", "#d3d8cb"),
    ink: read("--ink", "#171b16"),
    ink2: read("--ink-2", "#4a5247"),
    ink3: read("--ink-3", "#68705f"),
    turf: read("--turf", "#2f6b34"),
    isDark: resolveIsDark(),
  };
};

export const useThemeTokens = (): ThemeTokens => {
  const [tokens, setTokens] = useState<ThemeTokens>(readTokens);

  const refresh = useCallback(() => setTokens(readTokens()), []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", refresh);

    // The theme can also be forced via a data-theme attribute on <html>.
    const observer = new MutationObserver(refresh);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      media.removeEventListener("change", refresh);
      observer.disconnect();
    };
  }, [refresh]);

  return tokens;
};
