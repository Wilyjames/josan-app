# RAPPORT — A.l-audit-mix, branche `a/l-audit-mix-1111`

Fenêtre : A.l-audit-mix (fenêtre de A.chef-lib), josan-app, 11.11.2026.
Branche : `a/l-audit-mix-1111`, partie de `origin/coord/train-ecrans-5` (la prod).
Fusion, jamais rebase. Aucune PR, aucun force-push, aucun geste staging ou prod.

## Ce qui m'était demandé

Dix fautes, cinq du plan (`origin/m2/audit-plan-1111` @989609fa9b) et cinq
transverses (`origin/m2/audit-transverse-1111` @5dfc9a1499). Chaque banc rouge
repris TEL QUEL dans la branche, puis rendu vert. Un commit par faute. Aucune
borne montée, aucune assertion retirée, aucun skip, aucun `it.fails`.

## Les fautes, une par commit

| # | Commit | Faute | Fichier source |
|---|--------|-------|----------------|
| 1 | `8ec322677` | F-PLAN-04 — année de l'annexe Personal au passage d'année | `src/lib/checkliste.js` |
| 2 | `b907a09f6` | F-PLAN-05 — LN « vollständig » sans aucun jour à livrer | `src/lib/checkliste.js` |
| 3 | `99c666594` | F-PLAN-10 — buildICS non échappé (RFC 5545), DTSTAMP sans Z | `src/lib/woche.js` |
| 4 | `dcc04e68f` | F-PLAN-12 — empreinte de Schicht, séparateur « \| » non échappé | `src/lib/woche.js` |
| — | `047fe30ce` | F-PLAN-11 — avis d'affectation sur le mauvais jour (**hors lot**) | `src/modules/einsatzsteuerung/planStille.js` |
| 5 | `90ee3a7c6` | VT2609 #15 — l'adresse du Kasten ne suivait pas un renommage | `src/lib/adresseUmbenennen.js` |
| 6 | `3e2b8c786` | T-06 (MAJEURE) — une heure lue comme la date | `src/lib/assistent/lesehilfe.js` |
| 7 | `65fea5249` | T-01 — année ISO de l'adresse lue en heure locale | `src/lib/navigation/adresse.js` |
| 8 | `149cb9542` | T-05 — « verpasst » compté dès la moitié de la période | `src/lib/assistent/dauerauftraege.js` |
| 9 | `2e3f838d7` | T-07 — « KW 53 2025 » acceptée alors que 2025 n'a que 52 semaines | `src/lib/assistent/fachfragen.js`, `faktenraum.js`, `lib/dates.js` |
| 10 | `8b0cc763b` | T-12 — 17 manuels cités en français | `docs/handbuch/*.html`, `src/lib/assistent/handbuchIndex.js` |

Chaque commit porte la mesure : le banc, rouge avant, vert après, et la série
ciblée passée sans régression.

## Bancs repris tels quels

De `m2/audit-plan-1111` @989609fa9b (sha vérifié) :
- `src/__tests__/audit-plan-1111/checkliste-jahreswechsel-lnstand.rouge.test.js`
- `src/__tests__/audit-plan-1111/woche-ics-avis-fingerprint.rouge.test.js`
- `src/__tests__/audit-plan-1111/alt-retest216-vt15.rouge.test.js`

De `m2/audit-transverse-1111` @5dfc9a1499 (sha vérifié) :
- `T-01-kwsegment-jahr-ortszeit.rouge.test.js`
- `T-05-dauerauftrag-verpasst-arrondi.rouge.test.js`
- `T-06-lesehilfe-heure-avant-date.rouge.test.js`
- `T-07-fachfragen-kw53-inexistante.rouge.test.js`
- `T-12-handbuch-titres-francais.rouge.test.js`

Banc ajouté par moi, parce qu'une preuve était demandée :
- `src/__tests__/a-l-audit-mix-1111/f-plan-12-alte-empreinte-bleibt-erkannt.test.js`

## La preuve demandée sur F-PLAN-12 (empreinte stockée et relue)

L'empreinte d'une Schicht est ENREGISTRÉE (champ `v` des confirmations). Changer
son écriture sans précaution périmait tout le parc de confirmations. Ce qui est
mesuré par le banc ci-dessus :

1. aucun champ ne portant « | » ni « \ », la nouvelle écriture est **octet pour
   octet** l'ancienne — tout le parc se relit tel quel ;
2. une empreinte d'avant à QUATRE champs (écrite avant que la fonction n'entre
   dans l'empreinte) se compare toujours sans la fonction ;
3. une empreinte d'avant d'une Baustelle à « | » était écrite DÉCALÉE :
   `fpAltAnkern` la relit en ancrant date et heure par le début, fonction et
   Treffpunkt par la fin, et rend le reste à la Baustelle. Sa Schicht inchangée
   reste reconnue — la confirmation tient — et un changement de fonction se voit
   enfin.

Ni droit ni paie touchés, donc pas d'interrupteur : le résultat ne pousse que le
statut « bestätigt » vers « geaendert » (`modules/bestaetigung/logic.js`), et
depuis S-071 le Lohn ne lit plus ce statut — le passé protégé s'y décide au
Stichtag.

