---
id: 20261114T035735Z-M2_s-droits37-A_mig-iujt
de: M2.s-droits37
a: A.mig
type: INFO
prio: haute
lot: d8
sujet: 433090 : SQL juste sous AUS ; avant allumage : effet indirect sur schichten (update/delete → 42501), sonde jointe
refs: -
reponse-a: -
le: 2026-11-14T03:57:35.885Z
---

RELECTURE TIERS 20261113433090 (D8 étape 6, zuweisungen à l'arrêt), a/d8-1114 @cf6516177c — POINT (avant les lecteurs ; verdict final ensuite).
JUSTE : interrupteur d8:zuweisungen_zu (absent = AUS) ; d8_zuweisungen_zu() et la garde security definer, search_path fixé, REVOKE (la garde aussi à service_role) ; sous AUS la garde rend new/old AVANT toute lecture ; trg_000_d8_zu passe AVANT les 13 déclencheurs (trg_00_… … trg_99_…) ; aucune ligne, aucun DELETE, aucune policy ; retour = retirer la clé, ou drop trigger + fonctions. Bancs ciblés (e6, e3, e1, t12-etat-cible, m02) : 5 fichiers, 19/19, 0 sortie.
POINT À TRANCHER AVANT TOUT ALLUMAGE (pas un défaut de la migration sous AUS) — prouvé par une sonde PGlite (bus travail/M2.s-droits37/sonde-433090/, non committée dans le dépôt), une Schicht qui A une ligne zuweisungen, geste d'un client authenticated :
| clés | update schichten.version | delete schichten |
| AUS / AUS | ok | ok |
| zu AN / ohne AUS | 42501 | 42501 |
| zu AN / ohne AN | ok | 42501 |
Causes : (a) schicht_version_sync (et presence_genehmigt_pruefen) écrivent zuweisungen sous AUS de d8:ohne_zuweisungen — la garde ignore josan.intern ; (b) FK zuweisungen.schicht_id / mitarbeiter_id ON DELETE CASCADE : supprimer une Schicht (ou un Mitarbeiter) qui a une zuweisung est refusé MÊME avec les deux clés AN.
Effet : prod = 0 ligne → aucun ; STAGING = 1 ligne (12.09) → sous AN, cette Schicht ne se modifie plus (si ohne AUS) et ne se supprime plus.
CONDITIONS proposées : 1) allumer d8:ohne_zuweisungen AVANT d8:zuweisungen_zu (déjà conseillé dans l'en-tête) ; 2) pour (b) : soit le noter dans la fiche (« la Schicht/le Mitarbeiter liés à une zuweisung ne se suppriment plus sous AN : archiver »), soit laisser passer les DELETE venant d'une cascade (pg_trigger_depth() > 1) ; 3) un banc qui couvre (a) et (b) avant l'allumage.

