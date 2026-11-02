// ============================================================
//  VT2609 · LE CALENDRIER DÉPLIÉ — PUR, ET SANS VITEST.
//
//  POURQUOI CE FICHIER EXISTE (08.10.2026, lot des sondes manquantes du
//  LAUF 3, concept §7). La sonde `vt2609-zeiterfassung` relit la grille de la
//  Zeiterfassung ligne par ligne et doit dire, pour CHAQUE ligne, quelle
//  Schicht du sol elle montre et combien de minutes son Plan porte. Cette
//  vérité vivait dans `kalender.js`, dans `kalenderEntfalten()` ; mais
//  `kalender.js` importe `vitest` (il pilote l'horloge du rejeu), et une sonde
//  d'écran tourne sous node, hors banc. Recopier le dépliage dans la sonde
//  aurait fait DEUX dépliages d'un seul sol, et le premier correctif de l'un
//  aurait laissé l'autre derrière ([[une-loi-ecrite-en-arithmetique-derive]]).
//
//  Le dépliage vit donc ici, une fois, sans vitest et sans repository, et il a
//  deux lecteurs : `kalender.js`, qui le RÉ-EXPORTE pour que rien de ce qui
//  l'importait déjà ne change de chemin, et le module partagé des sondes
//  (`scripts/v10/schirm/proben/_vt2609-schichten.mjs`).
//
//  CE QUI EST LU CHEZ SON PRODUCTEUR, jamais recopié : les minutes nettes
//  d'une plage horaire viennent de `netMinutes` (src/lib/lohn.js), la même
//  fonction que la paie emploie ; le sol vient de `datensatz.json`, lu ici en
//  direct pour ne pas tirer `welt.js` et ses repositories.
// ============================================================
import { readFileSync } from "node:fs";
import { netMinutes } from "../../../lib/lohn.js";
import { isoDay } from "../../../lib/dates.js";

export const DATENSATZ = JSON.parse(
  readFileSync(new URL("./datensatz.json", import.meta.url), "utf8"));
export const KALENDER = DATENSATZ.kalender;

const D = (iso) => new Date(`${iso}T00:00:00`);
/** Lundi = 0, dimanche = 6 — la semaine du plan, pas celle de `getDay()`. */
export const wochentag = (iso) => (D(iso).getDay() + 6) % 7;
export const werktag = (iso) => wochentag(iso) <= 4;
const plusMin = (hhmm, min) => {
  const [h, m] = hhmm.split(":").map(Number);
  const t = (h * 60 + m + min) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

/** L'heure de fin qui rend EXACTEMENT `netto` minutes payées, Pausenregel comprise. */
export const bisFuerNetto = (von, netto) => {
  for (let brut = netto; brut <= netto + 180; brut++) {
    if (netMinutes(von, plusMin(von, brut)) === netto) return plusMin(von, brut);
  }
  throw new Error(`Ausgleich: keine Brutto-Zeit ergibt ${netto} Netto-Minuten`);
};

/** Les jours ouvrés d'une absence, bornes comprises. */
export function absenzTage(a) {
  const out = [];
  for (let d = D(a.von); isoDay(d) <= a.bis; d.setDate(d.getDate() + 1)) if (werktag(isoDay(d))) out.push(isoDay(d));
  return out;
}

/** La fiche d'un chantier, par clé, par nom ou par A-Nummer. */
export const baustelleVon = (key) => {
  const k = String(key || "").trim();
  const K = k.toUpperCase();
  return (DATENSATZ.baustellen || []).find((b) =>
    b.key === k || b.key.toUpperCase() === K
    || b.name === k || b.name.toUpperCase() === K
    || b.anr === k) || null;
};
export const baustelleName = (key) => (baustelleVon(key) || {}).name || key;
export const maVon = (id) => {
  const k = String(id || "").trim();
  const K = k.toLowerCase();
  return (DATENSATZ.mitarbeiter || []).find((m) =>
    m.id === k || m.id === K || m.name === k || m.testRolle === k
    || String(m.testRolle).toLowerCase() === K) || null;
};
export const maName = (id) => (maVon(id) || {}).name || id;

// ------------------------------------------------------------
//  LE CALENDRIER DÉPLIÉ — pur. Deux lectures rendent le même calendrier.
// ------------------------------------------------------------
export function kalenderEntfalten() {
  const schichten = []; const abwesenheiten = []; const schulungen = []; const buero = [];
  for (const [maId, spec] of Object.entries(KALENDER.mitarbeiter)) {
    for (const s of spec.sonder || []) {
      let bis = s.bis;
      // La Schicht justierbar : son delta de minutes est une inconnue dérivée.
      if (s.justierbar && +s.delta) bis = bisFuerNetto(s.von, netMinutes(s.von, s.bis) + (+s.delta));
      schichten.push({ ...s, bis, maId });
    }
    for (const a of spec.abwesenheit || []) {
      abwesenheiten.push({ ...a, maId });
      if (a.typ === "up") schulungen.push({ maId, von: a.von, bis: a.bis, thema: a.grund || "Sicherheitsunterweisung (UP)" });
    }
    for (const b of spec.buero || []) buero.push({ ...b, maId });
    for (const g of spec.ausgleich || []) {
      if (!(+g.minuten > 0)) continue;
      schichten.push({ datum: g.datum, funktion: g.funktion, von: g.von,
        bis: bisFuerNetto(g.von, +g.minuten), baustelle: g.baustelle,
        fall: `Ausgleich (dérivé — cellule ${g.zelle})`, maId });
    }
  }
  schichten.sort((a, b) => a.datum.localeCompare(b.datum) || a.maId.localeCompare(b.maId) || a.von.localeCompare(b.von));
  return { schichten, abwesenheiten, schulungen, buero, absenzTage };
}

/** Les minutes NETTES du Plan d'une Schicht dépliée — par `netMinutes`, jamais
 *  par une soustraction d'heures écrite ici. */
export const planMinuten = (s) => (s && s.von && s.bis ? netMinutes(s.von, s.bis) : null);
