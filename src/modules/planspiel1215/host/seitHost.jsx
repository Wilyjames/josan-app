// ============================================================
//  JUMEAU LIVE 1218 · E3 (hôte) — le journal « Seit deinem letzten Blick » dans la ville (clé planspiel:seit_blick_1218 ;
//  étude V2·3 §E3 É:772-786 et §D.3 É:542-571 ; audit H3, CV:779). AUS : appDaten.jsx n'importe pas ce fichier, rien n'est lu,
//  rien n'est posé, app.lesen garde ses six lectures.
//  · LIRE par la porte de l'app tabelleLesen({ von, max: 200 }) (src/lib/verlaufTabelle.js:158 → verlauf_seite, paginée) :
//    aucun appel serveur écrit ici. von = (heure de la dernière lecture réussie, sinon « zuletzt gesehen ») − 2 min ; les ids
//    déjà là ne reviennent pas (R35). Journal éteint (verlaufGanzAus) ou pas en table (mode d'écriture ≠ tables / dual) :
//    « Verlauf nicht gelesen », jamais « 0 » (É:536-540). Une lecture tombée garde la dernière image.
//  · « zuletzt gesehen » : l'heure de la dernière lecture réussie AVEC la ville à l'écran, gardée sur CE poste pour CE profil
//    (localStorage ; jamais envoyée : la ville n'écrit rien, CV:958). Première fois : le fil commence à l'ouverture (aucune
//    heure inventée avant).
//  · RANGER : lesen/fil.js#lesenFil({ verlauf, seit, gesehen, abgeschnitten }, { profil, selbst: null }) par host/leser.js
//    (app.lesen.fil). La ville n'existe que pour les profils du bureau : noms selon namenRegel (bureau = noms).
//  · RELIRE à chaque réveil du pouls (host/pulsLesen.js, clé planspiel:jumeau_live_1218) et à chaque relecture complète.
//  · MONTRER : <SeitBlick/> (fenêtre V2) dans la place que la ville pose (PL.seitPlatz, p7-live.js). Un bâtiment qui a un
//    univers dans la ville l'ouvre (Woche, Garage, Gästehäuser, Lager, Rathaus → Quartiere E5 ; Zentrale → E6) ; les autres
//    soulignent leurs lignes dans le journal (un second clic les rend toutes).
// ============================================================
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import SeitBlick from "../seit/SeitBlick.jsx";
import { GEBAEUDE, vonFuer, MARGE_MINUTEN, lesenFil } from "../lesen/fil.js";   // la marge et l'heure « von » : celles du lecteur (C1)
import { readFromKarte } from "../../../lib/schalterKarte.js";
// HOTFIX 21.12 (COORD2, après C2-SINN : « Seit deinem letzten Blick » du haut montrait presque toujours 0) — clé
//  fix:planspiel_seit_blick_echt_1221, AUS. Cause : « zuletzt gesehen » était réécrit à CHAQUE relecture du pouls tant que la ville
//  était à l'écran (filLesen → merken) : le « dernier regard » datait de quelques secondes. AN : il n'est écrit qu'au VRAI regard —
//  quand on referme le journal après l'avoir ouvert (ou qu'on quitte la page journal ouvert) ; tout ce qui était lu est alors « vu »
//  et le compte repart de là. Fermé, le compte monte avec ce qui arrive depuis le dernier vrai regard. Rien n'est envoyé (ce poste).
export const FIX_SEIT_BLICK_ECHT_SCHALTER = "fix:planspiel_seit_blick_echt_1221";
export function seitBlickEchtAn(karte = readFromKarte) {
  try { const k = karte(); const v = k && typeof k === "object" ? k[FIX_SEIT_BLICK_ECHT_SCHALTER] : null; return v === "an" || v === "ein"; } catch { return false; }
}

export const MARGE_MS = MARGE_MINUTEN * 60 * 1000;   // É:774 « marge 2 min » (lesen/fil.js#MARGE_MINUTEN)
export const FIL_MAX = 200;              // É:774 tabelleLesen({ von, max: 200 })
export const merkSchluessel = (profil) => `ps1215:seit-blick:${profil || "-"}`;
/** Les bâtiments du fil qui ont un univers dans la ville : les quartiers V2 (E5, lesen/quartiere.js QUARTIERE) et la Zentrale (E6). */
export const GEBAEUDE_INNEN = Object.freeze({
  woche: ["quartiere", "quartier:woche"], garage: ["quartiere", "quartier:garage"], gaestehaeuser: ["quartiere", "quartier:gaestehaeuser"],
  lager: ["quartiere", "quartier:lager"], rathaus: ["quartiere", "quartier:rathaus"], zentrale: ["zentrale", null],
});

