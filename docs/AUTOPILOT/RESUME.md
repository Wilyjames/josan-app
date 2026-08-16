# CAPSULE — reprise immediate

phase  : P1 (TESTS 1..100)
cursor : **TEST 31 — NOTATION & STELLUNGNAHME : OUVERT**
nextN  : **n201**
profil de travail : **Administrator** (rendu comme trouve, I3)

> La capsule ne raconte pas l histoire : elle dit OU REPRENDRE.
> L histoire est dans `docs/TEST-ULTIME/SZENARIEN.md` (ledger A), et lui seul.
> Plafond 40 lignes — enfreint jusqu a **949 lignes** le 17.08 : 25k tokens
> brules a chaque reveil. Ne jamais y re-empiler un recit.

## ✅ n201 CLOS — PASS-JOUE (17.08 ~01h30, chunk `index-De7v_4V-.js`)

La note objective se CALCULE enfin. Mesure d ecran, KW 34 :
`T4-MA-STORNO` et `T14-MA-B` -> `OBJEKTIV 100 · Quote 100% (1/1)` ;
`T14-MA-C` -> `OBJEKTIV 0 · Quote 0% (0/1)`, et l ecran `Bestaetigungen` de
la meme semaine le disait deja : « 1 offen » (P8, deux bouts, memes chiffres).
Regle du correctif : **un refus motive est une REPONSE**, seul le silence
fait baisser le taux ; « aucune Schicht » rend `null`, jamais `0 %`.
Aucun barème invente, aucune ecriture posee sur personne. Detail au ledger A.

## ✅ TEST 31 — trois clauses PASS-JOUE (17.08 ~01h50)

Differentiel a quatre mesures sur `T4-MA-STORNO` : **95** (depart) -> **95**
(nomme : nommer ne condamne pas) -> **90** (Verschulden festgestellt, puce
`STELLUNGNAHME: -5`) -> **95** (Entscheidung zurueckgenommen). Temoin
`T14-MA-B` : 95 aux quatre. Detail au ledger A.

## PROCHAIN GESTE — TEST 31, les deux clauses qui restent

1. **La Stellungnahme demandee a l interesse, sa REPONSE, son DELAI.** La
   Stellungnahme `P-TEST31-NOMMER` est VIVANTE en prod, statut `offen`,
   Verursacher `T4-MA-STORNO`, Schuldfrage OFFEN — elle a ete gardee expres
   pour ce tick. Chercher si l interesse est SOLLICITE (vue Mitarbeiter >
   `T4-MA-STORNO` > Chat / notifications) et s il peut repondre.
2. **L effet de la note sur l assistant de planification.**
Sur qui : **`T4-MA-STORNO`** — jamais un vrai salarie (I2).

## ⚠ LECON D INSTRUMENT DU 17.08 — viser par `ref`, pas par coordonnees

Le clic par coordonnees a rate sa cible (rendu 578x870 contre viewport CSS
1280x720, facteur 1,28) ; le meme clic par `ref` a porte du premier coup.
Et DEUX fois dans le meme tick j ai cru l app fautive alors que ma LECTURE
l etait : `get_page_text` ne montre jamais la valeur d un champ, et un select
qui ne propose plus un nom prouve que ce nom est DEJA choisi.

## ▶ CANDIDAT n202, ecrit non converti

`AUTO_QUELLEN` se dit « calculees automatiquement, pas la main humaine » et
contient `ln_verspaetung`, `tankbeleg_fehlt`, `dokument_verspaetung` — qui ne
naissent QUE d un clic humain sur les boutons de la meme carte. Deux
composantes sur cinq sont vraiment automatiques depuis le n201 ; trois se
deguisent en telles.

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

`P-TEST31-NOMMER` (Stellungnahme offen, Verursacher T4-MA-STORNO, gardee
pour la clause suivante) · `P-TEST17-STORNO` (KW 34, Mi storniert + Do) · `P-TEST17-MATERIAL` ·
`P-TEST22-JAHRESWECHSEL` + semaine `KW 53 · 28.12-03.01.27` · Fuehrerschein
`P-TEST17-FS-0001` sur `T4-MA-STORNO` · attribution `DA-AB 1100 →
T4-MA-STORNO` · disponibilite `T4-MA-STORNO` 20.08 · `T4-MA-STORNO` marque
« nicht durchgefuehrt » au 16.08 sur `T10-BAU-CONFIRM`.
