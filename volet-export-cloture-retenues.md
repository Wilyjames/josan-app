# Volet « export-cloture-retenues » — audit prod a1f95e4a4 (worktree /home/user/audit-t22)

**ALERTE : un fichier DATEV sort un montant faux.** Le DATEV de l'écran LOHN-GRUNDLAGE omet des Lohnarten que son propre Brutto contient.

Bancs : `/home/user/audit-t22/src/modules/lohn/__tests__/audit/` (lancés un par un, `npx vitest run <fichier>`).

| id | gravité | fichier:ligne | scénario concret (qui, quoi, résultat faux) | banc |
|---|---|---|---|---|
| ECR-1 | **Bloquant** (paie fausse au Steuerberater) | src/legacy/App.jsx:16523-16570 (`LohnMonatView#datev`, view `lohnmonat`) | La Lohnbuchhaltung clique « DATEV » sur l'écran LOHN-GRUNDLAGE. Le fichier `Josan_DATEV_Lohn-Grundlage_<mois>.csv` écrit seulement 1000, 1001-1004 et les Zuschläge. Il n'écrit ni 1006 (Aufstockung 8 h), ni 1005 (VMA versé), ni 1007/1008/1009 (AZK-Geld ; 1008 = Aufbau payé le mois suivant, c'est le **réglage par défaut** `LN_FELD_STANDARD.azkImKontoAb:"aus"`), ni 1012/1013 (Ausgleich). Or la colonne Brutto du même écran (`v.brutto`, berechneLohnMonat avec `azkAuszahlungFuer`) contient ces montants. Mesuré : Brutto 160,00 € pour 80,00 € de lignes dans le fichier. Aucune sentinelle `meldeLohnDivergenz` sur cette porte. | `audit-lohn-datev-grundlage-unvollstaendig.test.js` **ROUGE** (2/2 : 4 familles absentes ; 80 ≠ 160) |
| ECR-2 | **Majeur** (coût faux, règle « Σ coûts Baustelle = Σ paies ») | src/lib/geld.js:488 + src/modules/statistik/logic.js:643-790, appelé par statistik/firmenkosten.js:179 et StatistikBereich.jsx:266 | Une Schicht du mois n'est **pas bestätigt** (rouge). La paie la met à 0 € (`nurBestaetigt` vaut true par défaut, `zaehltMit` avec `statusMap`, logic.js:197). La Statistik et le GF-Cockpit, eux, prennent `geld.all` et `lohnVoll` sans Bestätigung : la Schicht compte à 100 % dans les Lohnkosten du chantier. Mesuré : paie 150,00 €, projection `lohnkostenJeBaustelle` 150,00 €, Statistik 300,00 €. La marge du chantier est donc sous-évaluée. | `audit-lohn-statistik-unbestaetigt.test.js` **ROUGE** (300 ≠ 150 ; témoin paie vert) |
| ECR-3 | **Majeur** (contrôle de paie contourné) | src/modules/lohn/repository.js:595-605 (`freigeben`), :166 (`istFreigegeben`) ; logic.js:1466 (`freigabeAuswahl`) | Le Lohn-Manager libère Max à 150,00 €. Le Mitarbeiter reçoit la cloche « Lohn freigegeben ». Ensuite, avant le Monatsabschluss, une 2e Schicht du mois est comptée (Ist rattrapé, Bestätigung tardive). Le DATEV sort 300,00 € comme « freigegeben », sans aucune mention. La Freigabe ne garde ni Brutto ni empreinte, et `abweichungFreigeben` ne compare qu'au Monatsabschluss. | `audit-lohn-freigabe-ohne-betrag.test.js` **ROUGE** (300 au lieu de 150, rien signalé) |
| ECR-4 | Mineur (latent : il faut un réglage prévu par l'app) | src/modules/statistik/firmenkosten.js:72 → lohn/logic.js:1890-1905 (`mindestAusGeld` appelle `mindestJeTag` sans `sd`) | La maison règle `sd.mindestAusAb` (champ de LN_KONFORMITAET_FELDER, par exemple « aus » pour garder le plancher 8 h). La paie verse alors l'Aufstockung 1006 (80,00 €). La Statistik retombe sur le Standard 01.09.2026 et compte 0 €. Avec les réglages par défaut, les deux chiffres concordent. | `audit-lohn-statistik-mindest-ohne-sd.test.js` **ROUGE** (0 ≠ 80) |
| ECR-5 | Mineur | src/modules/notifications/logic.js:70, :127-136 | Wortlaut l.50 : « reçues seulement par le profil Lohn ». Les cloches `dispo:lohn` (kraftstoff_lohnabzug, lohn_klaerung, Monatsabschluss…) arrivent bien au profil `lohn` seul, plus **master** (`SIEHT_ALLE_DISPO`, n°59 « l'Admin voit tout »). Le Monatsabschluss sonne aussi chez `dispo:chefin` (abschluss/repository.js:273,379 ; buero.js:815,866). Le Vorschuss-Antrag sonne chez verwaltung, lohn, teamleiter et chefin (App.jsx:19745), **sans montant** dans le texte. Personne d'autre ne reçoit de montant. | recette (lecture) |

## Confirmé correct (témoins / lecture)

- **DATEV du module (LohnBereich → `csvDatev`/`datevZeilen`, logic.js:1497-1640)** :
  - Les Lohnarten sont fixes : 1000, 1001-1004, 1005, 1006, 1007-1009, 1012-1014, 2000 (négatif), 2001.
  - Chaque Zuschlag a sa Lohnart, lue dans la règle (`lohnartFuerRegel`, lib/lohn.js:510 ; défaut 8100-8103 posé par identité, gelé par `mitFestenLohnarten`). Wortlaut n°159 tenu.
  - Somme des lignes brutes = Brutto de l'écran.
  - CSV : « ; », virgule décimale, CRLF, BOM UTF-8 (LohnBereich.jsx:182), champs neutralisés (`csvText`).
  - PNR manquante, invalide ou en double : **aucun fichier ne sort** (`datevPnrPruefliste`/`datevPnrVerweigern`). Aucune ligne n'est perdue en silence.
  - Témoin : `temoin-audit-lohn-datev-gleich-schirm.test.js` **VERT** (2/2).
- **Kraftstoff-Differenz → Lohnabzug (Wortlaut 24)** : proposition → `dispo:lohn` ; confirmation plafonnée à la dette, écrit une bewegung `lohnabzug` qui remet le compte à 0, garde qui et quand, mois clos refusé (`monatsTor`). Seul le statut `bestaetigt` entre dans la ligne 2000 (`abzuegeJeMitarbeiter`, logic.js:741). Un storno écrit une contre-écriture.
- **Vorschuss** : déduit seulement par `vorschussAbziehen` (droit `lohn_abzuege`, mois clos refusé), sur la ligne 2000 du mois de la coupe.
- **Clôture** :
  - Zeitbefund et Durchführung après Monatsabschluss : refusés ou rangés en Nachtrag (zeitbefund/repository.js:803/923/990 ; durchfuehrung/abschluss.js:141-157).
  - Absences : la décision Krank/Urlaub sur un mois clos demande un motif (`abwesenheitMonatsWache`, App.jsx:13408). Le changement est **voulu** et modifie le Brutto du mois clos.
  - L'export le dit : `abweichungFreigeben` (dialogue), puis colonnes Abschluss-Brutto/Abweichung (`VERMERK_SPALTEN`).
  - Pas de constat ici, hors ECR-3 (la Freigabe, elle, ne voit rien).
- **Unterkunft** : aucune exigence de retenue sur salaire dans le Wortlaut. Les coûts remontent en Statistik (sammler).

## Non lu / non vérifié

- Le rendu visuel de nachweisPdf.js contre `docs/vorlagen/Vorlage_Nachweis_leer.pdf`. nachweisVorlage.js est structuré sur le gabarit, mais je n'ai pas comparé les pixels.
- bueroNachweisExcel.js et `bueroCsvDatev` (somme du Büro).
- datevPnrUebernahme.js, dont j'ai seulement lu la garde.
- pruefassistent.js et klaerung.js, lus à la marge.
- Hypothèse non prouvée : la Statistik lit `ist` et non la carte des Zeitbefunde (`befund`) que lit la paie (StatistikBereich.jsx:2048, « befund nur für das AZK-Geld »). Si les deux magasins divergent, le coût Lohn du chantier diverge aussi. Pas de banc.
- Sammel-PDF (`monatsende.js#sammelNachweise`) : il ne parcourt que `sd.mitarbeiter`, donc pas les partis. Pas de banc.