/** Les portes du fil (remplacées par les bancs). La seule lecture est la porte de l'app ; le reste regarde ce poste. */
export const FIL_PORTEN = Object.freeze({
  lesbar: async () => {
    const [{ verlaufGanzAus }, { verlaufModus }] = await Promise.all([import("../../../lib/verlaufGanzAus.js"), import("../../../lib/verlaufTabelle.js")]);
    if (verlaufGanzAus()) return false;
    const m = verlaufModus();
    return m === "tables" || m === "dual";
  },
  lesen: async (arg) => (await import("../../../lib/verlaufTabelle.js")).tabelleLesen(arg),
  speicher: () => { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch { return null; } },
  jetzt: () => new Date().toISOString(),
  sichtbar: () => typeof document !== "undefined" && !document.hidden && !!document.querySelector(".ps1215 .pl-svg"),
});

const zeit = (iso) => { const t = typeof iso === "string" ? Date.parse(iso) : NaN; return Number.isFinite(t) ? t : null; };
/** L'heure d'une entrée pour le tri et la marge seulement (jamais affichée) : illisible = la plus ancienne. */
const ordnung = (e) => { const t = zeit(e && e.ts); return t == null ? -Infinity : t; };
const BERLIN_UHR = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
const berlinSek = (ms) => { const t = Object.fromEntries(BERLIN_UHR.formatToParts(new Date(ms)).map((x) => [x.type, x.value])); return (+t.hour) * 3600 + (+t.minute) * 60 + (+t.second); };
/** Minuit de Berlin du jour de `iso` (ISO), passage d'heure compris ; null si illisible. */
export function tagesBeginn(iso) {
  const ms = zeit(iso); if (ms == null) return null;
  let m = Math.floor(ms / 1000) * 1000 - berlinSek(ms) * 1000;   // l'heure murale écoulée depuis minuit
  const rest = berlinSek(m); if (rest !== 0) m -= (rest > 43200 ? rest - 86400 : rest) * 1000;   // jour de passage d'heure : un pas de correction
  return new Date(m).toISOString();
}

/** « zuletzt gesehen » de ce profil sur ce poste : { zuletzt, gesehen } ou null (première fois, ou illisible). */
export function merkLesen(sp, profil) {
  if (!sp) return null;
  try {
    const r = JSON.parse(sp.getItem(merkSchluessel(profil)) || "null");
    if (!r || zeit(r.zuletzt) == null) return null;
    return { zuletzt: r.zuletzt, gesehen: Array.isArray(r.gesehen) ? r.gesehen.map(String).slice(-FIL_MAX) : [] };
  } catch { return null; }
}
function merken(sp, profil, S) {
  if (!sp || !S.bis) return;
  const grenze = zeit(S.bis) - MARGE_MS;   // seules les entrées de la marge peuvent revenir à la prochaine lecture
  const gesehen = [...S.roh.values()].filter((e) => ordnung(e) >= grenze).map((e) => String(e.id)).slice(-FIL_MAX);
  try { sp.setItem(merkSchluessel(profil), JSON.stringify({ zuletzt: S.bis, gesehen })); } catch { /* sans stockage : le fil repart à l'ouverture */ }
}

/** L'état du fil d'une ville ouverte (posé une fois sur PL_APP). */
export function filStand(profil, { porten = FIL_PORTEN } = {}) {
  const m = merkLesen(porten.speicher(), profil);
  return { profil, zuletzt: m ? m.zuletzt : null, gesehen: m ? m.gesehen : [],
    roh: new Map(), bis: null, abgeschnitten: false, gelesen: false, lesbar: null, offen: false, fokus: null, wurzel: null, platz: null };
}

