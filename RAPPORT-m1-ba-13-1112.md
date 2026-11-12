# RAPPORT M1.ba-13 — T05 « Heures : jour non planifié et réclamation » (12.11.2026)

Branche `m1/ba-13-t05-1112`, tirée de la prod TRAIN 33a @bcf6e6d236 (git merge, jamais de rebase).
Concept : `travail/concepts/T05.md` (bus). Interrupteur : `read_from["zeit:nachmeldung_reklamation"]`, **AUS par défaut**.
Migration : **aucune** (le serveur ne borne pas `typ` dans state:antraege, 20261105070000 ; le MA y écrit déjà ses demandes).

## Tableau
| livrable du concept | où | état |
|---|---|---|
| « Tag nachmelden » : date, Baustelle, heures, motif → demande à valider par la Dispo, jamais des heures | `src/modules/zeitMeldung/{logic.js,ZeitMeldung.jsx}`, Stunden.jsx (carte Urlaub & Stundenkonto) | FAIT (EIN seulement) |
| « Reklamieren » sur une ligne corrigée ou d'un mois clos : motif + pièce → Lohn | TagBlatt (Stunden.jsx) + `ReklamierenForm` | FAIT (pièce facultative, voir décisions) |
| Ajout M1 : contester une Ist saisie par un autre (Sakra, Dispo) → Lohn + Sakra | `fremdErfasst`, `bestreitenGlocken` (logic.js), TagBlatt « Zeiten bestreiten » + « Erfasst von » | FAIT (EIN seulement) |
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
| `src/modules/zeitMeldung/__tests__/t05-nachmeldung-reklamation.test.js` (20, dont 5 de contestation) | prod pure : fichier ROUGE (module absent) ; module seul sans branchement Stunden : **3 rouges** (bouton EIN, Reklamieren mois clos, ligne korr) | **20 verts** |
| ① jamais payé (kategorienAusDaten, abwesenheitsTage, belegteTageAusFakten identiques, demande eingereicht ET genehmigt) | — | vert |
| ② mois clos : Reklamieren, une seule demande au Lohn, aucun sSet, pas de saut vers l'Ist | rouge | vert |
| ③ AUS = markup identique à l'octet (avec/sans onMeldung, nurLesen) | — | vert |
| voisins : 71 fichiers maDesign2 + lecteurs de Stunden.jsx (277 tests) | — | verts |
| voisins : antraege, abwesenheit, lohn, n158, l-refus, urgence-2210, tutorial (454 fichiers, 4285 tests) | — | verts |
| patch App.jsx appliqué (worktree) : 1re version 14 rouges (p005-02 rejoue le bloc des cloches dans une portée fermée → spread `...ZEIT_MELDUNG_ZIELE` inconnu ; 3 bancs figent la ligne `<Stunden …/>`) ; version finale (littéraux + 3 littéraux de bancs adaptés, assertion gardée) | 14 rouges | **32 fichiers / 161 verts** |

Deux bancs figent la signature de `Stunden` : expression adaptée (`…, nurLesen = false, onMeldung = null })`),
assertion gardée (mq2-stunden-pruef-urlaub, mq2-nurlesen-schreiben).

Banc COMPAGNON du patch App.jsx (dans le diff, posé par A avec lui) : `t05-app-glocken.test.js` — rejoue le bloc des cloches
de `submit` (comme p005-02) : nachmeldung → Einsatzleitung, reklamation → Lohn, Ist contestée → + Sakra/Einsatzleitung,
toute autre adresse refusée, au plus deux. Patch + compagnon dans un worktree : maDesign2, antraege, parcours-005, zeitMeldung verts
(33 fichiers ; le 1er essai du compagnon avait 1 rouge — la Chefin reçoit déjà la reklamation par la règle de la maison — banc corrigé
pour comparer à cette base). Sur la branche : 71 fichiers / 282 verts (maDesign2 + zeitMeldung + lecteurs de Stunden).

## POINT D'ARRÊT
- Tête @bed76aabdd (+ ce rapport). merge-tree sur la prod @ed6b4c7ad0 : propre.
- FAIT : RENDU WAGON à A (bus 20261112T075501Z-M1_ba-13-A-67pc) ; FAUTE App.jsx à A.u-app1 (20261112T075453Z-…-b5sd).
- Attendu : pose du patch App.jsx par A.u-app1, puis bascule de l'interrupteur par A (staging d'abord).
- T06 passé à ba-02 (M1, 07:52Z). Suivant : la ligne de la FILE que M1 donnera.
