// ============================================================
//  V2 · LAGE KOMPLETT · modell.js (compte 3, K-LAGE, 19.12) — concept 10.2 (« Prêts / fragiles / bloqués », volet de
//  décision) et 6.1 (les sept maillons), PAR ENGAGEMENT. Trois sous-lots :
//   1. klasse(v)            : bereit / fragil / blockiert + la raison en clair ;
//   2. ketteEinsatz(v, …)   : les 7 maillons de CET engagement, le maillon cassé nommé ;
//   3. entscheidOptionen(…) : ce que le Chef peut décider — rien n'est exécuté, Josan ne fait rien seul.
//  PUR : aucune horloge (jetzt en minutes, passé par l'écran), aucun React. Donnée absente = « nicht gelesen », jamais 0.
//  Le maillon 6 (Freigegeben) n'est JAMAIS lu : aucun Lohn dans le Zwilling. Aucun id technique, aucun motif d'absence.
// ============================================================
import { GLIEDER } from "../../zeit/zahlen.js"; import { lageFreigabeAn } from "../lage/freigabe1221.js";   /* fix:v2_lage_freigabe_1221 (AUS : rien) */ import { fehltText, fehltTat, fehltTitel, istSache } from "../lage/fehltWort1224.js";
import { berlinMinuten, istIsoTag } from "../../kern/zeit.js";

const NG = "nicht gelesen";
const ARRAY = (x) => (Array.isArray(x) ? x : []);

// ---- texte propre : aucun id technique, aucun motif d'absence (seulement « Abwesend ») --------------------------------
const ID_MUSTER = [
  /\bv2[·.\-_][0-9a-f]{3,}\b/gi,                                                  // v2·b9d2, v2-b9d2952717f10ab5
  /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi,            // uuid
  /\b(?:ma|fz|bs|eng|sid|uid|id)[_\-:][0-9a-z_\-]{2,}\b/gi,                       // ma_12, fz-3, eng:ab12
];
const MOTIF = /\b(?:urlaub(?:s?tag)?|krank(?:heit|geschrieben|meldung)?|elternzeit|kur|sonderurlaub|arztbesuch)\b/gi;
export function sauber(text) {
  let t = String(text == null ? "" : text);
  for (const m of ID_MUSTER) t = t.replace(m, "ein Eintrag");
  return t.replace(MOTIF, "Abwesend").replace(/\s{2,}/g, " ").trim();
}

const ungelesen = (v) => Object.entries((v && v.quellen) || {}).filter(([, s]) => s !== "gelesen").map(([k]) => k).sort();
const nurPersonal = (g) => /^Nur Personal geprüft/.test(String(g));
const quelleSatz = (g) => /^Quelle nicht gelesen/.test(String(g));

// ============================================================
//  SOUS-LOT 1 · CLASSEMENT — prêt / fragile / bloqué, avec la raison en clair (concept 10.2, 1.2)
// ============================================================
export const KLASSEN = Object.freeze([
  { key: "blockiert", text: "nicht möglich" },
  { key: "fragil", text: "fragil" },
  { key: "bereit", text: "bereit" },
]);

/** → { key, text, grund } ; la raison est UNE phrase, sans id ni motif. */
export function klasse(v) {
  if (!v) return { key: "fragil", text: "fragil", grund: "Einsatz nicht gelesen" };
  const fehlend = ARRAY(v.fehlend).map(String).filter(Boolean);
  const gruende = ARRAY(v.gruende).map(String);
  const offenQ = ungelesen(v);
  if (v.zustand === "nicht_moeglich") {
    if (fehlend.length) return { key: "blockiert", text: "nicht möglich", grund: sauber(fehlend.some(istSache) ? `${fehltTitel(fehlend)}: ${fehltText(fehlend)}` : `Team nicht vollständig: ${fehlend.join(", ")} fehlt`) };
    const g = gruende.find((x) => !nurPersonal(x) && !quelleSatz(x));
    return { key: "blockiert", text: "nicht möglich", grund: g ? sauber(g) : "Nicht möglich · Grund nicht gelesen" };
  }
  const punkte = ARRAY(v.einzelpunkte).map(String).filter(Boolean);
  if (v.zustand === "zu_bestaetigen" || punkte.length) {
    if (offenQ.length) return { key: "fragil", text: "fragil", grund: sauber(`Quelle nicht gelesen: ${offenQ.join(", ")}`) };
    if (punkte.length) return { key: "fragil", text: "fragil", grund: sauber(punkte[0]) };
    const g = gruende.find((x) => !nurPersonal(x));
    return { key: "fragil", text: "fragil", grund: g ? sauber(g) : "Noch zu bestätigen" };
  }
  if (v.zustand === "bereit") return { key: "bereit", text: "bereit", grund: "Team vollständig · Pflichtquellen gelesen" };
  return { key: "fragil", text: "fragil", grund: "Zustand nicht gelesen" };
}

