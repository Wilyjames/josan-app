# CAPSULE — reprise immediate

phase  : P1 (TESTS 1..100)
cursor : **TEST 34 — CONTROLE, REFUS ET ESCALADE** (jouable)
note   : TEST 35 a ete entame par un tick parallele — l ordre est STRICT,
         on revient au 34 puis on reprend le 35 (2 clauses sur 4 jouees)
nextN  : **n208** (a ecrire)
profil de travail : **Administrator** (rendu comme trouve, I3)

> La capsule dit OU REPRENDRE, pas ce qui s est passe.
> L histoire est dans `docs/TEST-ULTIME/SZENARIEN.md` (ledger A), et lui seul.
> Plafond 40 lignes.

## ETAT — TESTS 1..33 CLOS · TEST 34 OUVERT, jouable

n203..n207 : clos, deployes, re-mesures (ledger A). TEST 35 a ete entame par
un tick parallele, mais l ordre est STRICT : le curseur est le TEST 34.

**LA RESERVE QUI BLOQUAIT LE TEST 34 EST RETIREE (I14)** : deposer un LN est
possible et prouve deux fois — File + DataTransfer + `input.files` + event
`change`. Une reserve d instrument non re-testee avait bloque un TEST entier.

## ▶ REPRENDRE ICI — TEST 34, la porte est ouverte

n209 CORRIGE ce tick : le verrou de lecture ne parle plus par un bouton gris
muet — l indice ambre `· zuerst öffnen` s affiche et les boutons portent leur
motif en `title`. Le verrou lui-meme reste (on ne decide pas d un document
qu on n a pas ouvert).
Commit `fbd6af5` · suite **468/468 fichiers, 7392 tests** · rouge-avant mesure
sans toucher au disque (`git show HEAD:` + memes regex) : AVANT 2 boutons
MUETS et aucun indice, APRES 0 et l indice present.

**PROCHAIN GESTE** : OUVRIR le Nachweis (bouton `⬇`/`📎` de la ligne — le
`seen` du composant se remplit a l ouverture), ce qui debloque `ablehnen`.
Puis jouer le TEST 34 dans l ordre : refus AVEC MOTIF (le champ part vide et
est obligatoire, cf. n27) -> corriger -> re-deposer (File + DataTransfer) ->
refuser une 2e fois -> ESCALADE Teamleiter au seuil 2
(`anzahlAblehnungen`). Chaque etape se verifie a DEUX endroits : le `Verlauf`
et la boite de l interesse.
Matiere : 2 LN `hochgeladen` de `T4-MA-STORNO` — KW 34 jour 3 (deja couvert
par une box acceptee, donc `ablehnen` inerte) et **KW 53 jour 2**, celui a
utiliser.

## ▶ n208 ETABLI, NON CONVERTI — le quatrieme lecteur, encore

La table `Klassisch` (`App.jsx:5494`) calcule son statut sur le rec BRUT du
jour. Deja corrigee une fois pour le Zeitraum de la box (defaut n96), elle
reste aveugle a DEUX regles : le `Mi 19.08` STORNIERT du plan y figure en
`FEHLT`, et le `Fr 01.01.27` couvert par le n207 y figure en `FEHLT`.
Correctif : lui faire lire les memes regles que les deux autres lecteurs
(`deckenderLn` + l exemption `Storniert`). Banc 2 etages, rouge avant.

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
