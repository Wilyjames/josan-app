// ============================================================
//  V2 · ANSCHLUSS · juges/abdeckung.js (plan 1217, V2-RACCORD LOT 4d) — LE CORRECTIF DE COUVERTURE SANS PAIE.
//  `hotfix:abdeckung_1214` (AN en prod) : lib/hotfixAbdeckung1214.js `scheinLage` / `nurNichtGeprueft` importent
//  planungsAssistent.js et verwaltung/logic.js (paie) : la V2 ne les importe pas. MÊME règle, réécrite sur les juges sans paie :
//   · « ja » : titre au registre (qualifikationAm), OU une Prüfung valable et contrôlée au dossier pour la fonction ;
//   · « abgelaufen » : titre expiré, aucune Prüfung valable (fait daté : exclusion) ;
//   · « offen » : rien au registre, aucune Prüfung valable — pas un verdict sur la personne (→ « zu bestätigen ») ;
//   · « unbekannt » / « ungelesen » comme avant ;
//   · `nurNichtGeprueft` : un refus du dossier dont TOUS les motifs disent « nicht möglich / Lesefehler » n'exclut pas.
//  La clé est lue par la carte read_from déjà chargée (lib/schalterKarte.js `schalterAn`) : AUS → la règle d'avant, bit pour bit.
//  Banc : cas à attendus explicites + empreinte des fonctions sources (une modification fait rougir).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { funktionsSchluessel, voraussetzungsFunktionen, dokumentPruefung } from "./dokumente.js";
import { qualifikationAm, NICHT_GELESEN } from "./richter.js";

export const HF_ABDECKUNG_SCHALTER = "hotfix:abdeckung_1214";
export const hfAbdeckungAn = () => { try { return schalterAn(HF_ABDECKUNG_SCHALTER) === true; } catch { return false; } };

export function nurNichtGeprueft(urteil) {
  const g = urteil && !urteil.planbar && Array.isArray(urteil.gruende) ? urteil.gruende : null;
  return !!g && g.length > 0 && g.every((x) => !!x && (x.nichtMoeglich === true || x.lesefehler === true));
}

/** Y a-t-il au dossier une pièce (même périmée, même pas contrôlée) d'un type exigé pour `code` ? */
export function stueckDa(docs, dokumentTypen, code) {
  const ks = funktionsSchluessel([code]), typen = new Set((dokumentTypen || []).filter((t) => t && !t.deletedAt && voraussetzungsFunktionen(t).some((k) => ks.includes(k))).map((t) => t.id));
  return (docs || []).some((d) => d && !d.deletedAt && typen.has(d.typId));
}
/** Une pièce au dossier, d'un type exigé pour `code`, valable le jour `iso` et contrôlée. */
export function pruefungDeckt(docs, dokumentTypen, code, iso) {
  if (!Array.isArray(docs) || !docs.length || !Array.isArray(dokumentTypen)) return false;
  const ks = funktionsSchluessel([code]);
  if (!ks.length) return false;
  const typen = new Set(dokumentTypen.filter((t) => t && !t.deletedAt && voraussetzungsFunktionen(t).some((k) => ks.includes(k))).map((t) => t.id));
  if (!typen.size) return false;
  return docs.some((d) => d && !d.deletedAt && typen.has(d.typId)
    && (!d.ablaufAm || String(d.ablaufAm).slice(0, 10) >= String(iso || "").slice(0, 10)) && dokumentPruefung(d) === "geprueft");
}

/** scheinLage de la maison, signature identique, sur les juges sans paie. */
export function scheinLage(qualis, ma, maId, code, datum, iso, docs, dokumentTypen) {
  const q = qualifikationAm({ id: maId, name: ma && ma.name }, qualis, code, datum);
  const s = q === NICHT_GELESEN ? "ungelesen" : q;
  if (s !== "fehlt" && s !== "abgelaufen") return s;
  if (pruefungDeckt(docs, dokumentTypen, code, iso)) return "ja";
  return s === "fehlt" ? "offen" : s;
}
