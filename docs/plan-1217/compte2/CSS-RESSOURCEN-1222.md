# CSS des modules Kraftstoff, Unterkunft, Material — relevé et paquets (C2-CSS-RESSOURCEN, compte 2, 22.12.2026)

Demande (COORD2, ordre du Chef « le concept complet en prod ») : aligner les écrans Kraftstoff et Unterkunft, et les onglets
Material, Unterkunft, Kraftstoff, sur le style V2 des autres pages (même grille, mêmes jetons, cartes, typographie, mobile d'abord).

**Lecture retenue** : les trois modules de bureau (`/fuel`, `/unterkunft`, `/material`) et chacun de leurs onglets (barre
sombre de la Zentrale : Kraftstoff 5 onglets, Material 6, Unterkunft 4). L'app MA (Tank, Unterkunft MA) a son propre design
premium (ma-b3.css) : hors paquets, non touchée.

**Méthode.** Vraie app : build de la prod h86 (a638160e5b) aux adresses factices, coque réelle, monde de banc PGlite
(`scripts/r33/boot-bank/welt.mjs`, données INVENTÉES), toutes les clés de prod AN (CLES-PROD-1330 « an » ∪ fiches
« Empfehlung: an », 1 669 clés), profil chefin, 390 et 1280, Europe/Berlin. Outil : `scripts/c2-css-ressourcen/releve.mjs`
(dérivé de `scripts/c2-neu-unten/bank.mjs`) : pour chaque onglet, les cartes (rayon, bord, ombre), les titres (taille, graisse,
casse), les barres d'onglets, les défilements imbriqués, le défilement en largeur, les erreurs de page.

## Constats (les trois modules)
| Écart avec V2 (`.v2e-karte` : rayon 1.125rem, bord 1px --linie-weich, ombre douce ; titre --fs-lg 700 ; texte --fs-sm) | Où |
|---|---|
| Cartes à 4–7 rayons différents : `.sec` 20 px (16 au tél.), `.lnp-gruppe` 10 px + bord gauche 3 px, `.uke-fall` 16, `.kp` 14, `.kf-card` 12, `.uk-karte` 14 | tous |
| En-tête de carte en bande dégradée (`.sec-h`), titre `.sec-t` 14 px espacé .28 px | tous |
| Titres dans la même page : 10 px majuscules (`.kp-h`), 13 / 16 px h4 (650 et 800), 15 px 900 (`.num`), 16 px 800 (`.uke-param-name`) | Unterkunft, Material |
| Boîtes intérieures (`.hint`, `.empty`, `.kf-recap-z`, `.kpi(s)`, `.okrow`) : rayons 10 / 12 / 14 / 16 px | tous |
| Écarts entre cartes : 12 / 14 / 16 / 30 px | tous |
| Barre d'onglets intérieure `.seg2` (rayon 10 px, emoji) différente de la barre de la Zentrale | tous |
| **Téléphone : second défilement** : Unterkunft · Entscheidung, liste des cas `.uke-liste` bornée (506 / 1 023 px) | Unterkunft |
| Au bureau, listes et tableaux longs bornés (Material Inventar 558 / 2 633, Verfolgung 558 / 1 070, Unterkunft 540 / 853) : **gardé**, décision du 25.10 (styles.js ANKER-D2-LANGE-LISTEN : sans borne, une page de 62 écrans) | Material, Unterkunft |
| Aucun défilement en largeur, aucune erreur de page (390 et 1280, chaque onglet) | — |

## Hors CSS (signalé, non touché : texte des modules)
- Titres écrits en MAJUSCULES dans le source : « ANFRAGEN — FREIGABE », « FREIGEGEBEN — BELEG NOCH NICHT DA », « MITARBEITER-KONTEN —
  SALDEN & AUFRECHNUNG », « MATERIAL-POSTFACH », « GEMELDETE PROBLEME », noms de Baustelle en capitales dans Material.
- Material · Planung : dates « Mo 21.12.26 » (année sur 2 chiffres) dans le choix du jour.
- Emoji dans les barres d'onglets intérieures (📥 ⇄ ⛽ 🧭 📊 🏠).

## Paquets (une clé AUS par module, style seul, `src/lib/ressourcenCss1222.jsx`, posé par la bande de la Zentrale)
- **P1** `css:v2_kraftstoff_1222` — Kraftstoff, 5 onglets — branche `c2/css-ressourcen-p1-1222`.
- **P2** `css:v2_unterkunft_1222` — Unterkunft, 4 onglets — branche `c2/css-ressourcen-p2-1222` (empilée sur P1).
- **P3** `css:v2_material_1222` — Material, 6 onglets — branche `c2/css-ressourcen-p3-1222` (empilée sur P2).
Montage : la bande de la Zentrale (`gemeinsam/ZentraleBand.jsx`, 2 lignes complétées) — présente sur chaque onglet des trois
modules ; le fil d'Ariane ne l'est pas (absent d'Unterkunft quand il n'a qu'un élément). Chaque clé n'agit que sur sa vue.
Bas de page : aucune clé n'ajoute de bloc ; les blocs d'autres clés (Zwilling, Josan) ne sont pas touchés.
