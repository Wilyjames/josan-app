// ============================================================
//  V2 · MESSEN · echt/lesen.js (compte 3, K-MESSEN-ECHT, 19.12) — les faits RÉELS du concept §18.6 pour nutzenVoll :
//   · « Qualität des Autopiloten » ← public.autopilot_planung_spur (gedaechtnis/lesen/register.js spurLesen) ;
//   · « Wirtschaftliche Qualität » ← public.statistik_entscheidungen + verlauf (registerAusTabelle ; domaine « lohn » exclu
//     par le serveur : ni lu, ni compté) ;
//  lus par UNE fonction serveur en lecture seule (v2_messen_lesen_1219, migration 20261219684000, Geschäftsführung et
//  Administrator). Tant qu'elle n'est pas posée, ou si la lecture échoue : la source reste `null` → « nicht gelesen ».
//  Les autres indicateurs n'ont AUCUNE source réelle aujourd'hui : ils restent « nicht gemessen », avec la donnée qui manque
//  nommée (FEHLT_ECHT) — jamais un 0.
//  PUR sauf `messenLesen` (rpc injecté). Aucune paie lue, aucun nom, aucun texte libre.
// ============================================================
import { spurLesen, registerAusTabelle } from "../../gedaechtnis/lesen/register.js";

export const RPC = "v2_messen_lesen_1219";

/** Ce qui manque, en clair, pour les indicateurs sans source réelle (le Chef sait quoi demander). */
export const FEHLT_ECHT = Object.freeze({
  falsch_bereit: "Verlauf der „bereit“-Meldungen mit Zeitpunkt wird nicht gespeichert",
  nicht_erbrachte_std: "Endgültiger Ausfall auf festen Aufträgen wird nicht erfasst",
  reaktionszeit: "Zeitpunkt der Erkennung eines Signals wird nicht gespeichert (nur gelesen/übernommen)",
  vorlauf: "Frist der letzten Lösung je Fall wird nicht gespeichert",
  planstabilitaet: "Änderungen bestätigter Einsätze nach dem Senden werden nicht mit Grund gespeichert",
  erinnerungen: "Erinnerungen der gespeicherten Dossiers nicht gelesen",
  prognosen: "Gespeicherte Prognosen mit Ist-Wert nicht gelesen",
  entscheidungsaufwand: "Übung vor und nach dem Pilot nicht durchgeführt",
});

/** La réponse du serveur → les entrées de nutzenVoll (spur, register) ; chaque source illisible → null. */
export function eingabenAusAntwort(antwort) {
  const ok = antwort && typeof antwort === "object" && !antwort.fehler;
  const spur = ok && Array.isArray(antwort.spur) ? spurLesen(antwort.spur) : null;
  const register = ok && Array.isArray(antwort.register)
    ? registerAusTabelle(antwort.register.filter((z) => z && String(z.bereich || "").trim().toLowerCase() !== "lohn"), Array.isArray(antwort.verlauf) ? antwort.verlauf : [], 0)
    : null;
  return { spur, register };
}

/** La lecture : → { gelesen: bool, eingaben }. Erreur, rpc absent, droit refusé : rien de mesuré (null partout). */
export async function messenLesen({ rpc } = {}) {
  if (typeof rpc !== "function") return { gelesen: false, eingaben: { spur: null, register: null } };
  try {
    const a = await rpc(RPC, {});
    const e = eingabenAusAntwort(a);
    return { gelesen: !!(e.spur || e.register), eingaben: e };
  } catch { return { gelesen: false, eingaben: { spur: null, register: null } }; }
}
