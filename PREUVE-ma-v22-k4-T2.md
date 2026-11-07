# VERDICT ma-v22-k4 · k4-2 Team MA « Für dich » · tête d65d40218 : ACCEPTÉ

Patch-id --stable du seul k4-2 (App.jsx, MaChatSchichten.jsx, banc) : ee29065719c1, conforme. merge-tree contre la prod d844b54b3 : 0.

## (1) App.jsx : conforme au jeton dd18
- Exactement 2 lignes modifiées sur place, L21424 (3e bouton « Für dich ») et L21433 (ternaire à trois branches).
- 22520 lignes. Aucun import ajouté.

## (2) Wrapper : correct
- `MaChatSchichten(props)` n'a AUCUN hook. Il rend soit `MaFuerDich`, soit `MaChatSchichtenInhalt` (l'ancien composant, corps inchangé).
- Passer de « Schichten » à « Für dich » change le TYPE de l'enfant : React démonte l'un et monte l'autre, sans mélange d'ordre de hooks.
- L'écran Schichten reçoit les mêmes props qu'avant.

## (3) Conflit d'import
`MitgliedPastille` (B.ma3) est intact. L'import de `MaFuerDich` s'ajoute juste au-dessus, et le diff contre la prod ne montre que des ajouts.

## (4) Clic
`onZiel={(z) => einreichen && einreichen({ tab: z })}`. App.jsx:20012 traite `if(z.tab)return setTab(z.tab)`, et les onglets visés (`plan`, `tank`, `profil`, `heute`) existent tous.

## (5) Responsive : refait par moi
- Banc de B.k4 relu. Les onglets et le segment y sont cliqués par `dispatchEvent`, ce qui ne vérifie pas qu'ils sont atteignables.
- Ma version stricte, 16 tailles (avec 375×667) × Heute ET Team = 32 mesures :
  - VRAIS clics Playwright, avec contrôle d'actionnabilité, sur les onglets et sur le segment « Für dich » (attente maximale de 12 s, le temps que la notification transitoire disparaisse) ;
  - un élément coupé fait échouer le banc ;
  - la barre du bas doit être dans la fenêtre ;
  - une seconde mesure se fait Checkliste OUVERTE ;
  - la Checkliste doit envoyer `["a2",{"punkte":[0]}]`.
- Résultat : `{"groessen":16,"schlecht":0}`. git status propre : App.jsx est restauré.

## (6) Porte ny6r
- `eslint .` : 180 erreurs et 20 avertissements sur la tête, contre 180 et 20 sur la prod d844b54b3. Au plus égal. Aucune erreur dans les fichiers du lot.
- ANKER ⑬ : générateur relancé sur la tête, aucune différence.

## (7) Rouges hérités, vérifiés sur la prod d844b54b3
`kontrollen` ① et `liens` ⑦ échouent à l'identique sur la prod et sur la tête (2 rouges, 19 verts dans les deux cas). `wache-sonden-t26-pglite` était déjà vérifié comme hérité en k4-1.

## Autres portes
Bancs k4-2 + anforderungen + chat : 352/352. Build 0. `refus-motif-leer` 0.

## Mutants (4)
| Mutant | Résultat |
|---|---|
| Clic sans `{tab}` | attrapé |
| Branche `fuerDich` neutralisée | attrapé |
| Bouton « Für dich » retiré | attrapé |
| `nurLesen` non transmis à `MaFuerDich` | **survit** |

Le mutant `nurLesen` est un Mineur, déjà noté en k4-1 : sans danger, le serveur refuse la vue empruntée (`team_ma_konto`).

## Constats pour la pose
- merge-tree contre `claude/ma-cablage` (fenêtre MA) : App.jsx fusionne sans conflit. Le seul conflit est `ANKER-APP-A-POSER.md`, un artefact généré : le régénérer après fusion.
- `kontrollen` ① : le générateur K4 dérive déjà sur la prod (fichiers drehbuch à régénérer). C'est hors de ce hotfix, à confier à une tête K4.