/** Une lecture : depuis la dernière heure lue (ou « zuletzt gesehen ») moins la marge ; fusion sans doublon (id). true = lue. */
export async function filLesen(S, { porten = FIL_PORTEN, merkbar = true, echt = seitBlickEchtAn() } = {}) {
  let lesbar = false; try { lesbar = (await porten.lesbar()) === true; } catch { lesbar = false; }
  S.lesbar = lesbar;
  if (!lesbar) { S.gelesen = false; return false; }
  const start = porten.jetzt();
  // depuis la dernière lecture réussie, sinon « zuletzt gesehen », moins la marge (lesen/fil.js#vonFuer) ; aucun regard : le jour
  // (vonFuer → null : « l'hôte lit le jour », minuit de Berlin de ce jour)
  const von = vonFuer(S.bis || S.zuletzt) || tagesBeginn(start);
  if (!von) return false;
  let r = null; try { r = await porten.lesen({ von, max: FIL_MAX }); } catch { return false; }   // tombée : la dernière image reste
  if (!r || !Array.isArray(r.eintraege)) return false;
  for (const e of r.eintraege) if (e && e.id != null) S.roh.set(String(e.id), e);
  if (r.abgeschnitten) S.abgeschnitten = true;
  if (S.roh.size > FIL_MAX) {   // au plus 200, les plus récentes ; au-delà le fil dit « nur die neuesten »
    const z = [...S.roh.values()].sort((a, b) => { const x = ordnung(b), y = ordnung(a); return x === y ? 0 : x > y ? 1 : -1; }).slice(0, FIL_MAX);
    S.roh = new Map(z.map((e) => [String(e.id), e])); S.abgeschnitten = true;
  }
  S.bis = start; S.gelesen = true;
  let sichtbar = false; try { sichtbar = porten.sichtbar() === true; } catch { sichtbar = false; }
  if (sichtbar && merkbar && !echt) merken(porten.speicher(), S.profil, S);   // hors « Jetzt » (ZEIT) le journal n'est pas montré : rien n'est « vu » ; fix:planspiel_seit_blick_echt_1221 AN : jamais au pouls (blickGesehen)
  return true;
}

/**
 * fix:planspiel_seit_blick_echt_1221 AN — le VRAI regard : tout ce qui a été lu jusqu'ici est « vu ». « zuletzt gesehen » = l'heure
 * de la dernière lecture réussie, les ids lus deviennent « gesehen » (la marge de relecture ne les ramène pas), le fil repart vide.
 * Rien sans lecture réussie (S.bis absent) ni hors « Jetzt ». Gardé sur CE poste seulement. → true si un regard a été retenu.
 */
export function blickGesehen(S, { porten = FIL_PORTEN, merkbar = true } = {}) {
  if (!S || !S.bis || !merkbar) return false;
  const ids = [...S.roh.keys()].concat(S.gesehen || []);
  S.zuletzt = S.bis; S.gesehen = [...new Set(ids)].slice(0, FIL_MAX); S.roh = new Map(); S.abgeschnitten = false;
  const sp = porten.speicher(); if (sp) { try { sp.setItem(merkSchluessel(S.profil), JSON.stringify({ zuletzt: S.zuletzt, gesehen: S.gesehen })); } catch { /* sans stockage : le regard vaut pour cette ouverture */ } }
  return true;
}
/** Ce que le lecteur pur reçoit (host/leser.js → lesenFil) : null = pas lu → « Verlauf nicht gelesen ». */
export function filQuellen(S) {
  if (!S || !S.gelesen) return { verlauf: null };
  return { verlauf: [...S.roh.values()], seit: S.zuletzt, gesehen: S.gesehen, abgeschnitten: S.abgeschnitten };
}

const B = Object.keys(GEBAEUDE).concat("sonstiges");
export const SEIT_HOST_CSS = [
  ".ps1215 .pl-seit-platz{position:relative;flex:1 1 16rem;min-width:min(100%,14rem);max-width:26rem;min-height:3.875rem;pointer-events:auto;--ps-rand:var(--linie)}",
  ".ps1215 .pl-seit-platz .ps-seit{position:absolute;top:0;left:0;right:0;z-index:8;margin:0;background:var(--flaeche);color:var(--tx-body);box-shadow:0 .75rem 2rem rgba(20,25,34,.18)}",
  ".ps1215 .pl[data-pl-design] .pl-seit-platz .ps-seit{background:var(--pl-glas-dicht);border-color:var(--pl-glas-rand);box-shadow:var(--pl-glas-schatten);backdrop-filter:blur(1.25rem) saturate(1.4);-webkit-backdrop-filter:blur(1.25rem) saturate(1.4)}",
  ".ps1215 .pl-seit-platz .ps-seit ol{max-height:min(24rem,55vh)}",
  ".ps1215 .pl-seit-platz .ps-seit-zahl[data-nicht-gelesen]{color:var(--tx-muted)}",
  ".ps1215 .pl-seit-platz .ps-seit li{transition:opacity .2s}",
  // en-tête en bloc (≤ 72rem, design premium) : un souffle entre le titre (ou la Zeitleiste) et le journal
  "@media (max-width:72rem){.ps1215 .pl.pl-in-app[data-pl-design] .pl-kopf>.pl-seit-platz{margin-top:.5rem}}",
  ...B.map((g) => `.ps1215 .pl-seit-platz[data-seit-fokus="${g}"] .ps-seit li:not([data-gebaeude="${g}"]){opacity:.38}`),
  ...B.map((g) => `.ps1215 .pl-seit-platz[data-seit-fokus="${g}"] .ps-seit-gebaeude button[data-gebaeude="${g}"]{border-color:var(--akzent);background:var(--akzent-weich)}`),
].join("\n");
function stilSetzen() {
  if (typeof document === "undefined" || document.getElementById("ps1215-seit")) return;
  const s = document.createElement("style"); s.id = "ps1215-seit"; s.textContent = SEIT_HOST_CSS; document.head.appendChild(s);
}