/** Les compteurs des trois classes (une même liste, aucune perte). */
export function klassenZaehler(verdikte = []) {
  const n = { blockiert: 0, fragil: 0, bereit: 0 };
  for (const v of ARRAY(verdikte)) n[klasse(v).key] += 1;
  return n;
}

// ============================================================
//  SOUS-LOT 2 · LA CHAÎNE DES 7 MAILLONS PAR ENGAGEMENT (concept 6.1, maquette 10.2 « Commande → … → Bilan »)
// ============================================================
// états d'un maillon : "erfuellt" · "offen" (cassé) · "faellig_nicht" (pas encore dû) · "ungelesen" · "nie" (6, jamais lu)
export const GLIED_ZUSTAND_TEXT = Object.freeze({ erfuellt: "erfüllt", offen: "offen", faellig_nicht: "noch nicht fällig", ungelesen: NG, nie: NG });

const naechsterTag = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
/** Les Schichten de la Lage (einsaetze) qui tombent sur ce Einsatz : même Baustelle, même jour (Berlin) de début. */
export function schichtenVon(v, einsaetze) {
  if (!Array.isArray(einsaetze) || !v || !v.segment || !Number.isFinite(v.segment.von)) return null;
  const von = v.segment.von;
  return einsaetze.filter((e) => e && e.geplant && String(e.baustelle || "") === String(v.baustelle || "") && istIsoTag(e.iso)
    && berlinMinuten(e.iso, "00:00") <= von && von < berlinMinuten(naechsterTag(e.iso), "00:00"));
}

function stufe(schichten, nr, label) {
  if (!schichten || !schichten.length) return { zustand: "ungelesen", wert: NG };
  const werte = schichten.map((s) => (s.stufen && typeof s.stufen[nr] === "boolean" ? s.stufen[nr] : null));
  if (werte.every((w) => w === null)) return { zustand: "ungelesen", wert: NG };
  const ja = werte.filter((w) => w === true).length, gel = werte.filter((w) => w !== null).length;
  if (ja === werte.length) return { zustand: "erfuellt", wert: `${ja} von ${werte.length} ${label}` };
  if (gel < werte.length && ja === gel) return { zustand: "ungelesen", wert: `${ja} von ${werte.length} ${label} · Rest ${NG}` };
  return { zustand: "offen", wert: `${ja} von ${werte.length} ${label}` };
}

/** Glied 3 d'une Schicht pas encore finie : `einsaetze` de l'hôte s'arrête à maintenant, le verdict porte { ja, soll }. */
const zusagen = (v, z) => {
  const b = v && v.bestaetigt;
  if (z.zustand !== "ungelesen" || !b || !(b.soll > 0)) return z;
  return { zustand: b.ja === b.soll ? "erfuellt" : "offen", wert: `${b.ja} von ${b.soll} bestätigt` };
};

/**
 * La chaîne de CET engagement → { glieder: [{nr,label,zustand,text,wert}], bruch: {nr,label,text}|null, satz }.
 * Le maillon cassé = le premier « offen » ; sans maillon cassé, le premier non lu est nommé (« nicht gelesen ab … »).
 */
