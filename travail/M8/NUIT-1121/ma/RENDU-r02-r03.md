RENDU R2 (n°19 a/l-audit-lohn-1111@bdba06a317) et R3 (n°15 a/l-audit-lohn-2-1111@22c04da55e) — DÉCISION : AUCUNE RÉÉCRITURE. Les deux têtes sont ABSORBÉES par la prod HN5 726322de76. Aucune branche de code poussée, aucun fichier app touché, aucune écriture en base, aucun nom ni montant ici.

POURQUOI (mesure sur 726322de76, bancs AJOUTÉS de l'ancienne tête copiés seuls, TZ=Europe/Berlin, --maxWorkers=2) :
1. n°19 — 5 bancs ajoutés : l01b, l02, l20 verts. l01 (2 essais) et l03 (1 essai) rouges, mais seulement parce que le banc tourne sans carte :
   · les deux correctifs de l'ancienne tête SONT dans la prod, mot pour mot, chacun derrière une clé : L01 dans src/lib/lnw.js:352 (`lohn:lnw_zuschlaege_wie_paie`, sd entier passé à zuschlaegeFuer) ; L03 dans lnw.js:307 et lnwMaterial.js:1054 (`lohn:lnw_bis_2400`, « 24:00 » = 1440). Fiches docs/schalter/lohn-lnw-zuschlaege-wie-paie.md et lohn-lnw-bis-2400.md ;
   · ces deux clés sont ALLUMÉES (« an ») en production ET en staging (cartes du bus, 21.11 00:03Z) ;
   · rejoué avec la carte de prod posée avant les bancs (fichier temporaire, non commité) : l03 vert ; l01 « FZ » vert ; l01 « NZ » : LN = paie VÉRIFIÉ. Seule la constante de référence de la paie écrite dans le banc diffère, car une autre clé allumée change la paie elle-même ; le LN la suit à l'identique.
   → Une clé neuve doublerait deux clés déjà allumées : rien à réécrire.
2. n°15 — 4 bancs ajoutés en plus de ceux de n°19 (lot2-07, lot2-07b, lot2-08, lot2-09) : sans carte, 37/38 verts. Seul rouge : lot2-09 « setSchichtmodellPausen(null) », qui attend [null, null] ; la prod a ajouté un 3ᵉ champ à l'état (UHRZEIT_AB_SD, lohn.js:1477-1478). L'INTENTION du banc (tout vide après null, date standard rendue) est tenue : rejouée avec la forme élargie (tous null), 16/16 verts. C'est ce que la prod a fait évoluer : la REECRITURE interdit de le défaire.
   · Avec la carte de prod posée, lot2-07, 07b et 08 rougissent : ce sont des témoins AUS de clés que la carte allume, pas un défaut.
   → L01 et L03 de n°15 : comme n°19 (absorbés sous clés allumées). Rien à réécrire.

DIFF DE COMPORTEMENT contre les anciennes têtes : aucun, au regard de leurs bancs, une fois la carte de prod posée. Hors de leurs bancs, n°19 et n°15 portent aussi des rapports et des patchs non posés (L25 zeitbefund ; ⑩ GF = paie, arrondi statistik) : hors R2/R3, ce sont R9 et M3.
CONSTAT pour M3, paie, non touché : sous la carte de prod, avec pauseZuschlagAb « aus », la paie compte le NZ d'une Schicht 20:00–04:00 autrement que la valeur figée dans le banc l01 (une clé allumée la change). LN et paie restent égaux.
PROPOSITION : marquer n°19 et n°15 ABSORBÉS (sous clés allumées). Les bancs l01/l03/lot2-09 de ces têtes ne sont PAS repris dans la prod : ils figent des valeurs ou des formes que la prod a fait évoluer.
Palette coord/uebergabe : récupérée. Module entier, chaîne LAUF 4, audit-schirm : sans objet (aucun code changé).
