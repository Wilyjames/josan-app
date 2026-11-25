# T10 · Relecture F1 saisie éclair : `ac40963b77..78c3ff23a5` contre la FICHE 3

- **Diff** : un seul commit, 21 fichiers, +1880/−28.
- **Fiche** : `scratchpad/fiches/FICHES-A-ersatz-Aplus-F1.md` l.413-505.
- **Worktree** : détaché, `/home/user/tb-wt-78c`.
- **Règles suivies** : lecture seule. Je n'ai rien posé, fait aucun appel réseau et lu aucune valeur d'accès.

## Bancs

| Commande | exit | Résultat |
|---|---|---|
| `TZ=Europe/Berlin npx vitest run src/modules/tagesbericht` | 0 | 26 fichiers, 748 tests |
| `src/__tests__/audit-schirm-rendu.test.js` | rouge | 6 échecs Tagesbericht, **préexistants** |

Les 6 échecs de l'audit existent déjà, à l'identique, à fbe7554b13, 34f37f969b, de9a8fbc38 et 07aa67c170. F1 n'y ajoute rien. Ils sont signalés à part à TB.2.

## Périmètre

La fiche demande « Serveur : aucun. Hors module : aucun. »

- **Aucun fichier serveur.** Aucune migration, aucune RPC neuve. Le diff ne touche que `src/modules/tagesbericht/**`, `src/styles/tagesbericht.js` et les docs de la clé.
- **Une ligne hors module** : `src/__tests__/audit-schirm-rendu.test.js` (commentaire d'une entrée). C'est un banc, sans effet sur le code.
- **Aucun import** de `lohn/`, `abwesenheit/` ou `zeitbefund/`. **Paie : rien.**
- **Clé** : `tagesberichtSchnellAn()` (`schalter.js:74-80`) exige le module ET la clé, et rend faux en cas d'erreur (try/catch).
- **Clé AUS** : le rendu est celui d'hier. Les bancs le vérifient par empreinte sha256. Le banc visuel trouve la zone du module identique au pixel près à 07aa67c170.

## Règles de la fiche, une par une

| Règle | Verdict | Où | Note |
|---|---|---|---|
| 1. Puces de statut | **conforme** | `StatusPuecke.jsx` ; `TagEditor.jsx` (branche `schnell`) | `radiogroup`/`radio`, ordre fixe (`schnell.js` `STATUS_PUECKE`), « Mehr … » = `JosanWahl`. Statut du dernier rapport entouré `--zuletzt`, `aria-checked=false`, jamais choisi. Statut sous « Mehr » (Krank) : rien d'entouré. Jour futur : Urlaub/Frei. Flèches, Pos1, Ende sans choisir. |
| 2. « Wie immer » | **conforme** | `TagEditor.jsx` `zeigeWieImmer` | Von et Bis vides, pas de jour futur, statut hors `STATUS_OHNE_ZEIT`. Un tap pose les deux par `aendern(…,"zeit")`. |
| 3. Bloc Geplant | **conforme** | `schnell.js` `letzterGeplantTag`/`punkteAus`/`anhaengen`/`schonDrin` ; `GeplantBlock.jsx` | Dernier jour dans 14 j avec un Geplant d'une tâche d'aujourd'hui. `[x]` ignoré. Ajout sans écrasement, préfixe `- ` gardé. Punkt déjà présent caché. Entfällt = état d'écran seul. L'Erledigt et le Zielbezug d'hier ne sont jamais lus. |
| 4. « Alles wie geplant » | **conforme** | `GeplantBlock.jsx` `alles` | `frage()` « {n} geplante Punkte als erledigt übernehmen? ». Oui = Erledigt pour chaque Punkt visible. Ne touche ni statut ni heure. |
| 5. Repli < 640 px | **conforme** | `TagEditor.jsx` `zuFuer`, matchMedia ; `ThemaKarte.jsx` (`tb-thema--zu`) | Jamais replié pour : focus (champ seulement), 22023, `rest`. « Alle aufklappen » / « Zuklappen ». Banc : 1,39 hauteur d'écran, replié. |
| 6. Barre collante | **code conforme, visuel NON** | `SchnellLeiste.jsx` ; `styles/tagesbericht.js` §19 `.tb-schnell-leiste{position:sticky;bottom:0}` | Le `role=status` est déplacé, pas doublé. « Tag fertig » = `speichern()`. « Nächster offener Tag » est proposé, jamais imposé. Barre statique au focus (vérifié au banc). **Mais** au téléphone la barre passe SOUS `.mobbar`, la barre fixe de la coque (z-index 40). Voir B1. |
| 7. 40001 en deux colonnes | **conforme** | `ThemaKarte.jsx` `EingabeRest` (prop `server`) ; statut et heure aussi | « Auf dem Server » \| « Deine Eingabe (dieses Gerät) », « Meine übernehmen » / « Server behalten ». Grille 2 colonnes, une seule < 640 px. Aucune fusion. « Server behalten » retire aussi le champ du brouillon local (`beruehrt`). |
| 8. Bandeau des entwürfe | **conforme** | `MeinTagesbericht.jsx` ; `entwurfAblage.js` `entwuerfeListe` | Ce profil seulement, sans le jour ouvert, au plus 14 j. Seules les clés sont lues, aucun texte. |
| 9. Refus | **conforme** | `TagEditor.jsx` `schnell = !nurLesen && …` | Rien en lecture GF/lecteur ni au-delà de J+90. Aucun worker, `sendBeacon` ni file. Seuls les envois d'hier. |
| Lecture −14 j | **conforme** | `MeinTagesbericht.jsx` `leseVon` | Onglet Tag sous la clé seulement. Même RPC. Clé AUS : `von − 1` inchangé. |
| `SchreibFeld.jsx` | **conforme** | — | Non touché (8 lignes gardées, ordre A11). |

## Constats

| # | Fichier:ligne | Gravité | Constat |
|---|---|---|---|
| B1 | `src/styles/tagesbericht.js` §19, `.tb-schnell-leiste{position:sticky;bottom:0;…}` | **BLOQUANT pour l'allumage de `tagesbericht:schnell`** (pas pour la fusion : clé AUS = hier) | Au téléphone (barre mobile de la coque fixe, ≤ 620 px), la barre collante se cale à `bottom:0` du viewport, sous `.mobbar` (`src/styles.js:9830`, z-index 40). À l'ouverture du jour, 63 des 92 px sont couverts. « Tag fertig », le geste principal de F1 au téléphone, est invisible jusqu'en fin de module. Mesuré à 390, clair et sombre, et en 40001 (captures `css/f1-78c/f1-start_390_*`, `f1-40001-zwei_390_*`). **Remède de la maison** : `bottom: calc(var(--mobbar-raum, 0px) + var(--sicher-unten, 0px))` au téléphone, comme `[data-anker="bk-aktionen"]` (`src/styles.js:16564`). La règle « aucun z-index » du module reste tenue. |
| M1 | idem, 1500 | Mineur | Le bouton rond fixe de Josan (`.jd-knopf`, bas droite) chevauche la fin de « Tag fertig ». Le centre du bouton reste cliquable. Remède : décalage ou `padding-inline-end` de la barre. |
| N1 | `SchnellLeiste.jsx` (`teile[0]`, `stand==="gespeichert"`) | Nit | « ✓ Gespeichert · 0 von 3 Themen » s'affiche sur un jour jamais enregistré (aujourd'hui vide). Le ✓ promet un enregistrement qui n'existe pas. Il faudrait le ✓ seulement si `um` (heure) est connu. |
| N2 | `MeinTagesbericht.jsx` (bandeau, `entwuerfeListe(...)` dans le rendu) | Nit | `entwuerfeListe` efface les brouillons périmés (`entfernen`) PENDANT le rendu : effet de bord dans un render. C'est sans danger, mais à placer dans un effet ou un `useMemo` sur `profil_id`. |
| N3 | `schnell.js` `naechsterOffen` | Nit (libellé) | Rend le PLUS ANCIEN autre jour offen des 14 derniers jours (banc : « Do 19.11. » un mercredi). Le libellé dit « Nächster ». C'est conforme au commentaire et à la fiche (« un autre jour … offen »), mais « Ältester offener Tag » ou « Offener Tag » serait plus juste. À trancher par TB.2. |
| N4 | `GeplantBlock.jsx` `alles` | Nit | La confirmation n'a pas de `text` : elle ne rappelle pas que statut et heure restent intacts. La fiche ne le demande pas. |
| Q1 | fiche « Risques » | Question (déjà écrite) | « Alles wie geplant » quotidien = rapport « robot ». La provenance attend F2 (`herkunft`, OUI M3). |

**Bloquants : B1 (pour l'allumage de `schnell` seulement).** La fusion de 78c3ff23a5 sous clé AUS est sans risque visuel : la zone du module est identique au pixel près.

Cas de la fiche non joués au banc visuel, couverts par les bancs unitaires (`schnell-ansicht.test.jsx`, `schnell.test.js`) :
- le lundi qui lit le vendredi (C5) ;
- Krank comme dernier statut ;
- la tâche de Vertretung.

La démo ne permet pas de choisir la date du jour.
