# ZULÄSSIGKEIT — `gesteZulaessig` n'a aucun appelant dans l'app : brancher ou « sans objet » ? (compte 2, I167c, 19.12.2026)

Pour C1. Tête mesurée : `reprise/pose-1218-n-essai` @ 7f29601cca. **Rien n'est branché par ce lot.**

## 1. Constat (git grep, pathspecs `PAIE_AUSSCHLUSS` complets de `docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs:15`)

```
git grep -n 'gesteZulaessig' -- src <PAIE_AUSSCHLUSS>
```

| Où | Nature |
|---|---|
| `src/modules/v2/autonomie/zulaessigkeit.js:108` | la définition |
| `src/modules/v2/gedaechtnis/assistent.js:16, 68` | le SEUL appelant hors bancs : `anwendungPruefen` (l. 66-71) |
| `autonomie/__tests__/{zulaessigkeit, zulaessigkeit-ln-vernetzung-1218, a14-a21-projekte-stufe-1219, niveau4-1219}.test.js`, `ausfuehrung/__tests__/sprache-1219.test.js` | bancs seulement |

```
git grep -n 'anwendungPruefen' -- src <PAIE_AUSSCHLUSS>
```
→ la définition (`gedaechtnis/assistent.js:66`), un commentaire (`anschluss/assistent.js:9`) et un banc (`gedaechtnis/__tests__/register-profil.test.js:162-164`). **Aucun appel.**

- `anschluss/assistent.js:14` n'importe que `antwortRahmen, absichtErkennen, frageTyp` de `gedaechtnis/assistent.js`.
- Le barillet `autonomie/index.js` (`export * from "./zulaessigkeit.js"`) n'a aucun importeur dans `src` hors bancs.
- Ce qui EST utilisé de `zulaessigkeit.js` dans l'app : `vertragsModus` (`ansicht/selbst/faelle.js:12`), `STANDARD_STUFE`
  (`ausfuehrung/voreinstellung.js:13`), `EINSPRUCH_STUNDEN` (`dossier/voreinstellung.js:14`). Pas le contrôle.
- La garde réelle des gestes : `ansicht/entscheidung/modell.js` (`gestenWahl` l. 18, `dossierBauen`) puis Vernetzung
  `lib/vernetzung/ausfuehren.js stufeHandeln` (niveau « wirksam » de `stufe.js`, plafonné par `gesten.js`).
- Aujourd'hui, pour `absicht === "anwendung"`, l'Assistent réel (`anschluss/assistent.js:77` et `:93`) répond un texte fixe :
  « Ausführen kann ich das nicht: du entscheidest im Wochenplan. » / « Einstellen kann ich nicht: du entscheidest. » —
  rien n'est exécuté (R59 prouvé par vsk-b-echt, I167b).

## 2. Option « brancher »

**Où** : `src/modules/v2/anschluss/assistent.js` (zone interdite au c2 → patch pour C1), dans `v2Antworten`, à l'endroit où
`kopf` reçoit « Ausführen kann ich das nicht » (l. 77) et dans `einstellenV2` (l. 93) : sous une clé AUS
(`concept:v2_assistent_zulaessig_1219`, à créer), remplacer le texte fixe par `anwendungPruefen(absicht, geste, lage).text`
(toujours `ausgefuehrt: false`).

**Chiffrage** :

| Pièce | Zone | Lignes (estimation) |
|---|---|---|
| patch `anschluss/assistent.js` : import + 2 branches sous clé | interdite (C1) | 8–12 |
| `autonomie/lageEcht.js` : construire la `lage` réelle (ci-dessous) | c2 | 40–60 |
| `geste` : quelle action la phrase vise — table intention → `{ id, domaene, noetig }` à partir de `gestenWahl` | c2 | 30–50 |
| fiche `docs/schalter/concept-v2-assistent-zulaessig-1219.md` + ligne `pilot/plan.js` + c2-cles-2bis | c2 | ~45 |
| banc (lecteur réel, AUS à l'octet, paie refusée, MA) | c2 | 120–160 |
| **Total** | | **~250–330**, dont 8–12 au C1 |

**Quelle `lage`** (champ par champ, contrat l. 94-106) :

| Champ | Source réelle | État aujourd'hui |
|---|---|---|
| `karte` | `lib/schalterKarte.js` (carte `read_from`) | lisible |
| `seite` (Selbstständigkeit 1–5 par Bereich) | RPC Zwilling (`zwillingRegler/etape7/stand.js`, verlauf `zwilling_autonomie`) | **pas dans appStand** : un champ de plus à déposer (zone anschluss, C1) |
| `stufe5Verfuegbar` | réglage stufe5 (`zwillingRegler/stufe5/stand.js`) | idem, non déposé |
| `recht` (verantwortlich / ausfuehrend) | `lib/rechteSpeicher.js` + profil (`akteurKarte`) | lisible |
| `zustimmung` (le « Ja » de CETTE version) | **aucune source** pour une phrase libre | `null` → `ja_fehlt` au niveau 3 |
| `widerspruch` | **aucune source** côté Assistent | `null` |
| `quellen`, `jetzt` | appStand (`gelesen`), horloge | lisibles |

Conséquence : avec `zustimmung`/`widerspruch` à `null` et `seite` non déposée, `gesteZulaessig` rendra presque toujours
« Nicht freigegeben · Stufe nicht gelesen » ou « … Ja fehlt ». Le gain à l'écran : un motif précis au lieu du texte fixe.
Le risque : un « Freigabe … vorhanden » donné sur une `lage` partielle — `gesteZulaessig` bloque par défaut, mais la table
intention → geste serait une heuristique nouvelle à auditer.

## 3. Option « sans objet » (recommandée par c2)

- L'Assistent n'exécute rien et le dit déjà ; la garde des gestes réels est `gestenWahl`/`dossierBauen` + `stufeHandeln`,
  prouvée par ailleurs (vsk-b-echt §14.6, R59).
- `gesteZulaessig` reste la RÉFÉRENCE pure du concept (§ autonomie), tenue par cinq bancs ; `anwendungPruefen` reste
  sans appelant, documenté ici. Coût : **0 ligne**. Rien à défaire.
- Si C1 veut un jour la phrase « pourquoi pas », la voie est l'option 2, après le dépôt de `seite` dans appStand.

## BESOIN C1

- Choisir : « brancher » (patch anschluss 8–12 lignes + dépôt de `seite` dans appStand, ~250–330 lignes c2) ou « sans objet » (0 ligne).
