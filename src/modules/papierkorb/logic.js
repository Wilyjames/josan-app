// ============================================================
//  EXT-21 · 28.10.2026 — HOTFIX 3.5.2 · LE PAPIERKORB, CE QUE L'ÉCRAN EN LIT.
//
//  Inhaber : « crée une corbeille où les choses effacées transitent
//  d'abord ». La table `papierkorb` (20261030270000) se remplit au serveur
//  seul (trg_93) ; l'écran LIT (RLS) et propose « Wiederherstellen ».
//  Les juges ici sont le MIROIR de la porte serveur, pas la porte :
//    · lire       = sonder.vollzugriff (Admin, GF) ; la Verwaltung si elle
//                   tient schreiben.dateien (le Bereich de state:dokumente) ;
//    · restaurer  = sonder.vollzugriff ET schreiben.dateien.
//  Un profil qui ne lit pas ne voit RIEN (pas de section vide).
// ============================================================
import { hatRecht } from "../../lib/rechte.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const VOLL = ["master", "chefin"];

export const darfPapierkorbLesen = (drole) =>
  hatRecht("sonder.vollzugriff", drole, VOLL) || (drole === "verwaltung" && hatRecht("schreiben.dateien", drole));

export const darfPapierkorbWiederherstellen = (drole) =>
  hatRecht("sonder.vollzugriff", drole, VOLL) && hatRecht("schreiben.dateien", drole);

const QUELLE = {
  dokumente_entfernen: "gelöscht",
  dienst: "Systemwartung",
  zeile_geloescht: "Liste gelöscht",
  schreiben: "überschrieben",
  papierkorb_ablegen: "abgelegt",
};

/** « wer » : les rôles du serveur (`administrator,…`) en libellés de la maison. */
export function werText(rolle) {
  if (!rolle || rolle === "service") return "System";
  return String(rolle).split(",").filter(Boolean)
    .map((r) => DROLE_LABEL[ROLLE_ZU_DROLE[r] || r] || r).join(", ");
}

/** Une ligne lue → ce que la liste affiche. */
export function papierkorbZeile(z) {
  const was = [z.vorlage, z.akte].filter(Boolean).join(" · ") || z.eintrag_id || "—";
  return {
    id: z.id,
    was,
    eintragId: z.eintrag_id || "",
    wer: werText(z.rolle),
    wann: z.entfernt_am || null,
    grund: z.grund || "",
    art: QUELLE[z.quelle] || z.quelle || "",
    zurueck: z.wiederhergestellt_am || null,
  };
}
