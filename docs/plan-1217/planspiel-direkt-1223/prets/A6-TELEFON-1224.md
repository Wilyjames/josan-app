# A6 · Lot « platz » d'A4 relu, Verwaltung et Lohn au téléphone (24.12.2026)

## `ressourcen:platz_1223` (A4) : BON à 360
Construit sur `c4/next-tout-1223` avec ma correction Kaution. Le lot n'est pas dans `c4/h98-essai-1224` @ 9ed1a0987f6. Clé éteinte puis allumée, mêmes données inventées, tout déplié, textes et boutons comparés.

| Écran, tout replié | Hauteur éteinte | allumée | Ce qui manque allumée |
|---|---|---|---|
| Material | 7 770 px | 2 323 | rien du Material ; la bande de Josan « Lage öffnen » absente, cause pas cherchée |
| QR-Verfolgung | 8 006 | 8 058 | rien |
| Fahrzeugliste | 5 368 | 2 494 | rien |
| Ereignisse | 1 815 | 1 714 | rien |
| Kfz-Kosten | 2 483 | 2 441 | rien |
| Unterkunft | 8 415 | 4 288 | le bouton « Alle 32 im Bedarf öffnen » devient « Im Bedarf bearbeiten » : la liste montre déjà tout |

Pas fait : 390, Kraftstoff, Fahrgemeinschaft, comparaison clé éteinte avec la tête sans le lot, clics sur les gestes.

## Verwaltung et Lohn, 12 écrans, à 360 et 390
Image : `bilder-A6-LOHN/telefon-360-verwaltung-lohn.jpg`. Aucun écran ne dépasse en largeur, aucune écriture sous 12 px, aucun bouton sous 40 px. Rien corrigé, rien changé.

Trouvé, à faire :
1. **Lohn-Monat** : le tableau se lit en glissant (776 px pour 306) ; les colonnes à droite des Netto-Stunden sont hors de l'écran. Lohn (automatisch) : 1 462 px. Dokumente : 5 679 px.
2. **Stammdaten** : page de 44 582 px ; Dokumente 17 042 ; Lohn (automatisch) 12 092.
3. L'explication vient avant le contenu : Schulungen, Urlaub, Kosten, PSA, Medizinische Unterlagen, Stundenlöhne. C'est l'ordre du Chef de 19:40, pas encore fait ici.
4. PSA, Bestellungen : le mot « OFFEN/BESTELLT » se coupe avant son dernier T.

## Les quatre points corrigés (24.12., 02:30Z), sans clé, base `c4/h98-essai-1224` @ b57a84fab94
Tout est mesuré dans l'app montée avec des données inventées. L'en-tête, le menu et la barre ne sont pas touchés.

| Point | Branche @ sha | Avant | Après |
|---|---|---|---|
| Stammdaten | `c4/h98-listen-stamm-1224` @ 5f8fe1d8d14 (base `c4/h98-suite-1224` @ abad7f0c93c) | 56 589 px à 360 (24 personnes) | 5 807 px, soit 7,4 écrans ; 5 591 à 390 ; Verwaltung 4 516 |
| Lohn-Monat | `c4/h98-lohnmonat-telefon-1224` @ 7016a476a5f | 776 px de large pour 306 | une carte par personne, plus rien à glisser |
| Explications en bas | `c4/h98-erklaerung-unten-1224` @ 821138bd44d | avant le contenu | après le contenu : Schulungen, Urlaub, Kosten, PSA-Bestand, PSA-Ausgabe |
| Mot coupé dans PSA | rien à prendre | coupé sur `next-tout` | entier sur h98, à 360 et 390 |

**Stammdaten.** La branche contient déjà la boîte de CSS-BUERO (c4/h98-listen-1224 @ c6b4dc7a61e). Avec elle seule, la page fait 20 214 px. Le reste vient de 25 sections empilées : au téléphone, chacune montre son titre, un toucher l'ouvre. La liste des Mitarbeiter reste ouverte. Au bureau (1440) et à l'impression, le repli ne change rien : 14 494 px avant et après sur le banc.
Cliqué : six sauts de la barre (chacun ouvre sa section), ouvrir et fermer au doigt et au clavier, une saisie commencée reste, recherche d'une personne, passage de 360 à 1000 et retour. Pas cliqué : les sauts depuis « Was fehlt » et « Liste einlesen » (testés dans le code seulement).
C'est un changement de geste, pas seulement de style : si le Chef n'en veut pas, ne pas prendre cette branche : `c4/h98-suite-1224` a déjà la boîte seule (20 214 px).

