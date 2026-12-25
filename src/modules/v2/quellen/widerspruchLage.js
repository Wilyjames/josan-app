// ============================================================
//  QUELLEN · 19.12.2026 — A42 : le détecteur A20 (zeit/widerspruch.js) BRANCHÉ dans la Lage, clé fix:quellen_widerspruch_1219 (AUS).
//  Le fait comparé : « telle personne, tel jour ». Deux sources DÉJÀ CHARGÉES par l'app (appStand, aucune requête) :
//   · le Wochenplan (`weeks`, lu par personal/lesen/wocheLesen.js#schichtenAusWochen, sans paie) : « eingeteilt » ;
//   · les Abwesenheiten (`antraege`, juge sans paie anschluss/juges#abwesendAm : seulement « abwesend », JAMAIS le motif).
//  Chacune avec son heure de lecture (appStand.js#appStandZeiten : le moment où le relais a reçu la référence).
//  Si les deux disent le contraire → un constat : les DEUX sources, leur valeur, leur heure ; la conclusion « Schicht
//  besetzt » passe en « ausgesetzt » (audit13#schluesseNachQuellen, la règle 13.3 — pas une copie).
//  Droits (anschluss/sicht.js, lecteur L) : sans `darf.plan`, rien (pas de Lage) ; sans `darf.antraege`, les Abwesenheiten
//  sont une source PROTÉGÉE : jamais comparées, jamais nommées (aucun constat). Les noms : le bureau (darf.plan) les voit.
//  Fenêtre : aujourd'hui (Berlin) et les 13 jours suivants. Au plus MAX constats, puis « + n weitere ».
//  PUR : aucune horloge (`jetzt` passé), aucun réseau, aucune écriture.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { schichtenAusWochen } from "../personal/lesen/wocheLesen.js";
import { abwesendAm } from "../anschluss/juges/richter.js";
import { widersprueche, mitWiderspruch, QUELLEN_WIDERSPRUCH_SCHLUESSEL } from "../zeit/widerspruch.js";
import { schluesseNachQuellen } from "../zeit/audit13.js";
import { berlinTeile, plusTage } from "../kern/zeit.js";

export const MAX = 5;
const txt = (v) => (v == null ? "" : String(v)).trim();
const tagText = (iso) => { const [j, m, d] = String(iso).split("-"); return `${d}.${m}.${j}`; };
const sicher = (f) => { try { return f(QUELLEN_WIDERSPRUCH_SCHLUESSEL) === true; } catch { return false; } };

const standVon = (b, q) => (b.a.quelle === q ? b.a : b.b).stand;
/**
 * @param o { stand: appStand() ({ weeks, antraege, … }), zeiten: appStandZeiten() ({ weeks, antraege } minutes), leser: L (sicht.js),
 *            jetzt: minute epoch, an: lecteur de clés }
 * @returns null (AUS, pas de Lage, rien lu) | { befunde: [{ gegenstand, a, b, text, schluss }], weitere: n }
 */
