# AUDIT 1 · 16.12.2026 — Les chiffres et la vérité des données dans le jumeau

Base : `reprise/planspiel-prod-1215` @f1677c774b (prod 2579066cd7 + Planspiel). Branche : `reprise/audit-jumeau-1-1216`.
Clés : lues en prod le 16.12 vers 05:00 (Berlin) dans `app_config.read_from`. Tous les `hotfix:*_1215` sont AN, sauf `hotfix:entlasten_1215` (aus). `concept:planspiel_1215` n'est pas encore dans la carte : le Planspiel est jugé comme s'il était AN (départ cette nuit).
Déjà fait, non refait : REGISTER-1215 (84 chiffres, corrections 1–15, toutes fusionnées), les six limites de la V2, les Abläufe et les signaux.
Règles tenues : aucune modification de `src/`. Paie ni lue ni touchée. Prod lue en LECTURE SEULE (`nurLesend` + `begin transaction read only` + `read_only:true`, lecteur `scripts/audit-1216/lesen.mjs`), comptes agrégés seulement. Aucun nom, aucun id.

Gravité : **bloquant** = chiffre faux qui pousse à une mauvaise décision ou qui contredit un autre écran le même jour ; **gênant** = chiffre trompeur, mal borné ou sans base ; **cosmétique** = forme (unité, arrondi, format).
Effort : S ≤ ½ jour · M ≈ 1–2 jours · L > 2 jours.
« Mesuré » = confirmé par une lecture de la prod ; « latent » = le code est faux, mais les données de prod ne le déclenchent pas encore.

---

## 1. Les problèmes, du plus grave au moins grave

### B — BLOQUANTS

**B1 · L'historique de la Kette fige de faux zéros, que lisent le Tempo, le Regler et le Planspiel** — mesuré
- **Ce que voit l'utilisateur :**
  - En prod, `zwilling_kette_woche` contient, pour KW 49 (30.11) : Beauftragt 648 · Geplant 628 · Bestätigt 599 · **Durchgeführt 0 · Nachgewiesen 0 · Freigegeben 0** · Bilanz null.
  - Pour KW 50 (07.12) : 404 · 404 · 365,8 · **0 · 0 · 0** · null.
  - Les magasins de prod ne contiennent pourtant presque rien pour ces semaines : `state:ist` 0 ligne (KW 49) et 1 ligne (KW 50), `state:anwesen` 2 lignes et 0 ligne, `state:durchfuehrung` 0 et 0. Les saisies arrivent d'habitude 5 à 10 jours après la semaine (KW 48 : écrites du 25.11 au 30.11). Ces zéros veulent donc dire « pas encore saisi », pas « rien fait ».
  - Conséquences visibles :
    - le Tempo du mois (`q5t7`) donne **Dezember 2026 : 0 %**, avec « gemessen bis Freigegeben » ;
    - le Regler › Glieder lit « letzte Woche : Durchgeführt 0 % » et désigne Durchgeführt comme goulot ;
    - le Planspiel (`lesen/regelkreis.js`, `lesen/wasWaere.js`) part de la même histoire.
- **Cause :**
  - `src/modules/zwillingRegler/leitstand/laden.js:245-255` (`vorwocheSichern`) écrit la Vorwoche une seule fois, par le premier compte qui ouvre la Lage après lundi 00:00 (KW 50 a été écrite le 14.12 à 00:00:38), et ne la réécrit jamais.
  - `leitstand/kette.js:457-461` (`wochenZeile`) écrit `wirksam` (0) dès qu'aucune part n'est « offen », même quand le maillon n'est pas saisi du tout.
  - `q5t7/tempo.js:47-55` prend ces 0 pour une mesure.
- **Correction :**
  - (a) N'écrire un maillon que s'il a au moins une saisie dans la semaine (sinon `null` = « nicht gemessen »).
  - (b) Réécrire la semaine tant qu'elle a moins de 21 jours (upsert), ou ne la geler qu'à la clôture du mois.
  - (c) Nettoyer en une fois les maillons 4–6 de KW 49 et KW 50 (null), par une migration relue.
