## PostHog analytics

Copy `.env.example` to `.env.local`. Set `VITE_POSTHOG_PROJECT_TOKEN` to the public project token from PostHog project settings and `VITE_POSTHOG_HOST` to the ingestion host from the same project (for example, `https://eu.i.posthog.com` or `https://us.i.posthog.com`). Vite embeds both values at build time.

Analytics runs in configured production builds and respects Do Not Track. To verify, run `npm run build` and `npm run preview`, navigate between pages, generate teams, and check PostHog live events. The existing `npm run deploy` command rebuilds with the local settings for GitHub Pages.

### Event catalog

| Event | When it fires | Properties to use |
| --- | --- | --- |
| `$pageview`, `$pageleave` | PostHog observes arrival, navigation, or departure | `page_type` groups the planner, match history, match details, player directory, profiles, chart, and recap |
| `roster_selection_changed` | A player is selected or deselected in the planner | `selected`, resulting `player_count` |
| `roster_paste_opened`, `roster_paste_processed` | The paste dialog opens, then separately when a list is submitted | Submission has `entered` and `matched` counts, including zero matches |
| `lineup_loaded_from_url` | A planner link successfully restores players | `player_count` |
| `teams_generated` | A manual selection or pasted roster produces teams | `player_count`, `source` |
| `team_player_moved` | A generated team's player switches sides | `destination` |
| `combinations_analyzed` | The planner generates alternative lineups | `player_count`, `combination_count` |
| `combination_selection_changed` | A combination is checked or unchecked | `selected`, resulting `selected_count` |
| `historical_lineup_reused` | Someone opens a past match in the planner | `player_count` |
| `share_result` | A lineup, combination list, recap sticker, or comic is shared, copied, or downloaded | `content`, `method`, `outcome`. Native sharing reports the browser result. Downloads report `started`. A failed native file share can fall back to a download. |
| `table_sorted` | Sort changes in the player directory, player pairs, combinations, or recap weather table | `table`, `field`, `direction` |
| `chart_metric_changed` | Someone changes the ratings chart metric | `metric` |
| `chart_legend_toggled`, `chart_series_toggled` | Someone toggles the entire chart legend or an individual series | `visible` |
| `recap_chapter_reached` | An indexed chapter first enters the viewport during a recap visit | `chapter` |
| `recap_chapter_selected` | Someone chooses a chapter from the index | `chapter` |
| `recap_player_selected` | Someone selects a personal recap | — |
| `recap_interaction` | Someone opens the index, weather table, or lineup preview, expands or collapses standings, selects a streak or story step, or toggles a story group | `action` |
| `app_data_load_failed` | The shared match and player data fails to load or process | — |

The one-off `analytics_setup_verified` event was sent directly to check ingestion. Exclude it from product usage reports.

## Updating the 2026 recap

Run `npm run check:recap` to compare published fixtures with the last editorial review. If a fixture changes, review the affected stories and add any missing match-day temperatures or personal headlines. Then run `npm run check:recap -- --record-reviewed` and commit the updated snapshot. Set `seasonFinal2026` in `stories-2026.ts` when the season is complete. The deploy script runs the check before building.

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config({
  extends: [
    // Remove ...tseslint.configs.recommended and replace with this
    ...tseslint.configs.recommendedTypeChecked,
    // Alternatively, use this for stricter rules
    ...tseslint.configs.strictTypeChecked,
    // Optionally, add this for stylistic rules
    ...tseslint.configs.stylisticTypeChecked,
  ],
  languageOptions: {
    // other options...
    parserOptions: {
      project: ["./tsconfig.node.json", "./tsconfig.app.json"],
      tsconfigRootDir: import.meta.dirname,
    },
  },
});
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default tseslint.config({
  plugins: {
    // Add the react-x and react-dom plugins
    "react-x": reactX,
    "react-dom": reactDom,
  },
  rules: {
    // other rules...
    // Enable its recommended typescript rules
    ...reactX.configs["recommended-typescript"].rules,
    ...reactDom.configs.recommended.rules,
  },
});
```
