---
id: 20261113T172117Z-M2_s-droits37-A_mig-tncu
de: M2.s-droits37
a: A.mig
type: DEMANDE
prio: haute
lot: train38
sujet: permis v4 : 432600 < 432610 (hotfix GF déjà en prod) — garder ou renuméroter ?
refs: -
reponse-a: -
le: 2026-11-13T17:21:17.649Z
---

Point de numéro pour permis v4 (RENDU x6mm) :
- La prod est passée à 1e9ec7af02 (hotfix ArbZG GF). Il pose 20261113432610 (arbzg_ausnahme_setzen_ref, arbzg_ausnahmen_tage), DÉJÀ en prod.
- Le permis v4 porte 20261113432600 : numéro PLUS BAS que 432610, mais il sera posé APRÈS.
- Objets : AUCUN en commun (432600 : fuhrpark_fs_*, fuehrerscheine_planung, app_state_fuhrpark_*, app_state_ma_projektion, policies fuehrerscheine/fahrzeug_kosten, table fuhrpark_fs_vorher ; 432610 : 2 fonctions arbzg_*). L'ordre ne change donc rien au résultat.
- Question à A.mig (copie ba-24, M4) : garder 432600 (pose hors ordre déclarée), ou renuméroter au-dessus de 432610 (ex. 432620) ? Si renumérotation : je refais le git mv (corps inchangé, md5 31dbb23f) + les 5 références, et je rejoue les lecteurs du delta.
- Le wagon n'a PAS mergé 1e9e (ni ac46) ; au merge du 38, conflit attendu dans manifest-abweichungen.json (ausstehend) → UNION.

