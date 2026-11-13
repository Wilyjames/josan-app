# RAPPORT M1.ba-13 — T08 « Protocole véhicule daté après coup » (12.11.2026)

Branche `m1/ba-13-t08-1112`, tirée de la prod @ed6b4c7ad0 (git merge, jamais de rebase).
Concept : `travail/concepts/T08.md` (bus). Interrupteur : `read_from["fuhrpark:protokoll_datum"]`, **AUS par défaut**.
(T05 est fini sur `m1/ba-13-t05-1112`, avec son propre rapport.)

## Tableau
| livrable du concept | où | état |
|---|---|---|
| Champ date et heure (défaut maintenant, passé permis avec motif, futur refusé) | FahrzeugProtokollSheet.jsx (EIN), `protokollZeit.js` | FAIT |
| Pas de chevauchement avec un autre détenteur | `protokollZeitFehler` (client) + migration (serveur, 42501) | FAIT |
| Le Verlauf garde l'heure de saisie ET l'heure déclarée | repository.js : `ts` + `zeitpunkt`/`zeitpunktGrund` ; Verlauf `zeitpunkt`, `erfasst` | FAIT |
| Migration NEUVE | `20261112418510_t08_fuhrpark_protokoll_datum.sql` (réserve M1 ; était le provisoire 990000) | relecture A.mig |
| Fiche | `docs/schalter/fuhrpark-protokoll-datum.md` | FAIT |

## Décisions (pourquoi)
- **Vide = maintenant, rien n'est envoyé** : le geste d'aujourd'hui reste exactement celui d'aujourd'hui, même sous EIN
  (R33 : la remise des clés ne bloque jamais ; aucune règle nouvelle ne juge un protocole sans `zeitpunkt`).
- **Motif dès 15 min** dans le passé (en dessous, c'est la même remise) ; futur refusé avec 5 min de marge d'horloge.
- **Chevauchement** lu dans les protocoles non révoqués du véhicule, chacun à son heure : Rückgabe refusée si un autre
  détenait la voiture à T, ou si une Rückgabe suit ; Übernahme refusée si la Rückgabe d'un autre suit. Une Übernahme
  sur un détenteur sans Rückgabe ensuite reste une remise de main en main, comme « maintenant » aujourd'hui.
- **Kilométrage** d'un PV antidaté : jugé contre les protocoles d'AVANT son heure (`protokolleVor`), et pas au-dessus
  de celui d'après.
- **Un PV antidaté qui n'est pas le dernier ne déplace pas la Zuordnung** (sinon un trou rempli dans le passé
  enlèverait la voiture à son conducteur actuel). S'il est le dernier, la Zuordnung suit comme aujourd'hui, datée du jour.
- Pour T07 (ba-14, conducteur à la date) : l'heure réelle d'un protocole = `zeitpunkt`, sinon `ts`
  (`protokollWann`, exporté).

## Bancs (vitest, sans navigateur, 4 VITE_SUPABASE_* retirées)
| banc | sur la prod (sans le correctif) | avec |
|---|---|---|
| `src/modules/fuhrpark/__tests__/t08-protokoll-datum.test.js` (11) | 8 rouges (seuls les cas de règle pure et AUS passent) | **11 verts** |
| `src/__tests__/t08/fuhrpark-protokoll-datum-pglite.test.js` (5) | 2 rouges (matrice EIN, fonction serveur) | **5 verts** |
| voisins : 485 fichiers qui nomment fuhrpark (7533 tests) | — | verts sauf 2 : `sceaux-morts-aucun-de-plus` (DÉJÀ rouge sur la prod @ed6b4c7ad0, BEWEIS : pas à moi) ; `r1-nachzug-szenen` (délai de 20 s sous charge, vert seul) |
| PGlite d'inventaire (sondes, déclencheurs app_state, fuhrpark, t08) : 177 fichiers, 3336 tests | — | verts sauf 1 ATTENDU : `c-eventlog-stand-ohne-transition` ⑤ compte les déclencheurs d'app_state — **+1 déclencheur** (trg_17_fuhrpark_protokoll_datum) ; acte de registre combiné demandé par M1 à A.chef-train (avec T11, trg_15c) ; borne NON touchée ici |

## POINT D'ARRÊT
- Tête poussée @df21e75c7e (+ ce rapport). Mes ajouts sont hors des lignes de ba-05 : 0 conflit (merge-tree) avec m1/ba-05-terrain-fuhrpark-1111, m1/t02-1112, m1/ba-14-t07-1112 et la prod.
- Attendu : numéro de migration par A → renommer le fichier (et MIG du banc PGlite), relecture A.mig, RENDU WAGON.

---

# RAPPORT M1.ba-13 — T05 « Heures : jour non planifié et réclamation » (12.11.2026)

