const token = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN;
const host = import.meta.env.VITE_POSTHOG_HOST;

const pages: Record<string, string> = {
  "": "planner",
  historial: "match_history",
  partit: "match_detail",
  jugadors: "player_directory",
  jugador: "player_profile",
  "grafic-trueskill": "ratings_chart",
  resum: "season_recap",
};

const analytics =
  import.meta.env.PROD && token && host
    ? import("posthog-js/dist/module.no-external")
        .then(({ default: posthog }) =>
          posthog.init(token, {
            api_host: host,
            capture_pageview: "history_change",
            capture_pageleave: true,
            before_send(event) {
              if (event) {
                const path = event.properties.$pathname;
                if (typeof path === "string") {
                  const section = path
                    .replace(/^\/olimpia-caos(?:\/|$)/, "")
                    .split("/")[0];
                  event.properties.page_type = pages[section] ?? "other";
                }
              }
              return event;
            },
            autocapture: false,
            disable_session_recording: true,
            person_profiles: "never",
            respect_dnt: true,
            mask_personal_data_properties: true,
            custom_personal_data_properties: ["light", "dark", "jugador"],
          }),
        )
        .catch(() => undefined)
    : undefined;

type Events = {
  roster_selection_changed: { selected: boolean; player_count: number };
  roster_paste_opened: undefined;
  roster_paste_processed: { entered: number; matched: number };
  lineup_loaded_from_url: { player_count: number };
  teams_generated: { player_count: number; source: "manual" | "paste" };
  team_player_moved: { destination: "light" | "dark" };
  combinations_analyzed: { player_count: number; combination_count: number };
  combination_selection_changed: { selected: boolean; selected_count: number };
  share_result: {
    content: "lineup" | "combinations" | "sticker" | "comic";
    method: "native" | "clipboard" | "download";
    outcome: "completed" | "cancelled" | "failed" | "started";
  };
  historical_lineup_reused: { player_count: number };
  table_sorted: {
    table: "players" | "pairs" | "combinations" | "weather";
    field: string;
    direction: "asc" | "desc" | "none";
  };
  chart_metric_changed: { metric: "trueskill" | "enhanced" | "winrate" };
  chart_series_toggled: { visible: boolean };
  chart_legend_toggled: { visible: boolean };
  recap_chapter_reached: { chapter: string };
  recap_chapter_selected: { chapter: string };
  recap_player_selected: undefined;
  recap_interaction: {
    action:
      | "chapter_menu_opened"
      | "weather_table_opened"
      | "standings_toggled"
      | "lineup_player_opened"
      | "streak_step_selected"
      | "story_step_selected"
      | "story_group_toggled";
  };
  app_data_load_failed: undefined;
};

export function track<E extends keyof Events>(
  event: E,
  ...args: Events[E] extends undefined ? [] : [properties: Events[E]]
) {
  void analytics?.then((client) => client?.capture(event, args[0]));
}
