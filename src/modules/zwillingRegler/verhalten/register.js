// ============================================================
//  Z1 · fix 5 (13.12.2026) — LE REGISTRE DES COMPORTEMENTS DU CHAPITRE 6 : ce qui est CODÉ, et où.
//
//  Audit A, point 7 : la bande affichait sur chaque écran la phrase du chapitre 6 (modulKarte.js) comme un fait, alors
//  qu'aucun comportement promis n'était codé. Règle d'ici : une phrase n'est « fait » que si CHACUN des comportements
//  qu'elle annonce est codé ET monté sur cet écran ET que sa clé est allumée. Sinon la bande la marque « geplant ».
//
//   · `band`   : la phrase décrit seulement ce que la bande fait déjà sous zwilling:modul_band_1213 (écrans de paie :
//                « nur der Fortschritt ») — fait dès que la bande est là ;
//   · un autre id : un comportement sous zwilling:modul_verhalten_1213 ; `codiert: true` seulement quand son code est
//                livré et monté sur les écrans listés (le banc modul-verhalten-1213 le vérifie fichier par fichier).
// ============================================================
import { modulVerhaltenAn } from "./schalter.js";

export const VERHALTEN = Object.freeze({
  band: Object.freeze({ codiert: true, ohneSchalter: true, text: "Was die Bande selbst zeigt" }),
  // Planung — dans l'ordre de la chaîne
  bestaetigung_risiko: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/bestaetigungRisiko.js", montiert: ["src/modules/bestaetigung/components/UnbestaetigtBoard.jsx"], text: "Bestätigungen mit Risiko zuerst, nach den Antwortgewohnheiten; Schichten bis Montag ohne Zusage gemeldet" }),
  durchfuehrung_abgleich: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/planIstAbgleich.js", montiert: ["src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx"], text: "Nur Widersprüche zwischen Plan und Ist; Übereinstimmendes gesammelt zur Feststellung" }),
  bestaetigung_erinnerung: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/erinnerungZeitpunkt.js", montiert: ["src/legacy/App.jsx"], text: "Erinnerung zum richtigen Zeitpunkt, nach der gewohnten Antwortzeit jeder Person" }),
  zeitbefund_abgleich: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/planIstAbgleich.js", montiert: ["src/modules/zeitbefund/components/Zeiterfassung.jsx"], text: "Plan, Präsenz, Check-in per Telefon, LN, Durchführung und gemeldete Stunden abgeglichen; nur Abweichungen; Freigabe vorgeschlagen" }),
});

/** Les comportements que la phrase de CET écran annonce. Absent : rien de codé (phrase « geplant »). */
export const VERHALTEN_JE_VIEW = Object.freeze({
  unbest: Object.freeze(["bestaetigung_risiko"]),
  wa: Object.freeze(["bestaetigung_erinnerung"]),
  durchfuehrung: Object.freeze(["durchfuehrung_abgleich", "zeitbefund_abgleich"]),
  lohn: Object.freeze(["band"]),
  lohnauto: Object.freeze(["band"]),
  lohnmonat: Object.freeze(["band"]),
  loehne: Object.freeze(["band"]),
});

/** Un comportement est-il réellement là (codé, et sa clé allumée) ? */
export function verhaltenDa(id, o = {}) {
  const v = VERHALTEN[id];
  if (!v || !v.codiert) return false;
  return v.ohneSchalter ? true : modulVerhaltenAn(o);
}

/** « fait » ou « geplant » pour la phrase d'un écran. `an` : bancs et scènes (sinon la clé réelle). */
export function satzStand(view, o = {}) {
  const ids = VERHALTEN_JE_VIEW[String(view || "")] || [];
  return ids.length && ids.every((id) => verhaltenDa(id, o)) ? "fait" : "geplant";
}