**Lohn-Monat.** Aucun montant ne change : seulement des classes et des noms de colonne. Sans la boîte commune, la page passe de 4 148 à 7 837 px ; prendre les deux ensemble.

**Laissé en haut exprès.** Medizinische Unterlagen (« Jeder Zugriff wird protokolliert » prévient avant le geste) ; Stundenlöhne (ses textes disent « unten », « oben ») ; Dokumente (dit comment ouvrir une personne).

**Essais.** Lohn-Monat : 148 fichiers, 20 rouges déjà rouges sur la base, un banc adapté. Personal : 160 fichiers, 3 bancs adaptés, puis verts. Stammdaten : 89 fichiers ; 2 rouges de la base et 6 qui viennent de c4/h98-listen-1224 (lot1, r311, r35 deux fois, wortlaut-474, wortlaut-507 : la fin de styles.js a changé). Suite complète pas jouée, vrai téléphone pas essayé.
Images : `bilder-A6-LOHN/stamm-360-nachher.jpg`, `bilder-A6-LOHN/lohnmonat-360-vorher-nachher.jpg`.

**Vu en passant, pas corrigé.** La Lage du profil Master fait 50 427 px à 360 ; « Fristen, die eine Kette brauchen » en prend 19 180. Restent aussi à glisser : Lohn (automatisch) 1 462 px, Dokumente 5 679 px, Stundenlöhne 1 092 et 1 167 px.

## Stammdaten, Lohn (automatisch), Dokumente, Stundenlöhne (24.12., 03:35Z), sans clé
**À prendre : `c4/h98-tabellen-telefon-1224` @ 75b87512236**, posée sur `c4/h98-naechste-1224` @ d50031850de. Elle contient aussi `c4/h98-stamm-fehlt-1224` @ 82868d2c00e (la ligne fermée de Stammdaten dit « 12 fehlen », « 4 ohne LNW-Typ », « 6 unvollständig »).
Mesuré à 360, avec les clés de production (`registre/stand-prod.json`) et 24 personnes inventées, le tableau « après » dans l'app montée.

| Écran | Avant | Après |
|---|---|---|
| Stammdaten | 23 150 px (mesure de CSS-BUERO, mêmes clés) | 6 264 px, soit 8 écrans |
| Lohn (automatisch) | tableau à glisser ; 12 073 px (anciennes clés) | 306 px pour 306 ; page 6 296 |
| Dokumente | 5 679 px de large ; page 15 759 (anciennes clés) | rien à glisser ; page 5 577 ; Verwaltung à 390 : 5 310 |
| Stundenlöhne | 1 092 et 1 167 px de large pour 306 | rien à glisser ; page 5 150 |

- **Dokumente** : une carte par personne, « 2 von 19 Dokumenten vorhanden », puis seulement les documents présents. Un toucher ouvre toujours son Unterlagenkasten. Les deux réglages, « Dokumenttypen — Register » et « Plansperre — je Funktion », se replient comme dans Stammdaten ; « + Typ » ouvre la section et son formulaire.
- **Stundenlöhne** : trois champs par ligne, chacun avec son nom. Au-dessus de 620 px, les tableaux sont les mêmes. Aucun montant, aucun calcul touché.
- **Lohn (automatisch) et Stammdaten** restent 56 et 24 px au-dessus des huit écrans : laissés ainsi.

Essais : 17 339 joués. Huit rouges, et trois fichiers qui n'ont pas démarré pendant la grande série (`p057` deux fois, `sans-kopie-1219`), verts rejoués seuls. Un rouge était déjà sur la base (`ma-optionen-1219`). Sept viennent du téléphone et sont adaptés, puis verts (`n301` : le portail des sections repliées ; `t36/e2` : les noms de champs). Pas joué : les bancs navigateur et base, la suite complète, un vrai téléphone, l'enregistrement d'un prix au téléphone.
Image : `bilder-A6-LOHN/tableaux-360-nachher.jpg`.