- **Effort :** M.

**B2 · Planspiel : l'« Ist » d'un Bahnhof compte les heures encore offen, et le goulot n'est pas celui du Leitstand**
- **Ce que voit l'utilisateur :**
  - Planspiel › carte : « Ist 456 Std. » (à côté de « Ziel 97 % ») et « „Durchgeführt“: 456 Std. ».
  - Le Leitstand dit le même jour « 280 Std. erfasst · 176 Std. offen ».
  - Le Planspiel dit aussi « „Bestätigt“ bremst die Kette am stärksten », alors que le Leitstand dit « Durchgeführt … unter dem Soll ».
- **Cause :**
  - `src/modules/planspiel1215/lesen/regelkreis.js:186` prend `g.stunden`, qui contient l'offen (`leitstand/kette.js:145-147`), au lieu de `g.ist` / `g.wirksam` (`kette.js:270-277`).
  - `planspiel1215/host/quellenLeser.js:74-79` appelle `ketteVoll` brut, sans `ketteMitSollEngpass`, sans `chiffresV`/`verlustAngleichen` et sans « zu prüfen ».
- **Correction :** réutiliser `leitstandRechnen(...)` (le modèle du Leitstand) et afficher « Ist + X Std. offen » et « geschätzt » avec la KW.
- **Effort :** M (S pour l'Ist seul). **À poser avant d'allumer le Planspiel.**

**B3 · Planspiel : double comptage dans la Selbstständigkeit**
- **Ce que voit l'utilisateur :** « N Aktionen dürfen von allein laufen (eingestellt) · K nach deinem Ja · M bleiben bei dir ». Ici, M contient encore K, alors que l'écran Regler les retire (hotfix:chiffres_regler_1215). Le même réglage donne deux phrases différentes.
- **Cause :** `planspiel1215/lesen/regelkreis.js:201-208` (`selbstSatz`) est une copie de `vorschauSatz` sans `vorschauOhneDoppel` (`src/lib/hotfixChiffresRegler1215.js:62`).
- **Correction :** appeler `vorschauSatz` (déjà fourni par `quellenLeser`), ou appliquer `vorschauOhneDoppel`.
- **Effort :** S. **Avant le Planspiel.**

**B4 · Kette der Stunde : « 16 Std. blockiert » pour une seule Schicht de 8 Std.** — latent dès qu'une Schicht a deux conditions
- **Ce que voit l'utilisateur :** Zwilling › Kette, carte Bedingungen : « nächste 4 Wochen · … · 16 Std. blockiert » quand Unterkunft et Material bloquent la même Schicht. La tuile du Leitstand, corrigée le 15.12 (Revue 4), dit 8 Std.
- **Cause :** `src/modules/zwillingRegler/kettePremium/KettePremium.jsx:292` additionne `b.stunden` sur toutes les conditions. `kettePremium/wahrheit.js:390-398` ne dédoublonne qu'à l'intérieur d'une condition. `hotfix:stunden_einmal_1215` ne couvre que `leitstand/ausnahmen.js:103`.
- **Correction :** unir les Schichten de toutes les conditions avant de sommer (même règle que `bedingungenEinmal`).
- **Effort :** S.

**B5 · Leitstand : la tuile « Sonderfälle » ne compte que les 6 premières règles** — mesuré
- **Ce que voit l'utilisateur :** « Sonderfälle mit Handlungsbedarf : X Stunden · 6 mit Handlungsbedarf ». En prod il y a aujourd'hui **22 règles ouvertes** dans `zwilling_fakten` (18 du Kompass). La tuile en montre 6 et ses heures ignorent les 16 autres.
- **Cause :** `leitstand/ausnahmen.js:54` (`max = 6`) puis `:76` (`slice`). `leitstandPremium/modell.js:30` ne passe pas de `max`. `zustandKacheln` additionne la liste déjà coupée.
- **Correction :** compter et sommer sur la liste complète, ne couper que l'affichage (« und 16 weitere »).
- **Effort :** S.

### G — GÊNANTS

**G1 · Kalender et Cockpit de l'équipe : Urlaub et Krank comptent comme « überfällig »** — mesuré
- **Ce que voit l'utilisateur :** en décembre, 8 jours de rapport en prod ont le statut Urlaub (7) ou Krank (1) sans texte. Ils sont comptés dans les Soll-Tage et dans « offene Tage / überfällig ». Les absences du module Abwesenheit ne sont pas déduites non plus.
- **Cause :** `src/modules/tagesbericht/logic.js:250-257` (`sollTage` n'exclut que le week-end, les fériés et le statut `feiertag`).
- **Correction :** exclure les statuts urlaub/krank/frei. Pour les absences du module, au minimum l'écrire sous la tuile.
- **Effort :** S (statuts), M (absences).

**G2 · Kalender : le taux compte le jour même comme dû dès 00:00** — mesuré
- **Ce que voit l'utilisateur :** ce matin (16.12, 05:00), 16 personnes affectées × 12 jours ouvrés = 192 Soll-Tage, 44 jours saisis, soit « **23 %** der Soll-Tage erfasst ». Sur les jours clos (16 × 11 = 176), cela fait **25 %**. La tuile « offene Tage » est rouge dès le matin.
- **Cause :** `tagesbericht/logic.js:256` (`d <= h`) ; rendu `digzwLage.js:56-57,67-76`, `TeamCockpit.jsx:106,291`.
- **Correction :** taux et couleur sur les jours `< heute`, avec « heute offen » à part.
- **Effort :** S. Le gold Z-TEAM-01/02 du registre est à revoir.

**G3 · Stunden de l'équipe : « 0 Std. » au lieu de « nicht gemessen », et deux écritures du même total** — mesuré
- **Ce que voit l'utilisateur :**
  - En décembre, 37 jours sur 62 seulement ont une heure, soit 279,3 Std. brutes.
  - Le Kalender dit « mindestens 279,25 Std. ». Le Team-Cockpit « Gesamtstunden » dit « 279,25 Std. », sans « mindestens ».
  - La vue Jahr et la colonne KW écrivent « 0 Std. » sur les mois et semaines futurs ou sans heure.
- **Cause :** `TeamCockpit.jsx:122,198` ; `JahrAnsicht.jsx:64` (`|| 0`) ; `kalenderZustand.js:64` ; `hotfixChiffresZwilling1215.js:42` (`null` seulement si `ohne > 0 && mit === 0`).
- **Correction :** une seule fonction pour les deux écrans ; « — » s'il n'y a aucune heure ; « mindestens » si des jours sont sans heure.
- **Effort :** S.

**G4 · Le même « Gewicht » d'un profil, deux valeurs sur la même Lage**
- **Ce que voit l'utilisateur :** Mein Regelkreis : « Gewicht im Gesamtziel: 40 % ». Leitstand › Gewicht der Profile : « 25,3 % ».
- **Cause :** `leitstand/ProfilZieleVoll.jsx:191-194` recalcule avec un autre dénominateur, une fenêtre qui va jusqu'à aujourd'hui inclus, et sans le Soll ni `verlustAngleichen`. Arrondi entier en `premium/ProfilZieleVollPremium.jsx:43`.
- **Correction :** lire `leitstandRechnen(...).gewichte[drole]` et le formater avec `anteil()`.
- **Effort :** M.

**G5 · Mein Regelkreis : « 0 Std. — nichts überfällig » en vert alors que des objectifs ne sont pas mesurés**
- **Cause :** `premium/ProfilZieleVollPremium.jsx:26` (et `leitstand/ProfilZieleVoll.jsx:119`). `offen` ne compte que les « abweichung ». L'unité y est aussi « h ».
- **Correction :** « — · nicht gemessen » si un objectif est `nicht_gemessen`, et « Std. ».
- **Effort :** S.

**G6 · La Kette compte aujourd'hui, la Lage s'arrête à hier : une Schicht de l'après-midi devient une « perte »**
- **Ce que voit l'utilisateur :** Kette « KW 50–51, bis heute » : « Engpass: Bestätigt (− x Std.) » contient les Schichten du jour encore non confirmées. La Lage dit « nur abgeschlossene Tage (bis gestern) ». La cohérence K-06 du registre ne tient que les jours sans Schicht (elle a été testée un dimanche).
- **Cause :** `kettePremium/wahrheit.js:340` (`bis: h`) et `:94` (non confirmé → « nein ») ; `leitstand/ausnahmen.js:158` (`heute−1`).
- **Correction :** aligner la Kette sur `heute−1`, ou compter le jour même comme « offen ».
- **Effort :** M.

**G7 · Regler › Glieder : des Ist de semaines différentes sous « letzte Woche »**
- **Cause :** `reglerPremium/modellVoll.js:21` (`anteileAusHistorie` saute les semaines où le maillon est null) ; libellé en `GliederPremium.jsx:52`. Avec B1, cela produit un goulot faux.
- **Correction :** une seule semaine close pour tous les maillons, et afficher la KW.
- **Effort :** M.

**G8 · Quatre définitions du « goulot » sur quatre écrans**
- **Ce qui se passe :** Ziele = plus grand Verlust ; Leitstand = sous le Soll, en Std. ; Glieder = plus grand écart en points ; Planspiel = Verlust brut. Le registre (E2) n'en couvrait que deux.
- **Correction :** une seule fonction, ou nommer la règle sous chaque chiffre.
- **Effort :** M.

**G9 · Le Soll d'une condition est « par semaine », mais on le soustrait d'heures comptées sur 28 jours** — latent (`zwilling_soll` vide en prod)
- **Ce qui se passe :** « blockiert 64 Std. (erlaubt 16 Std.) » donne un poids calculé sur 48 au lieu de 0.
- **Cause :** `leitstand/kette.js:439-447`, `lesbarHf1215.js:87` ; Soll défini en `eineSeite/SollZiele.jsx:17` ; fenêtre en `stundenKette.js:319-323`.
- **Correction :** Soll × (Vorlauf / 7), et le dire.
- **Effort :** M.

**G10 · Leitstand › maillon « Nachgewiesen » : « Ohne Hinweis 492,8 Stunden » ne vient pas de la période choisie**
- **Cause :** `leitstandPremium/ketteImLeitstand.js:207-212` (fenêtre de la Kette, deux semaines, aujourd'hui inclus) ; rendu `VertragListe.jsx:50-65` sans KW.
- **Correction :** passer la fenêtre du curseur, ou afficher la période.
- **Effort :** S.

**G11 · « Was die Arbeit blockiert » : deux fenêtres pour le même fait**
- **Ce qui se passe :** Lage « ab heute (16.12.) bis 13.01. », Kette « 17.12.–13.01.2027 ». Les heures diffèrent.
- **Cause :** `stundenKette.js:323` (`>= heute`) contre `kettePremium/wahrheit.js:337` (`heute+1`).
- **Correction :** une seule fonction de fenêtre.
- **Effort :** S.

**G12 · « Bilanz schließt den Kreis » : « Hält » en vert avec 0 Std. abgerufen**
- **Ce qui se passe :** « Hält: 0 Std. von 1.200 Std. abgerufen » en plein chantier.
- **Cause :** `q1Konzept/q1Konzept.js:312-330` (`bilanzStunden` rend 0, et non null, sans aucun Abruf).
- **Correction :** « wartet auf den ersten LN » (nicht gemessen) si `verbraucht === 0` et `zeitAnteil > 0`.
- **Effort :** S.

**G13 · « Vom Fakt zur Prognose » : « 0 Std. » écrit en dur**
- **Cause :** `q6/FaktenPrognose.jsx:32` (littéral `"0 Std."`), `q6/prognose.js:30` (`gleich: null`). Même carte : « Engpass: Bestätigt (− 24 Std.) » pour des Schichten futures pas encore confirmées, ce qui contredit `pruefen_statt_verlust`.
- **Correction :** « — · nicht gemessen », et `unterSollText`.
- **Effort :** S.

**G14 · Selbstständigkeit : « heute N ausgeführt » ne voit que le Netz** — mesuré
- **Ce que voit l'utilisateur :**
  - « 765 Aktionen im Katalog, heute 3 durch das Netz der Abläufe ausgeführt » (15.12 : 3 départs du moteur).
  - Le même jour, l'autopilote Terrain a fait **44** actions (Check-in MA et SaKra, Feierabend ; 8 ce matin à 05:00).
  - Le 14.12, l'autopilote Geld a archivé **13** semaines. Rien de tout cela n'apparaît, alors que le niveau global est 4 (« ich mache es selbst »).
- **Cause :** `netz_automatik_heute()` (SQL) ne compte que `netz_motor_aktionen` et `tagesbericht_netz_vorschlaege`. Phrase en `src/lib/hotfixChiffresRegler1215.js:76-84`.
- **Correction :** ajouter les journaux `autopilot_terrain_1214_journal`, `geld_autopilot_verlauf`, `komm_autopilot_1214_spur` et `autopilot_planung_spur`, par Bereich.
- **Effort :** M.

**G15 · Mein Zwilling (côté MA) : une source en erreur disparaît, et l'écran dit « 0 bei dir »**
- **Cause :** `zwillingMa/maWortfilter.js:39` ; `hotfixChiffresZwilling1215.js:92` ne compte que « nicht gelesen ».
- **Correction :** « mindestens N », ou « unbekannt ».
- **Effort :** S.

**G16 · Fokus : seule la tuile « Offen » dit « mind. N » quand une lecture tombe**
- **Ce qui se passe :** « Überfällig », « Heute fällig » et « Diese Woche » affichent des chiffres nets (faux 0 possible).
- **Cause :** `MeinZwillingFokus.jsx:167,199-202`.
- **Correction :** même condition sur les trois.
- **Effort :** S.
- Note : la Frist UTC des Aufträge (`meinZwillingFokus.js:7,14-23`) et la fenêtre de 60 jours (`tagesbericht_auftrag_sicht`) sont aussi fausses, mais **latentes** : `tagesbericht_auftraege` est vide en prod.

**G17 · Planspiel : la fiche d'un Bahnhof dit « Gemessen: nicht gemessen » à côté d'un Ist affiché**
- **Cause :** `planspiel1215/host/quellenLeser.js:121` (`fiche.kette: null`), `lesen/fiche.js:201`.
- **Effort :** S.

**G18 · Planspiel : « Ist 456 Std. » à côté de « Ziel 97 % », et « Bestätigt 97 % → 90 % » sans base ni KW**
- **Cause :** `planspiel.gen.js:14944-14947` (`chip`), `lesen/wasWaere.js:109`.
- **Correction :** une seule unité (le % des beauftragten Stunden), avec la KW.
- **Effort :** S.

**G19 · Vorausblick : sous « Die nächsten 4 Wochen », les tuiles ne commencent pas la même semaine ; les absences ne comptent que du lundi au vendredi et peuvent compter un jour deux fois**
- **Cause :** `lib/bedarfsprognose.js` (`von = jetzt`) contre `q2/abwesenheitPrognose.js:50` (semaine suivante) ; `:52,60` (jours 0–4, pas de dédoublonnage par personne et par jour).
- **Effort :** S.

**G20 · « Geplant » en heures brutes dans le Planungsassistent, en heures nettes dans la Kette**
- **Cause :** `q3/abdeckung.js:48-53` contre `leitstand/kette.js:115` (`net/60`). Même ambiguïté pour « Stunden » du Tagesbericht (von–bis, pause comprise : `tagesbericht/logic.js:149-154`).
- **Correction :** net partout, ou écrire « inkl. Pause ».
- **Effort :** S.

**G21 · Prévision Kraftstoff : des hypothèses muettes quand une source manque**
- **Ce qui se passe :** départ du domicile, tolérance 0, matrice de distances `{}`.
- **Cause :** `q3/vorausO2Laden.js:18-20`.
- **Correction :** « teilweise gemessen ».
- **Effort :** S.

**G22 · Statistik › Defizit : « profitabel: N » compte les chantiers sans Erlös**
- **Ce qui se passe :** 7 chantiers sans facture donnent « defizitär 0 · profitabel 7 ».
- **Cause :** `statistik/StatistikBereich.jsx:1924`.
- **Correction :** « profitabel » = Erlös > 0 et Gewinn ≥ 0 ; ajouter « unvollständig: n ».
- **Effort :** S.
- Le cas voisin « Lohn manquant » touche à la paie : il est seulement signalé ici (`StatistikBereich.jsx:1886ff`, `logic.js:1595,1799`), pas audité.

### C — COSMÉTIQUES

| # | Ce qu'on voit | Cause | Correction | Effort |
|---|---|---|---|---|
| C1 | « 100 % der Soll-Tage erfasst » à côté de « 1 Lücke » ; info-bulle « 100 % erreicht » pour 99,6 % | `digzwLage.js:7`, `MonatsMatrix.jsx:17`, `TeamKalender.jsx:320`, `JahrAnsicht.jsx:63`, `premium/kachelHf1214.jsx:92` (`Math.round`) | plancher (`Math.floor`) tant qu'il reste un écart, ou `anteil()` | S |
| C2 | La même quote colorée selon 3 barèmes (95/80, 90/70, 100/80/50) | `digzwLage.js:56`, `TeamKalender.jsx:315`, `JahrAnsicht.jsx:19-26` | un seul barème | S |
| C3 | « höchstens 7,5 h blockiert je Woche » ; `replace(".", ",")` sans séparateur de milliers | `eineSeite/SollZiele.jsx:17` | « Std. », `NF` | S |
| C4 | Verlauf du Regler : un Soll en Fälle affiché « X Stunden » | `reglerPremium/modell.js:272-273` | l'unité stockée | S |
| C5 | « SI: 5 × 2 × 7,833333333333333 h × 40,00 € » | `lib/zwilling/machbarkeit.js:772` | 2 décimales, virgule, « Std. » | S |
| C6 | « Vier Wochen nachgespielt (2026-11-18 bis 2026-12-16) » | `planspiel1215/lesen/wasWaere.js:217` | « 18.11.–16.12. » | S |
| C7 | Le Planspiel prend « heute » à l'heure de l'appareil | `planspiel1215/host/appDaten.jsx:26` | Europe/Berlin | S |
| C8 | Kennzahlen : « 2.5 Tage », « Mittel 3.7 » (point décimal) | `kennzahlenSchirm/KennzahlenSchirm.jsx:11` | `toLocaleString("de-DE")` | S |
| C9 | « Soll seit 8 Wochen nie erreicht » écrit en dur (la règle va jusqu'à 12) | `GliederPremium.jsx:57` contre `leitstand/kette.js:384` | afficher `wochen` | S |
| C10 | Curseur Q6, semaines −2 à −12 : la tuile Bedingungen parle du futur | `leitstandPremium/modell.js:27` | tester `fenster.bis < heute` | S |
| C11 | « seit gestern » pour un cas créé entre 00:00 et 02:00 | `q6/alter.js:2,10`, `leitstand/ausnahmen.js:138` (`slice(0,10)` en UTC) | `berlinTag` | S |
| C12 | Cockpit métier : `anzahl: 0` compte pour 1 | `cockpitMetier/logik.js:82` | 1 seulement si absent | S |
| C13 | Un jour « - » ou « ** » compte comme saisi pour l'équipe, mais offen dans Mein Tagesbericht | serveur `erledigt is not null` contre `istLeer` côté client | même règle | S |
| C14 | `plan_wochen` contient une ligne effacée datée **lundi 28.08.2056** | donnée (réparation de date) | la purger ; vérifier qu'aucune lecture n'ignore `deleted_at` | S |

---

## 2. Mesure en prod : 30 chiffres clés recalculés depuis les tables

Lecture du 16.12.2026 vers 05:00 Berlin. Toutes les lectures sont agrégées. « Écran » = ce que le code calcule ou affiche avec ces données.

| # | Chiffre | Table → recalcul | Valeur en prod | Écran | Verdict |
|---|---|---|---|---|---|
| 1 | Beauftragt KW 49 | `zwilling_kette_woche` g1 | 648 Std. | 648 | = |
| 2 | Geplant KW 49 | g2 | 628 | 628 | = |
| 3 | Bestätigt KW 49 | g3 | 599 | 599 | = |
| 4 | Durchgeführt KW 49 | g4 ; `state:ist` KW 49 = **0 ligne**, `state:durchfuehrung` 0, `state:anwesen` 2 | réel : non saisi | **0 Std.** | ✗ B1 |
| 5 | Nachgewiesen KW 49 | g5 | non saisi | **0** | ✗ B1 |
| 6 | Freigegeben KW 49 | g6 | non saisi | **0** | ✗ B1 |
| 7 | Bilanz KW 49 | g7 | null | nicht gemessen | = |
| 8 | Beauftragt KW 50 | g1 | 404 | 404 | = |
| 9 | Bestätigt KW 50 | g3 | 365,8 | 365,8 | = |
| 10 | Durchgeführt KW 50 | g4 ; `state:ist` KW 50 = **1 ligne** | réel : non saisi | **0** | ✗ B1 |
| 11 | Date d'écriture KW 50 | `geschrieben_am` | lun. 14.12, 00:00:38 Berlin | — | gelée avant toute saisie (B1) |
| 12 | Tempo Dezember | `q5t7/tempo.js` sur les lignes 1–10 | non mesurable | **0 %** | ✗ B1 |
| 13 | Semaines vivantes du plan (26.10 → 14.12) | `plan_wochen` `deleted_at is null` | 8, une par lundi | 8 | = (aucun doublon) |
| 14 | Ligne fantôme | `plan_wochen` | 1 effacée, 2056-08-28 | — | C14 |
| 15 | Aktionen im Katalog | `zwilling_katalog` art = aktion | 765 (727 vorschlag + 38 inhaberin) | 765 | = |
| 16 | Einträge im Katalog | `zwilling_katalog` | 1.535 | — | — |
| 17 | Stufe global / Projekte | `zwilling_selbststaendigkeit` | 4 / 2 (14.12) | 4 / 2 | = |
| 18 | Netz heute (15.12) | `netz_motor_aktionen` départs du moteur | 3 | 3 | = (périmètre Netz) |
| 19 | Autopilot Terrain (15.12) | `autopilot_terrain_1214_journal` | 44 | **non montré** | ✗ G14 |
| 20 | Autopilot Geld (14.12) | `geld_autopilot_verlauf` | 13 | **non montré** | ✗ G14 |
| 21 | Fakten offen | `zwilling_fakten` offen | 443 | 443 (tous visibles) | = |
| 22 | dont en retard | `frist <` jour de Berlin | 332 (75 %) ; UTC = Berlin à 05:00 | 332 | = (état des données) |
| 23 | dont dus aujourd'hui | `frist =` jour de Berlin | 33 | 33 | = |
| 24 | Règles ouvertes (Sonderfälle) | `count(distinct regel)` | **22** | **6** | ✗ B5 |
| 25 | Personnes affectées (décembre) | `tagesbericht_zuordnungen` | 16 | 16 | = |
| 26 | Soll-Tage 01.–16.12. | 16 × 12 jours ouvrés | 192 (176 jours clos) | 192 | ✗ G2 (le jour même compte) |
| 27 | Jours saisis | `tagesbericht_tage` ⨝ `eintraege.erledigt` | 44 → 23 % (25 % sur jours clos) | 23 % | ✗ G2 |
| 28 | Jours Urlaub/Krank comptés comme dus | `status in (urlaub, krank)` | 8 | comptés « offen » | ✗ G1 |
| 29 | Stunden décembre | `tagesbericht_tage` von–bis | 279,3 Std. brutes sur 37 jours sur 62 | Kalender « mindestens 279,25 » · Cockpit « 279,25 » | ✗ G3 (deux écritures) |
| 30 | Aufträge du Fokus | `tagesbericht_auftraege` | 0 ligne | 0 | = (G16 latent) |

En plus : `zwilling_soll` est vide (aucun Soll posé par la Leitung), donc G9, C3 et C4 sont latents. `zwilling_autonomie` et `zwilling_autonomie_messung` sont vides. `zwilling_fakt_stunden` a 77 faits, 1.640,6 Std. et 194 Schichten, sans id de Schicht : on ne peut pas les sommer sans double comptage, et aucun écran ne le fait aujourd'hui.

Bilan : 30 chiffres recalculés : **15 identiques** à l'écran, **12 faux ou incomplets** (B1 ×5, B5, G1, G2 ×2, G3, G14 ×2), 3 de contexte (lignes 11, 14, 16).

---

## 3. TOP 10 pour la Chefin

1. **L'historique de la semaine dit « 0 heure durchgeführt » pour les deux dernières semaines.** C'est faux : rien n'était encore saisi. Le jumeau a figé ces semaines lundi à minuit. Du coup, le mois de décembre affiche 0 %, et le Regler et le Planspiel partent de ce zéro. *(B1)*
2. **Le Planspiel, qui part cette nuit, ne compte pas les heures comme le Leitstand.** Il affiche 456 Std. là où le Leitstand dit 280 Std. faites et 176 encore à vérifier, et il ne désigne pas le même goulot. À corriger avant de l'allumer. *(B2)*
3. **Le Planspiel compte deux fois une partie des actions** dans la phrase « was von allein läuft ». Le Regler, lui, est juste. *(B3)*
4. **Le Leitstand ne montre que 6 cas particuliers sur 22** et n'additionne que leurs heures. Les 16 autres sont invisibles. *(B5)*
5. **Une équipe dont la Schicht est bloquée par deux choses à la fois** (logement et matériel) apparaît « 16 Std. blockiert » dans la Kette, au lieu de 8. *(B4)*
6. **Le calendrier de l'équipe compte les jours de congé et de maladie comme des rapports en retard** (8 jours en décembre), **et compte le jour même comme dû dès minuit.** Le taux réel est de 25 %, l'écran dit 23 %. *(G1, G2)*
7. **Le même total d'heures de l'équipe s'écrit de deux façons.** L'un dit « mindestens 279 Std. », l'autre « 279 Std. » ; ailleurs, « 0 Std. » s'affiche là où rien n'a été mesuré. *(G3)*
8. **Le compteur « heute ausgeführt » de la Selbstständigkeit ne voit que le Netz.** Hier : 3 actions affichées, alors que l'autopilote du terrain en a fait 44. *(G14)*
9. **Le « poids » d'un profil et le « goulot » changent selon l'écran.** Il y a quatre façons de choisir le goulot, et deux valeurs du poids (par exemple 40 % et 25,3 %) sur la même page. *(G4, G7, G8)*
10. **Plusieurs cartes affichent un 0 ou un « en ordre » vert sans mesure** : « 0 Std. — nichts überfällig », « Hält » avec 0 heure appelée, « 0 Std. » en dur dans la prévision. Il faudrait dire « pas encore mesuré ». *(G5, G12, G13)*

Ordre conseillé : B2 + B3 avant d'allumer le Planspiel (S/M) ; B1 (M, avec le nettoyage de KW 49–50) ; B5, B4, G1, G2, G3 (tous S) ; puis le reste.