Branche `m1/ba-13-t05-1112`, tirée de la prod TRAIN 33a @bcf6e6d236 (git merge, jamais de rebase).
Concept : `travail/concepts/T05.md` (bus). Interrupteur : `read_from["zeit:nachmeldung_reklamation"]`, **AUS par défaut**.
Migration : **aucune** (le serveur ne borne pas `typ` dans state:antraege, 20261105070000 ; le MA y écrit déjà ses demandes).

## Tableau
| livrable du concept | où | état |
|---|---|---|
| « Tag nachmelden » : date, Baustelle, heures, motif → demande à valider par la Dispo, jamais des heures | `src/modules/zeitMeldung/{logic.js,ZeitMeldung.jsx}`, Stunden.jsx (carte Urlaub & Stundenkonto) | FAIT (EIN seulement) |
| « Reklamieren » sur une ligne corrigée ou d'un mois clos : motif + pièce → Lohn | TagBlatt (Stunden.jsx) + `ReklamierenForm` | FAIT (pièce facultative, voir décisions) |
| Le MA suit le statut | `MeineMeldungen` (Stunden.jsx, sous EIN) | FAIT |
| Bureau : voir / décider les deux types, cloche Dispo / Lohn | `PATCHS-T05/app-jsx-t05.diff` (8 lignes REMPLACÉES, aucune insérée) | FAUTE à A.u-app1 |
| Interrupteur + fiche | `docs/schalter/zeit-nachmeldung-reklamation.md` | FAIT |

## Décisions (pourquoi)
- **Une demande n'est pas une heure.** Elle passe par la porte d'Antrag existante (App.jsx `submit` : id de brouillon,
  journal `antrag_eingereicht`, cloche) ; aucun lecteur de la paie ne la lit. Après l'accord, la Dispo pose la Schicht
  dans le Plan (chemin d'aujourd'hui) ; le Lohn corrige dans l'app. Jamais de SQL, rien n'est écrit par le module.
- **Pièce facultative** pour la réclamation : un écart d'heures n'a pas toujours de papier ; le Wortlaut ne dit rien
  (aucune occurrence « Reklam/Nachmeld »). Le motif est obligatoire (≥ 5 signes).
- **Garde-fous du formulaire** : pas de date future, ≤ 16 h, Baustelle et motif obligatoires.
- `monatAbgeschlossen` est un drapeau d'information pour le Lohn ; il n'est connu que des mois qui ont déjà des heures
  (même requête qu'aujourd'hui, `useGeschlosseneMonate`), sinon faux. Le Lohn voit de toute façon la date.
- Sans le patch App.jsx, même EIN ne montre rien (la porte `onMeldung` manque) : deux clés, A les tient.

## Bancs (vitest, sans navigateur, 4 VITE_SUPABASE_* retirées)
| banc | sans le correctif | avec |
|---|---|---|
| `src/modules/zeitMeldung/__tests__/t05-nachmeldung-reklamation.test.js` (15) | prod pure : fichier ROUGE (module absent) ; module seul sans branchement Stunden : **3 rouges** (bouton EIN, Reklamieren mois clos, ligne korr) | **15 verts** |
| ① jamais payé (kategorienAusDaten, abwesenheitsTage, belegteTageAusFakten identiques, demande eingereicht ET genehmigt) | — | vert |
| ② mois clos : Reklamieren, une seule demande au Lohn, aucun sSet, pas de saut vers l'Ist | rouge | vert |
| ③ AUS = markup identique à l'octet (avec/sans onMeldung, nurLesen) | — | vert |
| voisins : 71 fichiers maDesign2 + lecteurs de Stunden.jsx (277 tests) | — | verts |
| voisins : antraege, abwesenheit, lohn, n158, l-refus, urgence-2210, tutorial (454 fichiers, 4285 tests) | — | verts |
| patch App.jsx appliqué (worktree) : 1re version 14 rouges (p005-02 rejoue le bloc des cloches dans une portée fermée → spread `...ZEIT_MELDUNG_ZIELE` inconnu ; 3 bancs figent la ligne `<Stunden …/>`) ; version finale (littéraux + 3 littéraux de bancs adaptés, assertion gardée) | 14 rouges | **32 fichiers / 161 verts** |

Deux bancs figent la signature de `Stunden` : expression adaptée (`…, nurLesen = false, onMeldung = null })`),
assertion gardée (mq2-stunden-pruef-urlaub, mq2-nurlesen-schreiben).

## POINT D'ARRÊT
- Tête : voir `git log -1` de la branche. merge-tree sur la prod : propre.
- Reste : FAUTE App.jsx à A.u-app1 (patch + 2 littéraux de bancs App.jsx à adapter) ; RENDU WAGON à A ; T06 sur accord de M1.
