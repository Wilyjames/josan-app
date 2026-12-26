// ============================================================
//  K3 · 01.10.2026 : UNE RÉPONSE CITE SES SOURCES.
//  (Concept Datencenter v3 §10 ; mission K3, livrable ① : « Une réponse à
//  "quels LN manquent pour ce chantier ?" CITE les exigences, les périodes et
//  les documents examinés, et distingue les sources lues de celles qu'elle n'a
//  pas pu lire. Une réponse sans ses sources n'est pas une réponse. »)
//
//  CE FICHIER NE CALCULE RIEN DE NEUF. La couverture vient du moteur de K2
//  (`kastenDeckungLesen`, la même lecture que le Nachweis-Paket) ; la réponse
//  la met en phrases DÉCOUPÉES (`teile : [{ zahl, text }]`), parce qu'une phrase
//  qui porte un nombre n'est pas une clé de traduction : l'écran traduit le
//  texte et pose le nombre à côté.
//
//  TROIS RÉPONSES POSSIBLES, JAMAIS DEUX : « il manque ceci » (lu, et des
//  Schichten ouvertes nommées), « rien ne manque » (lu, et tout est couvert),
//  « je ne peux pas répondre » (une source, un droit ou une confirmation
//  manque, et la cause est dite). Un « rien ne manque » n'est jamais rendu sur
//  une lecture partielle.
// ============================================================
import { DECKUNG, DECKUNG_SATZ } from "../../lib/dokument/deckung.js";
import { kastenDeckungLesen } from "./nachweisPaketVorbereiten.js";

export const ANTWORT_ART = Object.freeze({ FEHLT: "fehlt", NICHTS_FEHLT: "nichts_fehlt", NICHT_BEANTWORTBAR: "nicht_beantwortbar" });

/** La réponse, à partir d'une lecture déjà faite (pure). */
export function lnFehlenAntwort(lesung, { kasten = null, zeitraum = null } = {}) {
  const d = lesung && lesung.deckung ? lesung.deckung : null;
  if (!d) {
    return { art: ANTWORT_ART.NICHT_BEANTWORTBAR, kasten, zeitraum, teile: [{ zahl: null, text: "Die Deckung wurde nicht gelesen." }],
      anforderung: null, fehlend: null, geprueft: null, quellen: { gelesen: [], nichtGelesen: null } };
  }
  const a = d.anforderung || null;
  const nichtGelesen = Array.isArray(lesung.fehlendeQuellen) ? lesung.fehlendeQuellen.slice() : null;
  const zugriff = (d.fehlend || []).filter((f) => f && f.art === "zugriff");
  const art = d.ergebnis === DECKUNG.NICHT_BEWERTET ? ANTWORT_ART.NICHT_BEANTWORTBAR
    : d.ergebnis === DECKUNG.GEDECKT ? ANTWORT_ART.NICHTS_FEHLT : ANTWORT_ART.FEHLT;
  const offen = Array.isArray(d.fehlend) ? d.fehlend.filter((f) => f && f.sid) : [];
  const teile = [];
  if (art === ANTWORT_ART.FEHLT) teile.push({ zahl: offen.length, text: "Schichten ohne gedeckten Leistungsnachweis" });
  if (art === ANTWORT_ART.NICHTS_FEHLT) teile.push({ zahl: d.anteil ? d.anteil.gedeckt : null, text: "Schichten gedeckt, es fehlt kein Leistungsnachweis" });
  if (art === ANTWORT_ART.NICHT_BEANTWORTBAR) {
    teile.push({ zahl: null, text: zugriff.length ? "Keine Leseberechtigung für diese Nachweise: nicht bewertet"
      : (nichtGelesen && nichtGelesen.length ? "Nicht beantwortbar: eine Quelle wurde nicht gelesen"
        : "Nicht beantwortbar: eine Leistung ist nicht bestätigt oder eine Angabe fehlt") });
  }
  teile.push({ zahl: null, text: DECKUNG_SATZ[d.ergebnis] });
  return {
    art, kasten, zeitraum, teile, anteil: d.anteil || null,
    // L'EXIGENCE APPLIQUÉE, et sa source : la réponse dit au nom de quelle règle
    // elle parle.
    anforderung: a ? { code: a.code, quelle: a.quelle, autoritaet: a.autoritaet, regelVersion: a.regelVersion || null } : null,
    // LES PÉRIODES : chaque Schicht ouverte, son jour et son état.
    fehlend: offen.map((f) => ({ sid: f.sid, datum: f.datum, ergebnis: f.ergebnis, text: f.text })),
    // LES DOCUMENTS EXAMINÉS : ceux qui couvrent, et ceux que le Postfach a lus.
    geprueft: {
      belege: Array.isArray(d.belege) ? d.belege.slice() : [],
      dossiers: Array.isArray(lesung.dossiers) ? lesung.dossiers.map((x) => x.id) : null,
    },
    // LES SOURCES LUES ET CELLES QUI NE L'ONT PAS ÉTÉ.
    quellen: { gelesen: Array.isArray(lesung.gelesen) ? lesung.gelesen.slice() : [], nichtGelesen },
  };
}

/** La question posée au Datencenter : lit, puis répond. */
export async function lnFehlenFragen({ kasten = null, kaesten = null, zeitraum = null, weeks = [], drole = null, bekanntAm = null } = {}) {
  const lesung = await kastenDeckungLesen({ kaesten: kaesten || (kasten ? [kasten] : []), zeitraum, weeks, drole, bekanntAm });
  return lnFehlenAntwort(lesung, { kasten, zeitraum });
}
