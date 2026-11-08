// ============================================================
//  LE QUALITÄTSBUCH — la chronique du Qualitätsmanagement (01.10.2026). Pur.
//
//  POURQUOI IL EXISTE. La maison tient une règle que deux bancs gardent
//  ensemble : il n'existe pas de profil sans Abteilung à documenter, et il
//  n'existe pas d'Abteilung sans son livre. En créant le quinzième profil
//  (Wortlaut 286), j'ai créé son Abteilung ; ce fichier est l'autre moitié, et
//  c'est le banc `buecher` qui l'a réclamée avant que je l'écrive.
//
//  CE QU'IL LIT, ET IL NE RECALCULE RIEN. Deux matières, celles du concept :
//  les libérations de modèles (Aufgabe 1) et les non-conformités avec leurs
//  six étapes (Aufgaben 4 à 7). Les deux vivent dans leurs modules, et la
//  chronique les RELIT. `nkStatus` et `nkFehlendeSchritte` sont appelés, jamais
//  réécrits : un second jugement du même dossier aurait divergé du premier.
//
//  CE QU'IL NE DIT JAMAIS. Il ne conclut pas qu'une qualité est bonne parce
//  que la période est vide, et il ne compte pas un dossier à moitié rempli
//  comme un dossier traité : « correction déclarée » et « efficacité
//  vérifiée » restent deux colonnes, et le livre affiche les étapes qui
//  manquent plutôt que de les taire. C'est la règle de la maison appliquée à
//  la matière même du Qualitätsmanagement, et il serait difficile de la lui
//  refuser à lui.
// ============================================================
import {
  nkStatus, nkFehlendeSchritte, NK_HERKUNFT, NK_STATUS,
  NK_STATUS_WORT, NK_FEHLT_WORT, NK_SCHWERE_WORT, NK_ART_WORT, nkWirksamkeitWort, nkSichtbareMassnahmen,
} from "../../../lib/audit/nichtkonformitaeten.js";
import {
  neuesBuch, objekt, tabelle, postenTabelle, auffaelligkeit,
  tagVon, tagLabel, imZeitraum, clean, korrekturenAus,
} from "./_gemeinsam.js";

/** Les domaines du Verlauf que cette Abteilung possède. */
export const QS_DOMAENEN = ["qm_freigabe", "nichtkonformitaet"];

const dat = (x, ...felder) => {
  for (const f of felder) { const t = tagVon(x && x[f]); if (t) return t; }
  return "";
};
/** Le libellé d'une étape manquante — EXT-03 (28.10.2026) : LE MOT DE L'ÉCRAN
 *  (NK_FEHLT_WORT, lu aussi par NkRegister.jsx), traduit à la lecture. Le livre
 *  avait ses propres phrases (« nicht abgeschlossen »…) : le PDF ne disait pas
 *  ce que le registre affichait. */
const SCHRITT_TEXT = NK_FEHLT_WORT;

/**
 *  @param welt  { freigaben: {}, nichtkonformitaeten: [], vorlagen: [], verlauf }
 */
