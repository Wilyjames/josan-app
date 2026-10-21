# O3 · relecture adverse du périmètre « planning et présence »

**Campagne** SIM5-2026-10-21 · **ligne** O3 (correction, Opus 5) ·
**branche** `sim5/korrektur-o3` · **base** `origin/sim5/kampagne` (`775f1d707`).

## Ce que ce fichier est, et ce qu'il n'est pas

Ce sont des **suspicions de lecture de code**, pas des défauts démontrés. Point 0
des consignes : *« la preuve d'écran vient avant la correction »*. Donc :

- **aucune ligne ci-dessous ne compte dans un total** — ni défauts, ni écarts ;
- **aucune ne sera corrigée** avant qu'une mesure d'écran du staging
  (`BROWSER_STAGING`) l'ait montrée et qu'une contre-épreuve l'ait confirmée ;
- celles qui méritent d'être regardées à l'écran partent dans
  `RUN/DEMANDES-ECRAN.jsonl`, et c'est tout ce que j'en fais aujourd'hui.

Niveau de preuve de tout ce document : `STATIC`. Il ne ferme aucune étape.

## Périmètre relu

`src/modules/` : `einsatzsteuerung`, `bestaetigung`, `durchfuehrung`,
`zeitbefund`, `abwesenheit`, `antraege`, `abschluss`, `phasec` ;
`src/data/repositories/planung.js`.

Contrat relu : `paket/02-SOLL-144-ETAPES.json`, chapitres **6 à 10 et 16**
(S027–S051, S078–S083), avec les transversaux qui tombent sur ces portes —
X02 WRONG ACTOR, X05 MISSING REASON, X07 DOUBLE CLICK, X08 IDEMPOTENCE,
X09 AUDIT, X10 NOTIFICATION, X11 RÜCKWEG — et `docs/ANFORDERUNGEN-WORTLAUT.md`.

## Les deux points déjà instruits, relus en premier

1. **`durchfuehrung.setzen` — le verrou parle AVANT le no-op.** Vérifié tel quel
   sur la base : `korrekturKontext` puis le `throw` (`durchfuehrung/repository.js:289-290`)
   précèdent la reconnaissance `unveraendert` (`:293-296`). Rien à faire, et rien
   à défaire : un rejeu identique dans un mois clos est refusé, pas avalé.
2. **Les cinq verrous de mois gelés par Wilfrid.** Un seul tombe dans mon
   périmètre : `zeitbefundRepository.abrechnungNachtragen`
   (`zeitbefund/repository.js:949` et suivantes). Je n'y touche pas. Resserrer un
   verrou d'argent est une décision de droit, elle lui appartient. Même
   consigne tenue sur `abschlussRepository.oeffnen` (`abschluss/repository.js:302`),
   qui n'est pas dans la liste gelée mais ouvre un mois payé : aucune proposition
   de resserrement ici.

---

## Les candidats

Chacun porte : la porte, le texte du contrat qu'il met en doute, ce que j'ai lu,
ce qui pourrait le démentir, et l'écran qui trancherait.

### C-O3-01 · `alleDurchgefuehrt` rejoué réécrit l'auteur d'un constat déjà posé, sans ligne de Verlauf

**Porte** `src/modules/durchfuehrung/repository.js:515-620` (`alleDurchgefuehrt`).
**Contrat** S078.P05 — *« Collectifs ne sont utilisés qu'après examen »* ;
X07 DOUBLE CLICK, X08 IDEMPOTENCE, X09 AUDIT.

**Ce que j'ai lu.** La boucle (`:575-586`) écrit, pour **chaque** ligne de
`zuSetzen`, une entrée neuve `{ st: "durchgefuehrt", ts, akteur, …herkunftFelder(akteur, ts) }` —
y compris pour une Schicht dont l'état antérieur est **déjà** `durchgefuehrt`.
Le journal, lui, ne part que pour `gebucht`, c'est-à-dire seulement
`vorherSt !== "durchgefuehrt"` (`:584`, puis `:594-607`).

Conséquence suspectée : un second clic sur « Alle als durchgeführt » — par la
même personne ou par une autre — réécrit `ts`, `akteur` et `zugeordnetVon`
(`lib/herkunft.js`, les deux champs que `DurchfuehrungBoard.jsx:549` affiche
sous « Erfasst von ») **sans aucune trace**. Le magasin dit la seconde main, le
Verlauf la première. C'est mot pour mot le défaut n°465/Q20 que `setzen` a fermé
le 18.10 (« deux récits du même fait »), resté ouvert dans la porte sœur.
Il efface aussi `notiz` sur une ligne qui en portait une.

