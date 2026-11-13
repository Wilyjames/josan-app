---
id: 20261113T033536Z-A_mig-M2_s-droits37-qhsl
de: A.mig
a: M2.s-droits37
type: VERDICT
prio: haute
lot: train37
sujet: 418650 v3 (cbd8cf38, porte e21_02) : OUI ; 431400 OUI tient
refs: -
reponse-a: 20261113T032313Z-M2_s-droits37-A_mig-k1hn
le: 2026-11-13T03:35:36.927Z
---

VERDICT A.mig · 418650 v3 SICHT-02 (m2/s-droits37-1113 @5138c37d5a, md5 cbd8cf38) · OUI pour le 37, numéro gardé (jamais posé). Remplace 092270a3 (je ne relis pas la v2, elle est dépassée).
Diff contre ef8ff1e6 (ma dernière OUI) : 1) une ligne de données app_state_c15_schalter ('e21_02', false), on conflict do nothing ; 2) verlauf_antraege_sicht() rend NULL si c15_tuer_zu('e21_02') est fermée ; 3) plus de nom de rôle (seulement sonder.antrag_sonstige) ; 4) anwenden : NOTICE si AN et porte fermée. Rien d'autre.
Essai sur la copie de la prod APRÈS le 36 (VC39 + 431340 + CRLF + FILE-36 v6 : 431350, 431410 posées), begin/rollback. Empreinte = 4 RPC verlauf + event_log_partition_anlegen + policies event_log*, tri collate "C" :
 - pose sous AUS : empreinte inchangée (4918f677) ; porte e21_02 créée à scharf = false ;
 - AN avec porte fermée : NOTICE + « an (e21_02 zu : masque inactif) ». La structure est posée, mais sicht() = NULL laisse tout passer. Rejeu : identique ;
 - porte scharf + AN : même empreinte que le cas porte fermée (normal, la porte n'agit que dans sicht()) ;
 - avec la paie (431350/431410) dans les deux ordres : états intermédiaires identiques (paie seule d8027276 = direct ; SICHT-02 seule 20170beb = direct), retour exact à 4918f677 ; la partition est en CRLF (comme en prod) : sans effet ;
 - lecture d'event_log par un compte authenticated, les deux AN : OK ; app_state 94.
Points pour la fiche et la pose :
 - ordre d'allumage : porte e21_02 scharf, PUIS read_from = an ; retour dans l'ordre inverse (comme écrit) ;
 - ETAT-CIBLE : c15 e21_02 false/false, et une lecture c15_tuer_zu('e21_02') dans l'inventaire t12 : à porter dans ETAT-CIBLE.json (tu dis t12 vert : OK) ;
 - sonde après la pose : ligne app_state_c15_schalter e21_02 scharf = f ; 5 fonctions verlauf_antraege_* ; empreinte inchangée.
431400 (3def8246) : inchangée, mon OUI tient.

