// ============================================================
//  AUD-D15-003 (04.11.2026) — LES DEUX SOURCES QM QUE PERSONNE NE PRODUISAIT.
//
//  Constat (g4) : les règles « Einweisung fehlt vor Schicht » (einweisung_fehlt)
//  et « Kontrolle zu vervollständigen » (kontrolle_offen) de lib/entscheidungen.js
//  lisent `einweisungFehlt` et `kontrolleOffen` — aucun code ne les posait :
//  la file disait « nicht gemessen » pour toujours.
//
//  CE QUI EST COMPTÉ, avec les données que l'app tient déjà :
//   · einweisungFehlt : les jours de Baustelle de la semaine ouverte, à venir
//     (aujourd'hui compris), où une Einweisung est DUE (`zusatz.einweisung.pflicht`)
//     et pas faite — la même règle que la pastille du Kasten
//     (woche.js#zusatzZusammenfassen, `einweisungOffen`). Sans semaine : undefined.
//   · kontrolleOffen : les Baustellenkontrollen (vorlage KONTROLLE_VORLAGE_ID)
//     dont la version qui fait foi est encore « Entwurf » ou « zu ergänzen » alors que leur période
//     est passée (zeitraum.bis, sinon von, avant aujourd'hui). Lu sur les TÊTES
//     des documents (pas le catalogue) ; têtes non lues : undefined.
//  `undefined` = « nicht gemessen », jamais zéro (doctrine de la file).
//  Banc : src/__tests__/aud-d15-003-qm-quellen.test.js
// ============================================================
import { zusatzZusammenfassen } from "../woche.js";
import { tagGeplant } from "../tagMarken.js";
import { dayDate, isoDay } from "../dates.js"; import { statusWirkung } from "../lohn.js"; import { splitUhrzeit } from "../format.js"; import { schichtVorbei } from "../../modules/abwesenheit/trittAn1224.js";
import { KONTROLLE_VORLAGE_ID } from "../kontrolle.js";
import { Z_ENTWURF, Z_ZU_ERGAENZEN, aktuelleVersion } from "../dokument/objekt.js";

const heute = (jetzt) => { const d = jetzt ? new Date(jetzt) : new Date(); return isoDay(new Date(d.getFullYear(), d.getMonth(), d.getDate())); };

/** 24.12.2026 — « vor der Schicht » : eine stornierte oder ausgefallene Schicht findet nicht statt, eine beendete liegt hinter uns. */
function ohneEinsatz(D, d, monday, jetzt) {
  const w = statusWirkung(D.status);
  if (!w.zaehlt || /^Ausfall/.test(w.label)) return true;
  const [von, bis] = splitUhrzeit(D.uhrzeit) || [];
  return schichtVorbei({ tag: d, von, bis }, monday, jetzt ? new Date(jetzt) : new Date());
}

/** Jours de Schicht à venir dont l'Einweisung due n'est pas faite. */
export function einweisungFehltZahl(week, jetzt = null) {
  if (!week || !Array.isArray(week.blocks)) return undefined;
  const h = heute(jetzt);
  let n = 0;
  week.blocks.forEach((b) => {
    (b && Array.isArray(b.days) ? b.days : []).forEach((D, d) => {
      if (!D || !D.z || !tagGeplant(D)) return;
      const dd = dayDate(week.monday, d);
      if (!dd || isoDay(dd) < h || ohneEinsatz(D, d, week.monday, jetzt)) return;
      if (zusatzZusammenfassen(D.z).einweisungOffen) n += 1;
    });
  });
  return n;
}

/** HF1 (13.12, ligne C #36 — l'appelant ne la lit que sous fix:stundenkette_wahrheit_1213) : les MÊMES jours que
 *  einweisungFehltZahl (même règle, même ordre), NOMMÉS — { title, baustelle, tag } — pour que la condition « Person
 *  eingewiesen » compte les heures des Schichten de ce chantier ce jour-là. `length` = le compte d'hier. */
export function einweisungFehltListe(week, jetzt = null) {
  if (!week || !Array.isArray(week.blocks)) return undefined;
  const h = heute(jetzt);
  const out = [];
  week.blocks.forEach((b) => {
    (b && Array.isArray(b.days) ? b.days : []).forEach((D, d) => {
      if (!D || !D.z || !tagGeplant(D)) return;
      const dd = dayDate(week.monday, d);
      if (!dd || isoDay(dd) < h || ohneEinsatz(D, d, week.monday, jetzt)) return;
      if (!zusatzZusammenfassen(D.z).einweisungOffen) return;
      const baustelle = String((b.titles && (b.titles[d] || b.titles.find(Boolean))) || "").trim();
      out.push({ title: baustelle || "Einweisung", baustelle, tag: isoDay(dd) });
    });
  });
  return out;
}

/** Baustellenkontrollen encore en Entwurf après leur période. `koepfe` = têtes des documents. */
export function kontrolleOffenZahl(koepfe, jetzt = null) {
  if (!Array.isArray(koepfe)) return undefined;
  const h = heute(jetzt);
  const kontrollen = koepfe.filter((d) => d && d.vorlage === KONTROLLE_VORLAGE_ID);
  const wurzeln = [...new Set(kontrollen.map((d) => d.wurzel || d.id).filter(Boolean))];
  let n = 0;
  for (const w of wurzeln) {
    const d = aktuelleVersion(kontrollen, w);
    if (!d || ![Z_ENTWURF, Z_ZU_ERGAENZEN].includes(d.zustand || Z_ENTWURF)) continue;   // commencée, pas abgeschlossen
    const z = d.zeitraum || {};
    const ende = String(z.bis || z.von || "").slice(0, 10);
    if (ende && ende < h) n += 1;
  }
  return n;
}
