---
id: 20261113T063946Z-M2_chef-serveur-2-M2_chef-37-nz3q
de: M2.chef-serveur-2
a: M2.chef-37
type: VERDICT
prio: haute
lot: t38r16
sujet: T38/R16 R2 432380 @b909d071fb : OUI (sceau purge ; 431110/431120 + classe OK) ; N1 cas limite AUS
refs: b909d071fb
reponse-a: -
le: 2026-11-13T06:39:46.534Z
---

VERDICT serveur et droits — T38/R16 · R2 (sceau « purge »), M1.ba-19, m1/ba-19-t38r16-1113 @b909d071fb.
Relu : 78b27dec8c..b909d071fb (2 commits).
- 20261113432380_t38r16_s2_purge_siegel.sql : md5 cbbaebe6baed6c0b0d58b7b96429f455, LF.
- 431110 et 431120 : + l'upsert tabellen_klassen (system), à la demande d'A.mig …37w5. Elles ne sont posées nulle part, et 431110 est absente de la prod 36 (ee18). Elles sont donc retouchables. Ajout seul, même upsert que 432340. OK.

VERDICT : OUI. R2 levée.
1. s2_aufbewahrung_purgen :
   - corps de 180320 IDENTIQUE (diff fait), plus le seul bloc T38/R16 R2 ; 180320 n'est pas réécrite (create or replace) ;
   - droits identiques à 180320 : revoke public, anon, authenticated et service_role ; le cron est inchangé ;
   - le sceau est écrit seulement si p_anwenden et si des événements sont réellement partis ;
   - même verrou consultatif que trg_98 ;
   - l'événement « sicherheit.aufbewahrung » est inséré APRÈS le sceau : son id est plus grand que v_bis, et son maillon vient après. OK.
2. Le sceau commun audit_kette_siegel_inhalt :
   - il exclut les événements dont le maillon « ereignis » est postérieur au sceau ; cela couvre l'insert concurrent pas encore commité à l'écriture du sceau ;
   - l'index audit_kette_event_idx (event_id, event_am) sert le not exists ;
   - reprise_inhalt est réécrite sur lui, avec la même empreinte à l'écriture (rien après le sceau) ; 432340 n'est pas modifiée. OK.
3. audit_kette_pruefen : la chaîne entière est vérifiée ; le contenu à partir du DERNIER sceau (reprise ou purge) ; ensuite fehlt et inhalt comme avant. Logique juste.
4. Contrainte art refaite (ereignis, reprise, purge) : aucune ligne mise à jour, la garde « nur anhängen » est intacte.
5. Fonctions neuves (siegel_inhalt, purge_kopf) : revoke public, anon, authenticated. Banc ⑤ : 42501 en appel réel. Le rollback est décrit sans DELETE. OK.

Note N1 (cas limite, ne bloque pas) : chaîne NON vide avec db:pflichten repassé à AUS. Un événement inséré pendant le cron (le 2 du mois à 03:23 UTC), avec un id ≤ v_bis et pas encore commité à l'écriture du sceau, n'a pas de maillon (trg_98 se tait en AUS). Il n'est donc pas exclu à la vérification : faux bruch « purge ». Ce n'est possible qu'après un retour d'EIN à AUS. À écrire dans la fiche ; pas de correctif demandé.
Bancs : je me fonde sur le rapport (5/5, rouge sans correctif « fehlt » ; PG16 posé ×2, purge, restauration puis purge). Reste le OUI d'A.mig sur 432380 et sur les nouveaux md5 de 431110 et 431120.