/** Un bouton de bâtiment : son univers s'il en a un dans la ville, sinon ses lignes soulignées dans le journal. */
export function gebaeudeWahl(app, g, { pl = typeof window !== "undefined" ? window.PL : null } = {}) {
  const S = app && app._seit; if (!S) return "nichts";
  const ziel = GEBAEUDE_INNEN[g];
  if (ziel && pl && typeof pl.innenStart === "function") {
    let auf = false; try { auf = pl.innenStart(ziel[0], ziel[1]) === true; } catch { auf = false; }
    if (auf) return "innen";
  }
  S.fokus = S.fokus === g ? null : g;
  seitZeigen(app, { pl });
  return S.fokus ? "fokus" : "alle";
}

/** Monte (ou repeint) le journal dans la place de la ville. Sans place (ville pas prête) : rien. */
export function seitZeigen(app, { pl = typeof window !== "undefined" ? window.PL : null, wurzelBauen = createRoot } = {}) {
  const S = app && app._seit; if (!S) return false;
  let platz = null; try { platz = pl && typeof pl.seitPlatz === "function" ? pl.seitPlatz() : null; } catch { platz = null; }
  if (!platz) return false;
  stilSetzen();
  if (S.platz !== platz || !S.wurzel) {
    if (S.wurzel) { const alt = S.wurzel; Promise.resolve().then(() => { try { alt.unmount(); } catch { /* déjà démontée */ } }); }
    S.wurzel = wurzelBauen(platz); S.platz = platz;
  }
  if (S.fokus) platz.setAttribute("data-seit-fokus", S.fokus); else platz.removeAttribute("data-seit-fokus");
  const fil = app.lesen && app.lesen.fil ? app.lesen.fil : null;
  S.wurzel.render(h(SeitBlick, { fil, offen: S.offen,
    onUmschalten: () => { const war = S.offen; S.offen = !S.offen; if (!S.offen) S.fokus = null;
      // fix:planspiel_seit_blick_echt_1221 AN : refermer le journal = le vrai regard ; le fil recalculé repart de là (AUS : rien de plus)
      if (war && !S.offen && seitBlickEchtAn() && blickGesehen(S, { porten: app._filPorten || FIL_PORTEN, merkbar: !(app.zeit && app.zeit.jetzt === false) }) && app.lesen) {
        try { const q = filQuellen(S); if (app._q) app._q = { ...app._q, fil: q }; app.lesen.fil = lesenFil(q, { profil: S.profil, selbst: null }); } catch { /* la prochaine lecture le refait */ } }
      if (!war && S.offen && seitBlickEchtAn() && typeof window !== "undefined" && !S.weg) { S.weg = () => { if (S.offen) blickGesehen(S, { porten: app._filPorten || FIL_PORTEN }); }; window.addEventListener("pagehide", S.weg); }
      seitZeigen(app, { pl, wurzelBauen }); },
    onGebaeude: (g) => { gebaeudeWahl(app, g, { pl }); } }));
  return true;
}

/** À chaque lecture de l'hôte (appDaten.jsx, clé AN) : pose l'état une fois, relit le Verlauf, rend les quellen du fil. */
export async function seitLesen(app, profil, { porten = (app && app._filPorten) || FIL_PORTEN } = {}) {
  if (!app._seit || app._seit.profil !== profil) app._seit = filStand(profil, { porten });
  if (typeof app._seitZeigen !== "function") app._seitZeigen = () => seitZeigen(app);   // ZEIT (zeitHost.jsx) repeint le journal à chaque semaine
  app._seit.ok = await filLesen(app._seit, { porten, merkbar: !(app.zeit && app.zeit.jetzt === false) });   // la dernière lecture (le pouls ne date le bandeau que si elle a réussi)
  return filQuellen(app._seit);
}
