# Format du catalogue des Abläufe v2-1216 (format 1)

Fichier : `src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json`.
Écrit **uniquement** par `node scripts/ablaeufe-1216/rassembler.mjs` (`--check` pour vérifier qu'il est à jour).
Lu par le Planspiel seulement sous `concept:ablaeufe_v2_1216 = "an"` (`host/quellenLeser.js`) ; clé absente ou autre valeur = la v2 d'aujourd'hui, à l'octet.
Les sessions SIGNALE et ADAPT-JUMEAU s'y branchent : **ce format est stable**. Un champ peut s'ajouter (il sera documenté ici) ; aucun champ ci-dessous ne change de sens ni ne disparaît sans un nouveau numéro de `format`.

## Racine

| champ | type | sens |
|---|---|---|
| `_quelle` | texte | d'où vient le fichier (ne pas modifier à la main) |
| `version` | `"dissection-1216"` | |
| `format` | `1` | numéro de ce format |
| `dissectionen` | `["D1", "D3", …]` | les dissections rassemblées ; le reste du code est couvert par le scan (`quelle: "scanner"`) |
| `codes` | `{}` | (vide, gardé pour les lecteurs de la v2) |
| `ablaeufe` | `[Ablauf]` | les Abläufe, **un profil chacun** |
| `nicht_anwendbar` | `[Lohn]` | les pas de paie : titre seul, gris, jamais joués |
| `automatisch` | `[{ gesteId, titel, geste?, ablauf, quelle }]` | gestes du système (aucune personne ne les fait) : hors Schritte |
| `hinweise` | `[]` | |

Il n'y a **pas** de `signale` à la racine : les signaux appartiennent à la session SIGNALE (le lecteur des signaux lit `signale` à la racine comme plan de signaux).

## Ablauf

| champ | type | sens |
|---|---|---|
| `id` | texte `[a-z0-9_]` | stable : l'id de la dissection en minuscules (`D1.app.wocheAnlegen` → `d1_app_woche_anlegen`) ; un segment suivant prend `__2`, `__3` ; un Ablauf venu du scan garde l'id du scan |
| `name` | texte allemand | le titre de la dissection ; segment suivant : « (Teil n) » |
| `profil` | profil | le seul profil de l'Ablauf (`lohn` pour un segment fait de titres de paie) |
| `ausloeser` | texte allemand | ce qui démarre l'Ablauf (« Klick auf „…“ im Schirm … », « Folgt auf „…“ », « Weiter nach „…“ », « Zeitgesteuert in der App » …) |
| `schritte` | `[Schritt]` | les pas, numérotés 1..n **avec** les pas de paie (`nicht_anwendbar`) |
| `weiter` | `[ablaufId]` | facultatif : les Abläufe qui suivent (segment suivant, puis les suites que la dissection cite) |
| `weiterOffen` | `[texte]` | facultatif : une suite citée vers une dissection pas encore livrée (se résout à son lot) |
| `teile` | `[[ "ablaufId#nr", … ]]` | facultatif : groupes de pas parallèles ou alternatifs (les « teile » de la dissection) ; chaque pas reste son propre Schritt |
| `geteilt` | `[{ nach_nr, schritt: "ablaufId#nr" }]` | facultatif : un geste que cet Ablauf reprend mais qui est déjà le Schritt d'un autre Ablauf (cité, jamais recopié) |

## Schritt

| champ | type | sens |
|---|---|---|
| `nr` | entier | rang dans l'Ablauf (1..n, paie comprise) |
| `titel` | texte allemand | le titre du geste |
| `kennung` | `[{ funktion_id: null, titel }]` | identité lue par les lecteurs de la v2 |
| `profil` | profil | **un** profil : celui dont le droit permet le geste dans le code |
| `auch` | `[profil]` | facultatif : les autres profils qui ont le même droit (« peut aussi ») ; jamais le profil lui-même |
| `gesteId` | texte | **l'identité du geste**, unique dans tout le catalogue (id de la dissection ; `scan.<fichier:ligne>` pour le scan) |
| `geste` | `fichier:ligne` | où le geste est dans le code (définition, sinon premier appel cité) ; deux gestes d'un même gestionnaire peuvent partager la ligne |
| `schirm` | `fichier.jsx:ligne` | l'écran qui le déclenche |
| `schirmQuelle` | `"scanner"` | facultatif : l'écran vient du scan (la dissection n'en citait pas) |
| `rechtZeile` | `fichier:ligne` | facultatif : la ligne du droit citée (roles.js, garde, migration) |
| `ausloeser` | `{ art, von? }` | `art` ∈ `klick`, `laden`, `folge` (`von` = gesteId qui le déclenche), `ereignis`, `zeitplan` |
| `frist_werktage` / `frist_std` | entier | facultatif : seulement si la dissection écrit « n Werktage » / « n Std. » |
| `frist_beleg` | texte | facultatif : la Frist telle que la dissection la cite (sinon « nicht gemessen » chez les lecteurs) |
| `meldet` | `[{ art, typ, an: [profil], beleg?, soll? }]` | facultatif : signaux, cloches, Verlauf que le geste émet (`soll: true` = devrait émettre et ne le fait pas) |
| `quelle` | `"D1"`…`"D5"` ou `"scanner"` | d'où vient le Schritt |
| `bereich`, `recht`, `rechtListe` | | seulement `quelle: "scanner"` : le domaine `SCHREIB_BEREICHE` et où le scan a trouvé le droit |

Il n'y a jamais de `teile` **dans** un Schritt (un Schritt = un profil) : les lecteurs liraient des parties de profils différents.

## Lohn (`nicht_anwendbar`)

`{ id: "schritt:<ablaufId>#<nr>", ablauf_id, nr, titel, grund: "lohn", text: "Lohn: nur der Titel, nie gespielt." }` — jamais de geste, d'écran, ni de chemin de paie.

## Profils

`master`, `chefin`, `teamleiter`, `einsatzleiter`, `statistiker`, `kraftstoff`, `fuhrpark`, `verwaltung`, `lohn`, `material`, `lnb`, `projektmanager`, `unterkunft`, `fahrgemeinschaft`, `qm`, `mitarbeiter`, et `jedes` (un droit que tous les profils du bureau portent : chacun le fait pour lui-même, distribué à aucun Mein Zwilling). Jamais une personne, jamais un compte.

## Garanties (banc `src/modules/planspiel1215/lesen/__tests__/ablaeufe-v2-1216.test.js`, UTC et Europe/Berlin)

- le fichier est exactement la sortie du rassembleur ;
- `gesteId` unique ; chaque geste d'une dissection est un Schritt, un titre de paie, ou listé à part (système, sans écran, préférence d'appareil) ; chaque geste du scan est repris, tranché technique, ou gardé ;
- un profil par Schritt, ligne du droit vérifiée ; un profil par Ablauf ; numéros 1..n sans trou ;
- tout geste et tout écran dans `src/`, l'écran est un `.jsx` ; jamais un fichier de paie ;
- ni personne, ni compte, ni « Träger » ; « Std. », jamais « h ».

## Écarts

Le détail (scan ↔ dissections, gestes sans écran, système, reprises, profils corrigés) est dans `docs/ablaeufe-1216/CATALOGUE-RASSEMBLE.md`, généré avec le catalogue.
