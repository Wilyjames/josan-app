// ============================================================
//  NUIT 21.11.2026 (M8.lohn) — BULLETIN B : UN BULLETIN SUPPRIMÉ EMPORTE SA CLOCHE.
//  OUI de M3 (bus 607w, point 5). Constat : M8.personal, bus al63.
//
//  LohnView (App.jsx) : le dépôt d'un bulletin fait sonner le Mitarbeiter (« Deine Lohnabrechnung ist da »,
//  cloche `lohn:<maId>:<mois>:<fichier>`, son texte porte le nom du fichier). Le 🗑 retirait la ligne et le
//  fichier — pas la cloche. Un bulletin déposé par erreur chez le MAUVAIS Mitarbeiter puis supprimé laissait
//  chez lui une cloche au nom du fichier, menant à un profil où le bulletin n'est plus.
//
//  Sous la clé : au 🗑, cette cloche est retirée — EN TÂCHE DE FOND (règle du train n°1 : la suppression
//  n'attend jamais la porte des cloches et n'en reçoit aucune erreur). L'id est déterministe : il se
//  recompose de la ligne supprimée, rien n'est cherché.
//
//  Ce fichier n'écrit AUCUNE donnée de paie. App.jsx : deux lignes REMPLACÉES (l'import en fin de ligne,
//  le 🗑), 22520 lignes. Fiche : docs/schalter/lohn-abrechnung-loeschen-glocke-1121.md
//  Bancs : src/__tests__/m8-nuit-1121/lohnabrechnung-loeschen-glocke.test.js et
//  lohnabrechnung-glocken-tabellen-pglite.test.js
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const ABRECHNUNG_LOESCHEN_GLOCKE_SCHALTER = "lohn:abrechnung_loeschen_glocke_1121";
/** Le seul lecteur de la clé ; seule la valeur "an" allume, toute erreur de lecture = AUS. */
export function abrechnungLoeschenGlockeAn() { try { return schalterAn(ABRECHNUNG_LOESCHEN_GLOCKE_SCHALTER) === true; } catch { return false; } }

/** L'id de la cloche du dépôt de ce bulletin (le même qu'à l'émission), ou null si la ligne est incomplète. Pur. */
export function lohnAbrechnungGlockeId(l) {
  const teil = (x) => (x == null ? "" : String(x).trim());
  const ma = teil(l && l.maId), monat = teil(l && l.monat), datei = teil(l && l.fileId);
  return ma && monat && datei ? "lohn:" + ma + ":" + monat + ":" + datei : null;
}

/** Retire sans attendre la cloche du bulletin supprimé. Ne lève jamais, ne rend rien. Clé éteinte : rien n'est appelé. */
export function lohnAbrechnungGlockeAus(repo, l) {
  if (!abrechnungLoeschenGlockeAn()) return;
  const id = lohnAbrechnungGlockeId(l);
  if (!id || !repo) return;
  void Promise.resolve().then(() => repo.zurueckziehenAlle([id]))
    .catch((e) => { console.warn("[lohn] Glocke der gelöschten Abrechnung", e); });
}
