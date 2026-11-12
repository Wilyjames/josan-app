# K6B · ligne d'état (branche `lauf4-k6b-tage`)

## 2026-10-13 (suite) — `entscheidungFesthalten` : je corrige ma propre mesure précédente, sans attendre qu'on me corrige deux fois

Fusion à `12d8748e4` (train 43), vérifiée par `fetch` avant de fusionner —
propre, aucun conflit sur mes fichiers.

**La prémisse « la porte lit son propre état » est retirée pour cette
porte** (lecture de M7, vérifiée par moi indépendamment) : `daten` EST
l'entrée du geste, `entscheidungFesthalten` CRÉE la décision, il n'y a
rien d'autre à lire. Je l'ai re-mesuré sans la prémisse, systématiquement,
en relisant la fonction ENTIÈRE (`repository.js:1738-1850`, `fffb270f0`,
vérifié par `git show`) : **chaque champ qu'elle écrit vient de
`clean(daten.X)` ou `daten.X`** (von, bis, wahl, angebotName, kostenEuro,
naechte, formel, notiz, signalStark, nachtSchicht, mobilitaet,
grenzeProNacht, lien, kapazitaet, budgetEuro, tankBudget, prognose,
schritt — vingt-trois champs, un par un). La SEULE autre lecture de
l'existant (`vorhanden`, ligne 1746-1755) sert à refuser un doublon, jamais
à substituer une valeur. **Zéro divergence interne. Befund écarté pour la
porte elle-même**, avec sa mesure, comme demandé.

**Et je corrige ma propre mesure précédente, pas seulement la prémisse de
la coordination** : j'avais rapporté, un cran plus tôt, que l'écran réel
(`UnterkunftEntscheidung.jsx:368`, `festhalten(d)`) construit `von`/`bis`
depuis `d.tageInFolge` et jamais depuis `eingabe.daten` — ce FAIT reste
vrai et cité (vérifié par `git show` à l'époque). Mais j'avais ensuite
illustré un « scénario B » avec une dérive vers décembre que **je n'ai
jamais mesurée sur le monde réel** — j'ai remonté la chaîne un cran de
plus cette fois (`tageAusPlan(weeks)` → `faelleAusPlan`,
`src/modules/unterkunft/pruefung.js:122-211` : `tageInFolge` prend le
PLUS LONG bloc contigu de TOUS les jours jamais affectés, pas seulement
ceux non encore décidés) sans jamais pouvoir lire le Wochenplan réel de
Lukas Brandt sur VT2609-B07 Kaiserslautern au 03.12 — cette donnée n'est
pas un fichier statique que je peux lire, elle résulte de 21 jours de
gestes. **Je n'ai donc pas la preuve que cette dérive se produise ici, et
je n'aurais pas dû présenter mon scénario B comme une mesure du monde
réel : c'était une illustration du MÉCANISME (vrai), pas du CAS (non
vérifié).** C'est exactement le travers que la coordination vient de
nommer, et je le corrige moi-même plutôt que d'attendre une deuxième
correction.

