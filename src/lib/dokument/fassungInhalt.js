// ============================================================
//  R35 · 27.10.2026 — INHABER-ENTSCHEID : « VERALTET » HEISST « DER INHALT
//  HAT SICH GEÄNDERT », NICHT « DER PLAN WURDE SPÄTER GESPEICHERT ».
//
//  Gemessen auf Staging (B01, Version 43) : die Signatur des Sakra war
//  gesperrt, weil der Wochenplan NACH der Fassung gespeichert war
//  (`letzterStand` vergleicht nur Daten), während « Auf den letzten Stand
//  bringen » den INHALT verglich, ihn gleich fand und keine neue Fassung
//  anlegte. Sackgasse : weder Dispo noch Sakra kamen heraus.
//
//  Der Entscheid : EIN Vergleich für beide Seiten. Die Signatur sperrt nur,
//  wenn « Auf den letzten Stand bringen » wirklich eine neue Fassung anlegen
//  würde. Der Kern ist der Vergleich der Tür `nachfuehren` (ablage.js), der
//  hier wohnt und von ihr aufgerufen wird.
//
//  REIN : liest, was man ihm gibt, schreibt nichts.
// ============================================================
import { normDokument, inhaltSpur } from "./objekt.js";
import { quittungenUebernehmen } from "./quittung.js";
import { bueroKopfUebernehmen } from "./lnBueroKopf1212.js";   // 12.12 (ln:buero_kopf_1212, AUS)
import { dokumentLetzterStand, letzterStandInhalt, STAND_AKTION } from "../lnwStand.js";

// DOK-SCHLANK B : l'empreinte vit dans objekt.js#inhaltSpur — UNE seule, que
// `neueVersion` pèse aussi (sa seconde serrure). La copie qui était ici a
// disparu : deux copies d'une règle finissent par différer.

/** Der Kern der Tür `nachfuehren` : die Kandidatin (die letzte Version mit
 *  dem neuen Inhalt) unter derselben Normalform wie die letzte Version.
 *  `zuErgaenzen` kommt SCHON mit den übernommenen Quittungen. `true` = gleich. */
export function fassungKandidatGleich(letzte, { akte = null, zeitraum = null, felder = null, tabellen = null, zuErgaenzen = null } = {}) {
  if (!letzte) return false;
  const kandidat = normDokument({ ...letzte, akte: String(akte || "").trim() || letzte.akte || null, zeitraum, felder, tabellen, zuErgaenzen });
  return !!kandidat && inhaltSpur(kandidat) === inhaltSpur(letzte);
}

/** Les colonnes `ohne` retirées de chaque ligne (et de sa liste `frei`). */
function ohneSpaltenIn(tabellen, ohne) {
  if (!ohne.length || !tabellen || typeof tabellen !== "object") return tabellen;
  const out = {};
  for (const [t, liste] of Object.entries(tabellen)) {
    out[t] = Array.isArray(liste) ? liste.map((z) => {
      if (!z || typeof z !== "object") return z;
      const r = { ...z };
      for (const k of ohne) delete r[k];
      if (Array.isArray(r.frei)) r.frei = r.frei.filter((f) => !ohne.includes(f));
      return r;
    }) : liste;
  }
  return out;
}

/** Der Inhalt, den « Auf den letzten Stand bringen » ablegen würde, ist er
 *  ein anderer als der der Fassung ? Dieselbe Rechnung wie der Knopf
 *  (`dokumentLetzterStand` → `letzterStandInhalt`, dann die Tür).
 *  Rend `{ stand, aktion, inhalt, veraltet }` :
 *    veraltet true  — der Plan hat den Inhalt wirklich geändert (inhalt gesetzt) ;
 *    veraltet false — der Plan ist später gespeichert, der Inhalt ist gleich,
 *                     oder der Plan ist nicht neuer ;
 *    veraltet null  — der Stand ist unbekannt (Plan ohne Datum).
 *
 *  `ohneSpalten` : les colonnes que le côté qui juge ne VOIT pas, retirées des
 *  DEUX côtés. Le Sakra ne lit pas les Personalnummern des autres (W4,
 *  app_state_stammdaten_projektion : stammdaten.adressen_lesen) ; recalculée
 *  chez lui, la colonne serait toujours « autre ». Elle ne vient pas du plan :
 *  elle ne fait pas une fassung « dépassée par le plan ». */
export function fassungInhaltlichVeraltet({ dokument = null, entwurf = null, zeilen = [], planStaende = [], periode = null, akte = null, ohneSpalten = [], jetzt = null } = {}) {
  // R3638 : `jetzt` (optionnel) — une date du plan postérieure ne compte pas (lnwStand.js#standInDerZukunft).
  const r0 = dokumentLetzterStand({ entwurf, zeilen, dokument, planStaende, periode, jetzt });
  // R3638 : des dates du plan dans le futur (heure inconnue) — le contenu se compare quand même :
  // le plan d'aujourd'hui, les corrections posées dessus (une case sans date fiable : la correction
  // l'emporte), contre la Fassung. Un plan vraiment changé reste « veraltet », la date fausse ne bloque plus.
  const zukunft = r0.stand && r0.stand.veraltet !== true && r0.stand.plan && r0.stand.plan.zukunft > 0 && entwurf && dokument;
  const r = zukunft ? { ...r0, aktion: STAND_AKTION.NACHZIEHEN, inhalt: letzterStandInhalt({ entwurf, zeilen, dokument, planStaende, jetzt }) } : r0;
  const aus = { stand: r.stand, aktion: r.aktion, neueVersion: r.neueVersion };
  if (r.aktion !== STAND_AKTION.NACHZIEHEN || !r.inhalt || !dokument) {
    return { ...aus, inhalt: null, veraltet: r.stand && r.stand.veraltet === null ? null : false };
  }
  const ohne = Array.isArray(ohneSpalten) ? ohneSpalten : [];
  const norm = normDokument(dokument);
  const letzte = norm && ohne.length ? normDokument({ ...norm, tabellen: ohneSpaltenIn(norm.tabellen, ohne) }) : norm;
  const zuErgaenzen0 = quittungenUebernehmen(letzte && letzte.zuErgaenzen, r.inhalt.zuErgaenzen);
  // 12.12 (ln:buero_kopf_1212, AUS = les mêmes objets) : le même comparatif que la porte — la tête du LN Büro y passe aussi.
  const { felder, zuErgaenzen } = bueroKopfUebernehmen(letzte, { felder: r.inhalt.felder, tabellen: r.inhalt.tabellen, zuErgaenzen: zuErgaenzen0 });
  const gleich = fassungKandidatGleich(letzte, {
    akte: akte || (entwurf && entwurf.akte) || null,
    zeitraum: (entwurf && entwurf.zeitraum) || null,
    felder, tabellen: ohneSpaltenIn(r.inhalt.tabellen, ohne), zuErgaenzen,
  });
  return gleich ? { ...aus, inhalt: null, veraltet: false } : { ...aus, inhalt: r.inhalt, veraltet: true };
}
