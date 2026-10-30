// ============================================================
//  R3.5.5 · EXT-27 · H6 (28.10.2026) — DIE MA-STARTANSICHT LÄDT IHRE CHUNKS MIT DEM PROFIL.
//  Gemessen (scripts/r355/boot-zeit.mjs, mitarbeiter/390) : die drei
//  Lazy-Bildschirme der « Heute »-Ansicht (App.jsx, faul) kamen erst NACH dem
//  Menü, danach drei Lese-Wellen bis bedienbar. Das Profil ist eine Sekunde
//  früher da : dort dieselben import() anstoßen — dieselben Module, also
//  dieselben Chunks ; `faul()` findet sie geladen. Nur Code, keine Daten.
//  Banc : src/__tests__/r355-ma-start-vorladen.test.js
// ============================================================
import { maStartPlan, wennMaSteht } from "./maStartPlan.js";
import { teileVorabMelden } from "./teilVorab.js";

export const MA_START_MODULE = Object.freeze([
  "components/SakraMappe.jsx",
  "modules/audit/components/MaAbweichungMelden.jsx",
  "modules/assistent/components/AssistentFrage.jsx",
]);
const LADER = {
  "components/SakraMappe.jsx": () => import("../components/SakraMappe.jsx"),
  "modules/audit/components/MaAbweichungMelden.jsx": () => import("../modules/audit/components/MaAbweichungMelden.jsx"),
  "modules/assistent/components/AssistentFrage.jsx": () => import("../modules/assistent/components/AssistentFrage.jsx"),
};
let gestartet = false;

/** `role` des gelesenen Profils ; true = angestoßen. Ein Fehler schweigt. */
export function maStartVorladen(role, lade = (m) => LADER[m]()) {
  teileVorabMelden(role);   // W2-k 01-B6 : jede Rolle — ein Wechsel auf Dispo schaltet den Hinweis wieder ab (lib/teilVorab.js)
  const aufPlan = maStartPlan(role);   // r363.2 K3-MA-START-PLAN : der Start ist der Plan (lib/maStartPlan.js) — vor dem « einmal » : nach jedem Login
  if (gestartet || role !== "mitarbeiter") return false;
  gestartet = true;
  const los = () => {
    for (const m of MA_START_MODULE) Promise.resolve().then(() => lade(m)).catch(() => {});
    // H6b : der Katalog der « Heute »-Ansicht und seine Köpfe (dokument/maKatalog.js#kopfVorlesen)
    Promise.resolve().then(() => import("./dokument/maKatalog.js").then((m) => m.kopfVorlesen())).catch(() => {});
  };
  // W2-k 01-B1 c : startet der MA auf dem Plan, braucht der Boot diese Chunks nicht — sie folgen, sobald er steht
  if (aufPlan) wennMaSteht(los); else los();
  return true;
}

/** Pour les bancs. */
export function _maStartVergessen() { gestartet = false; }
