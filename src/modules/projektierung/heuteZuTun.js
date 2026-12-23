// ============================================================
//  PROJEKTIERUNG · « HEUTE ZU TUN » (calcul pur)
//
//  Concept d'optimisation, Baustein 5 (« Go » du propriétaire, 17.11.2026) :
//  l'accueil du module ne demande plus de lire trois tableaux. Une seule
//  liste dit ce qu'il y a à faire, le plus pressé d'abord, une phrase et UN
//  bouton par ligne.
//
//  Ce fichier ne juge rien lui-même. Il range ce que deux calculs du module
//  disent déjà :
//    · `tafel()` (wochenplanBindung.js) : le plan à lire, la Projektierung à
//      finir, la Planprüfung qui attend, le plan qui expire, la Schicht qui
//      devrait nommer un Sicherungsplan ;
//    · l'Abgleich der Besetzung (besetzungAbgleich.js) : la Schicht dont le
//      personnel s'écarte du plan, celle où personne n'est encore posé.
//  Un calcul qui n'est pas encore rendu (`null`) n'est pas « rien à faire » :
//  `bereit` le dit, et l'écran ne conclut pas à sa place.
//
//  Banc : __tests__/heuteZuTun.test.js
// ============================================================
import { ABGLEICH_STAND } from "./besetzungAbgleich.js";

export const ZU_TUN_ART = Object.freeze({
  ABWEICHUNG: "besetzung_abweichung", UNBESETZT: "besetzung_leer", ERNEUERN: "plan_erneuern", LESEN: "lesen",
  PROJEKTIEREN: "projektieren", PRUEFEN: "pruefen", OHNE_SIPLA: "ohne_sipla", ABLAUF: "ablauf_beachten",
});
/** À date égale : la sécurité de la Schicht d'abord, la paperasse ensuite. */
const RANG = [ZU_TUN_ART.ABWEICHUNG, ZU_TUN_ART.ERNEUERN, ZU_TUN_ART.LESEN, ZU_TUN_ART.PROJEKTIEREN, ZU_TUN_ART.PRUEFEN, ZU_TUN_ART.UNBESETZT, ZU_TUN_ART.OHNE_SIPLA, ZU_TUN_ART.ABLAUF];
/** Le geste d'une ligne : où le bouton mène. */
export const ZU_TUN_ZIEL = Object.freeze({ PLAN: "plan", DOSSIER: "dossier", LESEN: "lesen" });

export const ZU_TUN_SATZ = Object.freeze({
  besetzung_abweichung: "Die Besetzung weicht vom Sicherungsplan ab.",
  besetzung_leer: "Die Schicht ist noch nicht besetzt.",
  plan_erneuern: "Der Sicherungsplan ist außer Kraft oder deckt nicht alle Schichten.",
  lesen: "Der Sicherungsplan ist noch nicht gelesen.",
  projektieren: "Die Projektierung ist noch im Entwurf.",
  pruefen: "Die Projektierung wartet auf die Planprüfung.",
  ohne_sipla: "Die Schicht nennt keinen Sicherungsplan.",
  ablauf_beachten: "Der Sicherungsplan läuft bald ab.",
});
/** Plusieurs Schichten du même plan (ou du même Kasten) tiennent en UNE ligne : « 9 Schichten … ». */
export const ZU_TUN_SATZ_MEHR = Object.freeze({
  besetzung_abweichung: "Schichten weichen in der Besetzung vom Sicherungsplan ab.",
  besetzung_leer: "Schichten sind noch nicht besetzt.",
  ohne_sipla: "Schichten nennen keinen Sicherungsplan.",
});
export const ZU_TUN_KNOPF = Object.freeze({
  besetzung_abweichung: "Im Wochenplan klären", besetzung_leer: "Im Wochenplan besetzen", plan_erneuern: "Dossier öffnen", lesen: "Sicherungsplan lesen",
  projektieren: "Projektierung fertigstellen", pruefen: "Zur Planprüfung", ohne_sipla: "Zur Schicht", ablauf_beachten: "Dossier öffnen",
});

/** Combien de lignes l'écran montre d'abord. */
export const ZU_TUN_ZEIGEN = 6;

const tageBisVon = (heute, datum) => (heute && datum ? Math.round((Date.parse(`${datum}T12:00:00Z`) - Date.parse(`${heute}T12:00:00Z`)) / 86400000) : null);

/**
 * @param {object} p
 * @param {object|null} p.tafel     rendu par `tafel()` ; null = le Wochenplan n'est pas lu
 * @param {object|null} p.abgleich  rendu par `abgleichGesamt()` ; null = pas encore calculé
 * @param {string} p.heute          jour ISO
 * @returns {{bereit:boolean, zeilen:Array<{schluessel:string, art:string, datum:string|null, tageBis:number|null, nummer:string|null,
 *   baustelle:string, satz:string, knopf:string, anzahl:number, bis:string|null, ziel:{typ:string, id?:string, nummer?:string, ziel?:object}}>, zahl:number}}
 */
