// ============================================================
//  11.11.2026 · ENTSCHEIDE DES INHABERS ZUM LOHN (Zweig m2/lohn-entscheide-1111) — DIE SCHALTER.
//
//  Auflage von A.chef-lib (Eigentümer von src/lib) : jede Lohnänderung steht hinter einem Schalter, der im
//  Standard AUS ist ; AUS = die Rechnung von heute, auf das Byte. Nur A schaltet, einer nach dem anderen.
//  Fiche : docs/schalter/lohn-entscheide-1111.md.
//
//  Ort : `public.app_config`, Zeile `key = 'read_from'`, Eintrag « <schlüssel> » : NUR der Wert "an" schaltet EIN ;
//  fehlt / alles andere = AUS. Gelesen über `schalterAn` (src/data/backendFlag.js), das sich hier als QUELLE
//  einträgt (`lohnEntscheideQuelle`) — diese Datei bleibt rein (kein Import aus src/data). Ohne Quelle : AUS.
//  In einer Bank : `lohnEntscheidSetzen(schluessel, true|false|null)` (null = wieder die Quelle).
//
//   (A) nz6h           — NZ höchstens 6 h je Schicht ab 01.10.2026 (lib/lnOptimierung.js#zuschlagStundenOpt)
//   (B) azk_konto      — AZK-Aufbau bleibt im Konto (« vortragen ») ab 01.09.2026 (Standard von `azkVortragenAb`)
//   (C) uhrzeit        — Zeitumstellung : Uhrzeit statt gelebter Zeit ab 01.10.2026 (lib/lohn.js#netMinutes, gelebteMinuten)
//   (D) vma999_okt     — VMA Außendienst (Code 999) ab 01.10.2026 (Standard von `vmaAussendienstAb`)
//   (E) werkstudent_okt — Werkstudent ohne Zulagen ab 01.10.2026 (Standard von `werkstudentOhneZulagenAb`)
//   (F) lohngruppe_vertrag — die Lohngruppe des Vertrags zahlt den ganzen Lohn ab 01.10.2026 (lib/lnOptimierung.js ⑧)
//   (G) beginn_ende    — Büro : « 07:00–07:00 » wird an der Porte abgelehnt, auch mit getippter Stundenzahl
//                        (modules/lohn/buero.js)
// ============================================================
import { einsatzWeltGeaendert } from "./einsatzWelt.js";

export const LOHN_ENTSCHEIDE_SCHALTER = Object.freeze({
  nz6h: "lohn:entscheide_1111_nz6h",
  azkKonto: "lohn:entscheide_1111_azk_konto",
  uhrzeit: "lohn:entscheide_1111_uhrzeit",
  vma999: "lohn:entscheide_1111_vma999_okt",
  werkstudent: "lohn:entscheide_1111_werkstudent_okt",
  lohngruppe: "lohn:entscheide_1111_lohngruppe_vertrag",
  beginnEnde: "lohn:entscheide_1111_beginn_ende",
});

let QUELLE = null;
const BANK = new Map();
const ZULETZT = new Map();

/** Die Quelle der Schalter : `(schluessel) => boolean` (backendFlag.js trägt `schalterAn` ein). */
export function lohnEntscheideQuelle(fn) { QUELLE = typeof fn === "function" ? fn : null; }

/** Bank : den Schalter fest setzen (true / false), null = wieder die Quelle. */
export function lohnEntscheidSetzen(schluessel, an) {
  if (an == null) BANK.delete(schluessel); else BANK.set(schluessel, !!an);
  lohnEntscheidAn(schluessel);   // ein Wechsel meldet sich sofort (gemerkte Wochen, weekEinsaetzeCache)
}

/** Ist der Schalter EIN ? Fehlt er, ist die Quelle stumm oder wirft sie : AUS. Ein Wechsel meldet sich bei
 *  einsatzWelt (die gemerkten Rechnungen der Paie rechnen neu). */
export function lohnEntscheidAn(schluessel) {
  let an = false;
  if (BANK.has(schluessel)) an = BANK.get(schluessel);
  else if (QUELLE) { try { an = QUELLE(schluessel) === true; } catch { an = false; } }
  // AUS ist der Ausgangsstand : kein Wechsel, kein Neurechnen
  if (!ZULETZT.has(schluessel)) ZULETZT.set(schluessel, an); else if (ZULETZT.get(schluessel) !== an) { ZULETZT.set(schluessel, an); einsatzWeltGeaendert("lohnEntscheid:" + schluessel, an); }   // C2-TEMPO 1223 : lu pour la première fois, aucune rechnung gemerkte n'en dépend encore — rien à jeter
  return an;
}
