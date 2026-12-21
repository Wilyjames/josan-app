// ============================================================
//  AUTO-KOMM · HOTFIX (14.12.2026) — clé `hotfix:projekte_lv_zuordnung_1214`. Fiche : docs/schalter/hotfix-projekte-lv-zuordnung-1214.md
//
//  LE DÉFAUT. La carte « ZWILLING · PROJEKTE » (projekteZwilling.js · funktionAusserhalbLv) prend le LV d'un projet =
//  les clés de `projekt.sollStunden`, telles quelles. Deux écarts avec l'autorité des Projekte :
//   1. un LV qui chiffre des heures PAR GROUPE (Nachtrag-Modell, positions-pool 01.01 / 01.02 en heures, Zulage 03.02 —
//      sollLvGruppen1212.js) ne porte au Soll saisi qu'UNE fonction par pool (la saisie du 03.12 : 150 et 100). Les autres
//      fonctions du pool (325 BÜP, 350 HBÜP, 375 HIB) et la Zulage (250 BAE) SONT au LV — la grille Soll/LV du projet les y
//      montre — mais la carte les disait « nicht im LV » ;
//   2. une clé saisie avec son sigle (« 100 SI ») n'était pas ramenée au code (`fnCode`), alors que la Schicht l'est.
//  LA RÈGLE (AN) : LV = codes saisis ramenés par fnCode ∪ fonctions d'un groupe du LV (pool, Zulage, Soll propre saisi).
//  Une fonction SANS position (« ohne ») reste signalée. Un projet sans Soll saisi reste sans LV par fonction (rien inventé).
//  2e correctif (même clé, 14.12) : une Schicht en Ausfall ou stornierte ne compte pas — la règle de projektIst
//  (projekte/logic.js : `/Ausfall/` sur wirk.label, puis `geplanteSchicht` = wirk.zaehlt ou unbestaetigt).
//  AUS (absente, autre valeur, carte illisible) : l'ensemble d'hier, rendu tel quel — la carte d'aujourd'hui à l'octet.
//  PUR : ni React, ni stockage, ni horloge. Heures seulement, aucun montant lu. PAIE : rien.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { fnCode } from "../../projekte/logic.js";
import { sollLvGruppen } from "../../projekte/sollLvGruppen1212.js";
import { geplanteSchicht } from "../../../lib/woche.js";

export const PROJEKTE_LV_ZUORDNUNG_SCHALTER = "hotfix:projekte_lv_zuordnung_1214";
/** Seul « an » allume ; toute erreur = AUS. */
export const projekteLvZuordnungAn = () => { try { return schalterAn(PROJEKTE_LV_ZUORDNUNG_SCHALTER) === true; } catch { return false; } };

/** Les codes au LV d'un projet. `hier` = l'ensemble d'hier (clés de sollStunden) : AUS ou LV vide → rendu tel quel. */
export function lvCodesFuer(projekt, hier) {
  if (!projekteLvZuordnungAn() || !hier || !hier.size) return hier;
  const lv = new Set([...hier].map((c) => fnCode(c)).filter(Boolean));
  let gr = null;
  try { gr = sollLvGruppen(projekt); } catch { gr = null; }
  for (const f of Object.values((gr && gr.funktionen) || {})) if (f && f.art !== "ohne" && f.code) lv.add(String(f.code));
  return lv;
}

/** Une Schicht compte-t-elle pour le LV ? AUS : toujours (hier). AN : ni Ausfall, ni stornierte (règle de projektIst). */
export function lvSchichtZaehlt(e) {
  if (!projekteLvZuordnungAn()) return true;
  if (/Ausfall/.test((e && e.wirk && e.wirk.label) || "")) return false;
  return geplanteSchicht(e);
}
