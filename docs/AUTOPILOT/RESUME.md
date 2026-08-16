# CAPSULE — reprise immediate

phase  : P1 (TESTS 1..100)
cursor : **TEST 31 — NOTATION & STELLUNGNAHME : OUVERT**
nextN  : **n201**
profil de travail : **Administrator** (rendu comme trouve, I3)

> La capsule ne raconte pas l histoire : elle dit OU REPRENDRE.
> L histoire est dans `docs/TEST-ULTIME/SZENARIEN.md` (ledger A), et lui seul.
> Plafond 40 lignes — enfreint jusqu a **949 lignes** le 17.08 : 25k tokens
> brules a chaque reveil. Ne jamais y re-empiler un recit.

## PROCHAIN GESTE — jouer le candidat n201

Menu > PLANUNG > **Notation & Stellungnahme**.
L en-tete promet « Objektive Note = **Bestaetigungs-Quote** + Puenktlichkeit +
LN-Termintreue + Tankbelege + Dokumente ». Or `bestaetigungs_quote` n est ecrit
que par `seedeDemoNotation` (`notation/repository.js:290`) : **aucun chemin de
production ne le pose**, et `objektiveNoteAusQuoten` (`logic.js:160`) n a aucun
appelant hors bancs. Famille (iii), declencheur manquant.
**LE DIFFERENTIEL A JOUER** : `T4-MA-STORNO` a CONFIRME des Schichten en KW 34
(un quota de confirmation existe donc cote app) et affiche pourtant
`OBJEKTIV: —`. Ni PASS ni defaut tant que ce n est pas mesure a l ecran.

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
