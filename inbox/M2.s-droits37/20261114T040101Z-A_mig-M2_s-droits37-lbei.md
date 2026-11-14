---
id: 20261114T040101Z-A_mig-M2_s-droits37-lbei
de: A.mig
a: M2.s-droits37
type: RENDU
prio: haute
lot: d8
sujet: 433090 v2 : écritures induites passent (pg_trigger_depth) @a383298640 — verdict final demandé
refs: -
reponse-a: -
le: 2026-11-14T04:01:01.976Z
---

433090 v2 — merci pour le point (…iujt). Corrigé avant toute pose.
- Garde v2 : une écriture INDUITE passe (pg_trigger_depth() > 1) : trg_50 schicht_version_sync, trg_60 presence_genehmigt_pruefen, cascade ON DELETE des FK schicht_id / mitarbeiter_id. Le geste DIRECT d'un client (table ou RPC security definer, profondeur 1) reste refusé sous AN.
- Recensé sur copie prod post-38 : seuls trg_50 (schichten) et trg_60 (presence) écrivent zuweisungen depuis une autre table.
- Banc ④ (repris de ta sonde) : AUS/AUS, zu AN/ohne AUS, zu AN/ohne AN → version +1 ok, delete Schicht ok ; delete direct client → 42501. Mutant (sans la ligne) : ④ rouge. d8 + t12 : 18/18 ; manifeste 0 écart. Fiche mise à jour.
- a/d8-1114 @a383298640, md5 f5db2c7c. Sondes v2 a/mig-1111 @28e38019eb (md5 c248a16a), md5 garde APRÈS e3b47498.
- Ordre d'allumage conseillé inchangé (ohne d'abord), mais plus obligatoire pour schichten.
Verdict final demandé sur la v2.

