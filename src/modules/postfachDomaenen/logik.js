// ============================================================
//  T39 · 12.11.2026 — LA BOÎTE COMMUNE PAR DOMAINE (Postfach pro Profil).
//  Concept : docs/KONZEPT-POSTFACH-PRO-PROFIL-2026-10-09.md (§3, §4, §5).
//
//  CE FICHIER EST PUR : aucune I/O, aucun React, aucune horloge implicite
//  (`jetzt` vient de l'appelant). Il dit :
//   · QUELS domaines un profil voit — ses vues d'aujourd'hui (`ansichtenVon`,
//     le menu vivant, matrice comprise). Rien de plus : un domaine dont le
//     profil n'ouvre pas l'écran n'est ni montré ni LU.
//   · la forme d'une entrée (§3.2) ;
//   · les trois lectures (§3.3) : zu erledigen, nach Zeitraum, Abdeckung ;
//   · une source muette (§3.1) : `ok:false` = « je n'ai pas pu regarder »,
//     jamais un zéro.
//
//  INTERRUPTEUR `read_from["postfach:domaenen"] = "an"`. AUS par défaut
//  (absent ou toute autre valeur) : rien n'est monté, rien n'est lu, l'app
//  est celle d'aujourd'hui. A l'allume après la preuve.
// ============================================================
import { isoWeek, isoJahr, berlinTag, berlinTageDiff } from "../../lib/dates.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

export const POSTFACH_SCHALTER = "postfach:domaenen";

/** Les domaines branchés sur la coque. `ansicht` = la vue d'aujourd'hui qui
 *  traite ce domaine : c'est ELLE qui ouvre la boîte (droits existants). */
export const DOMAENEN = Object.freeze([
  Object.freeze({ id: "kraftstoff", label: "Kraftstoff-Postfach", ansicht: "fuel", abdeckung: true }),
  Object.freeze({ id: "material", label: "Material-Postfach", ansicht: "material", abdeckung: true }),
  Object.freeze({ id: "lohn", label: "Lohn-Postfach", ansicht: "lohn", abdeckung: false }),
]);

/** Les domaines qu'un profil voit : ceux dont il ouvre déjà l'écran. */
export function sichtbareDomaenen(ansichten) {
  const v = new Set(Array.isArray(ansichten) ? ansichten : []);
  return DOMAENEN.filter((d) => v.has(d.ansicht));
}

export const STAENDE = Object.freeze(["neu", "ueberfaellig", "in_arbeit", "laufend", "erledigt"]);
export const STAND_WORT = Object.freeze({
  neu: "Neu", ueberfaellig: "Überfällig", in_arbeit: "In Arbeit", laufend: "Läuft", erledigt: "Erledigt",
});
/** Ce qui attend un geste du profil. `laufend` (une location en cours sans
 *  signal) n'attend rien ; `erledigt` non plus. */
const OFFEN = new Set(["neu", "ueberfaellig", "in_arbeit"]);

const txt = (v) => String(v == null ? "" : v).trim();

/** Une entrée dans la forme commune (§3.2). Ne fabrique rien : un champ
 *  absent reste `null`. */
export function eintrag(e = {}) {
  const stand = STAENDE.includes(e.stand) ? e.stand : "neu";
  const beleg = ["vorhanden", "teilweise", "fehlt"].includes(e.beleg) ? e.beleg : null;
  return {
    id: txt(e.id) || null,
    domaene: txt(e.domaene) || null,
    art: txt(e.art) || null,
    titel: txt(e.titel),
    objekt: txt(e.objekt) || null,
    zeitraum: txt(e.zeitraum) || null,
    stand,
    herkunft: txt(e.herkunft) || null,
    geste: e.geste && e.geste.ansicht ? { ansicht: txt(e.geste.ansicht), id: txt(e.geste.id) || null } : null,
    datum: txt(e.datum) || null,
    frist: txt(e.frist) || null,
    dokument: e.dokument || null,
    beleg,
  };
}

/** Le résultat d'une source, normalisé. `ok:false` garde son motif et AUCUNE
 *  entrée : une source muette n'est jamais « rien à faire ». */
export function quelleErgebnis(domaene, r) {
  if (!r || r.ok !== true) {
    return { domaene, ok: false, eintraege: null, grund: txt(r && r.grund) || "keine Antwort" };
  }
  const eintraege = (Array.isArray(r.eintraege) ? r.eintraege : [])
    .map((e) => eintrag({ ...e, domaene }));
  return { domaene, ok: true, eintraege, grund: null };
}

/** Lit les sources des domaines VISIBLES seulement. `quellen` = { [domaine]:
 *  async () => ({ ok, eintraege, grund }) }. Une source qui jette est dite
 *  muette, avec sa cause. */
export async function quellenLesen(domaenen, quellen) {
  const liste = Array.isArray(domaenen) ? domaenen : [];
  return Promise.all(liste.map(async (d) => {
    const q = quellen && quellen[d.id];
    if (typeof q !== "function") return quelleErgebnis(d.id, { ok: false, grund: "Quelle nicht angeschlossen" });
    try { return quelleErgebnis(d.id, await q()); }
    catch (err) { return quelleErgebnis(d.id, { ok: false, grund: txt(fehlerKlartext(err)) || "Lesefehler" }); }   // N4 (13.12, app-B MOYEN) : jamais le texte technique brut (TypeError …) à l'écran
  }));
}

