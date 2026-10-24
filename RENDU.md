# RENDU 792a811b — lot `t9-unterkunft-el-prime`

> Canal de secours : `send_message` vers `session_0191VVw41w8MN1WPX7jXawsh` a été
> REFUSÉ, non pas par une demande d'approbation mais par une erreur
> non rejouable du serveur — `elevated_session_untrusted_device` : « the session
> you named needs proof of a trusted device, and the server would not vouch for
> this session. Nothing was sent or changed. » Rien n'est parti. D'où ce fichier.

Tête du travail : **`792a811b`** (branche `t9-unterkunft-el-prime`, poussée).
Jalons : `0e5721c9` le lot, `792a811b` la suite d'ordre « UNE case, UN FAIT ».
Banc ROUGE d'abord : **`b925a8d4`** — 6 clauses, 6 rouges sur `09aa18e9f`,
chacune nommant son défaut (détection auto au plan sans Freigabe ; pas de case
EL ; rouge hors « coché-pas-logé » ; décocher-logé sans confirmation / clôture /
notification). Puis la correction, puis le vert.

## Ce qui est livré

**Deux fichiers NEUFS — tout le code neuf y vit.**

- `src/modules/unterkunft/elMarke.js` — LE FAIT COCHÉ, et rien d'autre : une
  marque par **(personne, chantier)** — décision ① — avec qui l'a dit et quand.
  Pas le jour : le droit au logement ne se découpe pas en lundi-mardi, sinon le
  manager lirait cinq réponses pour une seule question. Le même fait reposé
  n'écrit aucune ligne de Verlauf (Gate Sweep ⑦). Porte sérialisée,
  `torWache("unterkunft")`, lecture jamais refusée (un refus posé là viderait le
  Kasten entier).
