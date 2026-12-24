import { lazy, Suspense } from "react";
import { Routes, Route, NavLink } from "react-router-dom";
import { MatchPlanner } from "./match-planner/MatchPlanner";
import { PlayerList } from "./player-list/PlayerList";
import { HistoricalMatches } from "./historical-matches/HistoricalMatches";
import { PlayerPage } from "./player-page/PlayerPage";
import { MatchPage } from "./match-page/MatchPage";
import { TrueSkillChart } from "./trueskill-chart/TrueSkillChart";
import { DataProvider } from "../stores/DataStore";
import "./App.css";

const YearRecap = lazy(() => import("./recap/YearRecap"));

interface NavItem {
  to: string;
  /** Short label for the mobile tab bar. */
  short: string;
  /** Full label used on desktop, where there is room. */
  full: string;
  glyph: string;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", short: "Equips", full: "Creador d'equips", glyph: "⚖" },
  { to: "/historial", short: "Partits", full: "Partits", glyph: "⚽" },
  { to: "/jugadors", short: "Jugadors", full: "Jugadors", glyph: "👥" },
  { to: "/grafic-trueskill", short: "Gràfics", full: "Gràfics", glyph: "📈" },
];

const Navigation = () => (
  <nav className="navigation" aria-label="Principal">
    <span className="nav-brand">
      <span className="nav-brand-kits" aria-hidden="true">
        <span className="oc-swatch light" />
        <span className="oc-swatch dark" />
      </span>
      Olimpia Caos
    </span>

    <div className="nav-links">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === "/"}
          className={({ isActive }) =>
            `nav-link ${isActive ? "active" : ""}`.trim()
          }
        >
          <span className="nav-glyph" aria-hidden="true">
            {item.glyph}
          </span>
          <span className="nav-label-full">{item.full}</span>
          <span className="nav-label-short">{item.short}</span>
        </NavLink>
      ))}
    </div>
  </nav>
);

const AppContent = () => {
  return (
    <div className="app-container">
      <Navigation />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<MatchPlanner />} />
          <Route path="/historial" element={<HistoricalMatches />} />
          <Route path="/jugadors" element={<PlayerList />} />
          <Route path="/jugador/:playerId" element={<PlayerPage />} />
          <Route path="/partit/:matchId" element={<MatchPage />} />
          <Route path="/grafic-trueskill" element={<TrueSkillChart />} />
        </Routes>
      </main>
    </div>
  );
};

export const App = () => {
  return (
    <DataProvider>
      <Routes>
        <Route
          path="/resum/:year"
          element={
            <Suspense fallback={<p>Carregant el resum…</p>}>
              <YearRecap />
            </Suspense>
          }
        />
        <Route path="*" element={<AppContent />} />
      </Routes>
    </DataProvider>
  );
};
