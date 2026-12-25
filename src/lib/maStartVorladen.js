// ============================================================
//  R3.5.5 · EXT-27 · H6 (28.10.2026) — DIE MA-STARTANSICHT LÄDT IHRE CHUNKS MIT DEM PROFIL.
//  Gemessen (scripts/r355/boot-zeit.mjs, mitarbeiter/390) : die drei
//  Lazy-Bildschirme der « Heute »-Ansicht (App.jsx, faul) kamen erst NACH dem
//  Menü, danach drei Lese-Wellen bis bedienbar. Das Profil ist eine Sekunde
//  früher da : dort dieselben import() anstoßen — dieselben Module, also
//  dieselben Chunks ; `faul()` findet sie geladen. Nur Code, keine Daten.
//  Banc : src/__tests__/r355-ma-start-vorladen.test.js
// ============================================================
import { maStartPlan, wennMaSteht, MA_HEUTE_SCHALTER } from "./maStartPlan.js";
import { perfSchalterAn } from "./imLeerlauf.js";

export const MA_START_MODULE = Object.freeze([
  "components/SakraMappe.jsx",
  "modules/audit/components/MaAbweichungMelden.jsx",
  "modules/assistent/components/AssistentFrage.jsx",
]);
const GESTEN = ["pointerdown", "touchstart", "keydown"];
/** Le premier geste de la personne ; sans fenêtre (bancs), tout de suite. */
export const ersteGeste = (win = typeof window === "undefined" ? null : window) => new Promise((ok) => {
  if (!win || typeof win.addEventListener !== "function") { ok(); return; }
  const los = () => { for (const g of GESTEN) win.removeEventListener(g, los, true); ok(); };
  for (const g of GESTEN) win.addEventListener(g, los, { capture: true, passive: true });
});
const LADER = {
  "components/SakraMappe.jsx": () => import("../components/SakraMappe.jsx"),
  "modules/audit/components/MaAbweichungMelden.jsx": () => import("../modules/audit/components/MaAbweichungMelden.jsx"),
  // 25.12.2026 (K7) : l'assistant pèse 3,6 Mo et la première page (le plan) ne le montre pas. Il part au premier geste, avant que « Heute » soit ouvert ;
  // qui arrive directement sur « Heute » ne l'attend pas : l'écran le demande lui-même (App.jsx, faul). Hors ligne il est dans la réserve.
  "modules/assistent/components/AssistentFrage.jsx": () => ersteGeste().then(() => import("../modules/assistent/components/AssistentFrage.jsx")),
};
let gestartet = false;
let codeGestartet = false;

/** r3638 TEMPO Folge 3) (01.11.2026) — NUR DER CODE der « Heute »-Ansicht, schon beim Token :
 *  AuthGate ruft das, wenn das Gerät zuletzt einen Mitarbeiter sah (lib/letzteRolle.js). Keine
 *  Daten, kein Plan, kein Katalog (die bleiben beim Profil, für das RICHTIGE Konto) — dieselben
 *  import() wie unten, `faul()` findet die Chunks geladen. Sieht das Gerät dann eine andere Rolle,
 *  sind nur drei kleine Chunks umsonst geladen. Ein Fehler schweigt. */
export function maStartCodeVorladen(lade = (m) => LADER[m]()) {
  if (codeGestartet) return false;
  codeGestartet = true;
  for (const m of MA_START_MODULE) Promise.resolve().then(() => lade(m)).catch(() => {});
  return true;
}

/** `role` des gelesenen Profils ; true = angestoßen. Ein Fehler schweigt. */
export function maStartVorladen(role, lade = (m) => LADER[m]()) {
  const aufPlan = maStartPlan(role);   // r363.2 K3-MA-START-PLAN : der Start ist der Plan (lib/maStartPlan.js) — vor dem « einmal » : nach jedem Login
  if (gestartet || role !== "mitarbeiter") return false;
  gestartet = true;
  const los = () => {
    if (!codeGestartet) { codeGestartet = true; for (const m of MA_START_MODULE) Promise.resolve().then(() => lade(m)).catch(() => {}); }
    // H6b : der Katalog der « Heute »-Ansicht und seine Köpfe (dokument/maKatalog.js#kopfVorlesen)
    Promise.resolve().then(() => import("./dokument/maKatalog.js").then((m) => m.kopfVorlesen())).catch(() => {});
  };
  // H6 · W2-k 01-B1 c : le salarié démarre SUR LE PLAN (aufPlan) — le démarrage n'a alors
  // besoin ni de ces chunks ni du catalogue : ils suivent dès qu'il est debout (wennMaSteht).
  // AUS (défaut) : tout part comme avant, au milieu du démarrage.
  if (aufPlan && perfSchalterAn(MA_HEUTE_SCHALTER)) wennMaSteht(los); else los();
  return true;
}

/** Pour les bancs. */
export function _maStartVergessen() { gestartet = false; codeGestartet = false; }
