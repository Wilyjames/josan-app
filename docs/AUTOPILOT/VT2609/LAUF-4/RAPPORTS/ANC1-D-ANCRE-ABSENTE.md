# ANC1 · `D-ANCRE-ABSENTE` (27 gestes, `bestaetigungRepository.antwort`) — **FAUSSE ACCUSATION**

**Rendu demandé** : POSÉE, FAUSSE ACCUSATION, ou PAS MON PAQUET. **Réponse : FAUSSE
ACCUSATION, forme FAÇADE** — et les deux moitiés de l'énoncé sont fausses, séparément.

Mesuré par ANC1 sur `origin/v2-socle` **`2e0f72388`** (train 90), fondu dans `l4c-anc1`.
Rien n'est posé, rien n'est corrigé, aucune ligne de `src/` touchée par ce rendu.

## L'énoncé jugé

`BEFUNDE-M4-PART-D-APP.jsonl` l.3 :
`{"chez":"ANC1-3 · K7","defaut":"D-ANCRE-ABSENTE","tor":"bestaetigungRepository.antwort","ort":"src/modules/bestaetigung/repository.js:303","gestes":27,"defauts":27}`

et sa définition dans `FILE-DES-DEFAUTS.md:198` :
> l'ancre que la lecture cite est absente du composant (`wochenplan.besetzung`,
> `wochenplan.zeile` dans `SchichtBestaetigung`)

## ① LES DEUX ANCRES NE SONT PAS ABSENTES

| nom cité | verdict de `ankerPruefen` | depuis |
|---|---|---|
| `wochenplan.besetzung` | **RELEVÉ** — `src/legacy/App.jsx:6735` | Wortlaut 347 (`413926864`) |
| `wochenplan.zeile` | **RELEVÉ** — `src/legacy/App.jsx:6804` | **07.10.2026** (`e28c4b111`) |

**Ce n'est donc pas un témoin asséché par un progrès récent** : les deux ancres étaient dans
l'arbre **une semaine avant** la mesure de M4. La forme « une ancre déclarée absente peut
avoir été posée depuis » ne s'applique pas ici — elles étaient déjà là.

## ② LES LECTURES NE NOMMENT PAS `SchichtBestaetigung`

Les citations de ces deux noms, pour cette porte, par écran :

| citations | nom | écran | profil |
|---:|---|---|---|
| 85 | `wochenplan.zeile` | **`ma-tab:plan`** | `einsatzleiter` |
| 77 | `wochenplan.besetzung` | **`plan`** | `einsatzleiter` |
| 3 | `wochenplan.zeile` | **`plan`** | `einsatzleiter` |

**Aucune ne nomme l'écran de `SchichtBestaetigung`.** Elles nomment le Wochenplan — que
**`App.jsx` rend lui-même**, et où les deux ancres sont posées. **Les ancres sont exactement
là où les lectures regardent.**

**La façade est le `ort` du défaut.** `src/modules/bestaetigung/repository.js:303` est le
corps de la PORTE. M4 a attribué la lecture au composant qui **appelle** la porte
(`SchichtBestaetigung`), alors que la lecture se fait sur un autre écran. Les trois appelants
réels de `bestaetigungRepository.antwort` sont d'ailleurs tous dans `src/legacy/App.jsx`
(`:5227`, `:12817`, `:19796` ; le constat est écrit dans le fichier lui-même, `App.jsx:3670`
« `bestaetigungRepository.antwort(…)` a TROIS appelants »).

## ③ CE QUE JE NE REPRODUIS PAS, ET JE LE DIS

**Je ne retrouve pas le chiffre 27.** Les gestes distincts de cette porte qui citent l'un des
deux noms sont **165** (`v3` 162, `stoerung` 2, `woche3` 1), et aucun de mes découpages —
par lot, par écran, par nom — ne tombe sur 27. Je réfute donc **l'énoncé**, pas « exactement
27 cas » : le compte de M4 recouvre peut-être un sous-ensemble que sa mesure sait nommer et
que je ne devine pas. **L'énoncé, lui, est faux sur ses deux moitiés, quel que soit le
sous-ensemble.**

## ④ ET LA PART D'ACCUSATION QUI SERAIT VRAIE N'EST PAS CELLE-LÀ — ELLE EST DÉJÀ PORTÉE

Cette porte cite bien des noms **absents du code**, mais ce ne sont pas ceux du défaut :

| nom absent | lectures | écran | état |
|---|---:|---|---|
| `verwaltung-bestaetigungen` | 85 | `bestaetigungen` | **déjà `ancre-a-poser`** dans K7 et V3, fichier nommé `BestaetigungenTab.jsx` — **paquet ANC3** (extraction §④) |
| `mitarbeiter-schicht-bestaetigen` | 92 | `ma-tab:plan`, `ma:plan` | **`resolu`** dans les trois tables : c'est une **FICHE**, pas une ancre — le `szenario` « BE\|mitarbeiter\|… » de `src/diagnose/seiten-abdeckung.json`, chemin écrit **en prose** dans son champ `input` (« Onglet Plan → carte de la Schicht → bouton ✓, ? ou ✕ (App.jsx:12489) ») |
| `mitarbeiter-cloche` | 1 | — | **`resolu`** dans K7 et V3 |

**Donc : rien à poser ici, et rien de neuf à attribuer.** Le seul nom réellement absent et
posable est `verwaltung-bestaetigungen`, et il est **déjà dans les 276 signées, dans le
paquet d'ANC3**. Le compter comme un défaut d'app neuf le compterait deux fois.

## ⑤ POURQUOI JE N'AURAIS PAS PU LE POSER MÊME SI C'ÉTAIT VRAI

Les trois appelants de la porte sont dans **`src/legacy/App.jsx`**, le fichier qui ne se prend
que **par jeton**, un lot à la fois, **sans jamais insérer une ligne**. Si une ancre manquait
vraiment là, elle ne serait **ni à ANC1 ni à ANC2 ni à ANC3 sans attribution explicite** — ce
qui est exactement l'ambiguïté que l'entrée porte (`chez: "ANC1-3 · K7"`). **La route était à
trancher avant la pose, et elle l'est : personne n'a à poser, parce qu'il n'y a rien à poser.**

## ⑥ LES CHIFFRES, AVANT / APRÈS

| | avant | après |
|---|---|---|
| ancres posées par ce rendu | — | **0** |
| lignes de `src/` touchées | — | **0** |
| `wochenplan.besetzung` au relevé | RELEVÉ `App.jsx:6735` | **inchangé** |
| `wochenplan.zeile` au relevé | RELEVÉ `App.jsx:6804` | **inchangé** |
| entrée `D-ANCRE-ABSENTE` | 27 gestes « à attribuer » | **réfutée** : énoncé faux sur ses deux moitiés |
| `D-AVIS-SANS-IDENTITE` (même porte) | CLOS au train 66 | **non rouvert, non recompté** |

**Rejouable** : `ankerPruefen("wochenplan.zeile", { code: codeAnker(), register: ankerRegister() })`
pour ① ; un balayage de `drehbuch/*.json` sur `tor === "bestaetigungRepository.antwort"` pour
② et ③ ; les trois tables du lecteur pour ④.
