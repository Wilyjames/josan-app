# MA-DESIGN — palette MA (pour toutes les fenêtres) + Heute

Source unique (A, 08.11 reprise) : coord/uebergabe `maquettes/palette/` (INTEGRATION.md, ecrans/*.png).
Le prototype MA (md-, ma-maquette.css, ma-shell.css) est RETIRÉ : il n'est plus une référence.

## Palette (livrée, à prendre par toutes les fenêtres)
- `src/styles/ma-app-tokens.js` (MA_APP_TOKENS_CSS) + `src/styles/ma-app.js` (MA_APP_CSS, MA_APP_DRUCK_CSS non branché),
  branchés dans `QUALITAET_CSS` après MA_START_CSS. Classes `mx-` sous `.maapp`.
- `ma-app.js` est FABRIQUÉ : `node scripts/maquette/palette-zu-modul.cjs <palette/files> src/styles/ma-app.js`
  (fixed + safe-area pour barre/sheet/scrim/toast, .mx-side ≥ 1024, tabbar < 1024, anneau SVG, base du prototype sous :where()).
- `scripts/maquette/md-zu-mx.cjs` : passe un JSX md- à la palette (mx-X si défini, sinon modificateur nu).

## Heute (palette)
- `src/modules/ma-design/MaHeute.jsx` : 4 moments (vor / laeuft / nach / frei), données réelles (maHeute/logic,
  useHeuteAufgaben, Sakra-Mappe, Aushänge, check-in par checkinAusfuehren D2), bureau 2 colonnes.
- `MaHeuteTor.jsx` : la porte ; lit les props des éléments d'avant (Lage, SakraMappe) ; repli localStorage `ma.heute=alt`.
- Seed de dev : `vorschau/heuteSeed.js` + `vorschau/HeuteVorschau.jsx` (jamais importés par l'app).
- Banc : `src/modules/ma-design/__tests__/ma-heute-palette.test.jsx` (8).
- App.jsx : EN ATTENTE du jeton L71 (import de MaHeuteTor) — question posée à A.

## Mesures (seed, app à l'échelle des images 530/390, `ecart-bandes.cjs`, bandes 120 px recalées)
| Moment | Écart par bandes | Image |
|---|---|---|
| vor | 12,48 % | RAPPORTS/MA-DESIGN/heute-palette-vor.jpg |
| laeuft | 13,60 % | RAPPORTS/MA-DESIGN/heute-palette-laeuft.jpg |
| nach | 13,69 % | RAPPORTS/MA-DESIGN/heute-palette-nach.jpg |
| frei | 19,74 % | RAPPORTS/MA-DESIGN/heute-palette-frei.jpg |
| bureau 1440 (zone de contenu) | 17,09 % | RAPPORTS/MA-DESIGN/heute-palette-dk.jpg |
Porte < 5 % NON atteinte. Causes vues sur les images : les tailles des images sont celles du prototype en px, l'app
suit FS_SKALA (INTEGRATION.md : « il faut le remesurer dans l'app ») ; l'en-tête (date, salut, cloche) est celui
de la coque, pas de Heute ; quelques textes de données diffèrent (compteurs, avatars de Kontakte).

Dernier état : 2026-11-08 ~05:00Z — palette 6f72c5f69e + c716bb694a poussées ; Heute palette commité, câblage App en attente.

Dernier état : 2026-11-08 ~06:00Z — coque 3869d1c000 (une marge 16 px, titre d'écran hors Heute, pastille Material =
Übergaben, charte 4b .mx-ax/.mx-vl) + 70a027a442 (MaNav de B2 : .mx-tabbar / .mx-side). Bandes + tol 3 : vor 4.74 %,
läuft 4.37 %, nach 6.46 %, frei 6.05 % (halo). Attend paletteVersen (2b) pour la coque ?welt=palette mesurée.

Dernier état : 2026-11-08 ~07:00Z — coque complète + monde palette Heute (Aushang, Hinweise, Kontakte, Material 6/3/1,
FG « MA-14 fährt », check-in 06:52, Zur Unterschrift 3, cloche 5, pastilles). Coque entière, bandes + tol 3 :
vor 12.35 %, läuft 10.68 %, nach 12.45 %, frei 26.11 % — reste : liste « Für dich/Vor deiner Schicht » (magasins
Plan/Tank/Team), Kontrolle BS-014 (aucun semis de Kontrolle hors Kaiserslautern), Josan-Hinweis (Nachweise du profil).

Écarts acceptés (A) : Kontrolle 1/2 signable en läuft/nach (rien d'inventé) ; Josan-Hinweis Führerschein (le dossier
ne naît que d'une pièce obligatoire expirée au jour d'une Schicht du plan — pas de type obligatoire ni de Schicht
KW 49 fabriqués) ; poids 800, pouce 44 px, halo → ombre intérieure, FS_SKALA.

Écarts restants déclarés (verdict C.rel-k4, 08.11 ~06:15Z) — Heute coque entière, monde de MA-DESIGN seul :
vor 10.51 · läuft 10.94 · nach 11.75 · frei 27.90 % (bandes 120 + tol 3). Causes, chacune acceptée ou hors de ce lot :
 · libellés des tâches : ceux de la maison (« Leistungsnachweis offen » 1 au lieu de « 3 Leistungsnachweise offen »,
   « Einweisung · geplant · Pflicht » au lieu de « Einweisung SAS · 06:45 », « Schwarzes Brett » au lieu de
   « Arbeiten im Gleisbereich », « Schicht bestätigen » + « 4 Schichten » au lieu de « 5 offen ») — même nombre (10) ;
 · Tankbeleg (magasin Tank), Fahrgemeinschaft « Ich komme? » du lundi (semis FG, 2b) ;
 · Kontrolle « QM-Freigabe der Vorlage » au lieu de « Feststellungen » (la Freigabe naît au semis « qualitaet », après) ;
 · Material, LN BS-021 (client de 2b) dans le monde complet ; Josan-Hinweis ; Kontrolle 1/2 (läuft/nach) ;
 · frei : la liste « Für dich » (sources des autres fenêtres) et la carte Josan ;
 · tolérés : FS_SKALA, 800, pouce 44 px (lien Fahrgemeinschaft du héros), halo → ombre intérieure.


## État (08.11, 07:15)
- Fin de page : sous la mx-tabbar, `.macontent:has(.mx-page)` garde `--sp-4` (la safe-area est déjà dans le 84 px de `.maapp`) ; Heute à 390 : 17 px entre la dernière carte et la barre. Stunden/Plan ne sont pas encore en mx-page sur cette branche : 120/136 px, rien de caché.
- `.mx-ur` nowrap, wrap sous 360 px (la carte Urlaub vient de 2b : non rendue ici).
- Mineur-5 (⑤ en jsdom) : en attente, aucune bibliothèque DOM dans le dépôt.