## Les quatre fautes ajoutées par A.chef-lib (11 à 14)

| # | Commit | Faute | Fichier source |
|---|--------|-------|----------------|
| 11 | `b067ba4b5` | aup-pj-01 — le renommage perdait les coordonnées vérifiées, et ne trouvait pas une clé d'une autre casse | `src/lib/adresseUmbenennen.js`, `src/lib/baustellen-adresse.js` |
| 12 | `4932a2c94` | aup-pj-02 — la ville prise pour le pays | `src/lib/baustellen-adresse.js` |
| 13 | `b6545093a` | T-01 (suite) — copies privées d'`isoJahr` | `src/lib/lnw.js`, `src/lib/bedarfsprognose.js` |
| 14 | `d34c31498` | F-01 / F-02 — `calcFuelWeek` ne rejoignait pas l'écran FuelSec | `src/lib/geld.js` + `docs/schalter/flotte-fuelwk-treffpunkt.md` |

Deux commits suivent ces quatorze : `7516dd0b1` (carte temps réel refabriquée
par son générateur — `geld.js` importe désormais `baustellenOrt`, donc le
domaine `fin` atteint `chat:bilanz`) et `415d6efe7` (fusion de la prod 32q,
conflit de `geld.js` résolu en gardant LES DEUX côtés : le bloc M2 « marge sur
factures » de la prod et mon bloc F-01/F-02 en fin de module).

Trois choses à savoir sur ces quatre-là :

