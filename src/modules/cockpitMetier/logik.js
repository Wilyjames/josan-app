// ============================================================
//  T34 · M3 · 12.11.2026 — LE TABLEAU DE BORD MÉTIER (Lohn, Verwaltung,
//  LN, Material).
//
//  Constat (roles.js:339, 354-356 sur la 33a @bcf6e6d236) : ces quatre
//  profils n'ont ni « cockpit » (roles.js:269, 279 : seuls teamleiter et
//  einsatzleiter l'ont) ni indicateur du jour ; ils n'ont que la Lage
//  (STATS_BASE, roles.js:197).
//
//  CE FICHIER NE CALCULE RIEN DE NEUF. Chaque chiffre est celui d'une règle
//  existante de la file (`entscheidungenFuer`, lib/entscheidungen.js), donc :
//   - les DROITS sont ceux d'aujourd'hui (un profil ne voit une règle que s'il
//     atteint son écran, `ansichtenVon`) — rien n'est ouvert ni retiré ;
//   - le compte est celui de la pastille du menu (`zaehlerFuerMenue`, même
//     `anzahl`, même Stichtag) : un seul chiffre, une seule source ;
//   - une source muette rend `null` (« — »), jamais 0.
//  Lohn : des COMPTES de cas ouverts seulement, aucun montant, aucun calcul
//  de paie.
//  Les tâches dues : les Aufgaben du profil (`meineTodos`) dont la Frist
//  opposable est aujourd'hui ou passée (`aufgabenZonen(...).heute`) — la
//  même case « Heute » que l'écran Aufgaben.
// ============================================================
import { entscheidungenFuer } from "../../lib/entscheidungen.js";
import { vorStichtag } from "../notifications/stichtag.js"; import { chiffresC1217An, signalGewicht } from "../../lib/hotfixChiffresC1217.js";
import { meineTodos, aufgabenZonen, deadlineTag } from "../todo/logic.js";

/** Les indicateurs de chaque métier : l'identifiant d'une règle existante, et
 *  son mot court. L'ordre est celui de l'écran. */
export const METIER_KENNZAHLEN = Object.freeze({
  lohn: Object.freeze([
    { regel: "schicht_unbestaetigt", wort: "Schichten unbestätigt" },
    { regel: "abwesenheit_offen", wort: "Abwesenheiten offen" },
    { regel: "kraftstoff_offen", wort: "Kraftstoff offen" },
    { regel: "beleg_fehlt", wort: "Tankbelege fehlen" },
    { regel: "lohn_ist_abweichung", wort: "Lohn-Abweichungen" },
    { regel: "monat_nicht_abschliessbar", wort: "Monat nicht abschließbar" },
  ]),
  verwaltung: Object.freeze([
    { regel: "ma_nicht_planbar", wort: "Mitarbeiter nicht planbar" },
    { regel: "pflicht_vor_einsatz", wort: "Pflicht vor Einsatz" },
    { regel: "nachweis_laeuft_ab", wort: "Nachweise laufen ab" },
    { regel: "kontrolle_offen", wort: "Kontrollen offen" },
    { regel: "abwesenheit_offen", wort: "Abwesenheiten offen" },
    { regel: "unterkunft_fehlt", wort: "Unterkunft fehlt" },
  ]),
  lnb: Object.freeze([
    { regel: "ln_fehlt", wort: "LN fehlen" },
    { regel: "ln_abgelehnt", wort: "LN abgelehnt" },
    { regel: "ln_unterschrift_fehlt", wort: "Unterschrift fehlt" },
    { regel: "ln_ruecklauf_zu_pruefen", wort: "Rücklauf prüfen" },
    { regel: "ln_scan_ohne_zuordnung", wort: "Scan ohne Zuordnung" },
    { regel: "ln_korrektur_angefordert", wort: "Korrektur angefordert" },
  ]),
  material: Object.freeze([
    { regel: "material_nicht_bereit", wort: "Material nicht bereit" },
    { regel: "material_rueckgabe_ueberfaellig", wort: "Rückgabe überfällig" },
    { regel: "schicht_problem", wort: "Schichten mit Problem" },
    { regel: "nk_frist_ueberschritten", wort: "NK-Frist überschritten" },
    { regel: "dokument_auffaelligkeit", wort: "Dokument-Auffälligkeiten" },
  ]),
});

export const METIER_ROLLEN = Object.freeze(Object.keys(METIER_KENNZAHLEN));
export const istMetier = (profil) => METIER_ROLLEN.includes(String(profil || ""));

/** Les indicateurs du jour d'un métier, lus dans la file de CE profil.
 *  Rend [] pour un autre profil. Une règle que le profil n'atteint pas
 *  (droit) n'apparaît pas. `wert` : somme des `anzahl` (pastille), `null` si
 *  la source n'a pas répondu. */
export function metierKennzahlen(profil, welt) {
  const p = String(profil || "");
  if (!istMetier(p)) return [];
  const liste = entscheidungenFuer(p, welt);
  // Les règles que ce profil ATTEINT : la même file, rejouée sur un monde vide
  // (chaque règle y laisse son entrée « nicht gemessen »). Aucun tableau de
  // droits recopié ici.
  const erreichbar = new Map(entscheidungenFuer(p, {}).map((e) => [e.regel, e.ziel]));
  const out = [];
  for (const k of METIER_KENNZAHLEN[p]) {
    if (!erreichbar.has(k.regel)) continue;
    const eigene = liste.filter((e) => e.regel === k.regel);
    const stumm = eigene.some((e) => e.nichtGemessen);
    let wert = 0;
    for (const e of eigene) {
      if (e.nichtGemessen) continue;
      if (vorStichtag(e.tag || e.frist)) continue;   // comme la pastille (abStichtag)
      wert += chiffresC1217An() ? signalGewicht(e.anzahl) : Number.isFinite(e.anzahl) && e.anzahl > 0 ? e.anzahl : 1;   // C8 17.12 C12 (hotfix:chiffres_c_1217) : anzahl 0 compte 0 ; AUS : 1
    }
    out.push({ regel: k.regel, wort: k.wort, ziel: erreichbar.get(k.regel), wert: stumm ? null : wert });
  }
  return out;
}

/** Les tâches dues du profil : ouvertes, Frist opposable ≤ aujourd'hui. */
export function faelligeAufgaben(todos, { rolle, id, heute } = {}) {
  const meine = meineTodos(todos || [], { rolle, id });
  return aufgabenZonen(meine, heute).heute
    .map((t) => ({ id: t.id, titel: t.titel || "", frist: deadlineTag(t), status: t.status || null }))
    .sort((a, b) => String(a.frist).localeCompare(String(b.frist)));
}