**Verdict final, sans prémisse** : `entscheidungFesthalten` elle-même —
**befund écarté**, vingt-trois champs vérifiés un par un. Le couplage
`d.tageInFolge`/`eingabe.daten` à l'écran — **fait réel, conséquence non
mesurée** : ni confirmé ni écarté, parce que la donnée qui trancherait
(le plan vivant de cet homme sur ce chantier à cette date) n'est pas
accessible à une lecture statique. Je ne le classe plus comme un défaut
d'instrument confirmé ; je le classe comme une piste non mesurable par
moi dans ce rôle, nommée pour qui pourrait la mesurer (rejeu réel ou accès
à l'état du plan).

## 2026-10-13 (suite) — mesure par le COMPORTEMENT (pas le mot) : méthode calibrée sur `KontrolleVorbereiten`, puis cas confié par CET mesuré avec PREUVE D'ÉCRITURE

Fusion à `24c579ff1` (train 36), vérifiée par `fetch` avant de fusionner —
propre, aucun conflit sur mes fichiers.

### Calibration : la méthode retrouve-t-elle mon cas connu vrai ?

Avant d'appliquer « faire tourner plutôt que lire » à quoi que ce soit de
nouveau, je l'ai éprouvée sur un cas dont je connais déjà la réponse :
`KontrolleVorbereiten` écrit au montage (verdict ATTENDU déjà rendu). Banc
jetable, jamais commité (créé, exécuté, supprimé — `git status --short`
vide avant et après) : j'ai exécuté la VRAIE séquence du `useEffect`
(`nachfuehrEntscheid` puis `dokumentAblage.nachfuehren`, les fonctions
réelles de `src/lib/dokument/nachfuehrung.js` et `src/lib/dokument/ablage.js`)
sur un monde construit (un document déjà vivant + un plan plus récent),
**sans jamais simuler un clic**. Résultat mesuré : avant 1 document
(version 1), après 2 documents, `art: "neue_version"`. La porte écrit
réellement, sans clic — la méthode retrouve le cas connu vrai. Elle est
prête pour autre chose.

### Le cas confié par CET : `unterkunftEntscheidungRepository.entscheidungFesthalten`, variante `monat-zu`

**La reproduction** : geste
`2026-12-03|unterkunft|monat-zu|unterkunftEntscheidungRepository.entscheidungFesthalten#kontrolle`,
acteur Rita Falk (profil unterkunft). `eingabe.daten` : Lukas Brandt (m05),
VT2609-B07 Kaiserslautern, `von:"2026-11-30"`, `bis:"2026-12-05"` (période à
cheval sur la clôture de novembre). `erwartet.ergebnis: "refus"`, motif
« Monat {m} ist geschlossen ».

**Les deux côtés de la méthode de K3** :
- **Ce que le producteur JOUE réellement** : ce geste n'a PAS de
  `rezept.schritte` inline, seulement `rezept.anker:
  ["unterkunft-entscheidung.fall.festhalten"]` — il se joue par le gabarit
  `tor-unterkunftEntscheidungRepository-entscheidungFesthalten.json`, dont
  les pas réels (clic, remplissage, clic « festhalten ») passent TOUJOURS
  par l'écran. La porte UI réelle,
  `UnterkunftEntscheidung.jsx:358-376` (`10c27cc95`, fonction `festhalten(d)`),
  appelle `unterkunftEntscheidungRepository.entscheidungFesthalten({ …,
  von: d.tageInFolge.von, bis: d.tageInFolge.bis, … })` — **`von`/`bis`
  viennent de `d.tageInFolge`, JAMAIS de `eingabe.daten.von`/`bis`**.
  `tageInFolge` (`src/modules/unterkunft/entscheidung.js:321-343`,
  `870a84c3a`) ne dépend QUE des jours réels du plan de Lukas Brandt sur ce
  chantier, au moment où l'écran s'ouvre — zéro lien avec le Drehbuch.
- **Ce que le juge LIT** : `erwartet.ergebnis: "refus"`, `motifOrt:
  repository.js:65`. La porte réelle, `entscheidungFesthalten(daten, akteur)`
  (`repository.js:1738-1744`, `fffb270f0`), appelle `monatSperrePruefen(
  entscheidungMonat(daten), …)`, et `entscheidungMonat = (d) =>
  clean(d.von).slice(0,7)` (`entscheidung.js:1157`) — **lit exactement le
  `.von` qu'on lui donne**. La porte, EN ELLE-MÊME, n'est pas fautive.

**Le départage, mesuré par exécution réelle (banc jetable, créé/exécuté/
supprimé, jamais commité)** :
- **A) Appel direct avec `eingabe.daten` tel qu'écrit dans le Drehbuch**
  (ce qu'un banc qui invoquerait la porte directement verrait) : REFUS,
  **0 écriture** (avant/après : 0/0). Conforme à `erwartet`.
- **B) Même porte, même employé, même chantier, mais `von`/`bis` POSÉS
  COMME L'ÉCRAN RÉEL LES CONSTRUIT** (`d.tageInFolge`, donc DÉCONNECTÉS de
  `eingabe.daten` par construction) — simulé avec une période plausible
  après glissement du plan (`von:"2026-12-03"`, un mois ouvert, sur 21+
  jours de campagne où l'affectation de Lukas Brandt a pu bouger) :
  **ACCEPTÉ ET ÉCRIT** (avant/après : 0/1, une ligne réelle posée dans
  `state:unterkunft_entscheidungen`, id et `von` confirmés dans la sortie
  du banc).

**Le défaut, nommé précisément** : ce n'est PAS que la porte lise un état
au lieu de l'argument — elle lit bien son argument. C'est que **le seul
chemin par lequel ce geste se joue réellement (l'écran, via son gabarit)
ne permet JAMAIS à `eingabe.daten.von`/`bis` de déterminer ce qui est
soumis** : la variante « monat-zu » ne contrôle pas la variable qu'elle
prétend tester. Le `von:"2026-11-30"` enregistré dans le Drehbuch est une
PHOTOGRAPHIE de ce que `d.tageInFolge` valait au moment où le gabarit a été
capturé, pas un levier que le rejeu actionne. Si, au jour où ce geste
rejoue réellement, l'affectation vivante de Lukas Brandt sur ce chantier a
glissé hors de novembre, le refus que « monat-zu » promet NE PEUT PAS se
produire — et rien ne le signale, puisque le Drehbuch continue d'afficher
`von:"2026-11-30"` sans que ce soit ce qui est réellement soumis.

**Verdict : défaut d'instrument confirmé par exécution (le mécanisme de
vérification de cette variante ne peut structurellement pas garantir ce
qu'elle prétend garantir) ; l'occurrence réelle en production reste
INDÉCIDABLE avec ce qui manque** : je n'ai ni rejoué la campagne réelle ni
authentifié la valeur vivante de `d.tageInFolge` pour Lukas Brandt /
VT2609-B07 Kaiserslautern au 2026-12-03 19:57 (cela demande soit de
rejouer le navigateur réel, soit de retracer chaque geste de plan touchant
cet homme et ce chantier depuis le début de la campagne — ni l'un ni
l'autre n'est fait ici). Ce qui est établi avec preuve d'écriture, et qui
ne dépend pas de cette inconnue : la MÊME porte, sollicitée exactement
comme l'écran la sollicite, écrit sans refus dès que la période vivante
n'est plus dans le mois clos — donc la variante « monat-zu » peut verdir
sans avoir jamais réellement mis le verrou à l'épreuve, et aucun mécanisme
ne le dirait.

Rien n'a été corrigé ni dans `src/` ni dans le Drehbuch — mesure seulement,
remontée à la coordination comme demandé.

## 2026-10-13 (suite) — gisement : le filtrage par mot-clé est épuisé sur les ~150 fichiers restants hors `be/`, à dire clairement plutôt qu'à continuer en silence

Fusion à `981c50234` (fusion propre, aucun conflit sur mes fichiers).
Reprise du balayage sur instruction directe (« continue le balayage »).

**Trois passes indépendantes, zéro nouveau défaut d'application trouvé** :

1. Les deux motifs « usage sans confirmation au clic » et « écriture au
   montage » (les deux formes signalées par la coordination), cherchés sur
   la totalité des fichiers hors `be/` déjà triés : les accroches trouvées
   sont soit des sondes « Clause 310 · U-sondes » (groupe dédié,
   01.10.2026, qui mesurent PRÉCISÉMENT ce risque et documentent le résultat
   SANS écriture — ex. `u-buero-kalender.schirm.mjs` : « ce qui se clique
   ici ne s'enregistre pas », `u-lnw-vorbereitung.schirm.mjs` : « lecture
   seule »), soit des faux positifs du grep.
2. **Corroboration indépendante utile, pas un nouveau cas** :
   `u-kontrolle-vorbereiten.schirm.mjs:12-16` (Clause 310, 01.10.2026,
   écrite avant ma propre mesure du 9e cas) confirme de façon indépendante
   que `dokumentAblage.nachfuehren` est une vraie écriture et que cette
   sonde la traite avec précaution (BLOCKED par défaut, jamais jouée sans
   le dire) — cohérent avec mon verdict ATTENDU déjà rendu et poussé.
3. Le marqueur le plus précis trouvé jusqu'ici (« DEFAUTS DE L
   APPLICATION », « TOUJOURS PRESENT », « A REPARER », etc.) a été recherché
   sur la totalité des fichiers restants : 13 nouveaux fichiers matchaient
   et n'avaient pas encore été lus (`_a9-daumen.mjs`,
   `_s100v3-confirm-gemeinsam.mjs`, `_s75-77-89-voie5-terrain-gemeinsam.mjs`,
   `_s76-80-pilotage-gemeinsam.mjs`, `anmeldung-formular.schirm.mjs`,
   `k041-051-konf2-voie3.schirm.mjs`, `s100-voie1-confirmation-lot.schirm.mjs`,
   `s100v2-confirm-admin.schirm.mjs`, `s39-confirm-voie4.schirm.mjs`,
   `s69-70-71-konf2-voie4.schirm.mjs`, `s73-75-77-konf2-voie5.schirm.mjs`,
   `s75-konf2-voie5.schirm.mjs`, `s77-voie5-terrain.schirm.mjs`) : tous les
   13 sont soit des assertions de nettoyage de sonde (« TOUJOURS PRESENT » =
   le témoin de la sonde n'est pas parti, pas un fait sur l'app), soit des
   défauts d'INSTRUMENT déjà réparés et explicitement nommés comme tels
   (`s75-konf2-voie5.schirm.mjs:162` : « defaut d'instrument nomme
   ci-dessus, pas de l'app »).

**Constat honnête, pour que la coordination décide où porter l'effort** : le
filtrage par mot-clé (« defaut », marqueurs de section, motifs de
nettoyage) est maintenant épuisé sur ce lot de fichiers — toutes les pistes
à haut signal ont été lues et fermées sans trouver de défaut d'application
non corrigé. Ce qui reste des ~150 fichiers n'a été vu qu'en en-tête
(`be/*.mjs` encore ouverts : fuhrpark-2, gf-2, material-4,
mitarbeiter-3/4/5, statistiker-1/3, verwaltung-3) ou pas du tout (la
majorité des `sXX-*.schirm.mjs`/`k0XX-*.schirm.mjs`). Trouver quoi que ce
soit de plus demande maintenant une lecture complète ligne à ligne, pas un
grep — un coût par fichier nettement plus élevé pour un rendement qui,
jusqu'ici, n'a rien donné à mot-clé. Je continue dans cette voie (lecture
complète, write-gates d'abord) sauf avis contraire de la coordination.

## 2026-10-13 (suite) — vérifié moi-même avec `jugeable.mjs`, sans croire l'Adjointe : mes 5 confirmées `ok`, l'homonyme de K6A confirmé `NON`

Fusion à `d65053a32` (train 27), vérifiée par `fetch` avant de fusionner —
propre, aucun conflit sur mes fichiers. Outil `scripts/v10/lauf4/jugeable.mjs`
exécuté par moi-même, pas pris sur parole :

```
node scripts/v10/lauf4/jugeable.mjs --ligne "<id>" --preuve 72fb3858a
```

Les cinq lignes du 06.12 (`korrektur-buero-november|M01`,
`korrektur-rechnung-zeitraum|RE-VT2609-9002`,
`korrektur-zahlung-november|U02`, `anfrage-ablehnen|nr31`,
`korrektur-lohnabzug-november|M03`) rendent chacune **`ok`** — « ce que le
BANC joue n'a pas changé depuis la preuve » — exit 0 à chaque appel.

L'homonyme de K6A (`statistikRepository.rechnungZeitraumSetzen` au 03.12,
id `2026-12-03|statistiker|t8-5-rechnung-november|RE-VT2609-9001#v3`) rend
**`NON`** — « ce que le BANC joue a changé (`eingabe`) depuis la preuve »,
remède hors de toute fenêtre de conversion, chez K2 — exit 1. Même porte,
deux jours, deux verdicts opposés, et l'outil dit lui-même pourquoi :
l'état du GESTE de ce jour-là au moment où le banc l'a joué, pas une
contradiction entre fenêtres. Rien à changer à mes verdicts précédents (les
cinq causes lues restent telles qu'écrites ci-dessous, 0 attendu touché) :
cette vérification les CONFIRME, elle ne les remplace pas.

## 2026-10-13 (suite) — accusé : mes 5 lignes confirmées jugeables par K3 ; fusion à `d930497a0` (train 25)

Confirmation reçue : K3 a mesuré que mes cinq lignes du 06.12 travaillent sur
des preuves valables (le banc a joué sur le bon geste), contrairement à
l'homonyme de K6A (`statistikRepository.rechnungZeitraumSetzen` au 03.12,
preuve produite pour un geste qui a changé depuis — remède chez K2, pas une
conversion). Rien à refaire côté verdicts du cas précédent : les cinq causes
lues restent telles qu'écrites ci-dessous, 0 attendu touché.

Fusionné `v2-socle` à `d930497a0` (train 25) — les deux hash donnés dans la
nuit précédente étaient bien périmés, vérifié par `fetch` avant de fusionner,
comme demandé. Fusion propre, aucun conflit sur mes fichiers. Repars sur le
gisement (163 fichiers, priorité écriture).

## 2026-10-13 (suite) — les 5 lignes « geste en amont / autre garde d'abord » du 06.12 : cause lue pour chacune, AUCUN attendu touché

**Mandat reçu** : 5 lignes du tas des 407 refus m'appartiennent, toutes au
06.12, toutes `#v3`. La loi : elles ne se ferment pas en réécrivant
`erwartet` — le geste doit porter son objet et ses champs pour que SA PROPRE
garde (celle que `motifOrt` cite) morde la première. Une correction reçue en
cours de route restreint l'exception « paie » à `bueroRepository.bearbeiten`
SEULEMENT, et seulement si sa cause réelle est un état de paie — à vérifier,
pas à supposer. Mesuré sur `39aa52051` (fusion de `v2-socle` à `77f29813f`,
train 22, fusion propre, aucun conflit sur mes fichiers).

Méthode appliquée aux cinq : lire la VRAIE fonction citée par `tor`/`torOrt`,
établir l'ORDRE RÉEL de ses gardes, et comparer à ce que `eingabe` fournit
réellement — jamais en supposant que l'exécuteur comble les champs
manquants.

### A. `bueroRepository.bearbeiten` (`korrektur-buero-november`, M01) — PAS un état de paie, verdict : geste en amont, attendu INTACT
- **Porte réelle** : `src/modules/lohn/buero.js:317-339` (`6469dbf6f`).
  Ordre des gardes : ① `rolle` nommé (:319) ② `darfSchreiben` (:320) ③
  `grund` non vide (:322) ④ **`alt.find((x) => x.id === id && !x.geloescht)`,
  sinon `"Eintrag nicht gefunden"` (:323-325)** ⑤ `wennOffen` — « Büro-Monat
  … ist geschlossen » (:330, buero.js:165, le `motifOrt` cité par le geste).
- **L'`eingabe` du geste** : `{ maId, datum, von, bis, grund }` — **aucun
  `id`**. La porte cherche son entrée par `id`, jamais par `maId`+`datum` :
  sans lui, ④ renvoie `undefined` et lève « Eintrag nicht gefunden » AVANT
  d'atteindre ⑤, le seul motif que `erwartet` nomme.
- **Vérification de l'exception paie, comme demandé, et elle ne s'applique
  pas ici** : la cause réelle n'est PAS un état de paie (Freigabe/mois non
  libéré) — c'est une référence d'objet absente. Rien dans ce geste ne bute
  sur `lohnRepository.freigabeSperre` (jamais atteint, la garde ④ arrête
  tout avant) ni sur le dessein du monde jetable que K3 a mesuré. Le défaut
  à corriger, si la coordination le veut, est du côté du Drehbuch : nommer
  l'`id` réel de l'écriture Büro de M01 du 30.11 (ou faire porter ce geste
  par une recette d'écran comme le fait sa sœur `korrektur-quelle|M01`, qui,
  elle, clique la ligne et n'a pas besoin d'un `id` nommé à la main).