- `src/modules/unterkunft/elPrime.js` — DEUX RÈGLES ET UN GESTE, sans React :
  - `ukPlanStufe` ne calcule AUCUN besoin — `maHausStatus` reste l'autorité
    unique ; elle dit seulement si le plan en parle. Un lit se voit toujours
    (vert / ambre, décision ③) ; coché-ou-freigegeben sans lit est le **SEUL**
    rouge ; une présomption de machine rend `null`, le plan se tait. `null`
    plutôt que `nicht_notwendig` : taire un besoin n'est pas affirmer qu'il n'y
    en a pas — l'infobulle aurait écrit « Wohnt nah » d'un homme qui habite loin.
    `hausStufeSeau(null)` rend « kein », donc les trois compteurs se taisent
    pareil.
  - `bedarfFreigegeben` **LIT** la Freigabe du dossier (`freigabeHinweis`, §A15,
    ce que la personne concernée voit déjà depuis le 22.10) : aucun second
    magasin qui divergerait dès le premier jour.
  - `elMarkeSchalten` réutilise le producteur du train 8 à cocher
    (`bedarfMelden` — aucun dossier neuf, aucune cloche neuve, la console du
    manager s'allume seule) et, à décocher un homme **DÉJÀ LOGÉ**, pose la
    question de la maison (`lib/frage.js`) **AVANT** toute écriture, clôt le
    dossier par la porte de retour existante avec son motif
    (`entscheidungZuruecknehmen`), puis prévient qui place
    (`dispo:unterkunft`, id déterministe) — décision ②.

**`src/legacy/App.jsx` — trois remplacements 1:1 :** l'appendice d'import,
`hausStufeVon` qui passe par `ukPlanStufe` et nourrit la règle des deux sources
(+ les deux `useQuery` sur la même ligne), et la case dans la cellule 🏠 du
Kasten. Les cinq lecteurs de `hausStufeVon` et les trois compteurs du plan
suivent par `hausStufeSeau` sans qu'une ligne d'écran change.

**i18n :** six mots neufs dans les cinq blocs (fr, en, tr, pl, ro).
**Digue wortlaut-444 :** jugée au banc sur les deux fichiers neufs — aucune
couleur en dur, aucun `font-weight`.

## numstat — les fichiers 1:1 (n = m)

| fichier | numstat | `wc -l` |
|---|---|---|
| `src/legacy/App.jsx` | **4 / 4** (contre `09aa18e9f`, 6 remplacements 1:1 en deux passes) | **22593** (invariant) |
| `src/modules/unterkunft/planBedarf.js` | **4 / 4** | **139** (invariant) |
| `src/i18n.auto.js` | 35 / 0 | (append seul, 5 blocs) |
| `src/__tests__/sim5-unterkunft-el-prime.test.js` | neuf | — |
| `src/modules/unterkunft/elMarke.js` | neuf | — |
| `src/modules/unterkunft/elPrime.js` | neuf | — |

**Intouchés, vérifiés par `git diff --stat` vide :** `src/lib/torwache.js`
(l. 68-93), `src/modules/unterkunft/repository.js` (**2271 lignes exactement**),
`src/modules/unterkunft/components/` — donc rien avant
`UnterkunftUebersicht.jsx:795`. **Aucun artefact fabriqué** n'est committé
(`docs/AUTOPILOT/VT2609/LAUF-4/*.json`, `gate-sweep.json`, `*.kontrolle.json`).

## Codes NUS des bancs

| banc | code |
|---|---|
| `sim5-unterkunft-el-prime` sur `09aa18e9f` (ROUGE voulu) | **1** — 6 rouges / 6 |
| la version FINALE du banc, rejouée sur un worktree détaché en `09aa18e9f` | **1** — 6 rouges / 6 |
| `sim5-unterkunft-el-prime` sur `792a811b` | **0** — 6 / 6 |
| les sept bancs ensemble (le mien + `t8-bedarf-vom-plan` + `t7-unterkunft-sichtbar-am-plan` + `n149` + `agenten-r13-faelle-blind` + `agenten-reparatur-app-die-schale-der-drei-loecher` + `sim5-a15-le-plan-decide-le-manager-cherche`) | **0** — 66 / 66 |
| `npx eslint` (les fichiers touchés) | **0** |
| `npm run build` | **0** |

La deuxième ligne est celle qui compte : le banc n'a pas été réécrit POUR la
correction. Sa version finale, posée sur l'arbre d'avant le lot, rend toujours
six rouges — elle juge donc encore les quatre défauts d'origine.

La suite complète n'a pas été jouée : elle n'est pas pour ce lot.

## Décisions prises seul — à relire

1. **Un défaut mesuré par le banc, corrigé À LA CAUSE** (c'est le 4+/4− de
   `planBedarf.js`). `gleicherMann` promettait en commentaire qu'« un ref nu
   (« m10 » ou « Tobias Kern ») vaut pour l'un et pour l'autre » et ne le tenait
   pas : en recopiant le ref dans LES DEUX champs, un **NOM** nu devenait un ref
   COMPLET, la règle « l'identifiant d'abord quand les deux en ont un »
   s'appliquait, et « Tobias Kern » ne trouvait plus un dossier portant
   `mitarbeiterId: "m10"`. Or l'écran du plan (`hausStufeVon`) ne connaît QUE le
   nom : la case aurait été aveugle. Le ref COMPLET garde sa règle intacte —
   c'est l'identifiant qui sépare deux homonymes.
2. **Le 🔍 du train 8 est CONSERVÉ tel quel**, et le déclencheur `stufe="fehlt"`
   est bien retiré — autrement : `stufe="fehlt"` ne NAÎT plus d'une détection
   automatique, puisque `hausStufeVon` passe désormais par `ukPlanStufe`. Le
   cocher EL devient donc le déclencheur **sans toucher `bedarfKnopfZeigen`**,
   et les bancs t7/t8 restent verts au caractère près.
3. **Attribution des commits.** Les deux commits portent
   `Co-Authored-By: Claude Opus 5` et **ma** session
   (`session_01Mk1fadVztnCCbEHrhvADJw`), non `Claude Fable 5` /
   `session_0191VVw41w8MN1WPX7jXawsh`. Cette fenêtre tourne sur **Opus 5** :
   signer un autre modèle et une autre session serait une attribution fausse
   dans l'historique. Dis le mot et je réécris les deux messages de commit avec
   le libellé de campagne (`--force-with-lease`, ma branche uniquement).
4. **Aucune page `TABLEAU/` créée** : les lots de train t7 et t8 n'en ont pas.
   Je n'invente pas de travail.

## Le point resté ouvert est TRANCHÉ (ordre du 24.10, livré en `792a811b`)

« `checked = markiert || freigegeben`, banc compris. » C'est fait, et cela
ferme un vrai défaut : la case ne lisait que la marque de l'Einsatzleiter
quand le ROUGE lisait déjà la marque OU la Freigabe. Un dossier freigegeben
par le manager SEUL peignait donc la cellule en rouge avec la case DÉCOCHÉE —
l'œil lisait deux vérités pour un seul homme, et la case invitait à cocher un
droit déjà accordé.

`elBerechtigt` (elPrime.js) est maintenant le SEUL endroit où ce « ou »
s'écrit. `ukPlanStufe` ne reçoit plus deux booléens à recoller mais LE droit
(`berechtigt`), et la cellule du Kasten lit la même réponse : le rouge et la
case ne peuvent plus se contredire, et une troisième voix qui accorderait un
droit tiendrait en une ligne. Décocher une case cochée par la seule Freigabe
du manager suit exactement le chemin de la décision ② — question, clôture,
avis — sans une ligne de code de plus. Deux clauses du banc interdisent le
retour en arrière : `markiert:elMarkeGesetzt(` ne doit plus paraître dans
App.jsx, et la règle ne lit la marque qu'une seule fois.

Plus rien d'ouvert sur ce lot.
