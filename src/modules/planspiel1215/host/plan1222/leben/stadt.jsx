// ============================================================
//  PLANSPIEL · PLAN 1222 · LEBEN — LE LIEN AVEC LA VILLE : pose app.planLeben (la ville devient calme, p3-karte.js), nourrit la mémoire à
//  chaque lecture, montre une fois ce qui est nouveau, avec le signe d'hier (PL.karte.fakt). Clé planspiel:plan_konzept_1222 AN
//  seulement. Rien n'est écrit. La ligne du mode et les nouveaux signes : branche c2/plan-leben-bild-1222, après « VALIDÉ » du Chef.
// ============================================================
import { ablaeufeAus } from "../ablaeufe/daten.js";
import { kontextJetzt } from "../ablaeufe/stadt.jsx";
import { gedaechtnisNeu } from "./gedaechtnis.js";
import { modusHoeren, modusLage, modusZeit } from "./modus.js";
import { signal } from "./fakten.js";
import { LEBEN_CSS } from "./stil.js";

const TAKT_MS = 2000, STIL_ID = "ps1222-leben";
let APP = null, G = null, UHR = null, Q = null, B = null, PUNKTE = null;
const plan = () => window.PL || null;

/** Lire ce que la ville sait maintenant ; montrer seulement ce qui vient d'arriver. */
function lesen() {
  const app = APP, k = kontextJetzt(), P = plan(); if (!app || !k || !P) return;
  modusZeit(app.zeit || null, () => { try { app.zeitSetzen(app.zeit.start); } catch (e) { console.error(e); } });
  let betrieb; try { betrieb = (app.fluss && app.fluss.betrieb) || null; } catch { betrieb = null; }
  const m = app._q ? ablaeufeAus(k) : null, punkte = m ? m.punkte : null, frisch = !!app._q && app._q !== Q;
  if (!G.offen() && !frisch && punkte === PUNKTE && betrieb === B) return;
  Q = app._q; B = betrieb; PUNKTE = punkte;
  const fehlt = new Set((m ? m.nichtGelesen : []).map((x) => x.quelle));
  const neu = G.lesen({ punkte, lesung: { dossiers: !fehlt.has("Laufende Abläufe"), ketten: !fehlt.has("Ketten") }, betrieb, jetzt: Date.now(), ruhe: modusLage().ruhe && !document.hidden, frisch });
  neu.forEach((f, i) => setTimeout(() => { if (APP === app) P.karte.fakt(signal(f, P.flussOrt)); }, i * 900));
}

function takt() {
  if (!APP || !document.querySelector(".ps1215 .pl")) { clearInterval(UHR); UHR = null; return; }
  if (document.hidden) return;
  const P = plan(); if (!P || !P.karte) return;
  try { P.karte.flussPruefen(); } catch (e) { console.error(e); }
  const st = window.PL_PULS && window.PL_PULS.stand ? window.PL_PULS.stand() : null;
  G.kanal(st ? st.art : navigator.onLine === false ? "offline" : "live");
  G.altern(Date.now()); if (modusLage().ruhe && G.lage().wartend) G.zurueck(Date.now());   // arrivé pendant que l'écran était caché
  lesen();
}

/** Appelé à chaque lecture de la ville (stadt.js du plan) ; peut être appelé plusieurs fois. */
export function lebenAnbinden(app, versuch = 0) {
  const P = plan(), pl = document.querySelector(".ps1215 .pl");
  if (!P || !P.karte || !P.karte.ebeneUnten || !pl) { if (versuch < 120) setTimeout(() => lebenAnbinden(app, versuch + 1), 500); return false; }
  if (APP !== app) { APP = app; G = gedaechtnisNeu(); Q = B = PUNKTE = null; modusHoeren((l) => { if (APP === app && l.ruhe) G.zurueck(Date.now()); }); }
  if (!app.planLeben) Object.defineProperty(app, "planLeben", { configurable: true, enumerable: false, value: Object.freeze({ lage: () => G.lage() }) });
  pl.setAttribute("data-leben", "");
  if (!document.getElementById(STIL_ID)) { const s = document.createElement("style"); s.id = STIL_ID; s.textContent = LEBEN_CSS; document.head.appendChild(s); }
  lesen();
  if (!UHR) UHR = setInterval(takt, TAKT_MS);
  return true;
}