export function lageWidersprueche({ stand = null, zeiten = {}, leser = null, jetzt = null, an = schalterAn } = {}) {
  if (!sicher(an) || !stand || typeof stand !== "object" || !leser || !leser.darf || !leser.darf.plan || !Number.isInteger(jetzt)) return null;
  if (!Array.isArray(stand.weeks)) return null;
  const heute = berlinTeile(jetzt).tag, bis = plusTage(heute, 13);
  const z = zeiten && typeof zeiten === "object" ? zeiten : {};
  const abwesenheitErlaubt = !!leser.darf.antraege;
  const lesungen = [], schicht = new Map(), jeSchicht = new Map();
  for (const s of schichtenAusWochen(stand.weeks)) {
    if (!s || s.storniert || s.datum < heute || s.datum > bis) continue;
    for (const p of s.personen || []) {
      const gegenstand = `${txt(p.name) || "Mitarbeiter"} · ${tagText(s.datum)}`;
      lesungen.push({ gegenstand, quelle: "Wochenplan", wert: "eingeteilt", gelesenAm: z.weeks });
      if (!schicht.has(gegenstand)) schicht.set(gegenstand, `${txt(s.baustelle) || "—"} · ${tagText(s.datum)}`);
      jeSchicht.set(gegenstand, [...(jeSchicht.get(gegenstand) || []), { engagementId: s.engagementId, name: txt(p.name) || "Mitarbeiter", funktion: txt(p.funktion) }]);
      if (abwesenheitErlaubt && abwesendAm({ id: txt(p.maId), name: txt(p.name) }, stand.antraege, s.datum) === true) {
        lesungen.push({ gegenstand, quelle: "Abwesenheiten", wert: "abwesend", gelesenAm: z.antraege });
      }
    }
  }
  const alle = widersprueche(lesungen, { readFrom: { [QUELLEN_WIDERSPRUCH_SCHLUESSEL]: "an" }, jetzt });
  const befunde = alle.slice(0, MAX).map((b) => {
    const quellen = mitWiderspruch([{ name: "Wochenplan", gelesen: true }, { name: "Abwesenheiten", gelesen: true }], [b]);
    const w0 = schicht.get(b.gegenstand) || "—"; const [r] = schluesseNachQuellen([{ id: b.gegenstand, text: `Schicht ${schicht.get(b.gegenstand) || "—"} besetzt`, braucht: [{ quelle: "Wochenplan", fest: true }, { quelle: "Abwesenheiten" }] }], quellen, jetzt);
    const [name, am] = b.gegenstand.split(" · "), ort = w0.split(" · ")[0];   // A1 24.12 : la phrase dit qui, quand, où et quoi faire (avant : « abwesend (…) ≠ eingeteilt (…) »)
    return { ...b, text: `${name} ist am ${am} abwesend (Abwesenheiten, ${standVon(b, "Abwesenheiten")}), steht im Wochenplan (${standVon(b, "Wochenplan")}) aber auf ${ort}.`, schluss: { folge: r.folge, text: r.folge === "ausgesetzt" ? "Die Schicht gilt nicht als besetzt, bis die Einsatzleitung den Plan oder die Abwesenheit ändert." : r.text } };
  });
  const schichten = alle.flatMap((b) => jeSchicht.get(b.gegenstand) || []);   // JUMEAU-2 25.12 : TOUTES les Schichten touchées, pas seulement les 5 dites
  return { befunde, weitere: Math.max(0, alle.length - befunde.length), ...(schichten.length ? { schichten } : {}) };
}

/** JUMEAU-2 (25.12.2026) : la phrase du haut dit « Die Schicht gilt nicht als besetzt » ; la liste du dessous la rangeait sous « zu prüfen ».
 *  La même Schicht (même engagementId) est « nicht möglich » tant que la personne est absente : un seul jugement sur l'écran.
 *  Une raison est ici une PHRASE, comme partout dans l’écran (l’objet { code, text } du noyau faisait tomber la Lage). Rien de touché : la même liste, à l’identité près. Les raisons de la Lage sont des phrases (Teile.jsx, V2LageVoll.jsx) : un objet { code, text } faisait tomber toute la page. */
export function verdikteOhneAbwesende(verdikte, widerspruch) {
  const liste = widerspruch && Array.isArray(widerspruch.schichten) ? widerspruch.schichten : [];
  if (!liste.length || !Array.isArray(verdikte)) return verdikte;
  const je = new Map(); for (const s of liste) je.set(s.engagementId, [...(je.get(s.engagementId) || []), s]);
  return verdikte.map((v) => {
    const wer = v && je.get(v.engagementId); if (!wer) return v;
    const da = Array.isArray(v.fehlend) ? v.fehlend : [];
    return { ...v, zustand: "nicht_moeglich", fehlend: da.length ? da : wer.map((s) => `1 × ${s.funktion || "Person"}`),
      gruende: [...wer.map((s) => `${s.name} ist abwesend: Die Schicht gilt nicht als besetzt`), ...(Array.isArray(v.gruende) ? v.gruende : [])] };
  });
}
