// ============================================================
//  PROJEKTIERUNG · L'ÉTAT D'UNE SCHICHT (calcul pur)
//
//  Ordre du propriétaire, 16.11.2026 : « le raccord avec le reste de l'app
//  doit être optimisé ». La Schicht du Wochenplan montre, pour chaque numéro
//  de Sicherungsplan qu'elle cite, où en est sa Projektierung :
//
//      fehlt · Entwurf · zur Prüfung · geprüft · abgelaufen
//
//  D'OÙ VIENT CHAQUE MOT.
//    · le numéro : `siplaNummern` (wochenplan.js), lu dans les quatre champs
//      de texte du Zusatz (`ZUSATZ_TEXTFELDER`), comme `offeneSipla` ;
//    · l'état : la ligne d'index du dossier (`repository.js`, `eintragVon` :
//      id, nummer, zustand, version, geaendert, planer, pruefer) ;
//    · la validité : « In Kraft ab » / « Außer Kraft ab » du plan lu
//      (`geltung(kopf)`, wochenplan.js). L'index ne la porte pas : elle est
//      lue dans le dossier par `verbindungLaden`, ou portée par la ligne
//      d'index le jour où `eintragVon` la range (champ `geltung`).
//
//  CE QUI NE SE DÉCIDE PAS SE DIT. Un dossier sans validité lue n'est jamais
//  dit « abgelaufen » ni « gültig » : il garde son état et porte l'alerte
//  `geltung_unbekannt`. Plusieurs dossiers pour un même numéro : la
//  lecture la plus récente est montrée, et l'alerte `mehrere_dossiers` le dit. Les phrases
//  sont dans hinweisTextVerbindung.js.
//
//  Ce fichier n'importe aucun magasin. `verbindungLaden` reçoit la porte de
//  lecture en paramètre (`projektierungRepository`, ou sa doublure au banc).
//
//  Banc : src/modules/projektierung/__tests__/verbindung.test.js
// ============================================================
import { ZUSATZ_TEXTFELDER } from "../einsatzsteuerung/zusatz.js";
import { geltung, siplaNummern } from "./wochenplan.js";
import { nummerKanon } from "./siplaNummer.js";

export const STAND = Object.freeze({
  FEHLT: "fehlt", ENTWURF: "entwurf", ZUR_PRUEFUNG: "zur_pruefung", GEPRUEFT: "geprueft", ABGELAUFEN: "abgelaufen",
});

/** Le mot de chaque état, en allemand (passe par `tt()` à l'écran). */
export const STAND_WORT = Object.freeze({
  fehlt: "fehlt", entwurf: "Entwurf", zur_pruefung: "zur Prüfung", geprueft: "geprüft", abgelaufen: "abgelaufen",
});

/** L'état du dossier (dossier.js, `ZUSTAND`) → l'état montré. « exportiert »
 *  est un dossier contrôlé dont la feuille est sortie : il reste « geprüft ». */
const AUS_ZUSTAND = Object.freeze({
  entwurf: STAND.ENTWURF, zur_pruefung: STAND.ZUR_PRUEFUNG, geprueft: STAND.GEPRUEFT, exportiert: STAND.GEPRUEFT,
});
const RANG = Object.freeze({ entwurf: 1, zur_pruefung: 2, geprueft: 3, exportiert: 3 });

const ISO_TAG = /^\d{4}-\d{2}-\d{2}$/;
const tag = (v) => (typeof v === "string" && ISO_TAG.test(v) ? v : null);
const gross = nummerKanon;
const zeitraum = (g) => (g && tag(g.von) && tag(g.bis) ? { von: g.von, bis: g.bis } : null);

/** Les numéros de Sicherungsplan cités par le Zusatz d'une Schicht. */
export function nummernDerSchicht(z) {
  if (!z || typeof z !== "object") return [];
  return siplaNummern(ZUSATZ_TEXTFELDER.map((f) => (typeof z[f] === "string" ? z[f] : "")).join("\n"));
}

/** Tous les numéros cités dans le Wochenplan, triés, sans doublon. */
export function nummernImPlan(weeks) {
  const alle = new Set();
  for (const week of Array.isArray(weeks) ? weeks : []) {
    for (const block of (week && week.blocks) || []) {
      for (const t of (block && block.days) || []) for (const n of nummernDerSchicht(t && t.z)) alle.add(n);
    }
  }
  return [...alle].sort();
}

/**
 * Le dossier d'un numéro parmi les lignes d'index : la lecture la plus récente
 * fait foi (la même règle que le tableau de bord, `tafel()`), même si elle n'est
 * pas encore contrôlée : le contrôle de l'ancienne lecture ne vaut pas pour elle.
 * À égalité, le plus avancé, puis le plus récemment modifié. `weitere` = le
 * nombre d'autres dossiers du même numéro.
 */
export function dossierZurNummer(eintraege, nummer) {
  const n = gross(nummer);
  const gleiche = (Array.isArray(eintraege) ? eintraege : [])
    .filter((e) => e && typeof e.id === "string" && gross(e.nummer) === n && RANG[e.zustand]);
  if (!n || !gleiche.length) return { eintrag: null, weitere: 0 };
  const gelesen = (e) => String(e.angelegt || e.geaendert || "");
  gleiche.sort((a, b) => gelesen(b).localeCompare(gelesen(a)) || (RANG[b.zustand] - RANG[a.zustand])
    || String(b.geaendert || "").localeCompare(String(a.geaendert || "")) || (a.id < b.id ? -1 : 1));
  return { eintrag: gleiche[0], weitere: gleiche.length - 1 };
}

