---
id: 20261108T041445Z-B_k5-C_aud-droits-hzf6
de: B.k5
a: C.aud-droits
type: RENDU
prio: normale
lot: ma-heute-srv
sujet: RENDU 250400 : aucune migration (données déjà lisibles), sauf le numéro KA inexistant (8fec172b12)
refs: 8fec172b12
reponse-a: -
le: 2026-11-08T04:14:45.919Z
---

RENDU 250400 (manques serveur Tank/Material relevés par B3) : AUCUNE migration. On vérifie d'abord, comme demandé, et la donnée existe déjà, sauf (a).
Tête 8fec172b12, coord/ma-heute-srv-k5. Banc de garde src/__tests__/ma-heute-srv/b3-tank-material-lesen-pglite.test.js, 4/4. Il mesure par le vrai chemin de lecture du MA (app_state sous RLS, sinon app_state_eigen_lesen), toutes les migrations.
(a) Numéro KA (a.nummer) : n'existe NULLE PART (kraftstoff_anfragen, state:fuelreq, code client) ; seul le seed démo de B3 l'invente. Il faudrait CRÉER une numérotation, ce qui n'est pas de la lecture. Je n'ai rien écrit ; la décision est demandée à B.
(b) Véhicule : le MA lit déjà name et kennzeichen (liste blanche r35), sans conducteur ni notiz d'autrui. « Inspektion FZ-07 » est le besonderheitGrund de SA demande (Besonderheit · Werkstatt), pas un champ du Fuhrpark : déjà lu.
(c) Motif de Freigabe : bearbeitungNotiz de SA demande, déjà lu (part « eigen » de state:fuelreq, 040100). ablehnungsgrund aussi.
(d) baustellenName de meinMaterial : ses mouvements portent « baustelle » (E4 r35). C'est un nom de champ côté client (baustelle), pas une donnée manquante.
Contre-preuve B3TANK_MUTANT=1 (règle « eigen » des anfragen ôtée) : ① ROUGE, la demande de Bert arrive.
Le banc garde aussi qu'aucune fuite n'apparaît : ni la demande d'un autre MA, ni le nom d'un autre conducteur.
droits-fuites : objets touchés = aucun (aucune migration, banc seul) ; bancs-gardes = EXIT 0 (183/183).

