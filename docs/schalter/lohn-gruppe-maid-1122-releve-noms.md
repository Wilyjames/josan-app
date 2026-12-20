# Relevé des lectures PAR NOM restantes dans les chemins de paie (M3.w13, 22.11.2026)

Lecture seule. Aucun code modifié. Base : `m3/w9-lohn-gruppe-maid-reste-1122` @a5b6a24331.
Périmètre : `src/modules/lohn/**`, `src/lib/lohn*.js`, `src/modules/abwesenheit/**`, `src/modules/zeitbefund/**`, exports DATEV/CSV/PDF. Bancs ignorés.
Motifs cherchés : `gleicherName(`, `maByName(`, `lohnStamm(sd, name)`, `namensSchluessel(`, `.name ===`, cartes/Map par nom, `lohnMaId(sd, name)`, `austrittsDatum(sd, name)`.

Légende :
- **Porte** : `GM` = couvert par `lohn:gruppe_maid_1122` (sous AN) ; `A22` = `ma:homonym_kein_namensrueckfall` ; `autre` = un autre interrupteur qui lit le maId d'abord (nommé) ; `maId d'abord` = le code lit déjà le maId, le nom ne sert qu'aux orphelins ; `—` = rien.
- **Risque** si deux fiches portent le même nom : **ARGENT** (montant versé ou déclaré faux), **AFFICHAGE** (écran, document, contrôle faux, sans montant), **SANS EFFET**.
- `A22` ne couvre AUCUNE ligne de ce relevé : il ne touche que les clés de semaine `state:conf` / `state:conf2` (`bestaetigung/repository.js`), hors chemins de paie.

## 1. Les 10 lectures les plus risquées (argent faux d'abord)

| # | Fichier:ligne | Ce qui est lu par nom | Porte | Risque |
|---|---|---|---|---|
| 1 | `src/modules/lohn/logic.js:757-819` (`abzuegeJeMitarbeiter`, `zu()` → `out.set(n, …)`) puis `logic.js:936-1003` (`mitAbzuegen`, `jeSchluessel` par `namensSchluessel(n)`, `abzugFuer`) | Les retenues du mois (Vorschuss, Kraftstoff, Fuhrpark) sont SOMMÉES par nom ; `nachId` ne garde que `id → nom`. `mitAbzuegen` les pose sur la PREMIÈRE ligne atteinte (`verbraucht`). Appelé par LohnBereich:509 et `dokumentation/repository.js:735`. | — (même sous AN : deux lignes, une seule somme) | **ARGENT** : l'Auszahlung d'un homonyme porte les retenues des deux, l'autre aucune. |
| 2 | `src/modules/lohn/doppelzeile.js:27` (`doppelzeilenVon`) | Clé « Zweitzeile » = `namensSchluessel(e.name) + "|" + Kasten (weekTag_bi_d)`. Calculée AVANT le résolveur `G`. | — (interrupteur doppelzeile seulement) | **ARGENT** : deux homonymes dans la même case du même jour → le second est pris pour une double saisie et n'est PAS payé. |
| 3 | `src/modules/lohn/logic.js:1774,1781` (`lohnSonderfallKey` / `lohnSonderfall`), `sonderfall.js:79,122` | Le Sonderfall (jour exclu de la Mindestlohn-Aufstockung) est rangé par `<nom>|<jour>`, lu par `mindestJeTag` avec `A.name`. | — | **ARGENT** : un Sonderfall posé pour l'un s'applique à l'autre (perte de la Mindestlohn-Aufstockung de ce jour). |
| 4 | `src/modules/lohn/logic.js:1177-1180,1250` (`csvMonatKern`, `stkl(A.name)` → `lohnStamm(sd, name)`) ; appelé par `csvMonat` (LohnBereich:868) | La Steuerklasse de la colonne CSV Lohn-Monat. | — (le pendant `App.jsx` est remplacé, PAS celui-ci) | **ARGENT** (fichier remis au comptable) : la Steuerklasse du premier homonyme sur la ligne de l'autre. |
| 5 | `src/modules/lohn/abzugVerfuegbar.js:41,46,55` (`abzugVerfuegbar`, LohnabzuegeTab) | Le plafond de retenue : la ligne de paie trouvée par `gleicherName(x.name, name)` (la première), les Vorschüsse par nom, Kraftstoff par `maName` (ou maId seulement si `alles`). | — | **ARGENT** (garde) : plafond faux → retenue acceptée au-delà du brut de cet homonyme, ou refusée à tort. |
| 6 | `src/modules/lohn/sonderfallNamen.js:25-58`, `src/modules/zeitbefund/namenUmhaengen.js:25` | Renommage d'une fiche : déplace les Sonderfälle / Zeitbefunde dont le NOM vaut l'ancien nom. | — | **ARGENT** : renommer l'un emporte les Sonderfälle et Zeitbefunde de l'autre homonyme. |
| 7 | `src/modules/lohn/components/NachweisTab.jsx:46` (`maByName(sd, name)`), `nachweis.js:256,278` (`nachweisMonat`), NachweisTab:127 (`azkVormonatAuto`), :241 (`azkJournalFuer` → `nachweis.js:943 nurVon`, :1004), `nachweis.js:845` (`nachweisAufteilung`), `:1142` (`einsatzTageVon`), `monatsgrenze.js:35` | Stundennachweis écran + PDF (et Sammel-PDF) : fiche par nom (la première), Einsätze et AZK du nom. | — à l'écran (le versement AZK par `azkAuszahlungMonat` est `GM`, T3) | **AFFICHAGE** (document remis au Mitarbeiter) : le second homonyme n'a pas de Nachweis à lui ; le premier montre les heures et le solde AZK des deux. |
| 8 | `src/modules/lohn/logic.js:547,581` (`maVerlauf`), `:689` (`maMonatDetail`), et `csvVerlauf` ; LohnBereich `:1512,1529` (Vorschuss / Kraftstoff du Verlauf), `:1564,1655,1771` (`maByName`), `:1599` (`istFreiMonat` → `lohnMaId(sd, name)`) | Verlauf du Mitarbeiter et son export CSV : Einsätze `gleicherName`, taux `lohnStamm(sd, name)`. | — (Réserve du doc principal pour `istFreiMonat`) | **AFFICHAGE / export** : Verlauf et CSV Verlauf fusionnés, au taux du premier ; Freigabe affichée celle du premier. |
| 9 | `src/modules/lohn/abwesenheitHinweise.js:47,68` (`krankKetten`), `:92` (`urlaubKuerzungUnbezahlt`) ; `components/AbwesenheitHinweise.jsx:29` | Chaînes de maladie (fin des 6 semaines d'Entgeltfortzahlung) et réduction du congé pour Urlaub non payé, par nom. | — | **AFFICHAGE** (indication qui guide la paie) : fin d'EFZ et réduction de congé calculées sur les Anträge des deux. |
| 10 | `src/modules/zeitbefund/adapter.js:443-448` (`antragFuerTag`) via `leser.js:189` (`abwesenheitAmTag`) ; `zeiterfassung.js:729` (`abwesenheitPerson`, premier `gleicherName`), `:691` (`fuerNachweis`) ; `adapter.js:343,357` (`gesehen` par `tag|nom` dans `zeitbefundAus`) | L'absence d'un jour sans Schicht (bandeau, clôture), la personne d'une saisie d'absence, le regroupement Zeiterfassung → Nachweis. | — | **AFFICHAGE** : l'un apparaît absent le jour d'absence de l'autre ; une absence saisie est rattachée au premier homonyme ; une absence masquée parce que l'autre travaille ce jour. |

## 2. Relevé complet

### 2.1 Calcul de la paie (`lohn/logic.js`, `lib/lohn.js`)
| Fichier:ligne | Lecture | Porte | Risque |
|---|---|---|---|
| `lib/lohn.js:856` (`lohnVoll`, `lohnStamm(sd, e.name)`) | taux, contrat de l'Einsatz | `GM` (reçoit `g.sd`, la vue de la fiche) ; AUS = le défaut d'origine | ARGENT sous AUS, couvert sous AN |
| `lohn/logic.js:235` (`lohnEinsatz`, `zuschlaegeErlaubt(lohnStamm(sd, e.name))`) | droit aux Zuschläge | `GM` (`g.sd`, logic.js:344) | idem |
| `lohn/logic.js:320,352,353,388,394,397,414,419` (`berechneLohnMonat`) | clé de ligne, VMA, Doppelzeilen, catégories | `GM` | couvert |
| `lohn/logic.js:461` (`azkAuszahlungJeMa` relu) | carte AZK | `GM` (T3) | couvert |
| `lohn/logic.js:467` (`mindestJeTag`, `sd: aSicht.get(A)`) → `logic.js:1805` / `mindestGrund.js:42` (`mindestIstMinijob(sd, name)`) | plancher Minijob | `GM` (vue de la fiche) | couvert |
| `lohn/logic.js:757-819`, `936-1047` (`abzuegeJeMitarbeiter`, `mitAbzuegen`) | retenues | — | **ARGENT** (#1) |
| `lohn/logic.js:1165` (`abgerechnetWort`) | « déjà abgerechnet » | maId d'abord | SANS EFFET si la carte porte le maId ; sinon AFFICHAGE |
| `lohn/logic.js:1178` (`csvMonatKern` / `stkl`) | Steuerklasse CSV | — | **ARGENT** (#4) |
| `lohn/logic.js:1484` (`lohnFreigabeId`) | id de Freigabe | `GM` via `lohnZeileFreigabeId` (LohnBereich) ; appels directs restants : AFFICHAGE | couvert pour les lignes |
| `lohn/logic.js:1538` (`datevZeilen`, `lohnStammZeile`) | Personalnummer, Steuerklasse DATEV | `GM` | couvert |
| `lohn/logic.js:1774,1781` (Sonderfall) | jour exclu du Mindestlohn | — | **ARGENT** (#3) |
| `lohn/logic.js:1866,1889` (`lohnkostenJeBaustelle`, statistik/lohnkosten) | coût par chantier, taux `lohnStamm(sd, name)` | — | AFFICHAGE (controlling) |
| `lohn/logic.js:1929-1939` (`mindestAusGeld`, statistik/firmenkosten) | Mindest-Aufstockung par `mois|nom`, `jeName[A.name]` | — | AFFICHAGE (controlling) |
| `lohn/logic.js:1977` (`fremdeBestaetigungenJeWoche`) | confirmations de semaine | — | AFFICHAGE |
| `lohn/logic.js:2010` (`konstatOffenJeName`), LohnBereich `:804,1227` | compteur Konstat | — (Réserve) | AFFICHAGE |
| `lohn/logic.js:547,581,689` (`maVerlauf`, `maMonatDetail`) | Verlauf | — | AFFICHAGE / export (#8) |
| `lib/lohn.js:609,611` (`lohnartFuerZuschlagName`) | nom de ZUSCHLAG, pas de personne | — | SANS EFFET |
| `lib/lohn.js:1099,1120` (`maByName`, `lohnStamm`) | définitions | — | (source des autres lignes) |
| `lib/lohnsaetze.js:1016` | carte par `m.id` ; le nom sert à un contrôle de forme | maId d'abord | SANS EFFET |

### 2.2 Catégories, AZK, Ausgleich, Nachweis
| Fichier:ligne | Lecture | Porte | Risque |
|---|---|---|---|
| `nachweis.js:1154-1176` (`kategorienAusDaten`) | Anträge, jours travaillés | `GM` (w9) | couvert |
| `nachweis.js:1178` → `urlaubsentgelt.js:64` (`urlaubStundensatz`) | moyenne 13 semaines de l'Urlaubsentgelt | `GM` (Einsätze déjà filtrés par `kategorienQuellenJeFiche`) ; AUS : nom | ARGENT sous AUS (si `urlaubsentgelt13Wochen`), couvert sous AN |
| `nachweis.js:1270` (`kategorienVerlauf`) | Anträge du Verlauf | — | AFFICHAGE |
| `nachweis.js:256,278,845,916,943,1004,1142` | Nachweis, AZK (journal, départ, Aufteilung, jours) | `GM` quand appelés par `azkAuszahlungMonat` (Einsätze et `sd` de la fiche) ; — depuis NachweisTab | AFFICHAGE (#7) |
| `azkAuszahlungMonat.js:73,103,105,171,220` | carte AZK | `GM` (T3) | couvert |
| `lohnMonatQuelle.js:77` (`kategorienJeMaBauer`) | catégories | `GM` (T3) | couvert |
| `lohnAusgleich.js:124` | repli par nom après le maId | `GM` (T3, maId d'abord) | couvert |
| `lohnMonatRezept.js:74,75,91,102` | « recette » du mois d'un Mitarbeiter | — | AFFICHAGE |
| `vertragVerlaufNachtrag.js:38` | événements de contrat par nom | — | AFFICHAGE (historique de contrat) ; ARGENT si le Nachtrag est rejoué dans `sd` |
| `bueroKalender.js:147` (`antragTage`) | Anträge Büro | — (`bueroKategorienJeMa` passe par `antragDerFiche`, `GM`) | AFFICHAGE (calendrier) |
| `nachweisVorlage.js:92,184` | nom de ZEILE, pas de personne | — | SANS EFFET |

### 2.3 LohnBereich, contrôles, Freigabe
| Fichier:ligne | Lecture | Porte | Risque |
|---|---|---|---|
| `LohnBereich.jsx:756` (`maIdVon` → `lohnZeileFreigabeId`) | Freigabe, Sperre, exports | `GM` (w9) | couvert |
| `LohnBereich.jsx:683` (`r.maId || lohnMaId(sd, r.name)`) | ids de la sélection | maId d'abord | SANS EFFET (ligne avec maId) |
| `LohnBereich.jsx:1228` (`austrittsDatum(sd, A.name)`), `:1318,1394,1405` (`data-id={lohnMaId(sd, A.name)}`) | date de départ affichée, ancres | — (Réserve) | AFFICHAGE |
| `LohnBereich.jsx:1512,1529,1564,1599,1655,1771` | Verlauf | — (Réserve pour 1599) | AFFICHAGE (#8) |
| LohnBereich, `datevPnrPruefliste(auswahl.rows.map(A => A.name))` | garde Personalnummer à l'export DATEV | — (Réserve) | AFFICHAGE (garde : question posée pour le mauvais homonyme ; le fichier DATEV lui-même suit `datevZeilen`, `GM`) |
| `pruefassistent.js:83,96` (`lohnZeilenAus`), `PruefassistentPanel.jsx:291` | Vorschüsse / Kraftstoff du contrôle : `gleicherName(…) || maId` | — | AFFICHAGE (contrôle) : les retenues des deux sur chaque ligne |
| `abzugVerfuegbar.js:41,46,55` | plafond de retenue | — | **ARGENT** (#5) |
| `repository.js:320` (`lohnZeilenVon`) | lignes d'une Freigabe | maId d'abord (le nom pour les orphelines seulement) | SANS EFFET |
| `lohnSperrenBaustelle.js:33` | fiche de l'Einsatz | maId d'abord | SANS EFFET |
| `klaerung.js:493,782` (`offeneFaelleFuerPerson`) | cas de clarification | — | AFFICHAGE |
| `datevPnrUebernahme.js:42` (`namensRang`) | import des Personalnummern | garde « mehrdeutig » | SANS EFFET (deux homonymes = ambigu, pas d'attribution) |

### 2.4 Abwesenheit
| Fichier:ligne | Lecture | Porte | Risque |
|---|---|---|---|
| `abwesenheit/wirkung.js:41` | fiche de l'Antrag | maId d'abord | SANS EFFET |
| `abwesenheit/vorschussTag.js:13,19` | Vorschuss du même jour | maId d'abord | SANS EFFET |
| `abwesenheit/logic.js:684-697` (`abwesenheitUeberschneidung`) | chevauchement d'Anträge | `autre` : `zeit:zf_mineurs` (maId) ; AUS : nom | AFFICHAGE (refus à tort) sous AUS |
| `abwesenheit/logic.js:179` (`abwesenheitenFiltern`) | filtre de liste par nom | — | AFFICHAGE |
| `abwesenheit/repository.js:233-237` (`zurueckziehen`) | qui peut retirer l'Antrag | — | ARGENT possible : un homonyme passe la garde `fremd` et peut retirer l'Urlaub/Krank de l'autre (s'il en connaît l'id) |
| `abwesenheit/arbeitStattUrlaub.js:50` (`urlaubArbeitKonflikte`) | conflit Urlaub / travail | — | AFFICHAGE |
| `lohn/abwesenheitHinweise.js:47,68,92` | EFZ, réduction de congé | — | AFFICHAGE (#9) |

### 2.5 Zeitbefund
| Fichier:ligne | Lecture | Porte | Risque |
|---|---|---|---|
| `zeitbefund/adapter.js:596` (`istGehoertZu`), `:629` (`anwesenGehoertZu`) | relevé Ist / Anwesen d'une cellule | `autre` : `zeitbefund:ist_folgt_person`, `zeitbefund:anwesen_folgt_person_1121` (maId d'abord) | SANS EFFET si les deux portent le maId |
| `zeitbefund/adapter.js:612-615` (`zusatzOhneSid`) | ligne du sidecar par jour + nom + case | garde « unique » | SANS EFFET (deux homonymes dans la case → aucune) |
| `zeitbefund/adapter.js:426-430` (`antraegeMaTeil`) | Anträge du Mitarbeiter | maId d'abord | SANS EFFET |
| `zeitbefund/adapter.js:343,357,445-448`, `zeiterfassung.js:691,729` | absences, regroupement | — | AFFICHAGE (#10) |
| `zeitbefund/zeiterfassung.js:272` (`tagKey`) | `maId || nom` | maId d'abord | SANS EFFET |
| `zeitbefund/zeiterfassung.js:202-229,315-321`, `logic.js:189` | noms de CHANTIER / d'équipe ; filtre de recherche | — | SANS EFFET (pas une identité de personne) / AFFICHAGE (filtre) |
| `zeitbefund/maRecht.js:59` | droit d'écrire | maId d'abord | SANS EFFET (le nom seulement sans maId) |
| `zeitbefund/zbMaId.js:35`, `istOhnePerson.js:48-51` | contrôle de cohérence ; proposition | — | SANS EFFET |
| `zeitbefund/namenUmhaengen.js:25` | renommage | — | **ARGENT** (#6) |

## 3. Ce que dit le relevé
- Sous AN, le cœur du calcul (ligne, taux, contrat, catégories, AZK versé, Ausgleich, DATEV) suit la fiche.
- Ce qui reste et touche l'argent : **les retenues** (#1, #5), **la Doppelzeile** (#2), **les Sonderfälle** (#3, #6), **la Steuerklasse du CSV Lohn-Monat** (#4). Aucune de ces lectures n'est couverte par `lohn:gruppe_maid_1122` ni par `ma:homonym_kein_namensrueckfall`.
- Le reste est de l'affichage, dont un document remis au Mitarbeiter (Stundennachweis, #7).
