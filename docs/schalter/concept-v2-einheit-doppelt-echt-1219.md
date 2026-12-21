# concept:v2_einheit_doppelt_echt_1219 — V2 · R16 auf den echten Daten: gleiche Einheit, gleiche Zeit: nur eine kann gelten (compte 2, I166)

**Clé** : `read_from["concept:v2_einheit_doppelt_echt_1219"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN.
Lue par le client seulement (`src/modules/v2/gedaechtnis/lesen/repli22/einheitDoppeltEcht.js`, `einheitDoppeltEchtAn` : « an » strict, ET `concept:v2_echte_daten_1217` « an » strict).

**Profil** : Disposition mit Fuhrpark und Unterkunft (Rechte fuhrpark.select UND unterkunft.select; ohne Rollentabelle: master, chefin, einsatzleiter). Mitarbeiter und alle anderen Profile: es wird nichts gelesen.

**Empfehlung: an** — en même temps que `concept:v2_echte_daten_1217` : sans elle, R16 n'a que la copie (REPLI KOPIE du rapport
ECHT-R-SERIE) ; avec elle, l'écran dit la vraie valeur, ou « nicht gelesen » si la source manque.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lecture seule : rien n'est écrit, réservé ni annulé ; la paie n'est ni lue ni importée
(banc : graphe d'import parcouru, aucun fichier de paie atteint). Jamais de montant, jamais de motif, jamais de ville.

## Ce qui est lu (SELECT seul, aucune migration, aucune porte neuve)

| Source | Champs | Règle |
|---|---|---|
| `app_state` `state:fuhrpark` | zuordnungen (fahrzeugId, mitarbeiterId/-Name, von, bis), fahrzeuge (kennzeichen) | zwei Personen, dasselbe Fahrzeug, Zeiträume überschneiden sich → ein Konflikt « Nur eine kann gelten » mit dem gemeinsamen Zeitraum |
| `app_state` `state:unterkunft` | unterkuenfte (name), belegungen (bett, maId, name, von, bis) | dasselbe benannte Bett (Groß-/Kleinschreibung gleich), gleiche Nächte → ein Konflikt; ohne Bettname kein Konflikt. Die Adresse wird nie gelesen oder gezeigt |

- Source absente, illisible, JSON cassé ou vide → « nicht gelesen » (jamais la Kopie, jamais 0).

## Standardwerte (valeurs par défaut)
Fenster: laufend oder künftig (Ende leer oder ≥ heute, Berliner Tag). Der Leser wählt NICHT, welche Buchung gilt (keine erfundene Regel). Interrupteur : la clé ET `concept:v2_echte_daten_1217`.

## Rückweg

**Rückweg** : remettre la clé à « aus » (`read_from["concept:v2_einheit_doppelt_echt_1219"] = "aus"`) : `einheitDoppeltEchtLesen` rend `{ aus: true }` sans toucher le client,
`Repli22Echt` ne rend rien. Aucun hôte ne monte l'écran : l'app est identique, à l'octet. En base : rien n'a été écrit, aucune migration,
rien à défaire (state:fuhrpark, state:unterkunft et la Wächter-Uhr restent tels quels). Retrait complet : supprimer
`gedaechtnis/lesen/repli22/`, `ansicht/repli22/` et leur banc.

Banc : `src/__tests__/c2-repli-22-1219/repli-22-echt-1219.test.jsx` (UTC et Berlin, Kopie forcée → rouge). Rapport : `docs/plan-1217/compte2/audit/REPLI-22.md`.