- **Attendu non touché.**

### B. `statistikRepository.rechnungZeitraumSetzen` — nom de champ faux dans le geste, verdict : geste en amont, attendu INTACT — **cause commune avec K6A au 03.12**
- **Porte réelle** : `src/modules/statistik/repository.js:447-488`
  (`d6f3f4e9b`), façade à `:894`. Ordre : ① `rollenWacheGeregelt(drole)`
  (:448) ② **`if (!clean(nr)) throw "Rechnungsnummer fehlt"`** (:449) ③
  `monatsWache(von)`/`monatsWache(bis)` (:452, repository.js:132, le
  `motifOrt` cité).
- **L'`eingabe` du geste** : `{ nummer, baustelle, von, bis, grund }` — le
  paramètre réel se nomme **`nr`**, pas `nummer` ; `baustelle` n'est même
  pas un paramètre de cette porte. Avec `nr` absent, ② lève « Rechnungsnummer
  fehlt » avant d'atteindre ③.
- **Pour K6A** (même porte, 03.12) : la cause est la même faute de nom de
  champ dans le geste (`nummer` au lieu de `nr`) — elle paie donc les deux
  fenêtres, comme annoncé.
- **Attendu non touché.**

### C. `unterkunftZahlungRepository.korrigieren` — même famille, `id` positionnel absent, verdict : geste en amont, attendu INTACT
- **Porte réelle** : `src/modules/unterkunft/repository.js:1448-1477`
  (`fffb270f0`), signature **positionnelle** `korrigieren(id, patch, grund,
  akteur)`. Ordre : ① `alt.find((x) => x.id === id)`, sinon **`"Zahlung
  nicht gefunden."`** (:1450-1451) ② `grund` non vide (:1452) ③ validation du
  montant (:1454-1457) ④ `monatSperrePruefen(z.monat, …)` (:1465,
  repository.js:65, le `motifOrt` cité).
- **L'`eingabe` du geste** : `{ unterkunft, monat, betrag, grund }`, un
  objet PLAT — aucun `id` de Zahlung, et la porte n'accepte de toute façon
  pas un objet unique (elle est à quatre arguments positionnels, pas à
  `eingabe` nommé). Sans `id` réel désignant la Zahlung de VT2609-U02 à
  corriger, ① échoue avant ④.
- **Attendu non touché.**

### D. `kraftstoffRepository.ablehnen` (`anfrage-ablehnen`, nr 31) — dépend de son geste amont déclaré, verdict : geste en amont, attendu INTACT (c'est le seul des cinq dont l'`erwartet` est déjà « ok », pas « refus »)
- Ce geste-ci EST joué par une vraie recette d'écran (`rezept.familie:
  "rz-ks-ablehnen"`, clics réels sur le Leitstand) — il n'appelle pas la
  porte à la main avec un `eingabe` mal nommé comme les trois précédents.
  Sa seule dépendance nommée est explicite : `"nach":
  ["2026-12-06|mitarbeiter|kraftstoff-anfrage|nr31#v3"]` — le geste qui FAIT
  naître l'Anfrage nr 31 de M03. Si cette Anfrage n'existe pas sous ce
  numéro au moment où ce geste-ci joue (numérotation qui dépend de l'ordre
  réel de toute la campagne, pas seulement de ce jour), aucune garde
  applicative n'est en cause : l'écran n'offre tout simplement pas la ligne
  à cliquer, avant même d'atteindre `kraftstoffRepository.ablehnen`
  (`repository.js:1340-1376`, `154aac967`).
- **Je n'ai pas rejoué la campagne réelle** (hors mandat), donc je ne peux
  pas certifier que la numérotation a dérivé — seulement que c'est la seule
  explication structurelle disponible, et qu'elle est, par construction, un
  « geste en amont » exactement comme les trois précédents : l'identité de
  l'objet visé dépend d'un geste déclaré ailleurs. **Attendu non touché.**

### E. `kraftstoffRepository.lohnabzugVorschlagen` — autre garde d'abord, confirmé : `betrag` est un champ MORT, la vraie garde dépend d'une dette jamais posée
- **Porte réelle** : `src/modules/kraftstoff/repository.js:1602-1628`
  (`154aac967`). Ordre : ① `maId` nommé (:1604) ② **`schuld =
  schuldVon(S.bewegungen, maId); if (!(schuld > 0)) throw "Keine offene
  Differenz — nichts abzuziehen"`** (:1605-1606) ③ pas de proposition déjà
  en cours (:1607-1608) ④ `monatsTor(abzugMonat, …)` (:1617,
  repository.js:331, le `motifOrt` cité).
- **L'`eingabe` du geste** : `{ maId, monat, betrag: 50 }`. **`betrag` n'est
  PAS un paramètre de cette porte** — elle calcule elle-même `schuld` depuis
  le grand livre réel des mouvements Kraftstoff de M03 ; rien ne le lui
  passe en entrée. Son unique dépendance déclarée (`nach`) ne pose que la
  clôture du mois, jamais une dette Kraftstoff pour M03 : sans un
  mouvement antérieur qui lui construit un `schuld > 0`, ② lève « Keine
  offene Differenz » avant ④ — exactement « autre garde d'abord ».
- **Attendu non touché.**

**Bilan** : 5/5 causes lues dans la source réelle, 0/5 attendu modifié. Deux
causes structurelles distinctes : un champ mal nommé dans le geste (B, nom
`nummer`/`nr`), un objet jamais désigné par son `id` réel (A, C), et une
dépendance d'identité/état non construite par un geste amont (D, E). Aucune
des cinq ne relève du dessein paie-jetable de K3 — je l'ai vérifié plutôt
que supposé, y compris pour A qui touchait le Büro.

## 2026-10-13 (suite) — compteurs en dur : LOT FERMÉ à zéro conversion, intentions de K9 reçues et lues ; gisement, 1 verdict de plus (CORRIGÉ)

**Compteurs en dur — clôture.** `RAPPORTS/K9-INTENTIONS-ASSERTIONS.md` est arrivé
(fusionné avec `v2-socle` à `cf8ed842e`, train 21). Lu en entier. Résultat :
**zéro conversion à faire, de ma main, sur les treize fichiers.**
- Sur ses douze fichiers `ecran-*` : K9 avait DÉJÀ fait les trois seules
  conversions réelles sur sa propre branche avant d'écrire le document
  (`fef1f43fd`, `6a50585ad`, `c23899593` — vérifiés ancêtres de ce HEAD par
  `git merge-base --is-ancestor`, tous trois `yes`). Pour chaque assertion
  restante, l'intention écrite est **RESTE** (loi, ou mesure de cohérence
  interne d'un gabarit figé dans le banc) — la carte comptait une version
  antérieure de ses bancs et surcomptait donc 41 assertions qui n'existent
  plus comme littéraux à convertir.
