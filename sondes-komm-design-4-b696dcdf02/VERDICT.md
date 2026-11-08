# KOMM-DESIGN-4 · claude/komm-design b696dcdf02 (yos8) — règle 389 ACCEPTÉE ; fil REJETÉ (MJ-K1..K3)

Monde dev `?dev=dispo&welt=komm`, horloge 12.11.2026 10:00 ; Kommunikation → Team → « Ganzes Team » ouvert par vrai tap ; 14 tailles × clair/sombre.

## Règle 389 : ACCEPTÉE
| Largeur | Rail | Onglets | Hauteur des messages |
|---|---|---|---|
| 320 | retirés | retirés | 254 px |
| 360 | retirés | retirés | 326 px |
| 375 | retirés | retirés | 353 px |
| 389 | retirés | retirés | 530 px |
| 390 | gardés | gardés | 376 px (comme ph-chat-offen) |
| 414 | gardés | gardés | 428 px |

- Flèche retour par vrai tap à 320, 360, 389 et 390 : vue « list », rail et onglets rendus.
- Contre-preuve 47e130081a (avant 389) : à 360, rail et onglets visibles, 172 px de messages.

## Branche serveur : conforme
Les 35 commits de komm-design (depuis la base 3b406fa50c) ne sont contenus que dans `claude/komm-design`, `claude/komm-cablage` et `claude/komm-cablage-2`.
Aucune branche coord/hotfix, serveur ou prod ne les contient.

## Fil : REJETÉ (défauts de l'écran Team komm-design, présents avant la règle 389 ; non en prod)
- **MJ-K2, ➤ recouvert** à 768×1024, 1024×768, 1280×800 et 1440×900, clair et sombre.
  Vrai tap sur ➤ avec un texte saisi : il tombe sur `josan-knopf`, le panneau Josan s'ouvre, le message ne part pas et le texte reste (tap.log).
  À 1920 : envoyé. En paysage téléphone : envoyé.
- **MJ-K3, flèche retour sous la barre du haut** en paysage : à 667×375 sous `menue-oeffnen`, à 844×390 sous `mainbar`.
  Le vrai tap ne ramène pas à la liste (vue reste « thread »). Ça marche à 568×320 et 896×414.
- **MJ-K1, 4 px rognés de chaque côté** sous ~900 px.
  Cause : `#komm-maquette` a `margin:0 -14px` dans `.content`, qui a 10 px de padding. Le conteneur va de −4 à W+4, et `.content{overflow-x:hidden}` coupe.
  Effets visibles à 390 (light-390x844-fil.png) : pastille rouge du rail coupée ; épinglé coupé sans « … » ; bande des types et rangée de saisie rognées.
  Présent aussi sur 47e130081a.

Correctifs suggérés :
- K1 : la marge égale au padding du parent (`margin-inline:calc(-1 * <padding de .content>)`), ou pas de marge négative.
- K2 : réserver la place du bouton Josan à droite de la saisie (comme MJ-T3 du chat MA : `untenBelegt` / `--ma-josan-platz`), ou décaler ➤.
- K3 : `scroll-margin-top` de la hauteur de la barre collante sur `.chead`, ou en-tête du fil collant sous la barre.
- Banc : vrai tap sur ➤ et sur la flèche, josan-knopf compris.

Les seuils pixels (ph-chat-offen 23,53 / 30,33) relèvent de C.rel-k4.
