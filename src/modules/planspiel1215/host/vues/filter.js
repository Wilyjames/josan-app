// ============================================================
//  PLANSPIEL 1215 · O6 VUES — les deux filtres de la ville, PURS (aucun React, aucun fetch, aucun calcul métier).
//   · ausnahmenFiltern  : Blick Leitstand — ce qui sort de la norme (écarts, retards, signaux ouverts), le rouge d'abord,
//                         puis par heures en jeu ; une alerte sans geste n'est pas montrée (concept ch. 15), elle est comptée.
//   · stellschraubenFiltern : Blick Regler — chaque Stellschraube que les lecteurs donnent, avec le geste EXISTANT qui la
//                         règle (onglet de la Zwilling-Steuerung) ; régler = Geschäftsführung ou Administrator ET droit serveur.
//  Rien n'est inventé : ce qu'aucun lecteur ne donne reste « nicht gemessen », jamais 0. Lohn : visible, jamais réglable.
// ============================================================
import { VUES_LEITUNG } from "./schalter.js";
import { NUR_ANSEHEN, planspielRechteAn } from "../../../../lib/planspielRechtPult1223.js";

const ROT = new Set(["rot", "gefahr", "blockiert", "kritisch"]);
const ORANGE = new Set(["orange", "warn", "verspaetet", "verspätet", "offen", "spaet"]);
const STELL = new Set(["frist", "soll", "selbst", "vertretung", "netz", "schwelle"]);
const QUELLE = Object.freeze({ ablaeufe: "Abläufe", signale: "Signale", regelkreis: "Regelkreis", wasWaere: "Was wäre wenn" });

const ton = (e) => {
  const z = String((e && (e.ton || e.zustand || e.status)) || "").toLowerCase();
  if (ROT.has(z)) return "rot";
  if (ORANGE.has(z) || (e && (e.offen === true || e.ausnahme === true))) return "orange";
  return null;
};
const zahl = (x) => (x == null || x === "" || !Number.isFinite(Number(x)) ? null : Number(x));
const wertVon = (x) => (typeof x === "string" && x.trim() && zahl(x) == null ? x : zahl(x));   // les lecteurs O3 donnent déjà la valeur en mots
// Le geste existant de chaque Bereich du lecteur Regelkreis (O3) : l'onglet de la Zwilling-Steuerung qui règle déjà.
const BEREICH_GESTE = Object.freeze({ fristen: "fristen", selbst: "autonomie", eskalation: "einstellen", draehte: "einstellen" });
const ablaufTon = (e) => (e && e.art === "dran" ? (e.fristLage === "ueberfaellig" ? "rot" : e.fristLage === "heute" ? "orange" : null) : null);
const istLohn = (e) => !!e && (e.schutz === "lohn" || e.gesperrt === true || /(^|[.:_])lohn([.:_]|$)|glied[.:]6/.test(String(e.id || "")));
const ngText = (x) => (x && typeof x === "object" ? String(x.text || x.was || x.id || "") : String(x));

/** Les « nicht gemessen » de tous les lecteurs, sans doublon, avec leur lecteur. */
export function nichtGemessenAus(lesen = {}) {
  const aus = [];
  for (const [n, r] of Object.entries(lesen || {})) for (const x of (r && r.nichtGemessen) || []) aus.push({ quelle: QUELLE[n] || n, was: ngText(x) });
  return aus;
}

