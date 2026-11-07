# VERDICT hotfix MA claude/ma-cablage · tête finale d21b475b0 (L2 corrigé + L3 + MaFuerDich dans Heute + démo) : ACCEPTÉ

## Majeur du verdict 4x53 : FERMÉ
- `checkinRef(week, e, maId)` est une fonction unique (`antraege/logic.js:976`), appelée par `MaSonstigeAntraege.jsx:37` et par `maHeute/logic.js:42`.
- Le geste vit dans `maHeute/checkin.js`, injectable. Si `statusMelden` échoue, un toast « warn » s'affiche.
- **Mutants sur le check-in, rejoués par moi : 8/8 attrapés.**

| Mutant | Résultat |
|---|---|
| Clé faussée | attrapé |
| Ordre de la clé `KW:tag:block` (sur `checkinRef`) | attrapé (« ordre épinglé ») |
| Clé du héros sans `maId` | attrapé (5 rouges) |
| Garde `nurLesen` retirée | attrapé |
| Garde « hors du jour » retirée | attrapé |
| `statusMelden` supprimé | attrapé |
| Statut envoyé AVANT le check-in | attrapé |
| Toast « warn » supprimé | attrapé |

## Responsive indépendant, avec les Schichten de démo (compte Dorian Hellmann, horloge 10.11.2026 10:00)
- 14 tailles × 6 onglets de la barre = 84 mesures, avec VRAIS clics Playwright (contrôle d'actionnabilité) : **0 défaut**.
  - Tailles : 320×568, 360×740, 375×667/812, 390×844, 414×896, 430×932, 568×320, 844×390, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080.
  - Aucun défilement horizontal, aucun élément coupé, aucun bouton recouvert ou inatteignable, la barre du bas visible partout.
  - Le héros est visible aux 14 tailles en phase « läuft », avec « Ich bin vor Ort » actif.
  - Profil n'est pas dans la barre, ni sur la tête ni sur la prod ; il s'ouvre par l'en-tête.
- **Limite des états vor / nach du héros :**
  - La démo pose toujours une Schicht « während ». Le héros prenant « celle qui läuft », vor et nach ne sont jamais héros à l'écran tant que l'app tourne sans recharger.
  - Avancer l'horloge sans recharger (`setSystemTime` ou `fastForward` de 9 h 30) bloque l'app sur « Lädt … ». C'est **identique sur la prod d844b54b3** : un artefact du harnais, ou un comportement préexistant, que je signale à part.
  - Les trois phases sont tenues par le banc `ma-cablage-heute` ② : vor / läuft 50 % / nach, et pas de PSA pour une Schicht finie.

## Rouges annoncés, rejoués sur la tête ET sur la prod d844b54b3
- **7 fichiers rouges, identiques des deux côtés** (6 tests rouges, 611 verts) : `rollen-inventar-wache`, `wache1`, `n302`, `k4-plus-inventar`, `aud-d08-418-410`, `e5-ma-aenderung-und-tieflink`, `wache-sonden-t26`.
- `k4-plus-inventar` : la tête AMÉLIORE le rouge, avec 1 geste « ＋ » sans protection au lieu de 2 sur la prod.
- K16 : les fichiers k16 que j'ai rejoués sont verts des deux côtés. Aucun rouge K16 n'est imputable à la tête.

## Portes
- App.jsx 22520. Lignes touchées par rapport à la prod : `setWaStateS` (démo, jeton y76m), `KopfZeile` dans l'en-tête, la barre (icône maison et pastilles), `heuteQuellen`, `SchichtFahrgemeinschaft`.
- **ny6r** : `eslint .` = 180 erreurs et 20 avertissements, contre 180 et 20 sur la prod. Au plus égal.
- **ANKER ⑬** : générateur relancé sur la tête, aucune différence.
- Build 0. `liens --plan --controle` 0. `refus-motif-leer` 0. Bancs maHeute + antraege + kraftstoff : 1987/1987.
- merge-tree contre la prod d844b54b3 : 0.

## MaFuerDich dans Heute et dans le segment Team (k4-2)
- Heute : `FuerDichPlatz` (`LageMitarbeiter.jsx:206`), avec `nurLesen` transmis. Team : segment « Für dich » de k4-2.
- Ce sont deux onglets distincts (`tab==="heute"` contre `tab==="chat"`) : jamais deux montages à l'écran en même temps. Chaque montage relit `team_fuer_dich_lesen`, donc une réponse donnée dans l'un apparaît dans l'autre à la remontée. C'est cohérent.
- merge-tree d21b475b0 contre k4-2 d65d40218 : App.jsx fusionne sans conflit (L19962 et la barre, contre L21424/21433). Le seul conflit est `ANKER-APP-A-POSER.md`, un artefact généré : le régénérer après la fusion.

## Mineurs (ne bloquent pas)
- Sans Schicht du jour, Heute affiche DEUX titres « Für dich » : la liste à faire (`LageMitarbeiter.jsx:159`, `tunTitel`) et le bloc MaFuerDich juste en dessous. Renommer l'un des deux (par exemple « Jetzt zu tun » pour la liste).
- Le blocage sur « Lädt … » après un saut d'horloge (prod comprise) mérite une vérification sur un vrai téléphone qui se réveille après une nuit. C'est hors de ce lot.