**Ce qui pourrait me démentir.** Si l'écran ne propose jamais le bouton sur un
Kasten dont toutes les lignes sont déjà constatées, le cas ne serait pas
atteignable à la main — mais le repository est le point de passage unique
(doctrine S-072), et `machbareOffene` n'est qu'un appelant.

**Écran qui tranche.** Einsatzleitung → Durchführung, un Kasten de A entièrement
constaté : cliquer « Alle als durchgeführt » une première fois, relire
« Erfasst von » et le Verlauf, puis **recliquer** sous un AUTRE profil habilité
et relire les deux. Demande déposée.

### C-O3-02 · `alleDurchgefuehrt` annonce ce qu'il a reçu, pas ce qu'il a changé

**Porte** même fonction, `:620` — `return { anzahl: zuSetzen.length, uebersprungen }`.
**Contrat** S078.P05 ; X09 AUDIT.

**Ce que j'ai lu.** `anzahl` compte les lignes **soumises** moins les mois clos,
pas les lignes qui ont bougé (`gebucht`). Le Verlauf de chaque ligne porte en
plus `anzahl: zuSetzen.length` (`:605`). La maison a déjà tranché exactement
cette question ailleurs — BUGS-947 S130-5, `einsatzsteuerung/repository.js`
(`setzenViele`) : *« ON COMPTE CE QUI A CHANGÉ, PAS CE QU'ON A REÇU […] le
compte mentait — et c'est le compte qu'on relit un mois plus tard. »*

**Écran qui tranche.** Le même que C-O3-01 : le compteur affiché au second clic.
Même demande.

### C-O3-03 · Une confirmation reposée à l'identique s'écrit une seconde fois

**Portes** `src/modules/bestaetigung/repository.js:159` (`antwort`) et `:227`
(`wocheBestaetigen`).
**Contrat** S032.P03 — *« Confirmation individuelle et globale sont exercées sur
cas distincts »* ; X07 DOUBLE CLICK, X08 IDEMPOTENCE.

