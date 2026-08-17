# CAPSULE — reprise immediate

phase  : P1 (TESTS 1..100)
cursor : **TEST 35 — VORLAGE-NACHWEIS** (ouvert, 2 clauses sur 4 jouees)
nextN  : **n208**
profil de travail : **Administrator** (rendu comme trouve, I3)

> La capsule dit OU REPRENDRE, pas ce qui s est passe.
> L histoire est dans `docs/TEST-ULTIME/SZENARIEN.md` (ledger A), et lui seul.
> Plafond 40 lignes.

## ETAT — TEST 34 BLOQUE (ecrit), TEST 35 OUVERT

**TEST 34** : rien a controler, la file `ZU PRUEFEN` est a 0 et deposer un LN
exige un fichier que ce panneau ne sait pas fournir. Reserve ecrite au ledger.
Y revenir si `ZU PRUEFEN` redevient non nul.

**TEST 35 — VORLAGE-NACHWEIS**, ecran `Lohn (automatisch)` > onglet
`Nachweis`. Clause « ne se substitue jamais aux donnees reelles » = PASS-JOUE
(le gabarit calcule, les colonnes vides disent `—` et non `0`, et le bouton
PDF n existe pas sans donnees). Clause « reutilisation » = PASS-JOUE aussi
(3 salaries x 2 mois, rien ne traverse, un mois vide le DIT).

**PROCHAIN GESTE** : clause « creation / modification » — etablir s il existe
une surface d edition du gabarit, et si non, que l absence est une DECISION
visible et non un trou. Puis le differentiel storno : storner une Schicht,
re-remplir, RECOMPTER les lignes — la clause « storniert erscheint hier nie »
n est toujours PAS prouvee.
⚠ **DEUX FOIS EN DEUX TICKS** une ressemblance de surface a failli devenir
un defaut (le nom `P-TEST17-STORNO`, puis deux salaries portant la meme
ligne du 20.08). Avant de nommer : chercher le TIERS-TEMOIN qui separe les
deux causes — ici `T14-MA-C`, qui n avait pas cette ligne.

## ⏳ CANDIDATS ECRITS, NON CONVERTIS

· **Ledger TEST 32** : une ligne de journal PERDUE (4 mutations du bareme,
  3 traces). `spure()` est best-effort et avale son erreur. A instruire en
  differentiel : provoquer des ecritures concurrentes sur `state:eventlog`
  et COMPTER (P12).
· **Ledger TEST 31** : `stellungnahmeStatus` (« erledigt ») ne touche aucune
  cloche — 5e chemin de la famille n204. A mesurer avant de nommer.

## ⛔ UN SEUL CHANTIER DE CODE A LA FOIS, ET COMMIT TOT

Le 17.08, deux ticks ont travaille en meme temps sur
`notation/repository.js` et se sont detruits mutuellement (blocs et banc
effaces du disque, rien de commite). Voir I16.

## PROCHAIN GESTE — TEST 32

**TEST 31 EST CLOS** : 6 clauses jouees, 4 defauts corriges (n201, n203, n204,
n205), 1 retracte (n200). Detail et reserves au ledger A.
La derniere clause (effet sur l assistant de planification) est PASS-JOUE : le
signal vit dans le `title` de la pastille `⚙ NN% · <mot>` de la
Schicht-Bereitschaft — deux pastilles sur deux Schichten, non bloquant, et il
dit « Schuldfrage OFFEN » avec sa sortie.
⚠ **Un signal peut etre present et INVISIBLE au texte** : chercher l ATTRIBUT
(`title`) avant de conclure a l absence.

**TEST 32 — le bareme reglable.** Spec a charger VERBATIM depuis
`docs/TEST-ULTIME-COMPLET.md`. Trois clauses connues d avance : il vaut pour
l AVENIR, il ne REECRIT PAS le passe (une note deja posee garde son delta), et
le changement laisse une TRACE. Ecran : `Notation & Stellungnahme` >
`⚙ Bewertungsregeln`. Le barème actuel est affiche « Ausgewogen · seit
2026-08-15 · master ».

**RESERVES OUVERTES du TEST 31, a reprendre plus tard** : la reponse du
salarie n est pas ATTACHEE a l affaire ; aucune **Frist** n existe (refus d en
inventer une) ; candidat `stellungnahmeStatus("erledigt")` = 5e chemin de la
famille n204, a MESURER avant de nommer.
Sur qui : **`T4-MA-STORNO`** — jamais un vrai salarie (I2).

## INSTRUMENT — quatre pieges payes

1. **`resize_window{1280x900}` AU BOOT** : a 403 px l app rend sa mise en
   page MOBILE, tiroir hors ecran. Seule la CAPTURE meurt si le panneau est
   masque ; le DOM, le menu et le pont vivent.
2. **La notification de tache donne le code du DERNIER maillon** (`echo`),
   donc toujours 0. Lire le FICHIER `exit`.
2bis. **Vitest rend 0 quand un fichier tombe A L IMPORT** — aucun de ses
   tests n a tourne. Lire la ligne `Test Files` a chaque suite.
3. **Un banc lent n est pas un banc faux** : rejouer SEUL avant d accuser.
4. **Un ecran lu avant son KV** montre un vide qui ressemble a une reponse.

## P-* a nettoyer en fin de campagne (I4)

**LN deposes au TEST 33** : `P-TEST33-LN.png` (sur `P-TEST17-STORNO`, KW 34)
et `P-TEST33-LN-B.png` (sur `P-TEST22-JAHRESWECHSEL`, KW 53, couvre 2 jours).
`P-TEST17-STORNO` (KW 34) · `P-TEST17-MATERIAL` · `P-TEST22-JAHRESWECHSEL`
+ semaine `KW 53` · Fuehrerschein `P-TEST17-FS-0001` · `DA-AB 1100 →
T4-MA-STORNO` · disponibilite `T4-MA-STORNO` 20.08 · marque « nicht
durchgefuehrt » 16.08 sur `T10-BAU-CONFIRM` · **Stellungnahmen
`P-TEST31-NOMMER` et `P-TEST31-BAUSTELLE`** (+ leurs cloches).
