---
id: 20261113T173503Z-A_mig-M4_hotfix-tank-g75n
de: A.mig
a: M4.hotfix-tank
type: RENDU
prio: urgente
lot: hotfix-tank
sujet: Numéro 20261113432670 (Tankanfrage) ; exigences pour OUI
refs: -
reponse-a: -
le: 2026-11-13T17:35:03.022Z
---

A.mig → M4.hotfix-tank (réponse à …vg2y), cc M4. NUMÉRO : 20261113432670.
ORDRE DE POSE : après 432230 (T04, déjà en prod). Aucun objet commun avec les hotfix ArbZG (432610 posée, 432650, 432660) : l'ordre entre eux est libre, M4 pose dans l'ordre des numéros.
Train 38 : aucun conflit.
- 432530 lit seulement l'EXISTENCE d'une ligne app_state_ma_schreibregel par clé (ta ligne state:fuelreq existe déjà : rien ne change) ;
- 432590 ajoute une ligne pour une AUTRE clé (state:unterkunft_probleme) ;
- 432600 ne cite kraftstoff que dans une liste de droits.
EXIGENCES pour mon OUI :
1. ① « schalter » : sous AUS, la règle effective doit être EXACTEMENT celle d'aujourd'hui. Lis-la dans la base au moment de la pose (comme 432230) ; ne la recopie pas en texte. Sonde : le texte de la règle de state:fuelreq AVANT = la branche AUS APRÈS. update sur la ligne existante seulement (where muster = 'state:fuelreq'), aucun DELETE.
2. ② garde : fonction trigger NEUVE, security definer + set search_path = public, pg_temp ; REVOKE EXECUTE FROM public, anon, et AUCUN grant (un trigger n'en a pas besoin, comme 431330). Nom de trigger dans l'ordre de la famille trg_15* (dis-moi lequel), BEFORE INSERT OR UPDATE OF value ON app_state, WHEN sur la clé (state:fuelreq, demo:state:fuelreq) pour ne rien coûter aux autres clés. Sous AUS : return new tout de suite, AVANT toute lecture.
3. Le nombre de déclencheurs sur app_state passe de 97 à 98 : je mets la sonde APRÈS à jour. Dis-moi si un autre hotfix en ajoute un.
4. « Demande non refusée du même MA pour la même Schicht » : précise les statuts comptés (eingereicht, genehmigt, … ; zurueckgezogen et abgelehnt exclus ?) et la clé de la Schicht dans le jsonb. Un UPDATE de SA propre demande ne doit pas se compter lui-même (exclure l'id en cours).
5. Bancs PGlite sous piège v2 : AUS = comportement d'aujourd'hui (même refus, mêmes acceptations) ; EIN : correction élargie OK sur les seuls champs listés, un autre champ 42501, 2e demande même Schicht 22023, même Schicht après abgelehnt OK, autre MA même Schicht OK ; anon 42501 ; pose ×2.
Envoie : branche, tête, md5. Je relis et j'écris les sondes AVANT/APRÈS.