// ------------------------------------------------------------
//  LECTURE 1 — ZU ERLEDIGEN : ce qui attend un geste, par urgence.
// ------------------------------------------------------------
export const DRINGLICHKEIT = Object.freeze(["ueberfaellig", "heute", "diese_woche", "spaeter"]);
export const DRINGLICHKEIT_WORT = Object.freeze({
  ueberfaellig: "Überfällig", heute: "Heute", diese_woche: "Diese Woche", spaeter: "Später",
});

export function dringlichkeit(e, jetzt) {
  if (e.stand === "ueberfaellig") return "ueberfaellig";
  const heute = berlinTag(jetzt);
  const bezug = e.frist || e.datum;
  const diff = bezug && heute ? berlinTageDiff(heute, bezug) : null;
  if (diff == null) return "spaeter";
  if (e.frist && diff < 0) return "ueberfaellig";
  if (diff <= 0) return "heute";
  if (isoWeek(bezug) === isoWeek(jetzt) && isoJahr(bezug) === isoJahr(jetzt)) return "diese_woche";   // AUDIT-FIX modB 08.12 (B02) : l'année ISO, pas l'année civile (29.12 et 01.01 dans la même KW 53)
  return "spaeter";
}

/** Les entrées ouvertes, groupées par urgence, dans l'ordre du concept. */
export function zuErledigen(eintraege, jetzt) {
  const gruppen = Object.fromEntries(DRINGLICHKEIT.map((k) => [k, []]));
  for (const e of Array.isArray(eintraege) ? eintraege : []) {
    if (!OFFEN.has(e.stand)) continue;
    gruppen[dringlichkeit(e, jetzt)].push(e);
  }
  const nach = (a, b) => String(a.frist || a.datum || "").localeCompare(String(b.frist || b.datum || ""))
    || String(a.id || "").localeCompare(String(b.id || ""));
  for (const k of DRINGLICHKEIT) gruppen[k].sort(nach);
  return { gruppen, anzahl: DRINGLICHKEIT.reduce((s, k) => s + gruppen[k].length, 0) };
}

// ------------------------------------------------------------
//  LECTURE 2 — NACH ZEITRAUM : Tag, Woche, Monat, Jahr.
// ------------------------------------------------------------
export const STUFEN = Object.freeze(["tag", "woche", "monat", "jahr"]);
export const STUFE_WORT = Object.freeze({ tag: "Tag", woche: "Woche", monat: "Monat", jahr: "Jahr" });

export function periodeVon(e, stufe) {
  const tag = berlinTag(e && (e.datum || e.frist));
  if (!tag) return null;
  if (stufe === "tag") return tag;
  if (stufe === "monat") return tag.slice(0, 7);
  if (stufe === "jahr") return tag.slice(0, 4);
  // ISO-Woche : l'année de la semaine, pas celle du jour (le 01.01 peut être en KW 53).
  const d = new Date(`${tag}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7));
  return `${d.getUTCFullYear()}-KW${String(isoWeek(tag)).padStart(2, "0")}`;
}

/** Les périodes, de la plus récente à la plus ancienne, chacune comptée par
 *  état. Une entrée sans date se range sous « ohne Datum » — dite, pas perdue. */
export function nachZeitraum(eintraege, stufe = "woche") {
  const s = STUFEN.includes(stufe) ? stufe : "woche";
  const map = new Map();
  for (const e of Array.isArray(eintraege) ? eintraege : []) {
    const p = periodeVon(e, s) || "ohne Datum";
    if (!map.has(p)) map.set(p, { periode: p, eintraege: [], je: {} });
    const g = map.get(p);
    g.eintraege.push(e);
    g.je[e.stand] = (g.je[e.stand] || 0) + 1;
  }
  return [...map.values()].sort((a, b) => {
    if (a.periode === "ohne Datum") return 1;
    if (b.periode === "ohne Datum") return -1;
    return b.periode.localeCompare(a.periode);
  });
}

// ------------------------------------------------------------
//  LECTURE 3 — ABDECKUNG : preuves attendues contre preuves présentes.
//  Un domaine sans couverture rend `null` : l'écran n'affiche pas la
//  lecture, il ne l'affiche pas vide (§3.3).
// ------------------------------------------------------------
export function abdeckung(domaene, eintraege) {
  const d = DOMAENEN.find((x) => x.id === domaene);
  if (!d || !d.abdeckung) return null;
  const z = { vorhanden: 0, teilweise: 0, fehlt: 0 };
  const fehlend = [];
  for (const e of Array.isArray(eintraege) ? eintraege : []) {
    if (!e.beleg) continue;
    z[e.beleg] += 1;
    if (e.beleg !== "vorhanden") fehlend.push(e);
  }
  const erwartet = z.vorhanden + z.teilweise + z.fehlt;
  return { erwartet, ...z, fehlend };
}

/** Le compteur « zu erledigen » d'un domaine, ou `null` si sa source est
 *  muette (jamais un zéro inventé). */
export function zaehler(ergebnis, jetzt) {
  if (!ergebnis || !ergebnis.ok) return null;
  return zuErledigen(ergebnis.eintraege, jetzt).anzahl;
}
