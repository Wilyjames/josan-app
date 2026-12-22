// ============================================================
//  PLANSPIEL · PLAN 1222 · LEBEN — LE LIEN AVEC LA VILLE : pose app.planLeben (la ville devient calme, p3-karte.js), nourrit la mémoire à
//  chaque lecture, montre une fois ce qui est nouveau, tient la ligne du mode. Clé planspiel:plan_konzept_1222 AN seulement. Rien n'est écrit.
// ============================================================
import { createRoot } from "react-dom/client";
import { ablaeufeAus } from "../ablaeufe/daten.js";
import { kontextJetzt, waehlen } from "../ablaeufe/stadt.jsx";
import { marke } from "./fakten.js";
import { gedaechtnisNeu } from "./gedaechtnis.js";
import { modusHoeren, modusLage, modusZeit, zurueckZuJetzt } from "./modus.js";
import { hinsehen, zeigen, zeuge, zug } from "./zeichnen.js";
import { LEBEN_CSS } from "./stil.js";
import { Leiste } from "./ansicht/Leiste.jsx";

const TAKT_MS = 2000, STIL_ID = "ps1222-leben";
let APP = null, G = null, UHR = null, WURZEL = null, PLATZ = null, Q = null, B = null, PUNKTE = null, SIG = "";
const plan = () => window.PL || null;
const ruhe = () => modusLage().ruhe && !document.hidden;

function name(b) { const P = plan(), o = P && P.flussOrt ? P.flussOrt(b) : null, i = o && P.info ? P.info(o) : null; return i && i.name ? i.name : null; }
const beschriften = (l) => { for (const f of l) { f.nachText = f.form === "ende" ? null : name(f.nach); for (const t of f.teile) t.nachText = f.nachText; } return l; };

/** Lire ce que la ville sait maintenant ; montrer seulement ce qui vient d'arriver. */
function lesen() {
  const app = APP, k = kontextJetzt(); if (!app || !k) return;
  modusZeit(app.zeit || null, () => { try { app.zeitSetzen(app.zeit.start); } catch (e) { console.error(e); } });
  if (app.zeit && app.zeit.jetzt === false) { G.pause(); return; }   // une autre semaine : rien de ce qu'on y lit n'est un fait nouveau
  let betrieb; try { betrieb = (app.fluss && app.fluss.betrieb) || null; } catch { betrieb = null; }
  const m = app._q ? ablaeufeAus(k) : null, punkte = m ? m.punkte : null, frisch = !!app._q && app._q !== Q;
  if (!frisch && punkte === PUNKTE && betrieb === B) return;
  Q = app._q; B = betrieb; PUNKTE = punkte;
  const fehlt = new Set((m ? m.nichtGelesen : []).map((x) => x.quelle));
  const neu = beschriften(G.lesen({ punkte, lesung: { dossiers: !fehlt.has("Laufende Abläufe"), ketten: !fehlt.has("Ketten") }, betrieb, jetzt: Date.now(), ruhe: ruhe(), frisch }));
  neu.forEach((f, i) => zeigen(f, { spaeter: i * 0.9 }));
  if (plan().appLeben) { const L = plan().appLeben(); zeuge(L ? L.autopilot : null); if (L && plan().karte.zuege) plan().karte.zuege(L.zuege); }
}

function takt() {
  if (!APP || !document.querySelector(".ps1215 .pl")) { clearInterval(UHR); UHR = null; return; }
  if (document.hidden) return;
  const P = plan(); if (!P || !P.karte) return;
  try { P.karte.flussPruefen(); } catch (e) { console.error(e); }
  const st = window.PL_PULS && window.PL_PULS.stand ? window.PL_PULS.stand() : null;
  G.kanal(st ? st.art : navigator.onLine === false ? "offline" : "live");
  G.altern(Date.now()); if (ruhe() && G.lage().wartend) G.zurueck(Date.now());   // arrivé pendant que l'écran était caché
  lesen(); malen();
}

const handeln = {
  nochmal(f) { hinsehen(f); zeigen(f, { spaeter: 0.4, wiederholung: true }); },
  oeffnen(id) { waehlen(`vorgang.${id}`); },
  folgen(id) { G.folgen(id); const P = plan(), L = P && P.appLeben ? P.appLeben() : null; if (L && P.karte.zuege) P.karte.zuege(L.zuege); malen(true); },
  zurueck() { zurueckZuJetzt(); },
};
export const vorgangFolgen = (id) => { if (G) handeln.folgen(id); };

function platz() {
  const w = document.querySelector(".ps1215 .pl"), kopf = w && w.querySelector(".pl-kopf"); if (!kopf) return null;
  const frei = w.querySelector('[data-platz="modus"]'), in_ = frei || kopf;
  let el = w.querySelector(".pl-modus-platz");
  if (!el) { el = document.createElement("div"); el.className = "pl-modus-platz"; el.style.display = "contents"; }
  if (el.parentNode !== in_) { const z = frei ? null : kopf.querySelector(":scope > .pl-zeit"); in_.insertBefore(el, z ? z.nextSibling : null); }
  return el;
}
function malen(sofort = false) {
  const el = platz(); if (!el) return;
  if (PLATZ !== el) { if (WURZEL) { const alt = WURZEL; setTimeout(() => alt.unmount(), 0); } WURZEL = createRoot(el); PLATZ = el; SIG = ""; }
  const S = G.lage(), l = modusLage(), g = G.gefolgt();
  const sig = [l.id, l.titel, l.uhr, S.gelesenAm, S.letzte && S.letzte.id, S.wartend, S.nachgeholt && S.nachgeholt.anzahl, !!S.unterbrochen, S.folge].join("|");
  if (!sofort && sig === SIG && S.punkte === malen.punkte) return;
  SIG = sig; malen.punkte = S.punkte;
  WURZEL.render(<Leiste lage={l} S={{ ...S }} folge={g} alarme={G.alarme()} handeln={handeln} />);
}

/** Appelé à chaque lecture de la ville (stadt.js du plan) ; peut être appelé plusieurs fois. */
export function lebenAnbinden(app, versuch = 0) {
  const P = plan(), pl = document.querySelector(".ps1215 .pl");
  if (!P || !P.karte || !P.karte.ebeneUnten || !pl) { if (versuch < 120) setTimeout(() => lebenAnbinden(app, versuch + 1), 500); return false; }
  if (APP !== app) { APP = app; G = gedaechtnisNeu(); Q = B = PUNKTE = null; SIG = ""; modusHoeren((l) => { if (APP !== app) return; if (l.ruhe) G.zurueck(Date.now()); malen(); }); }
  if (!app.planLeben) Object.defineProperty(app, "planLeben", { configurable: true, enumerable: false, value: { zug: (g, d, x, y) => { const id = String(d.id || "").replace(/^vorgang\./, ""), p = (G.lage().punkte || []).find((z) => z.id === id); zug(g, x, y, marke(p), !!p && G.lage().folge === id); } } });
  pl.setAttribute("data-leben", "");
  if (!document.getElementById(STIL_ID)) { const s = document.createElement("style"); s.id = STIL_ID; s.textContent = LEBEN_CSS; document.head.appendChild(s); }
  lesen(); malen();
  if (!UHR) UHR = setInterval(takt, TAKT_MS);
  return true;
}
/** Bancs : la mémoire du moment. */
export const _gedaechtnis = () => G;