/** Blick Leitstand. → { zeigen: [...], ohneGeste: n, nichtGemessen: [...], gelesen: bool } */
export function ausnahmenFiltern(lesen = {}) {
  const alle = [];
  for (const [n, r] of Object.entries(lesen || {})) for (const e of (r && r.eintraege) || []) {
    const t = ton(e) || ablaufTon(e); if (!t) continue;
    const dran = e.art === "dran";
    alle.push({ quelle: QUELLE[n] || n, ton: t, id: e.id || e.ketteId || null, titel: String(dran ? `${e.name || ""}${e.nr ? ` · Schritt ${e.nr}` : ""}${e.schritt ? `: ${e.schritt}` : ""}` : e.titel || e.name || e.id || ""),
      grund: e.grund || e.motiv || (dran ? (e.fristLage === "ueberfaellig" ? "Frist vorbei" : "Frist heute") : null), profil: e.profil || null, stunden: zahl(e.stunden),
      geste: e.geste || e.ziel || (dran ? { view: "tagesbericht", anker: null } : null) });
  }
  const mit = alle.filter((a) => a.geste);
  mit.sort((a, b) => (a.ton === b.ton ? 0 : a.ton === "rot" ? -1 : 1) || ((b.stunden ?? -1) - (a.stunden ?? -1)) || a.titel.localeCompare(b.titel, "de"));
  const gelesen = Object.values(lesen || {}).some((r) => r && Array.isArray(r.eintraege) && r.stand !== "fehler" && !(r.nichtGemessen || []).length);
  return { zeigen: mit, ohneGeste: alle.length - mit.length, nichtGemessen: nichtGemessenAus(lesen), gelesen };
}

/** Le droit de régler : profil de la Leitung ET droit serveur (le serveur gagne toujours). → { darf, grund } */
export function regelnDarf(profil, serverDarf) {
  if (planspielRechteAn()) return serverDarf === true ? { darf: true, grund: null } : { darf: false, grund: NUR_ANSEHEN };
  if (!VUES_LEITUNG.includes(profil)) return { darf: false, grund: "Nur Geschäftsführung und Administrator stellen ein. Du siehst alles." };
  if (serverDarf !== true) return { darf: false, grund: "Der Server gibt dir dieses Recht gerade nicht." };
  return { darf: true, grund: null };
}

/** Blick Regler. → { schrauben: [...], nichtGemessen: [...] } ; chaque vis porte son geste existant et son droit. */
export function stellschraubenFiltern(lesen = {}, { profil = null, serverDarf = false } = {}) {
  const recht = regelnDarf(profil, serverDarf);
  const schrauben = [];
  for (const [n, r] of Object.entries(lesen || {})) for (const e of (r && r.eintraege) || []) {
    if (!e) continue;
    const rk = n === "regelkreis" && typeof e.darfEinstellen === "boolean" && (String(e.id || "").startsWith("rk.soll.") || BEREICH_GESTE[e.bereich]);
    if (!(STELL.has(e.art) || e.stellschraube === true || rk)) continue;
    const lohn = istLohn(e);
    const geste = (typeof e.geste === "string" && e.geste) || (rk ? (String(e.id).startsWith("rk.soll.") ? "ziele" : BEREICH_GESTE[e.bereich]) : null);
    const leserNein = e.darfEinstellen === false && recht.darf;   // le lecteur sait que le serveur refuse ce réglage-là
    schrauben.push({ quelle: QUELLE[n] || n, art: e.art || e.bereich || "soll", id: e.id || null, titel: String(e.titel || e.name || e.id || ""), wert: wertVon(e.wert), einheit: e.einheit || null, geste,
      darf: lohn || leserNein ? false : recht.darf && !!geste, grund: lohn ? "Lohn: sichtbar, nie einstellbar." : leserNein ? "Diese Stellschraube ist gerade gesperrt." : (recht.grund || (geste ? null : "Für diese Stellschraube gibt es noch keinen Knopf.")) });
  }
  return { schrauben, nichtGemessen: nichtGemessenAus(lesen) };
}

/** Une valeur pour l'écran : « nicht gemessen » si inconnue, jamais 0 inventé ; « Std. », jamais « h ». */
export function wertText(wert, einheit) {
  if (wert == null) return "nicht gemessen";
  if (typeof wert === "string") return wert.replace(/(\d) h\b/g, "$1 Std.");
  const z = String(Math.round(wert * 10) / 10).replace(".", ",");
  const e = einheit === "h" || einheit === "stunden" ? "Std." : einheit;
  return e ? `${z} ${e}` : z;
}
