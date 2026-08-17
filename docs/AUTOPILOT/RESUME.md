# CAPSULE — reprise immediate

phase  : P1 (TESTS 1..100)
cursor : **TEST 33 — LN CYCLE COMPLET (n207 a corriger)**
nextN  : **n207** (a ecrire)
profil de travail : **Administrator** (rendu comme trouve, I3)

> La capsule dit OU REPRENDRE, pas ce qui s est passe.
> L histoire est dans `docs/TEST-ULTIME/SZENARIEN.md` (ledger A), et lui seul.
> Plafond 40 lignes.

## ETAT — TESTS 31 et 32 CLOS · TEST 33 : correctif n207 ecrit

TEST 33 (LN cycle complet) : 3 clauses PASS-JOUE (periode proposee ET
modifiable, document produit, stornierten non reclames). Defaut **n207**
mesure aux deux bouts PUIS corrige ce tick : la periode d un Nachweis
(`zeitraum`) etait saisie, stockee, REAFFICHEE et lue par personne.

Correctif : une regle PURE `deckenderLn(lnState,{tag,bi,dd,key})` dans
`ln/logic.js`, lue par les DEUX ecrans (`lnEintraege` cote Sakra,
`lnManagementListe` cote controleur). Couverture DERIVEE, pas recopiee :
aucune migration, et retirer un Nachweis rend leur du aux journees couvertes.
Portee = la Baustellenbox, doctrine deja ecrite par la maison. Banc 11/12
rouge avant, 12/12 apres.

**RESTE A FAIRE sur ce defaut** : suite verte -> deploy -> deux
rechargements -> re-mesurer a l ecran (le Fr 01.01.27 de
`P-TEST22-JAHRESWECHSEL` doit cesser d etre ANGEFORDERT) -> commit + push.

## ⏳ AUSSI EN ATTENTE

· **Clause 4 du TEST 33 NON ETABLIE** : verifier a l ecran que
  `T6-BAU-AUSFALL Mo 10.08` est bien une Ausfallschicht. La regle existe et
  est ecrite (`management.js` : « SEUL un jour Storniert n exige aucun
  Nachweis »), mais un code lu est un indice, pas un verdict.
· **Candidat, ledger TEST 32** : une ligne de journal PERDUE (4 mutations du
  bareme, 3 traces). `spure()` est best-effort et avale son erreur.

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

`P-TEST17-STORNO` (KW 34) · `P-TEST17-MATERIAL` · `P-TEST22-JAHRESWECHSEL`
+ semaine `KW 53` · Fuehrerschein `P-TEST17-FS-0001` · `DA-AB 1100 →
T4-MA-STORNO` · disponibilite `T4-MA-STORNO` 20.08 · marque « nicht
durchgefuehrt » 16.08 sur `T10-BAU-CONFIRM` · **Stellungnahmen
`P-TEST31-NOMMER` et `P-TEST31-BAUSTELLE`** (+ leurs cloches).