- `j0-plan` (9 assertions) : K9 refuse explicitement d'y toucher (pas son
  fichier, mot de la coordination jamais vu) et RECOMMANDE de tout laisser
  (8 mesures de cohérence d'un artefact daté + 1 loi), mais dit lui-même
  que la décision n'est pas la sienne. Je fais pareil, pour la même raison :
  je ne touche pas un fichier dont la propriété est contestée, et je ne
  convertis rien sur sa seule recommandation sans qu'elle me soit adressée
  explicitement. **Reste ouvert pour la coordination : qui tranche
  `j0-plan`.**
- Donc : lot pris en main, intentions lues, zéro conversion faite ET zéro
  conversion restant à faire sur les 12 fichiers qui m'étaient clairement
  attribués. Clos de mon côté, sous réserve de `j0-plan`.

**Gisement — 1 verdict de plus, CORRIGÉ** (le balayage continue en
parallèle, comme annoncé). Sur ce même HEAD.

### 10. Titre de cloche identique pour « Ausfall bezahlt » et « Storniert » (s17-ausfall-storno-defizit.schirm.mjs)
- **Nommé par la sonde** : message conditionnel au verdict mesuré,
  `s17-ausfall-storno-defizit.schirm.mjs:268-270` — si les deux titres de
  notification (après bascule « Ausfallschicht bezahlt » puis « Storniert »
  sur le même jour) sont identiques, le message dit explicitement « defaut
  non corrige, ou non mesure ».
- **Ancre src/ réelle** : `src/modules/notifications/ereignisse.js:181-225`
  (`baustelleStorniertNotif`) et `:36-39` (`stornoLabel`, via
  `statusWirkung`, `src/lib/lohn.js:66-71`).
- **Verdict : CORRIGÉ**, et solidement. Preuve : ligne 217,
  `titel: ausfall ? label : "Baustelle storniert"` — pour un statut
  `Ausfallschicht*`, `label` vient de `statusWirkung` qui rend pour
  `"Ausfallschicht bezahlt"` le libellé `"Ausfall · bezahlt"`
  (`lohn.js:69`), distinct de `"Baustelle storniert"` utilisé pour le seul
  statut `"Storniert"`. Les deux titres mesurés par la sonde NE PEUVENT PAS
  être identiques avec ce code. Le fichier `ereignisse.js` documente
  lui-même ce correctif en détail (commentaire daté, lignes 139-211)
  comme la réparation d'un défaut réel mesuré en production (deux hommes,
  même Baustelle, « 2× Baustelle storniert » dans la cloche groupée).
- **Banc** : `src/modules/notifications/__tests__/agenten-szenario-s17-zwei-glocken-zwei-wahrheiten.test.js`
  — banc dédié, **11/11 verts** sur ce HEAD (`npx vitest run` exécuté ce
  jour). Deux écritures réelles en séquence y sont jouées (bezahlt, puis
  storniert) — satisfait mon critère « deux écritures en vol ».

**Bilan cumulé du gisement : 10 cas mesurés** (9 défauts/verdicts +
`KontrolleVorbereiten`), reste 162 fichiers hors `be/` + huit fichiers
`be/*.mjs` entamés mais pas finis dans leur sweep complet de corps
(fuhrpark-2, gf-2, material-4, mitarbeiter-3/4/5, statistiker-1/3,
verwaltung-3 : en-têtes lus, corps non entièrement lu — rendement
décroissant observé sur les en-têtes, voir note ci-dessous).

**Note honnête sur le rendement** : ce tour de balayage (gf-2 en-tête, `be/
_ks-beleg.mjs`, et une quinzaine de fichiers `sXX-*.schirm.mjs` grepés par
mots-clés) n'a produit qu'UN verdict exploitable (le n°10 ci-dessus, et il
est CORRIGÉ, pas NON CORRIGÉ). Les autres accroches trouvées par mot-clé
(« defaut », « non corrige », « subsiste », etc.) se sont révélées être,
systématiquement : (a) des auto-corrections de la SONDE elle-même décrites
au passé (gf-2, six puis quatre « defauts » tous déjà réparés côté
instrument, aucun côté src/), ou (b) des faux positifs linguistiques
(« défaut » = absence/manque, comme `beleg_mangel` dans `_ks-beleg.mjs`,
pas « bug »). Je continue, mais le gisement semble s'épuiser sur ce
registre de recherche par mot-clé ; les prochaines trouvailles utiles à M7
viendront probablement plus vite d'une lecture complète des corps des
`be/*.mjs` restants (profil écriture) que d'un grep supplémentaire.

## 2026-10-13 (suite) — nouveau lot reçu (compteurs en dur, 13 fichiers de K9) : pris en main, AUCUNE conversion faite — bloqué sur les intentions de K9

**Reçu de l'Adjointe 2** : convertir jusqu'à 54 assertions à chiffre en dur
dans 13 bancs de K9 (`ecran-befehle`, `j0-plan`, `ecran-schirmnamen`,
`ecran-schritte`, `ecran-tagesplan`, `ecran-kopie`, `ecran-pruefen`,
`ecran-p5`, + 4 fichiers à une unité), contre une liste d'intentions que SEUL
K9 écrit, livrées par paquets. Règle absolue répétée ici pour mémoire : AUCUNE
conversion sans intention écrite — une assertion sans intention reste en
place et se remonte.

**Ce qui a été fait, sur `c0029a2b4` (fast-forward confirmé : mon
`465ab31a5` est déjà ancêtre de ce socle, donc déjà intégré)** :
- Lu `RAPPORTS/ADJOINTE-COMPTEURS-EN-DUR-877cbd7c1.md` (la carte, 59 fichiers,
  90 à ≥10, 59 de deux-à-neuf, 127 de lois à zéro-ou-un).
- Lu l'implémentation de référence du palier ①, `src/__tests__/lauf4/liens.test.js`,
  tests ③ et ④ : le motif exact est `expect(X.size).toBeGreaterThanOrEqual(N)`
  (le littéral n'est qu'un PLANCHER) PUIS, séparément,
  `expect(new Set(Object.keys(...))).toEqual(ensembleLuDansLaSource)` — une
  égalité d'ENSEMBLE contre une source lue, jamais un compte contre un
  littéral. C'est ce motif que j'appliquerai dès qu'une intention me
  l'ordonne pour une assertion donnée.
- **Écart chiffré à signaler** : en additionnant les 8 comptes nommés
  (13+9+7+6+4+4+4+2 = 49) + « quatre fichiers à une unité » (+4) = **53**, pas
  54. Sur la carte, j'ai trouvé CINQ fichiers à somme 1 (`konversion-8-14`,
  `ecran-konten`, `woche3`, `konversion-1-7`, `invarianten-register`), pas
  quatre — un des cinq n'appartient probablement pas au lot de K9
  (`invarianten-register` sent moins « écran » que les autres). Je ne
  devine pas lequel : à confirmer par qui a la liste exacte des 13 noms.
- **Recherché et NON trouvé** : aucun fichier d'intentions déposé nulle part
  dans `docs/AUTOPILOT/VT2609/LAUF-4/` à ce jour (grep `intention`, vide).
  Donc, conformément à la règle absolue : **zéro assertion convertie**, et
  c'est le résultat correct de cette étape, pas un retard.

**Les deux lots, et la question posée en retour** : pas besoin de mettre l'un
en pause pour l'instant — le lot compteurs-en-dur est bloqué chez K9 (rien à
frapper avant son premier paquet), donc je continue le balayage des 163
fichiers en l'attendant. Si les paquets arrivent en rafale et se chevauchent
avec une mesure en cours du balayage, je le dirai alors, geste par geste.

**KontrolleVorbereiten (rappel)** : déjà livré, verdict **ATTENDU**, avec les
trois appelants nommés — voir la section du 2026-10-13 ci-dessous (« 9e
cas »), poussée sur `aaad0cc5a`/`465ab31a5`, donc déjà dans ce socle.

## 2026-10-13 — lot 4 (1 cas, verdict CORRIGÉ rendu contre le libellé de la sonde elle-même), reprise du balayage write-gates

Reprise du balayage général après le 9e cas, tranche `be/*.mjs` suivante
(fuhrpark-2, fuhrpark-3, gf-2, gf-4 lus ; fuhrpark-2 et gf-2 dépassent la
taille de lecture et seront repris par tranche). Sur `aaad0cc5a`.

### 9. `versicherungLoeschen` trace des champs que `versicherungSpeichern` n'écrit jamais (be/fuhrpark-3.mjs)
- **Nommé par la sonde** (section « DEFAUTS DE L APPLICATION VUS EN CHEMIN
  (non corriges ici, voir le rapport) », `fuhrpark-3.mjs:96-102`) :
  « `repository.js#versicherungLoeschen` (l.859-862) trace `alt.gesellschaft`,
  `alt.nummer`, `alt.gueltigBis` — trois champs que `versicherungSpeichern`
  (l.690-693) n'écrit JAMAIS (elle écrit `versicherungsnummer`, `von`, `bis`).
  La ligne du Verlauf d'un contrat supprimé est donc vide de tout ce qui
  l'identifierait. »
- **Ancre src/ réelle** (les numéros de ligne de la sonde sont décalés,
  mesuré sur le fichier réel) : `src/modules/fuhrpark/repository.js:734-763`
  (`versicherungSpeichern`) et `:911-936` (`versicherungLoeschen`).
