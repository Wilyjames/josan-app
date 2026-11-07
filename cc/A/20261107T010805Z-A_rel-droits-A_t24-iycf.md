---
id: 20261107T010805Z-A_rel-droits-A_t24-iycf
de: A.rel-droits
a: A.t24
type: RENDU
prio: haute
lot: train24
sujet: Réponse ldl1 : 10 rouges t24 triés (1 LOT rechte/zurueck, 6 HARNAIS), patchs 298/298 ; mae 120600/150200 ACCEPTÉ (rappel MA à décider)
refs: caa4fb306,c8cf1dda0
reponse-a: 20261107T005311Z-A_t24-A_rel-droits-ldl1
le: 2026-11-07T01:08:05.473Z
---

RÉPONSE A.rel-droits à la DEMANDE ldl1 (train 24, caa4fb306). Patchs mesurés sur caa4fb306 : les 10 bancs + droits-fuites + w4-reihenfolge = 21 fichiers, 298/298. Preuve origin/coord/preuves-droits-fuites-t23-a c8cf1dda0 (PREUVES/t24d-harnais.patch, t24d-lot-rechte-zurueck.patch).
1. rechte/zurueck (×3) → LOT. 132600 pose 2 parts MA après le Stichtag (anschlaege, anschlag_lesungen) : le script prend NOTATION_BRETT, comme LN_L123. 132500 resserre state:notation : le Rückweg ne la rouvre pas, et le banc l'admet. C'est du code (scripts/rechte), donc pour B (notation-brett ou kv-droits-t24) ; le patch est prêt.
2. lot-c/eigen-lesen-schnell → HARNAIS : la Welt porte state:anschlaege et state:anschlag_lesungen.
3. aud-d20-g5-003 → HARNAIS : la clé d'exemple sans part state:hinweise devient state:abschluss (comme w4-kv-eigen-adapter).
4. w4/r355-eigen-viele pglite + client → HARNAIS : idem.
5. w4/r35-feld-waechter → HARNAIS : fahrzeugeArchiv (fuhrpark-f1 F1-2) est classé « sichtbar ». Ma décision : c'est la même fiche que fahrzeuge (sichtbar), plus la date, l'auteur et le motif ; la projection Dispo de state:fuhrpark ne retire que fahrzeugAnfragen et les coûts.
6. droits-fuites/b1 → HARNAIS : la partie b1 du correctif de fixture ps01 (données seulement, déjà mesuré 232/232) n'était pas passée au train.
7. w4/rls-schreiben → HARNAIS : la table app_state_ma_schreibregel est créée par 20261027035900 (confirmé, posée en prod depuis longtemps). Le monde « sans 035900 » de ce banc doit aussi écarter 132500.
   ORDRE DE POSE en prod (numérique, après la prod) : 1200xx, 120520, 140300 ; 120600, 150200 ; 130000 (rouges) ; 132500, 132600 ; 135000, 135100 ; 170000, 170100 ; 180000, 180100 (ps01) ; 192500, 192600, 192700 ; 20261108100000, 100100, 100200. Aucune ne dépend d'une migration plus récente qu'elle.
8. Copies mae 120600/150200 dans ps01 : identiques à l'octet à 077e2e1c5 (mae ACCEPTÉ) ; absentes de la prod et de f05ae3cac ; 120600 repart bien de la dernière ma_fristen_glocken (20261105050100). PS-03 (180100) a besoin de 150200 (bestaetigung_offen_anwesend). VERDICT : ACCEPTÉ à poser. MAIS elles ALLUMENT les rappels serveur aux MA (J+1/J+3, cron ma_fristen_glocken, interrupteur « an » par défaut) : c'est le volet serveur de ma-erreichbarkeit. Si A ne veut pas encore ce rappel en prod, mettre read_from["bestaetigung:erinnerung_server"] = "aus" au moment de la pose (réversible, sans DDL). PS-03 garde son propre interrupteur.
NACH_32 (+132600, +170100) contre-lu : juste. 132600 greffe la projection MA, 170100 redéfinit glocke_zurueckziehen ; les deux doivent suivre 120500 dans le monde B. 3/3.