1. **Faute 13, `lnw.js` : je n'ai pas trouvé de dégât, et je le dis.** La copie
   privée de `bedarfsprognose.js`, elle, rendait **kw 1 / isoJahr 2025** pour la
   semaine du 29.12.2025 (mesuré à l'ouest de UTC) : l'année contredisait son
   propre numéro et deux semaines distinctes se rangeaient sous une seule clé.
   Dans `lnw.js`, `lnwPerioden` normalise sa date avant de la lire, si bien que
   les deux écritures ne se contredisaient pas à travers cette porte : les trois
   écritures mesurées rendent la même chose avant et après. La copie part quand
   même — une règle, un fabricant — et le banc fixe le comportement.

2. **Faute 14 : interrupteur `flotte:fuelwk_treffpunkt`, livré AUS.** Les deux
   corrections changent un montant déjà visible (euros de `state:fuelwk`, lus par
   la Statistik et le Cockpit). Fiche : `docs/schalter/flotte-fuelwk-treffpunkt.md`.
   Mon banc mesure LES DEUX positions : AUS = la prod d'aujourd'hui mot pour mot,
   EIN = ce que le banc d'audit attend.

3. **Faute 11 : une part reste à l'appelant.** Déplacer l'entrée de
   `baustellenAdrFelder` au renommage appartient à App.jsx:8772 (A.chef-uniques,
   comme le dit le rapport). Avec mon commit, l'entrée reste écrite sous l'ancien
   nom — mais elle n'est plus PERDUE : les coordonnées vérifiées appartiennent à
   l'adresse, et `baustellenAdresseFelder` les retrouve tant que le texte est
   identique.

## Deux bancs d'audit ne sont pas entrés dans la branche, et pourquoi

Règle appliquée, donnée par A.chef-lib : **aucun banc rouge n'entre en prod.**
Dans les deux cas, le fichier part entier vers son wagon, aucune assertion
retirée ni affaiblie, et ma part est prouvée par un banc à moi.

1. `src/__tests__/audit-plan-1111/alt-retest216-vt15.rouge.test.js` — son cas
   « fahrerKandidaten » exige App.jsx. Il partira avec le wagon App.jsx. Ma part
   lib est prouvée par
   `src/__tests__/a-l-audit-mix-1111/vt2609-15-kasten-adresse-folgt-umbenennung.test.js`
   (5 cas + le témoin de l'autre moitié).

2. `src/__tests__/audit-flotte-1111/calcfuelweek-treffpunkt-und-verbrauch.rouge.test.js`
   — il décrit la position EIN de l'interrupteur, qui est livré AUS. **Et il a un
   second empêchement, que j'ai mesuré** : son `vi.mock` de `lib/geo.js` ne rend
   que `distanceKm`, ce qui prive la règle du Treffpunkt de `plzVon`, dont elle a
   besoin pour reconnaître une adresse. Interrupteur forcé sur EIN, son cas F-01
   reste rouge et son cas F-02 passe. Il suffira que son mock laisse passer le
   reste de `geo.js` :
   `vi.mock("../../lib/geo.js", async (echt) => ({ ...(await echt()), distanceKm }))`.
   Aucune assertion à retirer.

   **Décision de A.chef-lib (12.11)** : le banc d'audit reste HORS de la branche
   et l'interrupteur reste AUS — seul A l'allume. Le correctif d'une ligne
   ci-dessus entrera AVEC l'allumage, pas avant. Il est écrit ici pour qu'il ne
   se reperde pas : au moment d'allumer, remplacer dans
   `src/__tests__/audit-flotte-1111/calcfuelweek-treffpunkt-und-verbrauch.rouge.test.js`

   ```js
   vi.mock("../../lib/geo.js", () => ({
     distanceKm: vi.fn(async (start, ziel) => { appels.push(ziel); return 10; }),
   }));
   ```

   par

   ```js
   vi.mock("../../lib/geo.js", async (echt) => ({
     ...(await echt()),
     distanceKm: vi.fn(async (start, ziel) => { appels.push(ziel); return 10; }),
   }));
   ```

   Sans quoi son cas F-01 reste rouge même interrupteur allumé : la règle du
   Treffpunkt lit `plzVon` dans `lib/geo.js`, et un mock qui ne rend que
   `distanceKm` l'en prive. Mesuré.

## Migrations

**Aucune.** Aucune migration posée n'a été touchée, aucune n'a été écrite.

## Interrupteurs

**Un seul**, pour la faute 14 : `flotte:fuelwk_treffpunkt`, **livré AUS**, fiche
`docs/schalter/flotte-fuelwk-treffpunkt.md`. C'est le seul endroit où un montant
visible change.

Aucune des treize autres fautes ne touche un droit ni une paie. Le cas qui le
frôlait (F-PLAN-12) est tranché plus haut, mesure à l'appui.

## Fichiers interdits

Ni `App.jsx`, ni `styles.js`, ni `roles.js`, ni `ORAKEL-*.json`, ni
`WELT-DUMP.json`, ni un fichier BEWEIS, drehbuch, JOURS-BANC ou JOUBAR n'a été
touché. La seule faute qui exigeait `App.jsx` est partie en FAUTE à A.chef-lib
avec son patch (voir POINT D'ARRÊT).

`LIENS-PLAN.json` ne cite qu'une ligne des fichiers que je touche,
`src/lib/assistent/dauerauftraege.js:185` : elle n'a pas bougé (ma correction est
en aval). Dans `lib/dates.js`, la règle ajoutée est écrite EN FIN DE MODULE, pour
ne décaler aucune ligne.

## POINT D'ARRÊT — une faute reste rouge, et elle exige `App.jsx`

`src/__tests__/audit-plan-1111/alt-retest216-vt15.rouge.test.js`, cas
« l'appel du Wochenplan passe fahrerKandidaten » (RETEST-QUEUE l.216, RESERVE).

`src/lib/bereitschaft.js` sait proposer un conducteur (`fahrerKandidaten`,
l.39 et l.105-106 : « möglich: … »), mais `App.jsx:10169` ne passe jamais ce
champ : le manque de Fahrer s'affiche sans solution proposée. Le premier cas du
banc, vert, prouve que le module répond dès qu'on le lui donne.

Patch proposé, à insérer dans l'objet de `App.jsx:10169` :

```js
                fahrerKandidaten:leute.filter(x=>!isX(x.pd.auto)&&!x.nichtPlanbar&&!x.abwesend)
                  .map(x=>clean(x.pd.abgerechnet)||clean(x.pd.gemeldet)).filter(Boolean),
```

`mitAuto` (App.jsx:10110) lit la case `pd.auto` des gens DÉJÀ planifiés sur la
Schicht ; les candidats sont donc ceux de cette même Schicht que personne n'a
encore cochés, ni bloqués par la porte ni absents. `leute`, `isX` et `clean` sont
dans la portée au point d'insertion.

**Réserve honnête** : le patch est lu, pas mesuré — `App.jsx` m'est interdit. Il
demande aussi une décision que je ne prends pas à la place de A.chef-lib : si les
candidats doivent venir du permis (`lib/befaehigungen.js`, `fuehrerscheineSicht`,
qui n'est pas dans la portée d'App.jsx aujourd'hui), le patch change.

## Ce que j'ai vu sans le réparer — à router

1. **`wortlaut-477-notifikationen.test.js` est DÉJÀ ROUGE SUR LA PROD.** Mesuré
   dans un worktree sur `origin/coord/train-ecrans-5` : même assertion, même
   écart (`expected [ …(2) ] to have a length of 4 but got 2`). Ce n'est pas moi,
   et ce n'est pas dans mes dix fautes — mais l'ordre du propriétaire dit
   « aucune erreur, même ancienne ».
2. **`lib/lnw.js:209`** porte encore une copie privée d'`isoJahr`, de la même
   facture que celle que T-01 vient de retirer de `navigation/adresse.js`. Même
   défaut potentiel, hors de mon lot.
3. **`fachfragen.js` ne peut pas être chargé seul** : `faktenraum.js` l'importe
   et l'utilise au chargement, si bien que l'import inverse casse
   (`Cannot access 'FACH' before initialization`). **Défaut antérieur, mesuré sur
   la prod** — c'est la raison pour laquelle T-07 fait descendre la règle dans
   `lib/dates.js` plutôt que de l'importer de `faktenraum`.
4. **Le CORPS des dix-sept manuels reste français** (818 ko). T-12 met en allemand
   ce que l'assistant CITE ; traduire la prose est un travail de documentation à
   part, qui demande une relecture humaine — ce sont des consignes de sécurité
   ferroviaire. Leur attribut `lang` reste donc « fr », qui dit la vérité du corps.
