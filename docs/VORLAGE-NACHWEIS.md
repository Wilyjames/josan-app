# Le Vorlage-Nachweis, décodé cellule par cellule

> Source : `docs/vorlagen/Vorlage_Nachweis_leer.pdf` — le template VIDE remis par
> le propriétaire le 04.08.2026. « voici le template leer que l applicaton doit pouvoir
> calculer et remplir pour chaque mitarbeiter..donc le system doit comprendre en
> profondeur comment remplir le template ».
>
> Titre officiel du document : **« Josan GmbH — Stundenzettel · Zusammenstellung »**.
> Un exemplaire par Mitarbeiter et par mois. L'app le génère rempli des valeurs
> PROPRES à chacun — jamais un chiffre recopié d'un autre.

## 1. L'en-tête

| Champ | Rempli avec |
|---|---|
| `Mitarbeiter:` | le nom complet du MA |
| `Monat:` / `Jahr:` | le mois généré (les douze mois Januar…Dezember servent de sélecteur) |
| `Stand - Arbeitsvertrag` | les heures du CONTRAT (Vertragsart du Bloc 2.2 : geringfügig 36/40 h, Teilzeit 80/100 h, Werkstudent 80 h, Vollzeit 168 h) |

À droite, le résumé en trois lignes, en **heures** :
`Grundlohn — Stunden` (heures payées au taux de base), `Zus. Lohnk. — Stunden`
(heures porteuses de Zulagen), `Ges. Lohn — Stunden` (total des heures payées — sans les Zus.-Stunden, Inhaber 28.10.2026, voir §5).

## 2. Le damier des compteurs (haut de page)

Un compteur d'heures par code : `100 150 175 200 | 225 250 275 300 | 325 350 375
400 | 425`, puis les catégories colorées `Krank` (jaune) `Urlaub` (bleu)
`Feiertag` (rouge) `UP` (orange), puis le bloc AZK (vert) :

- `AZK Aufbau (-)` — heures VERSÉES au compte (retirées du mois payé, d'où le signe)
- `AZK Abbau (+)` — heures REPRISES du compte (ajoutées au mois payé)
- `AZK Vormonat` — le solde du mois précédent
- `AZK NEU` — **Vormonat + Aufbau − Abbau**

Ce damier est la somme des lignes du tableau journalier : chaque heure du mois
tombe dans EXACTEMENT un compteur (un code de fonction OU une catégorie).

**29.09.2026, Wortlaut 229.** Les fonctions ajoutées dans la maison
(Stammdaten › Funktionen, par exemple `450 FLAPO`, `301`, `376`, `326`) ont
leur case au damier et leur ligne au panneau Lohnkosten TOUJOURS, comme les
treize codes officiels, à zéro comme à dix heures. Le gabarit vierge se
télécharge depuis l'onglet Nachweis (« Leere Vorlage (PDF) ») : la même page,
sans valeurs, avec toutes les fonctions actives. Une double fonction se
décompte selon la PREMIÈRE (« SAS/BE » comme `300 SAS`) ; un code de
combinaison (`302 SAS/BE`) n'a pas de taux propre et se décompte comme sa
première fonction ; la colonne `als` garde les deux fonctions.

## 3. Le tableau journalier (corps, page entière)

Une ligne par jour travaillé (ou par Schicht si plusieurs le même jour) :

| Colonne | Règle de remplissage |
|---|---|
| `Tag` | jour de la semaine |
| `Datum` | la date |
| `Funktion · als` | le CODE exercé ce jour (abgerechnet als, sinon gemeldet) — jamais de fonction sans code (Wortlaut 35) |
| `von / bis / Pause` | horaires réels (Ist si constaté, sinon plan confirmé) ; Pause selon la Pausenregel |
| `Std.` | heures nettes = brut − Pause |
| `ÜZ / NZ / SZ / FZ` | la PART d'heures de la ligne tombant dans chaque Zuschlag (Überzeit, Nacht, Sonntag, Feiertag) |
| `Baustelle` | le chantier du jour ; pour une catégorie sans chantier (UP, Krank…), le libellé de la catégorie |
| `VMA` | Verpflegungsmehraufwand du jour (oui/montant) |
| `Gesamt` (dernière ligne) | sommes de toutes les colonnes d'heures |

Seules les Schichten qui COMPTENT y figurent : ni gelöscht, ni storniert, ni non
confirmées (porte de confirmation, cahier §2). Une Ausfallschicht bezahlt y figure
identifiée comme telle (heures payées, pas de prestation).

## 4. Le panneau Lohnkosten (droite)

Colonnes : `Funktion | Total | Menge | Summe` — Total = heures, Menge = taux €/h,
Summe = Total × Menge.

Lignes, dans l'ordre du template :
1. `Grundlohn` (gris) — toutes les heures payées × le Grundlohn INDIVIDUEL du MA (Wortlaut 37)
2. `100 - SI` … `425 - WS HFE` — une ligne par code : les heures dans ce code × le **Funktionszusatz** du code (le Zusatz s'AJOUTE au Grundlohn ; la ligne de code ne porte que le supplément)
3. `Unproduktiv` (orange) / `Krank` (jaune) / `Urlaub` (bleu) / `Feiertag` (rouge) — heures × Grundlohn NU, jamais de Zusatz (règle des catégories)
4. `AZK Auf` / `AZK Ab` (vert) — mouvements du compteur, PAS des lignes de paie
5. `ÜZ - 25%` / `NZ - 25%` / `SZ - 50%` / `FZ - 100%` — les Zuschläge : heures concernées × taux horaire × pourcentage. **Les pourcentages sont imprimés sur le template** — ce sont les taux officiels de la maison
6. `Lohnkosten-Std. + Zulagen` — sous-total heures + suppléments
7. `Lohnkosten-VMA` — total VMA du mois
8. `Lohnkosten-Gesamt` — le tout

## 5. Contrôles de cohérence que le générateur doit s'imposer

- Somme des lignes journalières = damier des compteurs = colonne Total du panneau.
- `Ges. Lohn (Stunden)` = Grundlohn-Stunden (heures payées : travaillées + absences payées). Les Zus.-Stunden restent dans leur case, HORS total.
  *Inhaber 28.10.2026 : Zulage-Stunden zählen nicht in Ges. Lohn Stunden* (remplace la règle « Grundlohn-Stunden + Zus.-Stunden » de LNS-N01, 05.09.2026).
- `AZK NEU` du mois M = `AZK Vormonat` du mois M+1 (chaîne ininterrompue).
- Heures d'une catégorie (UP, Krank…) : JAMAIS de ligne de Zuschlag ni de Zusatz.
- Un mois clôturé (Monatsabschluss) se régénère à l'identique depuis son snapshot.

## 6. Correspondance avec l'exemplaire rempli (« Lili »)

L'exemplaire rempli remis le 25.07 (Grundlohn 15 €/h) sert de jeu d'essai : le
générateur doit reproduire ses totaux à partir des mêmes saisies journalières.
