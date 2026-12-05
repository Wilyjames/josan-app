# Relecture du lot D1-113 (M40-R17, 05.12)

**Delta relu : `m10/c-d1-abruf-1204` e962097a6c → 01b5dd1585** : 2 commits M40-D1B (eb8c381abe décision 113, 01b5dd1585 D50) et 3 fichiers :
`src/lib/lv/lnAbrufTabelle.js`, `src/lib/lv/__tests__/ln-abruf-vorschlag-1204.test.js`, `docs/schalter/projekte-ln-abruf-vorschlag-1204.md`.
Relectrice indépendante : R17 n'a écrit ni D1 ni D1-113. Textes de référence : décision 113, D48, D50, MISSION-D1B, section « D1-113 (M40-D1B) » de d1-abruf.md.

## Verdict : **CODE GO**, avec remarques (aucune ne bloque)

## Points de la mission
| point | constat |
|---|---|
| une ZSS par personne et par jour | Les heures SVS (`stundenVon(z.svs)`, telles que le LN les porte) sont cumulées par (personne, jour) et par position ZSS candidate. Après la boucle, **une seule** `plus(pos, "zss", 1)` par (personne, jour). |
| au groupe qui a le plus d'heures ; égalité → 01.01, quel que soit l'ordre | La comparaison se fait au centième (`rund`), ce qui absorbe l'ordre des additions flottantes. En cas d'égalité, `VORRANG = ABRUF_TABELLE.C.zss` (01.01.0020) gagne. Il n'y a que deux candidats possibles (01.01.0020 pour C/O, 01.02.0020 pour A/F/L), donc le choix ne dépend pas de l'ordre des lignes. Banc : C/A dans les deux ordres, O/F en décimales (4,25). |
| M non candidat, 03.02.0010 inchangée | Les lignes M (`!t.stunden`) gardent l'ancien chemin `zssTage` : une 03.02.0010 par (personne, jour), comme hier, sans entrer dans `zssPersonTag`. |
| heures et NZ/FZ de M « zuzuordnen », sans double ni perte | `zu("bahnerder_stunden", …)` pour les heures, la nuit et le jour férié, puis `continue` : la règle 102 a (④) n'est jamais atteinte pour M, donc rien n'est affiché deux fois. Avant, les heures de M ne paraissaient nulle part ; maintenant rien ne se perd. Banc D50 (1) : sommes nuit/férié de la proposition = LN (7 et 5). |
| clé nom normalisée partout, texte du LN non réécrit | `personSchluessel` (trim, `\s+` → espace, minuscules) sert de clé aux deux chemins (ZSS de groupe et 03.02.0010). Le nom n'est jamais rendu dans la sortie. Les lignes d'entrée ne sont pas mutées (banc D50 (2) : JSON identique) et `lnZeilenAusDokument` garde le texte. |
| banc ④ remplacé conforme à 113 ; ② et ⑤ annotés ; aucune autre assertion affaiblie | Diff du banc lu ligne à ligne : seul le cas « C puis A → une ZSS par groupe » est retiré (remplacé, avec l'en-tête qui le dit). ② M et ⑤ « semaine mêlée » changent pour `bahnerder_stunden`, et c'est annoté. « chaque motif a son texte » gagne le motif neuf. Tous les autres cas sont gardés, plus 7 cas neufs. Aucune borne relevée. |
| AUS md5 inchangé à l'octet | `ln-abruf-vorschlag-1204-aus.test.jsx` et ses empreintes : **diff vide** entre e962097a6c et 01b5dd1585. Aucun écran de l'app n'importe `lnAbrufTabelle.js` (seulement des bancs). |
| 10 rouges hérités = même liste que la base | Rejoués par R17 sur la tête et sur la base, même lot de 158 fichiers. Les 20 lignes « × / FAIL » (10 tests dans 4 fichiers DÉFAUT C3/C4) ont des **noms identiques** (diff vide) entre tête et base, et entre UTC et Berlin. |
| coût < 1 s | Banc ⑧ vert (borne < 1 s et mémoïsé < 5 ms), dans les 58/58 unitaires, UTC et Berlin. Le code ajoute une Map et une boucle linéaire. |
| aucun calcul de paie, aucune donnée réelle | Rien n'est calculé : des comptes de Zulagen et des heures recopiées. Les noms du banc sont inventés (« Person A/B (erfunden) »). |

## Remarques
- **R1 — à confirmer par M10 / M3 (pas un défaut du code, qui suit D48 à la lettre).** Une personne en **M + C (ou A/F/L) le même jour**
  reçoit deux Zulagen ce jour-là : 03.02.0010 **et** 01.0x.0020. Le banc l'épingle exprès (« personne en M + C le même jour »). C'est la
  lecture de D48 (« M n'est pas candidat ; la ligne 03.02.0010 ne change pas »). Mais la raison donnée par 113 (« deux ZSS le même jour paieraient deux
  fois la même Schicht ») pourrait viser aussi ce cas, si 03.02.0010 est elle aussi une Zulage par Schicht. Je n'ai pas tranché ; je le signale.
- R2. Si la position ZSS du groupe gagnant manque au LV du Los, la ZSS part en « nicht_im_lv » (avec la seule lettre `bs[0]`) et ne
  revient pas à l'autre groupe. C'est prudent et cohérent avec « jamais deviné », mais ce n'est pas dit dans la fiche.
- R3. Une ZSS de groupe portée par plusieurs lettres (C + O) ajoute toutes ses lettres aux `buchstaben` de la position. Dans le cas
  « nicht_im_lv », seule la première lettre est gardée. Effet d'affichage seulement.
- R4. Le départage `pos < best[0]`, hors 01.01, est mort aujourd'hui : il n'existe que deux groupes candidats. Il resterait déterministe
  si un groupe était ajouté.

## Bancs rejoués par R17 (`--maxWorkers=1`, UTC ET Europe/Berlin)
- Unitaires + AUS md5 (`ln-abruf-vorschlag-1204` + `-aus`) sur 01b5dd1585 : **62/62 UTC, 62/62 Berlin** (58 + 4).
- `src/lib/lv` + `src/__tests__/offenbach-circuit-1204` + `src/modules/projekte` + audit-knopf (158 fichiers, sous flock) :
  - tête 01b5dd1585 : **1356 verts, 10 rouges, 19 expected fail**, en UTC et en Berlin ;
  - base e962097a6c : **1349 verts, 10 rouges, 19 expected fail**, en UTC et en Berlin (les 7 verts en plus sur la tête sont les cas neufs) ;
  - liste des rouges : identique entre tête et base, et entre UTC et Berlin.
- Non rejoués : build, eslint (chiffres de D1B repris : 140 assets, 0).
