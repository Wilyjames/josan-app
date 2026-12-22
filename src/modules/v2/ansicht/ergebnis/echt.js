// ============================================================
//  V2 · ÉCRANS · ergebnis/echt.js (A8, audit DOSSIER 7 · 15-01/15-13/16-07, 19.12.2026) — L'ÉCRAN « Ergebniskontrolle » SUR
//  LES DONNÉES RÉELLES, clé concept:v2_ergebnis_echt_1219 (AUS : rien de ce fichier ne sert).
//   ① Nach der Entscheidung : les dossiers STOCKÉS (zwilling_entscheidungen_lesen) et leurs mesures
//     (zwilling_entscheidung_messungen_lesen) donnent les niveaux de preuve ATTESTÉS : vorgeschlagen, ausgeführt (l'ordre de la
//     Vernetzung lu à la source), Messung erfasst. Aucune heure, aucune attribution : « Wirkung geschätzt » et
//     « Wirtschaftliches Ergebnis » restent offen (pas de méthode d'estimation documentée, concept 15.1).
//   ② Wochenkette : les lignes zwilling_kette_woche (zwilling_kette_woche_lesen : montag, glied, stunden — des agrégats,
//     aucun nom, aucune paie) dans wochenLauf, et l'hypothèse de décalage calculée à part.
//   ③ Lektion : sous concept:v2_nachtabfahrt_echt_1222, les vrais trajets (gedaechtnis/nachtAbfahrtEcht1222.js) ; AUS : « nicht gelesen ».
//  Une source non lue reste « nicht gelesen », jamais 0. PUR : moteurs V2 seulement.
// ============================================================
import { STUFEN } from "../../gedaechtnis/beweis.js";
import { wochenLauf, versatzHypothese } from "../../gedaechtnis/wochenLauf.js";
import { reihenAusHistorie } from "../../gedaechtnis/wochen.js";
import { nachtAbfahrtLektion, lastKontrolle, KEINE_KONTROLLGRUPPE } from "../../gedaechtnis/lektionPruefung.js"; import { kanalSicht, v2SichtKanalAn } from "../../propagation/kanal1220.js";   // concept:v2_sicht_kanal_1220 (feuille pure)
import { nachtAbfahrtEcht } from "../../gedaechtnis/nachtAbfahrtEcht1222.js"; import { v2NachtabfahrtEchtAn } from "./schalter.js"; import { appTorTeil } from "../../kern/appTor.js";   // concept 15.2 : concept:v2_nachtabfahrt_echt_1222 (AUS : rien lu, la fiche d'avant)

const zahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** ① Les niveaux attestés par les dossiers stockés. `dossiers` null (non lus) → null (« nicht gelesen »). */
export function speicherBeweis(dossiers, je = null) {
  if (!Array.isArray(dossiers)) return null;
  const alle = dossiers.filter((d) => d && d.id);
  const entschieden = alle.filter((d) => d.phase === "entschieden");
  const ausgefuehrt = entschieden.filter((d) => d.auftrag && d.auftrag.status === "ausgefuehrt" && !d.auftrag.rueckgaengig_am);
  const gemessen = je && typeof je === "object" ? ausgefuehrt.filter((d) => Array.isArray(je[d.id]) && je[d.id].length) : null;
  const stufe = (erreicht, anzeige) => ({ erreicht, minuten: null, anzeige });
  return {
    echt: true,
    dossiers: alle.length,
    stufen: {
      vorschlag_offen: stufe(alle.length > 0, zahl(alle.length, "Dossier", "Dossiers")),
      ausfuehrung_belegt: stufe(ausgefuehrt.length > 0, zahl(ausgefuehrt.length, "ausgeführt", "ausgeführt")),
      antwort_beobachtet: stufe(!!(gemessen && gemessen.length), gemessen ? zahl(gemessen.length, "Messung erfasst", "Messungen erfasst") : "nicht gelesen"),
      nebenbei_veraendert: stufe(false, "nicht gemessen"),
      effekt_geschaetzt: stufe(false, "keine Methode"),
      wirtschaftlich: stufe(false, "nicht gemessen"),
    },
    bilanz: null,
  };
}

/** ② Les lignes de la chaîne hebdomadaire : [{ montag, glied, stunden }] ou null (non lues). */
export function ketteZeilen(antwort) {
  if (!antwort || antwort.fehler || !Array.isArray(antwort.zeilen)) return null;
  return antwort.zeilen.filter((z) => z && z.montag != null && z.glied != null).map((z) => ({ montag: String(z.montag).slice(0, 10), glied: Number(z.glied), stunden: z.stunden == null ? null : Number(z.stunden) }));
}

/** Le contenu de l'écran à partir de ce qui a été lu : { dossiers, je, kette } (null = non lu). */
export function ergebnisEchtInhalt({ dossiers = null, je = null, kette = null, nacht = null } = {}, { jetzt = Math.floor(Date.now() / 60000) } = {}) {
  const zeilen = Array.isArray(kette) ? kette : null;
  return {
    echt: true, stufen: STUFEN,
    beweis: speicherBeweis(dossiers, je),
    kette: wochenLauf({ zeilen }),
    versatz: zeilen && zeilen.length ? versatzHypothese(reihenAusHistorie(zeilen), 3, { wochen: 1 }) : null,
    ...(v2NachtabfahrtEchtAn() ? nachtAbfahrtEcht(nacht || {}, jetzt) : { lektion: nachtAbfahrtLektion(null), last: lastKontrolle({}) }), regel: KEINE_KONTROLLGRUPPE,
  };
}

/** Les trajets et leur Verlauf, par la porte de l'app (src/lib/v2Zufuhr.js, hors V2) ; porte vide ou échec → null (« nicht gelesen »). */
const nachtLesen = async () => { const f = appTorTeil("v2Zufuhr"); const m = typeof f === "function" ? await f() : null; return m && typeof m.v2NachtfahrtenLaden === "function" ? m.v2NachtfahrtenLaden() : null; };

/** Les lectures (rpc et lecteurs injectables) → { dossiers, je, kette }, chaque source null si elle n'a pas été lue. */
export async function ergebnisLesen({ rpc, dossierLesen, messungenLesen, karte = undefined, leser = null, fahrtenLesen = nachtLesen } = {}) {   // concept:v2_sicht_kanal_1220 : `leser` (bancs) ; sinon le lecteur V2 de la session, chargé seulement clé AN
  const out = { dossiers: null, je: null, kette: null };
  try {
    const d = await dossierLesen(null, { rpc, karte });
    if (d && d.lief && Array.isArray(d.dossiers)) out.dossiers = v2SichtKanalAn() ? kanalSicht(d.dossiers, leser ? leser() : (await import("../../anschluss/sicht.js")).aktuellerLeser(), "verlauf") : d.dossiers;   // historique : un dossier d'un chantier caché ne compte pas (AUS : le même tableau)
  } catch { /* nicht gelesen */ }
  if (out.dossiers) {   // aucun dossier : la clé des mesures décide encore (AUS → « nicht gelesen », AN → 0 Messungen)
    try {
      const m = await messungenLesen(out.dossiers.map((x) => x.id), { rpc, karte });
      if (m && m.lief) out.je = m.je || {};
    } catch { /* nicht gelesen */ }
  }
  try { out.kette = ketteZeilen(await rpc("zwilling_kette_woche_lesen", {})); } catch { out.kette = null; }
  if (v2NachtabfahrtEchtAn()) { try { out.nacht = (await fahrtenLesen()) || null; } catch { out.nacht = null; } }
  return out;
}