/**
 * L'état de la Projektierung d'UN numéro, vu d'un jour.
 * @param {string} nummer
 * @param {Array} eintraege  lignes d'index, avec `geltung` quand elle est lue
 * @param {{datum?: string|null, heute?: string|null}} bezug
 *        `datum` : le jour de la Schicht (ISO) ; `heute` : le jour courant,
 *        qui sert seulement quand le jour de la Schicht est inconnu.
 * @returns {{nummer, stand, zustand, id, version, geltung, imZeitraum, hinweise}}
 */
export function standDerNummer(nummer, eintraege, { datum = null, heute = null } = {}) {
  const n = gross(nummer);
  const { eintrag, weitere } = dossierZurNummer(eintraege, n);
  if (!eintrag) {
    return { nummer: n, stand: STAND.FEHLT, zustand: null, id: null, version: null, geltung: null, imZeitraum: null, hinweise: [] };
  }
  const hinweise = [];
  if (weitere > 0) hinweise.push({ code: "mehrere_dossiers", anzahl: weitere + 1 });
  const g = zeitraum(eintrag.geltung);
  const schichtTag = tag(datum);
  const bezug = schichtTag || tag(heute);
  let stand = AUS_ZUSTAND[eintrag.zustand];
  let imZeitraum = null;
  if (!g) hinweise.push({ code: "geltung_unbekannt" });
  else if (!bezug) hinweise.push({ code: "bezugstag_fehlt" });
  else {
    imZeitraum = bezug >= g.von && bezug <= g.bis;
    if (bezug > g.bis) {
      stand = STAND.ABGELAUFEN;
      hinweise.push({ code: schichtTag ? "schicht_nach_geltung" : "plan_abgelaufen", bis: g.bis });
    } else if (schichtTag && schichtTag < g.von) {
      hinweise.push({ code: "schicht_vor_geltung", von: g.von });
    }
    // Sans jour de Schicht, « pas encore en vigueur aujourd'hui » n'est pas un défaut de la Schicht.
    if (!schichtTag) hinweise.push({ code: "schichttag_unbekannt" });
  }
  return { nummer: n, stand, zustand: eintrag.zustand, id: eintrag.id, version: eintrag.version ?? null, geltung: g, imZeitraum, hinweise };
}

/**
 * La puce d'une Schicht : une ligne par numéro cité, dans l'ordre du texte.
 * @param {object} z  le Zusatz de la cellule de jour
 * @returns {{nummern: string[], zeilen: Array}}
 */
export function schichtVerbindung(z, eintraege, bezug = {}) {
  const nummern = nummernDerSchicht(z);
  return { nummern, zeilen: nummern.map((n) => standDerNummer(n, eintraege, bezug)) };
}

/** Les lignes d'index, chacune avec sa validité quand elle est connue : celle
 *  que la ligne porte déjà, sinon celle lue dans le dossier (`geltungNachId`). */
export function eintraegeMitGeltung(eintraege, geltungNachId = {}) {
  return (Array.isArray(eintraege) ? eintraege : []).filter((e) => e && typeof e.id === "string").map((e) => {
    const g = zeitraum(e.geltung) || zeitraum(geltungNachId && geltungNachId[e.id]);
    return { ...e, geltung: g };
  });
}

/**
 * Lit l'index et, pour les seuls numéros demandés, la validité de leurs
 * dossiers. La porte de lecture est reçue (`auflisten`, `laden`) ; un refus
 * ou une panne de la liste rend `eintraege: null` — « pas lu », qui n'est pas
 * « aucun dossier ». Un dossier illisible garde sa ligne, sans validité.
 * @param {string[]} nummern
 * @param {{auflisten: Function, laden: Function}} repo
 * @returns {Promise<{eintraege: Array|null, frisch: boolean, fehler: string|null}>}
 */
export async function verbindungLaden(nummern, repo) {
  const gesucht = new Set((Array.isArray(nummern) ? nummern : []).map(gross));
  const liste = await repo.auflisten();
  if (!liste || liste.fehler || !Array.isArray(liste.eintraege)) {
    return { eintraege: null, frisch: false, fehler: (liste && liste.fehler) || "nicht_gelesen" };
  }
  const geltungNachId = {};
  let frisch = liste.frisch !== false;
  await Promise.all(liste.eintraege
    .filter((e) => e && !zeitraum(e.geltung) && gesucht.has(gross(e.nummer)))
    .map(async (e) => {
      try {
        const r = await repo.laden(e.id);
        if (!r || r.fehler || !r.dossier) return;
        if (r.frisch === false) frisch = false;
        geltungNachId[e.id] = geltung(r.dossier.modell && r.dossier.modell.kopf);
      } catch { /* la ligne reste sans validité : `geltung_unbekannt` le dira */ }
    }));
  return { eintraege: eintraegeMitGeltung(liste.eintraege, geltungNachId), frisch, fehler: null };
}
