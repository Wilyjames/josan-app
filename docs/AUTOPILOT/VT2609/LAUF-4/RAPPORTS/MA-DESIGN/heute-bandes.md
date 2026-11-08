# Heute · coque entière · écart bande par bande (08.11, après 747388b13b)

Mesure : `node scripts/maquette/ecart-bandes.cjs <palette.png> <app.png> <diff.png> 5 120 60 --tolerance 3 --detail`
(capture `coque-schirm.cjs` 390 px à l'échelle 530/390, monde palette de MA-DESIGN seul).

| Moment | avant | après | ce qui a bougé |
|---|---|---|---|
| vor | 10.51 | 10.51 | — |
| läuft | 10.94 | 10.94 | — |
| nach | 11.75 | **10.42** | Chat du héros à côté de « Zur Unterschrift » (pas de Route en nach) |
| frei | 27.90 | **10.36** | « Für dich » un jour libre ne répète plus ce qui a sa carte (documents à signer, Aushänge) : la page n'est plus 250 px plus longue que l'image (5 bandes « au-delà de la maquette » = 16 % à elles seules) |

## Les bandes qui pèsent le plus (y = app, px à l'échelle 530)

| Moment | Bande | % de la bande | % du total | Contenu | Propriétaire / statut |
|---|---|---|---|---|---|
| vor | 3960 | 34.8 | 1.02 | carte « Josan denkt mit » absente | écart accepté (A 05:44Z) |
| vor | 0 · 120 | 17.6 · 17.6 | 0.52 · 0.52 | en-tête + haut du héros : graisse et taille du texte | FS_SKALA / 800 (tolérés) |
| vor | 2400 | 17.0 | 0.50 | Zur Unterschrift : Kontrolle « QM-Freigabe der Vorlage » au lieu de « Feststellungen » | semis « qualitaet » après l'étape palette — déclaré |
| läuft | 600 | 21.6 | 0.62 | « Noch offen » : libellés des tâches (maison) | libellés maison — déclaré |
| läuft | 120 · 3960 | 18.8 · 18.9 | 0.54 · 0.54 | haut du héros (texte) · Josan | FS_SKALA · accepté |
| nach | 3600 | 21.5 | 0.68 | Josan / fin de page | accepté |
| nach | 1920 · 2160 | 17.0 · 16.9 | 0.53 · 0.53 | Zur Unterschrift · 2 au lieu de 3 (Kontrolle 1/2) | écart accepté |
| frei | 1200 | 25.1 | 1.12 | « Für dich » : Schicht bestätigen ×2 + FG « Ich komme? » au lieu de Tankbeleg + 3 LN | conf2 / FG (2b), Tank (B3) |
| frei | 840 · 960 | 18.0 · 17.8 | 0.80 · 0.80 | Aushänge / début de « Für dich » | données d'autres fenêtres + texte |
| frei | 0 | 16.4 | 0.73 | en-tête (texte) | FS_SKALA (toléré) |

Le reste est DIFFUS : 30 à 35 bandes à 0,3–0,5 % chacune, le dessin du texte (FS_SKALA, Inter rendu par Chromium à
l'échelle 530/390) plus que la mise en page. Aucune bande restante n'est une erreur de mise en page de Heute.
