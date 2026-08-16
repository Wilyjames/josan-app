# CAPSULE — reprise immediate

phase  : P1 (TESTS 1..100)
cursor : **TEST 31 — NOTATION & STELLUNGNAHME : OUVERT**
nextN  : **n201**
profil de travail : **Administrator** (rendu comme trouve, I3)

> La capsule ne raconte pas l histoire : elle dit OU REPRENDRE.
> L histoire est dans `docs/TEST-ULTIME/SZENARIEN.md` (ledger A), et lui seul.
> Plafond 40 lignes — enfreint jusqu a **949 lignes** le 17.08 : 25k tokens
> brules a chaque reveil. Ne jamais y re-empiler un recit.

## PROCHAIN GESTE — ECRIRE le correctif n201 (defaut ETABLI, non converti)

**Le differentiel est JOUE, aux deux bouts** (detail au ledger A) : aval
`OBJEKTIV: —` sur les 3 comptes + `state:notation` v23 n a que 4 evenements
tous `manuell` ; amont `Bestaetigungen` KW 34 ne liste que `T14-MA-C` comme
non-confirmant, donc l app SAIT que `T4-MA-STORNO` a repondu dans les delais.
Wortlaut:28 exige une note objective « calculee automatiquement ».
Famille (iii) : `bestaetigungs_quote` n a pour seul auteur que le seed de demo.

**LE CORRECTIF RETENU — display-only, AUCUN barème, AUCUNE ecriture** :
`objektiveNoteAusQuoten({bestaetigtQuote, puenktlichkeitQuote})`
(`notation/logic.js:160`) rend deja la note a partir de QUOTAS bruts 0-100,
sans delta. Elle est exportee et **n a aucun appelant**. La nourrir depuis
`state:conf2` (quota de confirmation par MA) et afficher la colonne OBJEKTIV.
Puis banc n201 a 2 etages, lint, suite, deploy, re-mesure.

**CE QUI EST REFUSE ET POURQUOI — ne pas y revenir** : ecrire un moteur qui
BOOKE des evenements `bestaetigungs_quote` exigerait un barème (« tardif =
−N »). `logic.js:44` porte la decision de Wilfrid du 08.08 : « ce qu un
manquement coute n est pas une constante de programme : c est une decision
d entreprise ». Et cela ferait deriver la note de 60+ salaries REELS (I2),
qui alimente l assistant de planification. Le chemin par les quotas evite
les deux.

## RESTE DU TEST 31 (spec verbatim, `TEST-ULTIME-COMPLET.md:619`)

ce que coute chaque manquement (ponctualite, absence, qualite) · la
Stellungnahme demandee, sa reponse, son delai · **nommer n est pas condamner**
(nommer quelqu un, verifier que sa note NE BOUGE PAS) · la decision manuelle et
sa **reversibilite** (`bewertungZuruecknehmen`, `schuldEntscheiden`) · l effet
de la note sur l assistant de planification.
Sur qui : **`T4-MA-STORNO`** — jamais un vrai salarie (I2).

## DEUX PIEGES PAYES, a relire avant de mesurer

1. **`get_page_text` aplatit** : les boutons d action d une carte rendent
   `{icone} {label} {delta}` et se lisent comme des puces de donnee. Confirmer
   par `read_page` (role `button`) AVANT de juger un chiffre faux. Coute :
   trois ticks sur une faute arithmetique qui n existait pas.
2. **Le pont rend une ENVELOPPE** : `window.storage.get(k, true)` donne
   `{value:"<json>", version, da}` -> `JSON.parse(w.value)`. Une sonde qui rend
   « rien » se soupconne AVANT l app. `javascript_tool` passe de nouveau :
   l ancienne reserve « refuse par le classificateur » est **LEVEE**.

## INSTRUMENT — cinq pannes, cinq cures (identifier AVANT d agir)

1 panneau affiche / entree morte -> `tabs_create`+`navigate` · 2 panneau masque
-> attendre (seule la CAPTURE meurt) · 3 « No preview is open » ->
`preview_start{url}` · 4 ecran de connexion -> AUTH.HANDSHAKE, jamais un
identifiant · 5 « Policy check unavailable » -> re-sonder au reveil.
17.08 : panne 3 ; `preview_start` a rouvert, session intacte, capture OK.

## OU SONT LES ECRANS

Plan : Menu > PLANUNG > Wochenplan > selecteur KW.
Vue salarie : Menu > bas de liste > **MITARBEITER-ANSICHT** (groupe REPLIE, a
deplier ; liste a son propre ascenseur). C est une VUE, pas un changement de
profil. Retour : `navigate(target)`.

## P-* a nettoyer en fin de campagne (I4)

`P-TEST17-STORNO` (KW 34, Mi storniert + Do) · `P-TEST17-MATERIAL` ·
`P-TEST22-JAHRESWECHSEL` + semaine `KW 53 · 28.12-03.01.27` · Fuehrerschein
`P-TEST17-FS-0001` sur `T4-MA-STORNO` · attribution `DA-AB 1100 →
T4-MA-STORNO` · disponibilite `T4-MA-STORNO` 20.08 · `T4-MA-STORNO` marque
« nicht durchgefuehrt » au 16.08 sur `T10-BAU-CONFIRM`.
