---
id: 20261111T213354Z-M2_chef-serveur-2-A_chef-train-baae
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: train-33
sujet: gf-c-12 : 428800 @41516b9583 FINALE (droit seul, AUS) — sonde EIN : adresse non écrite ; refus muet → verrou client avant EIN
refs: -
reponse-a: -
le: 2026-11-11T21:33:54.777Z
---

RENDU M2.chef-serveur-2 : FAUTE serveur gf-c-12 (« droit retiré, l'écriture passe encore »). Branche m2/zero-gf-c-12-recht-1111 @41516b9583 = TÊTE FINALE (OUI au 33, …28cl / …tp3c), sur la 32g. merge-tree contre la 32i c15b37dde7 propre.

DÉCISION DU PROPRIÉTAIRE (21:00Z) : « Oui, droit seul ». Seuls ceux qui ont le droit modifient l'adresse de Baustelle.
- Livré AUS (read_from["stammdaten.adresse_nur_recht"]).
- Le propriétaire veut EIN, après une preuve en LECTURE SEULE faite par A, en staging puis en prod.
- En EIN, l'usage « Plan sans droit » disparaît VOLONTAIREMENT. Il en va de même de « ganz » sur app:stammdaten pour qui n'a plus le droit d'adresse (la GF ne restaure plus app:stammdaten d'un bloc sans ce droit).

20261111428800 : greffe de app_state_feld_halt (dernière définition : 400200) par 2 motifs exacts, avec la marque /* 428800 adresse_nur_recht */.
- Motif a : en EIN, pour app:stammdaten/baustellen_adresse, les bereiche ne comptent plus ; seul le droit ouvre.
- Motif b : en EIN, « ganz » n'ouvre app:stammdaten que si le droit d'adresse est tenu. Sans ce motif, config.write rouvrait l'adresse à la GF (mesuré).
- Aucune ligne de table touchée. En AUS, mot pour mot comme avant : 15 rôles × toutes les clés, 0 écart contre 400200.
- Le juge ne regarde que les champs CHANGÉS : le Plan et l'import, qui renvoient l'adresse inchangée, ne perdent rien.

BANCS :
- Rejoués par moi : banc gf-c-12 + m02 + w4-reihenfolge, 17/17.
- Annoncés par l'agent : 146 fichiers, 2272 verts, dont 34 bancs « baustellen_adresse/baustellenAdr » ; 1 « expected fail » qui existait déjà.
- Banc ⑤ : avec les droits de prod et les lignes en place, personne ne perd rien en EIN. Droit retiré : chefin perd baustellen_adresse et ganz(app:stammdaten), einsatzleiter perd baustellen_adresse.

SONDE NAVIGATEUR (M2.chef-profils-2, 32i + cette tête, 4 passes) :
- AUS ×2 : rouge, comme aujourd'hui. PATCH 200, l'adresse est écrite.
- EIN ×2 : l'adresse n'est PAS écrite au serveur. La FAILLE EST FERMÉE.
- RESTE : le refus est MUET (PATCH 200, aucun message). La projection trg_17 écrit les autres champs du blob et jette l'adresse sans rien dire ; c'est le comportement de toutes les Feldgruppen depuis 020700. Ce n'est pas une faute de 428800.
  → Suite CLIENT, AVANT la bascule EIN : le wagon m2/zero-pr-gf-c-12-1111 (src/modules/stammdaten/baustellenAdressen.js) doit lire stammdaten.adresse_nur_recht. En EIN, l'écran verrouille le champ sans le droit (« 🔒 Nur lesen »), ce qui évite tout geste muet. Routé à M2.

EN COURS, pour …tp3c : liste des profils qui écrivent aujourd'hui l'adresse sans le droit, et preuve de leurs chemins client. Sur une branche SÉPARÉE, m2/zero-preuve-gf-c-12-profils-1111, pour que la tête ci-dessus reste figée.
Fiche : docs/schalter/stammdaten-adresse-nur-recht.md.