export function qualitaetsbuch(welt = {}, { spanne, fokus = "", aktionName = (c) => c } = {}) {
  const buch = neuesBuch({ abteilungId: "qualitaet", spanne });
  const passt = (...namen) => !clean(fokus)
    || namen.some((n) => clean(n).toLowerCase().includes(clean(fokus).toLowerCase()));

  // ---- LES LIBÉRATIONS DE MODÈLES (Aufgabe 1) -----------------------------
  // Le magasin est une carte « modèle → libération » : une entrée par modèle,
  // et l'absence d'entrée veut dire « pas libéré », jamais « libéré hier ».
  const roh = welt.freigaben && typeof welt.freigaben === "object" && !Array.isArray(welt.freigaben)
    ? welt.freigaben : {};
  const freigaben = Object.keys(roh)
    .map((id) => ({ vorlage: id, ...(roh[id] || {}) }))
    .filter((f) => passt(f.vorlage, f.von))
    .filter((f) => imZeitraum(dat(f, "am", "ts"), spanne));

  // ---- LES NON-CONFORMITÉS (Aufgaben 4 à 7) -------------------------------
  const nks = (Array.isArray(welt.nichtkonformitaeten) ? welt.nichtkonformitaeten : [])
    .filter(Boolean)
    .filter((n) => passt(n.titel, n.ziel && n.ziel.bezeichnung))
    .filter((n) => imZeitraum(dat(n, "erfasstAm", "ts"), spanne));

  const offenNk = nks.filter((n) => nkStatus(n) !== "geschlossen");
  const gemeldet = nks.filter((n) => nkStatus(n) === "korrektur_gemeldet");
  const gescheitert = nks.filter((n) => nkStatus(n) === "wirksamkeit_fehlgeschlagen");

  buch.hinweise.push(
    "Eine gemeldete Korrektur ist keine geprüfte Wirksamkeit: beide Zustände stehen getrennt.",
    "Eine leere Periode belegt keine Qualität, sondern nur, dass in ihr nichts erfasst wurde.",
  );

  buch.kennzahlen = [
    { label: "QM-Freigaben erteilt", wert: freigaben.length },
    { label: "Nichtkonformitäten erfasst", wert: nks.length },
    { label: "davon offen", wert: offenNk.length },
    { label: "Korrektur gemeldet, Wirksamkeit offen", wert: gemeldet.length },
    { label: "Maßnahme geprüft und nicht wirksam", wert: gescheitert.length },
  ];

  // ---- UN OBJET PAR MODÈLE LIBÉRÉ ----------------------------------------
  for (const f of freigaben.slice().sort((a, b) => String(a.vorlage).localeCompare(String(b.vorlage)))) {
    buch.objekte.push(objekt({
      art: "vorlage", id: f.vorlage, titel: f.vorlage,
      untertitel: f.version ? `Version ${f.version}` : "",
      bloecke: [postenTabelle("QM-Freigabe", [
        ["Version", f.version || "—"],
        ["Erteilt am", f.am ? tagLabel(tagVon(f.am)) : "—"],
        ["Erteilt von", f.von || "—"],
      ])],
    }));
  }

  // ---- UN OBJET PAR NON-CONFORMITÉ ---------------------------------------
  for (const n of nks.slice().sort((a, b) => String(dat(b, "erfasstAm", "ts")).localeCompare(String(dat(a, "erfasstAm", "ts"))))) {
    const stand = nkStatus(n);
    const fehlt = nkFehlendeSchritte(n).map((s) => SCHRITT_TEXT[s] || s);
    const bloecke = [postenTabelle("Dossier", [
      ["Herkunft", (n.herkunft && NK_HERKUNFT[n.herkunft.art]) || "—"],
      ["Bezug", (n.ziel && (n.ziel.bezeichnung || n.ziel.id)) || "—"],
      ["Erfasst am", dat(n, "erfasstAm", "ts") ? tagLabel(dat(n, "erfasstAm", "ts")) : "—"],
      // EXT-03 : le mot de l'écran, jamais la clé nue (« korrektur_gemeldet », « hoch »).
      ["Stand", NK_STATUS.includes(stand) ? NK_STATUS_WORT[stand] : "—"],
      ["Schwere", (n.bewertung && (NK_SCHWERE_WORT[n.bewertung.schwere] || n.bewertung.schwere)) || "—"],
      ["Wesentlich im Sinne des Auftraggebers", n.bewertung && n.bewertung.wesentlich != null
        ? (n.bewertung.wesentlich ? "ja" : "nein") : "—"],
      // Le point que la lettre regarde : la vérification par la même personne
      // ne se cache pas, elle se dit.
      ["Wirksamkeit von derselben Person geprüft", n.wirksamkeit
        ? (n.wirksamkeit.selbstgeprueft ? "ja" : "nein") : "—"],
      // EXT-03 : ce que le dossier de l'écran montre aussi.
      ["Sofortmaßnahme", (n.sofortmassnahme && n.sofortmassnahme.text) || "—"],
      ["Wirksamkeit", nkWirksamkeitWort(n)],
    ])];
    // EXT-03 : LES MESURES, comme l'écran les liste (une mesure retirée n'en
    // est plus une). Un dossier d'écart sans ses mesures n'est pas un dossier.
    // AUD-D15-004 (04.11.2026) : l'écran écrit la Frist TT.MM.JJJJ — le livre aussi.
    const massnahmen = nkSichtbareMassnahmen(n);
    if (massnahmen.length) {
      bloecke.push(tabelle(buch, {
        titel: "Maßnahmen",
        spalten: [["Art", "art"], ["Maßnahme", "text"], ["Verantwortlich", "verantwortlich"], ["Frist", "frist"], ["Stand", "stand"]],
        objekte: massnahmen.map((m) => ({
          art: NK_ART_WORT[m.art] || m.art || "", text: clean(m.text), verantwortlich: clean(m.verantwortlich),
          frist: tagLabel(tagVon(m.frist)), stand: m.gemeldetAm ? "Erledigt gemeldet" : "Offen",
        })),
      }));
    }
    if (fehlt.length) {
      // 16.10.2026 · BUGS-947 JOSAN-V2-F12 — LA TABLE DES ETAPES MANQUANTES
      // SORTAIT VIDE. Les colonnes etaient donnees en OBJETS
      // (`{ kopf, wert }`), or `tabelleAus` (logic.js l.385) ne retient que
      // les colonnes en TABLEAU : `spalten.filter((s) => Array.isArray(s) &&
      // s.length >= 2)`. La table partait donc sans aucune colonne, et ses
      // lignes sans aucune cellule — les etapes qui manquent n'apparaissaient
      // JAMAIS au dossier, contre la promesse ecrite en tete de ce fichier.
      // Meme forme que les trente autres tables de ce livre : une colonne en
      // tableau, et des objets qui portent le champ qu'elle nomme.
      bloecke.push(tabelle(buch, {
        titel: "Noch fehlende Schritte",
        spalten: [["Schritt", "schritt"]],
        objekte: fehlt.map((s) => ({ schritt: s })),
      }));
    }
    buch.objekte.push(objekt({
      art: "nichtkonformitaet", id: n.id, titel: n.titel || "—",
      untertitel: NK_STATUS_WORT[stand] || stand, bloecke,
    }));
    if (fehlt.length) {
      buch.offen.push({
        was: `Nichtkonformität unvollständig: ${fehlt.join(", ")}`,
        objekt: n.titel || n.id || "—",
        seit: dat(n, "erfasstAm", "ts"),
        wer: clean(n.erfasstVon) || "",
      });
    }
  }

  // ---- CE QUI SAUTE AUX YEUX ---------------------------------------------
  for (const n of gescheitert) {
    buch.auffaelligkeiten.push(auffaelligkeit({
      regel: "wirksamkeit_fehlgeschlagen", seit: dat(n, "erfasstAm", "ts"),
      text: `Die geprüfte Maßnahme war nicht wirksam: ${n.titel || n.id}. Das Dossier bleibt offen, bis eine neue Maßnahme wirkt.`,
      objekt: n.titel || n.id || "",
    }));
  }
  for (const n of gemeldet) {
    buch.auffaelligkeiten.push(auffaelligkeit({
      regel: "wirksamkeit_offen", seit: dat(n, "erfasstAm", "ts"),
      text: `Korrektur gemeldet, Wirksamkeit noch nicht geprüft: ${n.titel || n.id}.`,
      objekt: n.titel || n.id || "",
    }));
  }

  buch.korrekturen = korrekturenAus(welt.verlauf || [], spanne, { nurDomaenen: QS_DOMAENEN, aktionName });
  buch.anlagen = [];
  buch.leer = !freigaben.length && !nks.length;
  // La forme que le registre attend : `{ buch, maskieren }` et non le livre
  // nu. `maskieren` reste vide : ce livre ne porte aucun nom de personne, il
  // porte des modèles et des dossiers d'écart.
  return { buch, maskieren: [] };
}