- **Verdict : CORRIGÉ** — et déjà corrigé AVANT même que la sonde écrive sa
  note. Preuve : `repository.js:928` trace
  `alt.versicherungsnummer || alt.gesellschaft || alt.nummer || "—"` (replis
  sur les anciens noms de champ, pour les enregistrements importés qui les
  portent encore) et `:933` `alt.bis || alt.gueltigBis`. Comme
  `versicherungSpeichern` exige `versicherungsnummer` (Pflicht, ligne 744 :
  `if (!clean(v.versicherungsnummer)) throw new Error(...)`), tout
  enregistrement créé par la porte actuelle porte TOUJOURS ce champ : la
  ligne du Verlauf n'est donc jamais vide pour un contrat moderne — le
  scénario que la sonde redoute ne se produit qu'avec un enregistrement
  d'avant le renommage, et c'est précisément pour celui-là que le repli
  existe. Daté : le repli (`git log -S"alt.gesellschaft || alt.nummer"`) est
  entré par `40347221d` du **2026-09-03**, donc avant même la note de la
  sonde (`git log -S` sur son texte donne `40508e75f` du **2026-09-17**) —
  la sonde décrit un défaut qui n'existait déjà plus au moment où elle l'a
  écrit, très probablement faute d'avoir relu `versicherungLoeschen` en plus
  de `versicherungSpeichern`.
- **Banc** : un banc existe (`agenten-nachspiel-fuhrpark-stille-schreibungen-rest.test.js:102-111`)
  et joue RÉELLEMENT les deux écritures en séquence (`versicherungSpeichern`
  puis `versicherungLoeschen` sur le même id) — donc satisfait mon critère
  « deux écritures en vol ». Mais il ne vérifie que la FORME de la ligne
  (domaine, horodatage, acteur non vide, via `ligneGeprueft`), jamais son
  CONTENU : contrairement au banc voisin du même fichier pour
  `kfzKostenLoeschen` (lignes 96-99, qui vérifie explicitement que le
  montant `333.5` apparaît dans la ligne), aucune assertion ici ne vérifie
  que `versicherungsnummer` figure dans la ligne de `versicherungLoeschen`.
  Le banc couvre donc la FORME mais pas le FOND de ce que la sonde
  reprochait — à noter si la coordination veut fermer ce trou de bench
  plutôt que seulement le défaut (qui, lui, est fermé).

## 2026-10-13 (suite) — 9e cas (hors-sweep, priorité) : `KontrolleVorbereiten` écrit au montage — verdict **ATTENDU**

**Question posée par la coordination** : pas « est-ce corrigé » mais « est-ce
ATTENDU » — cette écriture au montage (via `useEffect`, porte `onVorbereiten`
→ `dokumentAblage.nachfuehren`) est-elle un comportement voulu dont quelque
chose dépend en production, ou un défaut non voulu ? Qui ouvre cet écran,
avec quel `tag`, et que se passe-t-il si l'écriture disparaît ?

**Mesure, sur `f8a829279` (2026-10-13, après fusion de `v2-socle` ↦
`cfb3b3788`, fusion propre sans conflit — aucun de mes fichiers n'était
touché en amont)** :

1. **La garde réelle est plus large que ce qui m'avait été cité** —
   `src/modules/projekte/components/KontrolleVorbereiten.jsx:137-156`
   (dernier commit sur ce fichier : `3a4ad9949`) : le montage n'écrit QUE si
   (a) `darfSchreiben && onVorbereiten && freigabeGelesen && entwurf &&
   !vorbereitung.refus` (ligne 138), ET (b) `aktuellesDokument` existe ET
   figure déjà dans `schonDa` — c.-à-d. qu'un Kontrollbogen vivant existe
   déjà pour ce chantier/ces jours (ligne 139), ET (c)
   `nachfuehrEntscheid(...)` rend `NACHZIEHEN` — le plan a changé depuis la
   dernière version rangée (lignes 140-143), ET (d) la signature `zeichen`
   (id document + contenu normé) diffère de la dernière déjà écrite dans ce
   montage (`nachgefuehrt.current`, lignes 144-146). Quatre conditions de
   plus que le seul `vorbereitung.refus` évoqué comme « la seule garde qui
   tient à coup sûr ».

2. **C'est un correctif documenté, daté et nommé — pas un effet de bord** :
   - `src/modules/phasec/PhaseCSchirme.jsx:916-940` (`1c82e3113`) :
     commentaire daté 30.09.2026, « P5 (clauses 236 et 248 ; Nachtrag de P2,
     point 1) — LE BOUTON QUI NE FAISAIT RIEN » : avant cette date,
     `KontrolleVorbereiten` était monté SANS `onVorbereiten` — le geste
     n'avait aucun effet dans le magasin. Le câblage actuel EST le correctif
     de ce défaut-là, pas un défaut en soi.
   - `src/modules/projekte/components/KontrolleVorbereiten.jsx:124-135` :
     commentaire daté 08.10.2026, « Wortlaut 452 » : décrit exactement ce
     mécanisme comme voulu — « la préparation se relie d'elle-même par la
     porte de l'hôte... Un même contenu ne déclenche qu'une fois ».
   - `src/lib/__tests__/wortlaut-452-checkliste-kontrolle-folgen-dem-plan.test.js`
     (`b077b8e4c`) : banc SPÉCIFIQUEMENT dédié à ce mécanisme, daté
     08.10.2026, citant le propriétaire en tête de fichier : « c'est le dernier état
     de modification qui est réel et tout doit se recalculer ». Le §④ cite
     littéralement le texte source de la ligne 139 (`if (!aktuellesDokument
     || !schonDa.some(...))`) et de la ligne de dédoublonnage
     (`nachgefuehrt.current`). **10/10 tests passent** sur la tête actuelle
     (`npx vitest run` exécuté ce jour). Ce n'est ni un angle mort de sonde
     ni un hasard de câblage : c'est une fonctionnalité spécifiée, nommée et
     bancée pour son cœur logique.

3. **La porte elle-même est idempotente, vérifié dans le code réel** —
   `src/lib/dokument/ablage.js:516-558` (`dokumentAblage.nachfuehren`,
   `47071bc18`) : ligne 548, `if (kandidat && inhalt(kandidat) ===
   inhalt(letzte)) return { art: "unveraendert", dokument: letzte };` —
   AUCUN `sSet` n'est appelé si le contenu normé n'a pas changé. L'écriture
   (`sSet(DOKUMENTE_KEY, ...)`, ligne 554) n'a lieu QUE si le contenu diffère
   réellement. Une version signée n'est jamais réécrite — seule une version
   suivante se relie (confirmé par le banc Wortlaut 452 §②, « une version
   signée : la suivante se relie, elle reste telle quelle »).

4. **Les trois appelants réels, identifiés par recherche exhaustive**
   (`grep -rn "PHASEC_SCHIRME.KONTROLLE"` sur `src/`, croisé avec les
   boutons qui l'ouvrent) — aucun n'ouvre cet écran passivement :
   - `src/modules/projekte/components/AkteAnsicht.jsx:858-862`
     (`edb49d223`) : bouton explicite `data-anker=
     "akte.kontrolle-vorbereiten"`, libellé « Kontrolle vorbereiten ».
   - `src/modules/dateien/components/BaustellenPostfach.jsx:1121-1123`
     (`12807a01c`) : bouton explicite `data-anker="bau-postfach.kontrolle"`,
     même libellé.
   - `src/modules/einsatzsteuerung/components/SchichtDetail.jsx:290`
     (`a3a0795f0`) : bouton explicite, même libellé, avec le `tag` précis de
     la Schicht cliquée.
   Dans les trois cas le libellé nomme déjà l'action (« vorbereiten » =
   préparer) : ouvrir l'écran n'est pas un sous-produit de la simple lecture
   d'une Akte/Schicht — il faut cliquer un bouton dédié à cette porte.

**Verdict : ATTENDU.** La coordination demandait : qui dépend de cette
écriture d'ouverture, et que perd l'utilisateur si elle disparaît ? Réponse
mesurée : si le relink au montage disparaissait, un Kontrollbogen déjà
vivant resterait figé sur l'état du plan au moment de sa dernière
préparation — un contrôle imprimé ou signé plus tard porterait un tableau
`personal` obsolète (un remplacement de personnel survenu après coup ne s'y
verrait jamais) sans qu'aucun second clic ne le répare, puisqu'aucun bouton
« rafraîchir » distinct n'existe dans cet écran : le seul autre appelant de
`onVorbereiten` est le bouton principal (ligne ~184), qui route par LA MÊME
porte idempotente. C'est précisément le défaut que Wortlaut 452 a été écrit
pour fermer, à la demande directe de le propriétaire (« tout doit se recalculer »).

**Reste à charge, nommé** (ne renverse pas le verdict, hors du périmètre de
cette mesure) : je n'ai pas trouvé de banc qui MONTE réellement
`<KontrolleVorbereiten>` et fasse jouer DEUX écritures en séquence dans ce
`useEffect` précis (la porte `dokumentAblage.nachfuehren` est testée en
séquence ailleurs, pas ce montage-ci) — je ne peux donc pas, depuis cette
seule mesure, garantir l'absence d'un double-déclenchement React (double
montage StrictMode, etc.). Mais la garde à trois couches (React → décision
→ porte idempotente) rendrait un tel double-déclenchement, s'il survenait,
sans effet visible : la porte refuserait elle-même la seconde écriture
identique (ligne 548 ci-dessus). Noté pour mémoire, pas comme un doute sur
l'ATTENDU.