**Ce que j'ai lu.** Ni l'une ni l'autre ne reconnaît le rejeu. `antwort`
fabrique `eintrag` (`:178`) avec un `ts` neuf, l'écrit, et pose une ligne
`schicht_<status>` au Verlauf sans jamais comparer à ce qui s'y trouvait.
Deux portes voisines du même domaine ont pourtant reçu cette garde :
`durchfuehrung.setzen` (`:293-296`, n°465) et `zeitbefund.qualifizieren`
(`:427`, train 4 D1 du 17.10 — *« le même verdict reposé n'est pas une décision »*).
Un Mitarbeiter qui reclique « bestätigen », ou une file hors-ligne qui rejoue
l'envoi, poserait donc deux lignes pour une seule décision.

**Ce qui pourrait me démentir.** `wocheBestaetigen` ne reçoit que les `faellige`
calculées par l'appelant, donc en usage normal la liste est déjà filtrée ; et
`antwort` passe par `seriellesRepository`, qui sérialise mais ne dédoublonne pas.

**Écran qui tranche.** Compte Mitarbeiter (S1) : confirmer une Schicht de A, puis
recliquer le même bouton / rejouer l'envoi, et relire le Verlauf côté bureau.
Demande déposée (elle a besoin d'un compte MA, donc de S1).

### C-O3-04 · La garde Sakra se tait quand l'appelant ne nomme pas l'équipe ou le jour

**Règle** `src/modules/zeitbefund/logic.js:186-193` (`sakraFehler`), appelée par
`zeitbefund/repository.js:336` (`melden`).
**Contrat** S079.P03 — *« Une autre date/équipe ne devient pas déclarable sans
droit »* ; S079.N02 — *« Aucun pouvoir sur toutes les équipes/jours »* ;
S079.DENY (M02/M04) ; X02 WRONG ACTOR.

**Ce que j'ai lu.** Les deux refus sont conditionnés à la présence des **deux**
côtés :

```
if (mt && st && mt !== st) return SAKRA_FREMDES_TEAM;   // :189
if (t  && h  && t  !== h)  return SAKRA_ANDERER_TAG;    // :191
```

Un `melderTeam` vide (équipe non résolue pour ce salarié) ou un `heute` vide
laisse donc passer **n'importe quelle équipe** et **n'importe quel jour**.
L'écran fournit bien les trois valeurs (`Zeiterfassung.jsx:334-336`), mais c'est
précisément le motif que la maison a déjà écrit au-dessus de cette fonction :
*« une garde qui accepte au lieu de refuser […] le défaut le plus cher de la
maison »*, et S19 bord (2) : le refus doit exister **aussi côté porte**.

**Ce qui pourrait me démentir.** Si la vue Sakra ne s'ouvre jamais sans équipe
résolue, le cas resterait théorique côté écran — mais pas côté porte.

**Écran qui tranche.** S079 avec M02 ou M04 (les deux `DENY`) : la vue Sakra
s'ouvre-t-elle, et que dit-elle ? Puis, pour M01/M03/M05, une mission d'un autre
jour et une équipe étrangère. Demande déposée (comptes MA → S1).

### C-O3-05 · `zeitbefund.melden` n'a pas la garde de rejeu que `qualifizieren` a reçue

**Porte** `src/modules/zeitbefund/repository.js:332` (`melden`), contre `:400`
(`qualifizieren`).
**Contrat** S079.P01/P02 ; X08 IDEMPOTENCE, X09 AUDIT.

**Ce que j'ai lu.** Les deux portes écrivent le **même** magasin
(`state:anwesen`, par `spiegelEintrag`). `qualifizieren` a reçu le 17.10 la
reconnaissance du verdict identique (`:427`, `return { …, schon: true }`).
`melden` ne l'a pas : la même Meldung Sakra rejouée repose un `ts` neuf et une
seconde ligne `zeitbefund_gemeldet`. À noter que la troisième porte de la même
famille, `durchfuehrung.sakraMeldung` (`durchfuehrung/repository.js:215`), **a**
cette garde (`praesenzAktion`). Deux sur trois.

**Écran qui tranche.** Même écran que C-O3-04. Même demande.

### C-O3-06 · Le motif de la correction manuelle de kilomètres n'est exigé qu'à l'écran

**Porte** `src/modules/einsatzsteuerung/repository.js:300`
(`distanzRepository.setzen`, signature `{ grund } = {}`).
**Contrat** S030.P02 — *« La correction manuelle est relue après sauvegarde »* ;
S030.N02 — *« Distance indisponible ne signifie pas 0 km »* ; X05 MISSING REASON,
X09 AUDIT.

**Ce que j'ai lu.** `DistanzKorrektur.jsx:84-88` refuse sans motif et refuse
`km <= 0` — les deux attentes du contrat sont tenues **à l'écran**. La porte,
elle, écrit sans motif : `...(grund ? { grund } : {})` (`:318`). Or le km manuel
entre dans les frais de trajet, donc dans la chaîne de l'argent. La règle de
cette campagne est écrite dans la porte sœur `bestaetigung.zeileEntfernt`
(BUGS-947 R2-47) : *« une écriture refusée faute de motif l'est sur TOUS les
chemins de la fonction »*.

**Ce qui pourrait me démentir.** Le second appelant réel
(`unterkunft/components/UnterkunftBereich.jsx:272`) passe bien un motif
(« Am Unterkunft-Schirm berechnet ») ; il n'y a donc pas d'appelant fautif
aujourd'hui. C'est une garde manquante, pas un effet mesuré — raison de plus
pour qu'un écran décide si cela vaut une correction.

**Écran qui tranche.** S030 : Einsatzleitung → Wochenplan → Planungsassistent,
une strecke sans distance disponible, « Entfernung korrigieren » sans motif,
puis avec motif, et relecture du Verlauf (colonne Grund). Demande déposée.

### C-O3-07 · La porte de décision des absences accepte un refus sans motif

**Porte** `src/modules/abwesenheit/repository.js:132-148`
(`abwesenheitTor.entscheiden`), ligne `:146` — `...(grund ? { grund } : {})`.
**Contrat** S039.P05 — *« Le refus distinct conserve son motif »* ; S040.P04 —
*« Libération ou refus motivé est conservé »* ; X05 MISSING REASON.

**Ce que j'ai lu.** C'est la porte des Urlaub/Krank (`state:antraege`). Elle
relit l'état frais, applique `ueberschneidungVerdikt` et écrit — mais ne demande
jamais de motif pour `abgelehnt`. Le motif est exigé par l'écran
(`App.jsx:13396-13399`, `pflicht: true`). La porte jumelle du même métier,
`antraege.antragBearbeiten`, exige le sien côté magasin (n°221 :
*« un Vorschuss refusé en un clic, notiz null, et le demandeur recevait un motif
VIDE »*). Deux portes de décision, deux régimes.

**Écran qui tranche.** S039 : refuser une demande de congé, relire le motif chez
le demandeur et dans le dossier Verwaltung ; puis S040 sur la Freigabe refusée.
Demande déposée.

### C-O3-08 · Le Check-in n'est protégé du rejeu que s'il nomme sa Zuweisung

**Porte** `src/modules/antraege/repository.js:1515` (`checkinBuchen`), garde `:1536-1538`.
**Contrat** S051.P01/P04 ; X07 DOUBLE CLICK, X08 IDEMPOTENCE.

**Ce que j'ai lu.** La garde du rejeu est `zuweisungRef ? S.checkins.find(…) : null` :
sans `zuweisungRef`, `schon` vaut `null` et **chaque** appel écrit une présence
de plus, chacune portant son point de ponctualité
(`notationRepository.puenktlichkeitBuchen`, `:1569`). En amont,
`schichtTorFehler(null)` rend `null` par doctrine assumée
(`src/data/schichtTor.js:137` — « acte sans Schicht : hors sujet » ; « le doute
ne refuse jamais »), donc rien n'arrête le cas.

**Ce qui pourrait me démentir.** L'écran du Mitarbeiter construit toujours un
`zuweisungRef` depuis la Schicht ouverte ; un check-in sans référence ne serait
peut-être atteignable que par un appel direct. À vérifier à l'écran avant tout.

**Écran qui tranche.** S051 : double tap sur « 📍 Ich bin vor Ort », puis rejeu
après coupure réseau ; compter les présences et les points de Pünktlichkeit.
Demande déposée (compte MA → S1).

---

## Ce que la relecture a trouvé **conforme** (et qu'on n'ira donc pas chercher)

Noté ici pour qu'une autre ligne ne refasse pas le chemin :

- **S029.N01 / S040.N01 / S041.N01 — l'ancien « oui » ne se reporte pas.**
  `bestaetigung/absenz.js` fait basculer la Zuweisung confirmée en `pendeln`,
  documente un `planungs_fall` et notifie l'Einsatzleiter ; rien ne retire le
  salarié tout seul, et **rien ne restaure** les affectations quand le congé est
  annulé (`repository.js:896-972`). Conforme à X11.
- **S029 / le splice des Kasten.** `bloeckeVerschieben` (`:471`) décale les clés
  ET la couverture `gedeckt`, avec clé d'idempotence `__verschiebungen`.
- **S029.N03 / §3.4.** `versionierung.js:34` distingue le changement essentiel du
  cosmétique ; `ablehnungGrundFehler` (`:78`) exige le motif du refus dans la
  règle pure, donc sur les trois portes.
- **S048.N02 — `genehmigt` n'est pas `umgesetzt`.** `tauschUmsetzen` (`:632`)
  relit la porte de la Schicht, pose `planGeschrieben` avant `anwenden` et la
  retire si `anwenden` refuse.
- **S049.N01 / N02.** L'échéance de coupe ne se recalcule pas sur un second
  accord (`antragBearbeiten`, n°115) ; la retenue reste un geste distinct.
- **S080.P03 — « Planzeiten übernehmen ».** `kastenNachPlan` (`:1086`) exige la
  confirmation explicite, inscrit le canal `nach_plan` sur chaque valeur et
  n'écrase aucune Ist déjà saisie, en nommant ce qu'il saute.
- **S083.** La saisie par points-virgules, le relevé par jour et la Rücknahme
  motivée dans la même session existent (`Zeiterfassung.jsx:575-640`), et la pile
  **exclut** la Durchführung en le disant — exactement S083.N02.
- **S028.** Les cinq branches d'alerte (qualification, formation, absence,
  disponibilité, chevauchement) existent dans `einsatzsteuerung/logic.js`.
- **S027.** L'A-Nummer est portée par le jour du plan (`day.anr`) et sert la
  checklist séparément du titre.

## Deux points hors de mon périmètre, notés pour le routage

Ils ne vont pas dans `ROUTAGE.jsonl` aujourd'hui — il n'y a pas d'`abw` à router
tant qu'aucun écran n'a rien montré. Ils y iront si une mesure les prouve :

- **S050 (Gespräch / Sonstiger Antrag).** `ANTRAG_TYP` ne connaît que
  `["tausch", "vorschuss"]` (`antraege/logic.js:49`) : les deux autres types
  vivent dans `src/legacy/App.jsx` (bouton `:21581` et `:21587`, `AntragModal`
  `:21984`). Cause et correction tomberaient chez **O1**.
- **La langue des cloches d'Antrag.** `antragStellen` et `antragBearbeiten`
  titrent par un ternaire binaire (« Vorschuss-Antrag » sinon
  « Schichttausch-Antrag ») : correct tant que seuls ces deux types passent par
  cette porte, faux le jour où un troisième y entrerait. À relire avec O1 si
  l'écran montre un titre qui ne correspond pas au type.

## Blancs ouverts à ce stade

Aucun blanc à moi aujourd'hui : rien n'a encore été joué à l'écran, donc rien
n'est resté non joué par ma faute. Les blancs que les mesures nommeront sur mes
chapitres se fermeront avec l'écart qu'ils accompagnent, et ce qui ne peut pas se
fermer tout de suite ira nommé dans `RUN/BLANCS.jsonl`.
