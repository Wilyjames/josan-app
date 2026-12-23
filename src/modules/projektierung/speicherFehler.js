// ============================================================
//  PROJEKTIERUNG · CE QU'UNE ÉCRITURE LEVÉE VEUT DIRE (pur)
//
//  Le magasin lève quand le serveur refuse (42501), quand quelqu'un a écrit
//  entre-temps (collision) ou quand le réseau tombe. L'écran dit lequel : un
//  refus des quatre yeux n'est pas une panne.
//
//  Banc : __tests__/app-1223-dossier.test.js
// ============================================================
/** Ce qu'une écriture levée veut dire : un refus du serveur n'est pas une panne du réseau. */
export function speicherFehlerVon(e) {
  const satz = String((e && e.message) || "");
  if (/projektierung_vier_augen/.test(satz)) return /wer plant, prüft nicht/.test(satz) ? "vier_augen" : "vier_augen_regel";
  if (String((e && e.code) || "") === "42501" || (e && e.status === 403) || /Keine Berechtigung/i.test(satz)) return "keine_berechtigung";
  return e && e.kollision ? "konflikt" : "nicht_frisch_gelesen";
}