export function heuteZuTun({ tafel = null, abgleich = null, heute = null, mitQuellen = false } = {}) {   // mitQuellen (K11, 23.12) : chaque ligne garde les Schichten ou le plan dont elle vient (lage1223.js)
  const zeilen = [];
  const zeile = (art, schluessel, mehr) => zeilen.push({ schluessel: `${art}|${schluessel}`, art, satz: ZU_TUN_SATZ[art], knopf: ZU_TUN_KNOPF[art], nummer: null, baustelle: "", datum: null, gruppe: null, ...mehr, tageBis: tageBisVon(heute, mehr.datum) });

  // ── Les Schichten dont le personnel ne suit pas le plan ──
  for (const s of (abgleich && abgleich.schichten) || []) {
    if (s.stand !== ABGLEICH_STAND.ABWEICHUNG && s.stand !== ABGLEICH_STAND.NICHT_BESETZT) continue;
    if (!s.ziel) continue;
    zeile(s.stand === ABGLEICH_STAND.ABWEICHUNG ? ZU_TUN_ART.ABWEICHUNG : ZU_TUN_ART.UNBESETZT, `${s.nummer}|${s.schluessel}`,
      { datum: s.datum, nummer: s.nummer || null, baustelle: s.baustelle || "", gruppe: s.nummer || null, quelle: s, ziel: { typ: ZU_TUN_ZIEL.PLAN, ziel: s.ziel } });
  }

  // ── Les plans : à lire, à finir, à contrôler, à renouveler ──
  for (const z of (tafel && tafel.zeilen) || []) {
    if (!z.aufgabe || !ZU_TUN_SATZ[z.aufgabe]) continue;
    const ziel = z.aufgabe === "lesen" ? { typ: ZU_TUN_ZIEL.LESEN, nummer: z.nummer }
      : z.id ? { typ: ZU_TUN_ZIEL.DOSSIER, id: z.id } : z.ziel ? { typ: ZU_TUN_ZIEL.PLAN, ziel: z.ziel } : null;
    if (!ziel) continue;
    zeile(z.aufgabe, z.nummer, { datum: z.naechste || null, nummer: z.nummer, baustelle: z.baustelle || "", quelle: z, ziel });
  }

  // ── Les Schichten qui devraient nommer un Sicherungsplan ──
  for (const s of (tafel && tafel.ohneSipla) || []) {
    const ziel = s.ziel || (s.weekTag != null && s.bi != null ? { view: "plan", weekTag: s.weekTag, bi: s.bi } : null);
    if (!ziel) continue;
    zeile(ZU_TUN_ART.OHNE_SIPLA, s.schluessel, { datum: s.datum, baustelle: s.baustelle || "", gruppe: s.weekTag != null && s.bi != null ? `${s.weekTag}|${s.bi}` : null, quelle: s, ziel: { typ: ZU_TUN_ZIEL.PLAN, ziel } });
  }

  // Le plus proche d'abord ; sans date à la fin ; à date égale, l'ordre de `RANG`.
  zeilen.sort((a, b) => String(a.datum || "9999").localeCompare(String(b.datum || "9999")) || RANG.indexOf(a.art) - RANG.indexOf(b.art) || a.schluessel.localeCompare(b.schluessel));
  // Les Schichten d'un même plan (personnel) ou d'un même Kasten (sans Sicherungsplan) : UNE ligne,
  // celle de la plus proche, avec leur nombre et la dernière date.
  const aus = [];
  const jeGruppe = new Map();
  for (const z of zeilen) {
    const k = z.gruppe ? `${z.art}|${z.gruppe}` : null;
    const da = k ? jeGruppe.get(k) : null;
    if (da) { da.anzahl += 1; da.quellen.push(z.quelle); if (z.datum && (!da.bis || z.datum > da.bis)) da.bis = z.datum; continue; }
    const neu = { ...z, anzahl: 1, bis: z.datum, quellen: [z.quelle] };
    if (k) jeGruppe.set(k, neu);
    aus.push(neu);
  }
  for (const z of aus) { delete z.gruppe; delete z.quelle; if (!mitQuellen) delete z.quellen; if (z.anzahl > 1 && ZU_TUN_SATZ_MEHR[z.art]) z.satz = ZU_TUN_SATZ_MEHR[z.art]; }
  return { bereit: Boolean(tafel) && Boolean(abgleich), zeilen: aus, zahl: aus.length };
}
