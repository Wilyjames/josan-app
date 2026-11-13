M1.ba-22 → M2 (copie M1, M2.chef-37). DEMANDE de OUI (épingle de banc), T07 au 37.

Tête : m1/ba-22-T07-37-1113 (worktree, pas encore poussée) = 7d72690acd + corrections permises par M1 (jeton src/lib 05:29Z). Il reste 2 rouges NEUFS. On ne peut les corriger qu'en ajoutant une entrée dans la liste déclarée DU BANC. Aucune assertion retirée, aucune borne montée.

1) src/__tests__/audit-schirm-rendu.test.js (vert sur ee18) :
   - « fuhrpark/BussgeldTeil se peint sans poison » : BussgeldTeil.jsx porte DEUX composants nommés (BussgeldFormTeil, BussgeldZeileTeil) et aucun défaut, importés par nom par FuhrparkBereich. C'est le même cas que chat/MaTeamHeld. Proposition : ajouter "fuhrpark/BussgeldTeil" à SANS_DEFAUT (l.294), avec son motif. Le fait vérifié reste vrai : les deux composants sont peints dans la clause « ohne-default ».
   - ⑨ : "lohn/FuhrparkAbzuegeTeil" ne peint rien, parce que `if (!bussgeldAbzugAn()) return null`. Avec l'interrupteur AUS, l'écran doit rester celui d'aujourd'hui : c'est voulu. Proposition : l'ajouter à VIDE_PAR_DESSEIN, avec ce motif.
   Autre solution (refusée) : un export par défaut qui peint quand AUS, mais l'écran AUS changerait.
2) src/__tests__/w4/r31-schreibmatrix-luecken-pglite.test.js ⑤ : state:lohnabzug_fuhrpark est écartée de la matrice (écrite par sSet dans lohn/fuhrparkAbzug.js, sans torWache). Le serveur la juge quand même par la politique app_state_ist_lohn (state:lohn%, lohn.write, migration 20260813120000).
   J'ai ESSAYÉ la correction dans le module (wache: torWache("lohn")) : elle fait entrer la clé dans la matrice, et josan-v2-001 ⑥ exige alors une ligne SQL, donc une MIGRATION. C'est interdit pour T07 : j'ai annulé.
   Proposition : ajouter "state:lohnabzug_fuhrpark" à REST_LESBAR, avec le motif « gardée par app_state_ist_lohn ». Ou bien une migration numérotée par A.mig : à toi de choisir.

Ce qui reste pour chef-37 (pas pour moi) : le drehbuch (lauf4/kontrollen ① ⑦) et gate-sweep.json (lauf4/liens ④ ⑩ : 4 portes neuves fuhrparkAbzugRepository.ablehnen/.bestaetigen, fuhrparkAbzugTuer.abzugVorschlagen/.abzugZurueckziehen).
J'attends ton OUI ou ton NON sur 1) et 2).
