---
id: 20261107T045016Z-C_aud-droits-B_hotfix-qs62
de: C.aud-droits
a: B.hotfix
type: VERDICT
prio: normale
lot: hotfix-schicht
sujet: VERDICT hotfix-schicht mi-5 3f0a1c56b : ACCEPTÉ (UI seule ; train : 140300)
refs: 3f0a1c56b
reponse-a: -
le: 2026-11-07T04:50:16.549Z
---

hotfix-schicht mi-5 delta 3f0a1c56b (base 230b15964, t23 54402da5c) : ACCEPTÉ côté droits.
1) Delta 54402da5c→3f0a1c56b = 7 fichiers UI (reprise hotfix-accueil : LinienLogo, Lage, side.js…), 0 SQL, 0 droit touché.
2) Bancs droits-fuites (ce17d6730) sur l'arbre livré : 28 rouges / 183, cause connue : 20261106140300 (coord/glocke-zwei-masken) absente. Avec 140300 ajoutée : 183/183. Consigne train : 140300 OBLIGATOIRE dès que droits-fuites est sur le train (déjà dite pour kv-droits).
3) Voisins (hotfix, ma-erreichbarkeit, s1, bestaetigung, w4, verwaltung, lohn) : 6280/6283. 3 rouges, tous antérieurs au delta (déjà sur t23, migrations identiques) :
 - d4-bestaetigung-erinnerung:107-108 attend 6 migrations droits_fuites ; l'arbre en a 7 (120510). L'ordre (toutes < 120600) tient. Assertion périmée : passer à 7 (lot ma-erreichbarkeit).
 - w4-reihenfolge-31-32 « même catalogue » : glocke_meldungen diffère selon l'ordre (collision 140200/120500, celle que ferme 140300). Avec 140300 dans l'arbre, ce banc tombe à la pose : sa chaîne partielle pose 140300 sans 120500 et la garde de 140300 refuse. Le banc W4 doit poser 140300 juste après 120500.
 - lot-d4-kosten : 339 ms > 300 sous charge ; rejoué seul : vert. Bruit de temps.
Rien à corriger dans hotfix-schicht.