export function ketteEinsatz(v, einsaetze = null, { jetzt = null } = {}) {
  const q = (v && v.quellen) || {};
  const sch = schichtenVon(v, einsaetze);
  const ende = v && v.segment && Number.isFinite(v.segment.bis) ? v.segment.bis : null;
  const vorbei = ende != null && Number.isFinite(jetzt) ? jetzt >= ende : null;   // null = l'heure n'est pas lue
  const glieder = GLIEDER.map((g) => {
    let z;
    if (g.nr === 1) z = { zustand: "ungelesen", wert: NG };   // aucune source de commande par engagement aujourd'hui
    else if (g.nr === 2) {
      if (q.Wochenplan !== "gelesen") z = { zustand: "ungelesen", wert: NG };
      else { const f = ARRAY(v && v.fehlend).map(String).filter(Boolean); z = f.length ? { zustand: "offen", wert: `${fehltTitel(f) === "Offene Rolle" ? "Posten offen" : fehltTitel(f)}: ${fehltText(f)}` } : { zustand: "erfuellt", wert: "Team vollständig" }; }
    } else if (g.nr === 3) z = zusagen(v, stufe(sch, 3, "bestätigt"));
    else if (g.nr === 6 && !lageFreigabeAn()) z = { zustand: "nie", wert: `${NG} · kein Lohn im Zwilling` };   // fix:v2_lage_freigabe_1221 AN : les stufen[6] de l'hôte
    else if (vorbei === false) z = { zustand: "faellig_nicht", wert: "noch nicht fällig" };
    else z = stufe(sch, g.nr, g.nr === 4 ? "durchgeführt" : g.nr === 5 ? "nachgewiesen" : g.nr === 6 ? "freigegeben" : "in der Bilanz");
    return { nr: g.nr, label: g.label, zustand: z.zustand, text: GLIED_ZUSTAND_TEXT[z.zustand], wert: sauber(z.wert) };
  });
  const offen = glieder.find((g) => g.zustand === "offen");
  const ungel = glieder.find((g) => g.zustand === "ungelesen");
  const bruch = offen ? { nr: offen.nr, label: offen.label, art: "offen", text: `Kette bricht bei ${offen.nr} · ${offen.label}: ${offen.wert}` }
    : ungel ? { nr: ungel.nr, label: ungel.label, art: "ungelesen", text: `Kette ${NG} ab ${ungel.nr} · ${ungel.label}` } : null;
  const satz = bruch ? bruch.text : lageFreigabeAn() ? "Kette geschlossen bis zum letzten fälligen Glied" : "Kette geschlossen bis zum letzten fälligen Glied · Freigabe nicht gelesen";
  return { glieder, bruch, satz };
}

// ============================================================
//  SOUS-LOT 3 · LE VOLET DE DÉCISION — ce que le Chef peut décider ; RIEN n'est exécuté
// ============================================================
export const NICHTS_AUSGEFUEHRT = "Wily führt nichts aus. Jede Entscheidung bleibt bei dir.";

/**
 * → [{ key, text, folge, geste }] ; `geste` = "schichten" (vue « Schichten prüfen »), "varianten" (Dossier 17.2) ou null.
 * Chaque option dit ce qu'elle ouvre ou ce qui manque ; aucune n'écrit, n'envoie ni n'affecte.
 */
export function entscheidOptionen(v, kette, { dossierAn = false, schichtenAn = false } = {}) {
  if (!v) return [];
  const k = klasse(v), f = ARRAY(v.fehlend).map(String).filter(Boolean), offenQ = ungelesen(v);
  const bruchNr = kette && kette.bruch && kette.bruch.art === "offen" ? kette.bruch.nr : null;
  const o = [];
  if (f.length) o.push({ key: "ersatz", text: sauber(fehltTat(f)),
    folge: dossierAn ? "Varianten öffnen zeigt Kandidaten auf einer Kopie" : "Varianten sind in dieser Ansicht nicht eingeschaltet.", geste: dossierAn ? "varianten" : null });
  if (bruchNr === 3) o.push({ key: "nachfassen", text: "Bestätigung nachfassen",
    folge: schichtenAn ? "Schichten prüfen öffnet die offenen Antworten" : "Schichten prüfen ist in dieser Ansicht nicht verfügbar.", geste: schichtenAn ? "schichten" : null });
  if (offenQ.length) o.push({ key: "quelle", text: sauber(`Quelle prüfen lassen: ${offenQ.join(", ")}`), folge: `Zuständig: ${NG}`, geste: null });
  if (k.key === "blockiert") o.push({ key: "kunde", text: "Mit dem Auftraggeber verschieben oder absagen", folge: "Nur nach deiner Entscheidung · Wily schreibt nichts", geste: null });
  if (k.key === "bereit" && !o.length) o.push({ key: "beobachten", text: "Nichts zu entscheiden · im Blick behalten", folge: "", geste: null });
  if (!o.length) o.push({ key: "warten", text: "Noch nichts zu entscheiden", folge: `Grund: ${k.grund}`, geste: null });
  return o;
}