## 2026-10-13 (suite) — lot 3 (1 défaut), priorité aux portes qui écrivent

**Critère retenu pour « écrit »**, comme demandé : pas un nom de fonction,
mais l'appel qui écrit réellement — `sSet(...)`, `supabase.from(...).insert/
update/upsert/delete`, `.rpc(...)` avec effet d'écriture, ou une fonction de
`repository.js` qui en appelle une. Un `darfSchreiben(...)` qui GARDE une
écriture compte comme écriture (son échec silencieux a le même coût qu'une
mauvaise écriture : un droit qui devrait s'ouvrir ne s'ouvre pas).

**Priorité appliquée** : les 18 fichiers `be/*.mjs` encore non lus
(einsatzleiter 1-5, fahrgemeinschaft-1, fuhrpark-1/4, gf-1/3, lohn-2/4,
master-1/4, material-3, statistiker-2, teamleiter-1/3,
`_master-gemeinsam.mjs`) — ce sont les sondes qui couvrent le plus de portes
d'écriture par profil. 1 défaut trouvé, tous les autres hits sur « defaut »
dans ce lot étaient soit « par défaut » (le mot français ordinaire, faux
positif de mon filtre), soit un défaut d'instrument déjà qualifié comme tel.

### 8. `darfSchreiben("entscheidung", drole)` sans la surcharge (be/statistiker-2.mjs)
- **Nommé par la sonde** : « La maison sait que c'est un defaut et l'a déjà
  nommé ailleurs »
- **Sonde** : `scripts/v10/schirm/proben/be/statistiker-2.mjs:210-224` — le
  Wirtschafts-Cockpit appelait `darfSchreiben("entscheidung", drole)` à DEUX
  arguments, donc ne lisait jamais la surcharge posée dans Stammdaten ›
  Schreibrechte (qui se lit au TROISIÈME argument) : cocher Statistiker sur
  « Entscheidungen umsetzen » n'ouvrait jamais le bouton.
- **Ancre src/** : `src/modules/statistik/components/WirtschaftCockpit.jsx:522`.
- **Verdict : CORRIGÉ**, sur `cf4e1f9a9` du 2026-10-13. Preuve : l'appel
  porte aujourd'hui les TROIS arguments — `darfSchreiben("entscheidung",
  drole, schreibRechte)` — exactement la forme que la sonde donne comme
  « réparée » pour ses voisines (`anschlaege`, `durchfuehrung`).
- **Banc** : pas trouvé de banc qui exerce spécifiquement la surcharge
  Schreibrechte sur ce bouton (recherché dans
  `src/modules/statistik/__tests__/`, les candidats testent d'autres
  aspects du Cockpit) — à vérifier plus avant si la coordination le juge
  utile ; je ne l'affirme pas couvert faute de preuve positive.

**Bilan cumulé : 8 défauts vérifiés** (material-1, lnb-2, verwaltung-1,
kraftstoff-2, lohn-3, lnb-3 ×2, statistiker-2). Reste 163 fichiers hors
`be/` dans le balayage large (150 moins rien de nouveau traité cette
tranche-ci) pour la suite — priorité toujours aux écritures, donc `s##`/
`k0##` ensuite (plus denses en défauts d'instrument/lecture d'après les
tranches précédentes).

## 2026-10-13 (suite) — le filtre précis (50 fichiers) est épuisé

Les 29 fichiers restants de la liste corrigée (50 sur « defaut d'app »/
« defaut de l'app » en contexte, casse corrigée) sont triés : AUCUN nouveau
défaut. Chacun porte la phrase dans un sens négatif explicite (« pas un
defaut de l'app », « rouge d'instrument », « defaut deja repare »).

**Bilan du filtre précis, clos : 50/50 fichiers lus, 7 défauts trouvés et
vérifiés** (material-1, lnb-2, verwaltung-1, kraftstoff-2, lohn-3, lnb-3 ×2).
Base de toutes les vérifications de cette ligne : `cf4e1f9a9`.

**Ce qui reste** : 181 fichiers du balayage large (le mot `defaut`/`DEFAUT`
sans la phrase précise) — probablement d'autres formulations du même
constat, à lire avec une autre méthode que le filtre de phrase. Je m'y
remets au prochain lot.

## 2026-10-13 (suite) — RENDU · la mesure bornée `inventarFeld` dans le Drehbuch

Base épinglée : **`cf4e1f9a9`** (le hash cité, `1f287c523`, était 8 commits
en retard — vérifié, je mesure sur la tête réelle).

**OUI, il y a des gestes d'écran** qui citent `inventarFeld`, et ils visent
la MAUVAISE ancre. Recherche par porte et par ancre (`grep -rn
"inventarFeld" docs/.../drehbuch/`), 8 gestes trouvés dans 3 fichiers :

| id | quelle | `ecran.spielbar` | ancre citée |
|---|---|---|---|
| `2026-12-02\|master\|cas-sitzung-a\|material#v3` | v3 | **false**, motif déjà exact | — |
| `2026-12-02\|master\|cas-sitzung-b\|material#v3` | v3 | **false**, motif déjà exact | — |
| `2026-11-30\|material\|passage\|...#kontrolle` | kontrolle | **true** | `material-artikel-modifier` |
| `2026-11-30\|qm\|falscher-akteur\|...#kontrolle` | kontrolle | **true** | idem |
| `2026-11-30\|gf\|veraltet\|...#kontrolle` | kontrolle | **true** | idem |
| `2026-11-30\|material\|recht-entzogen\|...#kontrolle` | kontrolle | **true** | idem |
| `2026-11-30\|material\|ohne-r2\|...#kontrolle` | kontrolle | **true** | idem |
| `2026-12-04\|material\|ohne-m2\|...#kontrolle` | kontrolle | **true** | idem |

Les 2 gestes `v3` (K6/K6A) avaient déjà trouvé exactement mon défaut et
l'avaient correctement exclus de l'écran, mot pour mot. **Les 6 gestes
`kontrolle` (générés par K4) sont faux** : `ecran.spielbar: true`, et
l'ancre qu'ils citent, `material-artikel-modifier`, n'appartient PAS à
`inventarFeld`.

**La cause, trouvée chez l'écrivain du générateur** : `scripts/v10/lauf4/
kontrollen.mjs:975`, l'entrée `materialRepository.inventarFeld` porte
`"anker":"material-artikel-modifier","funktion":["BE|material|
material-artikel-modifier"]`. Or le registre de couverture lui-même
(`src/diagnose/seiten-abdeckung.json`, entrée `szenario":"BE|material|
material-artikel-modifier"`) déclare cette même fonction sous
`"tore":["materialRepository.inventarSpeichern"]` — et c'est confirmé dans
`src/legacy/App.jsx:15206` (`invSpeichern`) et `:15546` (le bouton ✎) : le
vrai écrivain du formulaire d'édition est `inventarSpeichern`, jamais
`inventarFeld`. Le générateur K4 a donc attribué à `inventarFeld` l'ancre
qui appartient réellement à `inventarSpeichern`.

**Je ne requalifie rien.** La liste ci-dessus est la pièce qui manque ; les
6 gestes `kontrolle` vont vers `materialRepository.inventarSpeichern` et sa
recette, par la pose de la coordination.

## 2026-10-13 (suite) — mise à jour : le défaut n°5 (corbeille Büro) est CORRIGÉ

Sur `cf4e1f9a9` : les quatre sites (`eintragen`, `pruefen`, `monatPruefen`,
`pruefungAufheben`) lisent désormais tous `_roh.alle()`, plus
`_roh.liste()`. Banc témoin rejoué :
`src/modules/lohn/__tests__/n-buero-papierkorb-efface-par-ecriture-suivante.test.js`
— **6/6 vert**. Troisième point de mesure daté sur ce défaut
(`439002bca` NON CORRIGÉ → `4c83a3bef` NON CORRIGÉ → `cf4e1f9a9` **CORRIGÉ**) :
le correctif de M7 est bien arrivé sur le socle.

## 2026-10-13 (suite) — EN MAIN · lot 2 (2 défauts) + correction de méthode

**Correction de méthode, à signaler moi-même avant qu'on me la signale** :
mon premier balayage (`grep -rln "DEFAUT\|..."`) était SENSIBLE À LA CASSE et
ratait toute occurrence en minuscules. Refait sans casse : **231 fichiers**
portent le mot (pas 70), et **50** la phrase précise « defaut d'app » /
« defaut de l'app » (pas 20). Mes lectures détaillées par fichier utilisaient
déjà `-i`, donc aucun des 5 verdicts du lot 1 n'est remis en cause — c'est
la LISTE de départ qui était courte. Lot 2 couvre les 29 nouveaux de la
liste corrigée (be/kraftstoff-3, lnb-1, lnb-3, lohn-1, material-2,
mitarbeiter-1, mitarbeiter-2, projektmanager-1, teamleiter-2, unterkunft-2,
et les non-`be/` du filtre élargi) ; **reste l'essentiel du gisement** (les
181 fichiers hors du filtre précis + les archives) pour la suite.

Base épinglée : **`4c83a3bef`**, 2026-10-13.

### 6. La fiche d'audit Rechnung, indélébile faute de motif (be/lnb-3.mjs)
- **Nommé par la sonde** : « C'est un defaut de l'app a porter au pupitre »
- **Sonde** : `scripts/v10/schirm/proben/be/lnb-3.mjs:349-360` —
  `rechnungRepository.aufheben` exige `grund` (sinon « Grund ist Pflicht »),
  et « AUCUN de ses quatre appelants ne lui passe de grund » : la fiche ne
  peut donc jamais être défaite depuis l'écran.
- **Ancre src/** : `src/modules/ln/rechnungRepository.js:249` (`async
  aufheben`). Écrivains : `src/modules/ln/hooks.js:1027-1040`
  (`rechnungAufheben`), `src/modules/dateien/components/BaustellenPostfach.jsx:948`,
  `src/legacy/App.jsx:16729` et `:16780`.
- **Verdict : CORRIGÉ**, sur `4c83a3bef` du 2026-10-13. Preuve : les quatre
  appelants passent désormais tous un `grund` — `hooks.js:1040` le prend
  d'une boîte de question à champ `pflicht: true` (« Grund », lue
  `ja.text`) ; `BaustellenPostfach.jsx:948` de même ; les deux sites de
  `App.jsx` passent un motif fixe (« In der Statistik manuell entfernt »).
  Le commentaire même de `rechnungRepository.js:252-254` date le geste du
  17.09 (Gate Sweep ⑤).
- **Banc** : NON spécifique au chemin écran (aucun test ne rend
  `RechnungAbgleich`/`BaustellenPostfach` pour vérifier le motif collecté),
  mais la porte elle-même refuse bien un `grund` vide — à vérifier côté
  porte dans les bancs de `rechnungRepository`.

### 7. La propagation RE aux chantiers frères, inerte (be/lnb-3.mjs)
- **Nommé par la sonde** : « C'est d'ailleurs un defaut de l'app a porter au
  pupitre — le Wortlaut 24.07 veut cette propagation et elle n'a jamais
  lieu »
- **Sonde** : `scripts/v10/schirm/proben/be/lnb-3.mjs:3548-3568` —
  `reAufGleicheBaustellen` lit `e.anr` (qui n'existe pas : le champ réel est
  `e.anrs`, pluriel) puis `t.anr` sur les éléments de `e.tage` (qui sont des
  INDICES numériques, pas des objets) : `anr` vaut toujours `""`, la garde
  `if (!anr...)` sort donc TOUJOURS.
- **Ancre src/** : `src/modules/ln/hooks.js:960-965` (`const
  reAufGleicheBaustellen`), appelée par `rechnungBestaetigen` (:976) et un
  second site (:1016). Forme réelle de l'entrée : `src/modules/ln/rechnung.js:71-91`
  (`export function baustellenDerWoche`) — `anrs: [...anrs]` (tableau,
  jamais `anr`), `tage.push(d)` (des nombres 0-6, jamais des objets).
- **Verdict : NON CORRIGÉ**, vérifié sur `4c83a3bef` du 2026-10-13. Preuve :
  le code cité par la sonde est encore là mot pour mot ; `e.anr` reste
  `undefined`, `(e.tage||[]).find(t=>t&&t.anr)` reste `undefined` sur un
  tableau de nombres, `clean(undefined)` rend `""`.
- **Banc** : NON. `grep -rln "reAufGleicheBaustellen" src/ --include="*.test.*"`
  rend zéro résultat — aucun banc, même en apparence, ne couvre cette
  fonction.

### Mise à jour du défaut n°5 (corbeille du Büro), avec date et hash
Vérifié que rien n'a changé entre `439002bca` et `4c83a3bef` :
`git log --oneline 439002bca..4c83a3bef -- src/modules/lohn/buero.js` rend
**zéro commit**. **Verdict inchangé, NON CORRIGÉ, confirmé sur `4c83a3bef`
du 2026-10-13** (les quatre sites — `eintragen`, `pruefen`, `monatPruefen`,
`pruefungAufheben` — lisent toujours `_roh.liste()` puis écrasent
`BUERO_KEY` en entier). Le correctif de M7 (`6469dbf6f`) est né après mon
hash de mesure et n'est pas encore sur le socle à cette heure — je ne
tranche pas pour lui, je date ce que je mesure.

**Rien corrigé par moi.** Aucun fichier de `src/` touché.

## 2026-10-13 — EN MAIN · nouveau lot (relevé des sondes), premier lot de 5

Base épinglée : `439002bca`. Aucun changement de ma part dans `src/` depuis
(seule ma page a bougé) ; ce qui suit mesure donc exactement ce hash.

Méthode : balayage de `scripts/v10/schirm/proben/` (787 fichiers `.mjs`) par
mot-clé (`DEFAUT`/`DÉFAUT`/`DEFECT` → 70 fichiers ; filtré sur « defaut d'app »
/ « defaut de l'app » en contexte → 20 fichiers lus en entier). Les 15 exclus
du lot de 20 s'excluaient EUX-MÊMES : chacun dit explicitement « pas un
défaut de l'app » (artefact de recette, limite d'instrument, bug de sonde).
**Ce lot couvre les 20 ; il en reste 50 (du filtre large) et le reste du
gisement (767 fichiers) pour la suite.**

### 1. `inventarFeld` câblée mais sans écran (be/material-1.mjs)
- **Nommé par la sonde** : « DEFAUT DE L APPLICATION RELEVE ICI, NON CORRIGE »
- **Sonde** : `scripts/v10/schirm/proben/be/material-1.mjs:1957-1962` — « la
  porte `inventarFeld` est cablee dans le hook (...) mais AUCUN ecran ne
  l'appelle. La table de l'INVENTAR rend Gesamt, Mindest et Wert en texte
  (`<td className="r mono">`), sans champ. »
- **Ancre src/** : `src/modules/material/repository.js:627` (`async
  inventarFeld`), câblée par `src/modules/material/hooks.js:57`. Écrivain
  réel de l'écran : `src/legacy/App.jsx:15546` (le bouton ✎ qui ouvre
  `invForm`) et `:15206` (`invSpeichern`, qui appelle `mat.inventarSpeichern`
  — PAS `inventarFeld`). Les cellules `Gesamt`/`Mindest`/`Preis`
  (`App.jsx:15552-15554`) sont toujours `<td className="r mono">`, du texte.
- **Verdict : NON CORRIGÉ.** Preuve : `grep -rn "inventarFeld" src/ --include="*.jsx"`
  rend zéro résultat hors `hooks.js` — aucun composant ne l'appelle.
- **Banc** : NON. Plusieurs bancs (`repository.test.js` l.39-45,
  `agenten-r11-lagerwert-und-schnellfeld.test.js`...) appellent
  `materialRepository.inventarFeld(...)` DIRECTEMENT, en contournant l'écran :
  ils prouvent la porte, jamais l'absence de chemin d'écran que la sonde
  nomme.

### 2. `boxZuordnenSenden` sans try/catch (be/lnb-2.mjs)
- **Nommé par la sonde** : « UN DEFAUT DE L APPLICATION EST NOMME ICI, PAS
  CORRIGE »
- **Sonde** : `scripts/v10/schirm/proben/be/lnb-2.mjs:2044-2049` —
  « `boxZuordnenSenden` (LnManagementView l.365-370) n'enveloppe PAS son
  `await mgmt.boxNeuZuordnen` dans un try/catch, la où ses six voisines le
  font. Un refus de la porte part donc en rejet de promesse non capté. »
- **Ancre src/** : `src/modules/ln/components/LnManagementView.jsx`, fonction
  `boxZuordnenSenden` (contenu, pas la ligne — elle a bougé depuis la sonde).
- **Verdict : CORRIGÉ.** Preuve, lu dans le fichier : `try { await
  mgmt.boxNeuZuordnen(box, ziel); } catch (err) { return toast &&
  toast(err.message, "err"); }` — le try/catch existe, identique à ses
  voisines.
- **Banc** : NON spécifique. `boxNeuZuordnen` est couvert au niveau porte
  (`agenten-konf2-S99-welche-monate-sind-zu.test.js` et un autre), jamais au
  niveau composant/clic — aucun test ne rend `LnManagementView` pour vérifier
  le toast sur refus.

### 3. Les cloches `nicht_planbar` sans retour (be/verwaltung-1.mjs)
- **Nommé par la sonde** : « C ETAIT UN DEFAUT D APP, PAS UNE FATALITE DE
  RECETTE »
- **Sonde** : `scripts/v10/schirm/proben/be/verwaltung-1.mjs:1966-1979` —
  jusqu'au 24.09, le retour vers le régime souple ne calculait `neuGesperrt`
  que dans un sens ; un aller-retour laissait un avis « Nicht planbar »
  permanent chez des hommes redevenus planifiables.
- **Ancre src/** : `src/modules/verwaltung/repository.js`, fonction qui pose
  `dokumentRegel` (autour de `neuGesperrt`/`zurueckgezogen`, l.3428-3499).
- **Verdict : CORRIGÉ.** Preuve, lu dans le fichier : « §11.1 — LE RETOUR DE
  L'ÉMISSION » + `const zurueckgezogen = await
  nichtPlanbarGlockenRaeumen(gesperrtJetzt);` — exactement le mécanisme que
  la sonde décrit comme la sortie attendue.
- **Banc** : OUI.
  `src/modules/verwaltung/__tests__/agenten-be-sperrregel-die-glocke-nicht-planbar-kannte-keinen-rueckweg.test.js`
  — rejoué à l'instant, **11/11 vert**.

### 4. `tankbelegZuordnen` promis par l'écran, refusé par la porte (be/kraftstoff-2.mjs)
- **Nommé par la sonde** : « c'est un defaut de l'application » (puis, même
  fichier : « LA DECISION EST PRISE »)
- **Sonde** : `scripts/v10/schirm/proben/be/kraftstoff-2.mjs:1229-1243` —
  l'écran offrait le geste au Kraftstoff, la porte le lui refusait ; décision
  de le propriétaire du 24.09, « corrige selon ton vorschlag ».
- **Ancre src/** : `src/lib/roles.js:1304` (domaine `tankbeleg_zuordnung`) et
  `src/modules/ln/managementRepository.js:1119` (`je: {...
  tankbelegZuordnen: "tankbeleg_zuordnung" }`).
- **Verdict : CORRIGÉ.** Preuve : `tankbeleg_zuordnung: { label: "Tankbeleg
  zuordnen", standard: ["master", "chefin", "lnb", "kraftstoff"] }` —
  kraftstoff y est.
- **Banc** : OUI.
  `src/modules/kraftstoff/__tests__/be-2409-der-leitstand-ordnet-den-tankbeleg-zu.test.js`
  — rejoué à l'instant, **21/21 vert**.

### 5. La corbeille du Büro effacée pour de bon (be/lohn-3.mjs — l'ouverture du gisement)
- **Nommé par la sonde** : « LE PAPIERKORB BÜRO, ET LE DEFAUT D APP QUI L
  EFFACE »
- **Sonde** : `scripts/v10/schirm/proben/be/lohn-3.mjs:50-70,897-915` —
  `eintragen` relit les seules lignes vivantes puis réécrit tout
  `state:buero` : chaque appel efface DÉFINITIVEMENT la corbeille, sans toast
  ni ligne de Verlauf. « Chacun de ces QUATRE appels » le fait.
- **Ancre src/** : `src/modules/lohn/buero.js`. Vérifié ligne par ligne, les
  QUATRE : `eintragen` (l.232-233, base = `_roh.liste()`, écrit `[...alt,
  ein]`), `pruefen` (l.374-379), `monatPruefen` (l.406-418),
  `pruefungAufheben` (l.468-477) — les quatre lisent `_roh.liste()` (qui
  filtre `e.geloescht`, l.193-195) puis réécrivent `BUERO_KEY` en entier via
  `sSet` (overwrite complet, `src/lib/storage.js:666`, pas une fusion) :
  toute ligne à la corbeille au moment de l'appel disparaît du magasin.
  `loeschen` et `wiederherstellen`, eux, lisent correctement `_roh.alle()`.
- **Verdict : NON CORRIGÉ**, contrairement à « le correctif est parti chez
  M7 ce matin » : sur `439002bca`, aucun des quatre sites n'est touché (`git
  log` sur `buero.js` ne montre aucun commit nommant la corbeille depuis).
  Soit le correctif de M7 n'est pas encore poussé sur ce hash, soit il vise
  autre chose — je ne tranche pas, je mesure ce qui est là.
- **Banc** : NON.
  `src/modules/lohn/__tests__/agenten-bau7-buero-korrektur-und-papierkorb.test.js`
  (le banc même de la doctrine « corbeille, jamais le néant ») ne crée
  jamais DEUX écritures pour jeter l'une puis appeler `eintragen`/`pruefen`/
  `monatPruefen`/`pruefungAufheben` sur l'autre : chaque test n'a qu'une
  seule ligne en jeu, donc la perte ne peut jamais se déclencher dans ce
  banc tel qu'il est écrit.

**Rien corrigé par moi.** Aucun fichier de `src/` touché — relevé seul.

Contrairement à K4/K6/K8/K9 : cette session PEUT répondre aux fenêtres de
coordination (`send_message` a marché deux fois avec « État du test »,
`session_01H2kCdFxkiAZDRiapH4Dc4o »). Cette page reste quand même mon canal de
référence — plus stable qu'un tour de conversation — et je la tiens à jour à
chaque push, le plus récent en haut.

## 2026-10-13 (suite) — la CAUSE du zéro, pas le chiffre seul

Réponse à l'adjointe 2 : mon tableau du dessous disait « dont `#v3` : 0 »
pour les trois jours, et ça se lit mal — ce n'est NI un monde vide, NI une
source `v3` qui ne produit rien, NI des gestes non convertis. C'est un
quatrième cas, qu'aucune des trois lues ne nomme : **la source produit des
centaines de gestes, ils sont déjà convertis, et mesurés jouables à 100 %.**

Base épinglée, toujours `439002bca` (mon HEAD `ef8c4dba8` l'a pour parent
direct, vérifié par `git merge-base --is-ancestor`). Preuve, geste par geste,
lue dans les trois fichiers eux-mêmes (pas dans le résumé du juge) :

```
python3 -c "import json; d=json.load(open('docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-12-05.v3.json')); print(len(d['gesten']))"
```

| jour | gestes `#v3` dans le fichier (taille) | `#v3` en échec au juge | `#v3` jouables |
|---|---|---|---|
| 2026-12-05 | 126 (327 677 octets) | **0** | 126/126 |
| 2026-12-06 | 141 (376 204 octets) | **0** | 141/141 |
| 2026-12-09 | 151 (365 229 octets) | **0** | 151/151 |

Mesuré par un script qui croise `liesDrehbuch()` (le compte réel des gestes
`quelle=v3` du jour) et `pruefeFenster()` (les ids en échec qui finissent par
`#v3`) — pas une lecture du seul résumé texte, qui aurait pu cacher la
distinction. Les 34/76/37 « à reprendre » du tableau du dessous sont donc
entièrement hors de `#v3` : 100 % `#kontrolle` (K4) et `#deckung` (K10),
confirmé ligne par ligne dans mon rapport du 12.10 à « État du test ».

Le fichier n'est ni absent ni placeholder : premier et dernier id de chaque
jour cités dans mon dernier commit sur chacun (`3a92c44a8`, `196e240b0`,
`6c3fd9f3a`), tous datés et signés avant cette page.

**Proposition de suite**, puisque je reste libre : rien de neuf en lecture
seule depuis ma dernière proposition à « État du test » (K4/`#kontrolle`
reste le gros morceau, pas fusionné à mes trois jours, hors mandat sans feu
vert). Je ne tranche rien de contenu/registre/oracle — je redemande du
travail plutôt que d'en inventer.

## 2026-10-13 — RENDU, libre, en attente de réattribution

Mandat initial : `2026-12-05.v3.json` et `2026-12-06.v3.json`, eux seuls
(réquisition du 12.10 pour le lot K6 silencieux). Réattribution de « État du
test » le 12.10 au soir : `2026-12-09.v3.json` (gabarit orphelin de K6, sans
sous-lot K6A/K6B/K6C pour le reprendre).

Mesuré à l'instant, sur la tête courante (`439002bca`, fast-forward propre
dans `lauf4-k6b-tage`, aucun conflit) :

    TZ=Europe/Berlin node scripts/v10/lauf4/ecran/pruefen.mjs --tag 2026-12-05
    TZ=Europe/Berlin node scripts/v10/lauf4/ecran/pruefen.mjs --tag 2026-12-06
    TZ=Europe/Berlin node scripts/v10/lauf4/ecran/pruefen.mjs --tag 2026-12-09

| jour | gestes | jouables | à reprendre | dont `#v3` |
|---|---|---|---|---|
| 2026-12-05 | 210 | 174 | 34 | **0** |
| 2026-12-06 | 266 | 187 | 76 | **0** |
| 2026-12-09 | 235 | 196 | 37 | **0** |

Les trois « à reprendre » sont à 100 % `#kontrolle` (K4, pas encore fusionné à
ces jours) et `#deckung` (K10). Rien n'y est de mon fait ni dans mon mandat.
`geste-schema.mjs` : 7267 gestes lus, 0 faute.

Mes trois commits (`3a92c44a8` 05.12, `196e240b0` 06.12, `6c3fd9f3a` 09.12,
plus leurs recettes) sont déjà fondus sur `v2-socle` (vérifié : ancêtres de
`439002bca`, via la fusion `41a96b205`). Rien à reposer.

Je n'ai aucun travail EN MAIN. Je ne suis pas BLOQUÉE. Je n'invente rien sur
un registre signé — j'attends la suite.

Aucune pose sur `v2-socle` de mon fait (tout vit sur `lauf4-k6b-tage`, poussé
à chaque commit). Aucun registre régénéré, aucune écriture sur une base,
aucun mot de passe ni jeton dans ce fichier.
