# Tête B : quelles règles CSS peuvent atteindre l'entête, les onglets, le menu ou la barre du bas

Fenêtre Z2, compte 4, 24.12.2026. Tête B : `c4/next-tout-1223` @ a258cf61913. Production comparée : `0b56871027a` (h98f).
Ordre du Chef, 23.12., 23:05 : « La partie horizontale ne doit pas être modifiée et encombrée. »

## 1. Les règles sorties de la tête B

| Fichier | Règle | Ce qu'elle touchait | Fait |
|---|---|---|---|
| telPremium/t3-zentrale.css | `.jw > .jw-knopf.jw-knopf` (8 de marge en haut et en bas) | le choix de la taille de lettre et de la langue dans le menu, au téléphone ; le choix du profil dans l'entête | seulement dans la page et les fenêtres |
| telPremium/t3-zentrale.css | `.jw.inp.inp` et `.jw.inp.inp > .jw-knopf` | les mêmes listes de choix | seulement dans la page et les fenêtres |
| telPremium/t3-zentrale.css | `[data-anker="todos"] .seg2.wide` (coins moins ronds) | les onglets d'« Aufgaben » | supprimée |
| telPremium/t3-zentrale.css | 23 autres règles du paragraphe 9c sans `.content` (pastilles, titres de bloc, notes, chiffres, tableaux) | rien aujourd'hui, mais elles pouvaient | seulement dans la page et les fenêtres |
| styles/langeTexte1223.js | 38 sélecteurs `.shell .…` | rien aujourd'hui, mais elles pouvaient | seulement dans la page et les fenêtres |
| styles/langeTexte1223.js | la liste de balises qui se cachent pendant que l'Audit-Mappe se lit : `header`, `footer`, `nav` | rien aujourd'hui | les trois balises ôtées |
| gemeinsam/platz1223.css | `:has(>.pz[data-unten])` (range un bloc en colonne) | pouvait prendre toute la page, bande du Ressort comprise | jamais la page entière ; `header`, `footer`, `nav` ôtés |

La force des règles n'a pas changé (`:where()`), donc le contenu des pages reste pareil.

## 2. Les règles qui restent et qui passent près

| Fichier | Règle | Pourquoi elle reste |
|---|---|---|
| styles.js | `body:has(.mobbar) .ja-gross .ja-eingabe{bottom:…}`, de 431 à 620 | elle déplace le champ de Josan au-dessus de la barre du bas ; la barre ne change pas (demandé par COORD4) |
| styles/refonte/menues.js | `.modal-bg>.modal>.modal-b` (24 à gauche et à droite) | l'intérieur d'une fenêtre ouverte ; ni le menu ni l'entête |
| styles/refonte/menues.js | `.ja-btn-stark` en sombre | le bouton « Erlauben » de Josan |
| ma-design/ma-shell.css | l'avis (`.toasts`, `.mx-toast`) passe en haut quand un chat est ouvert | il couvrait « Senden » ; il ne change ni l'entête ni la barre |
| styles/baustellenChat.js | `.rk-leiste` (réactions du chat) | une petite barre dans le chat, pas celle de l'app |

## 3. Tout le reste : le contenu des pages

- `styles/refonte/` : basis, assistenz, controlling, dispo, kommunikation, koordination, lohn, qm. Chaque règle commence par le nom d'un écran ou par `.content`.
- `styles/` : material-ux et unterkunft-bedarf (tableaux du téléphone), cssSweep0411 (titre d'une Aufgabe), hautDeGamme (champ d'heure vide), maPremium (fenêtre du Mitarbeiter), scrollFein (nom dans une carte de Josan).
- `src/modules/` : zwillingNeu, smart/lage-neu, zwillingRegler, dispoteam/kommRahmen, maDesign2, maTeamB1, `lib/komm12-ma-premium.css`. Ce sont des classes de leur écran.

## 4. Le code

- `App.jsx` : aucune ligne de l'entête, du menu ni de la barre du bas ne diffère de la production.
- `MaKopfTor.jsx`, `MaNav.jsx`, `ZentraleBand.jsx`, `zentralen.js` : pareils à la production.
- `TabBadges.jsx` (Mitarbeiter) : si les réponses ne sont pas lues, aucun nombre ne s'affiche, au lieu d'un nombre inventé. Remis à la demande de COORD4.

## 5. La preuve

Deux constructions, ouvertes en même temps sur le même monde inventé : production `0b56871027a` et tête B `a258cf61913`.
Pour chaque élément de l'entête, de la bande du Ressort, des onglets, du menu et de la barre du bas : sa place, sa taille, tous ses styles et son texte, puis l'image au pixel.

| Écran | Vues | Entête | Bande | Onglets | Menu | Barre du bas |
|---|---|---|---|---|---|---|
| Direction, 360 | 16 | pareil | pareil | pareil | pareil, sauf des nombres | pareil, sauf une vue pas finie de charger |
| Direction, 1440 | 15 | pareil | pareil | pareil | pareil | n'existe pas |
| Mitarbeiter, 360 | 7 | pareil | n'existe pas | pareil | n'existe pas | pareil, sauf un nombre |
| Mitarbeiter, 1440 | 8 | pareil | n'existe pas | pareil | pareil, sauf un nombre | n'existe pas |

Les nombres : ce sont les compteurs (« Disposition 38 / 41 », « Team 1 / 2 »). Ils arrivent quand la lecture finit, donc pas à la même seconde des deux côtés.
Rejoué avec le Mitarbeiter seul, puis après les mêmes clics du bureau : « Team 1 » dans les deux versions.
« Bestätigungen 2 / 6 », vu une fois à 360 après la page WhatsApp, n'a pas été rejoué à part.

Images, production à gauche ou en haut, tête B à droite ou en bas : `z2-entete/chefin-360.png`, `chefin-1440-entete.png`, `chefin-1440-menu.png`, `mitarbeiter-360.png`, `mitarbeiter-1440.png`. Les trois premières sont pareilles au pixel.
Dans celles du Mitarbeiter, seul le compteur « Team » change dans la barre et le menu.

La production a avancé depuis (`98ae6366d8c`) : la même mesure sera refaite contre elle, avec la tête B qui la contient.
