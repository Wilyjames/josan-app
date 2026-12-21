# concept:v2_server_uhr_echt_1219 — V2 · R35 auf den echten Daten: Serverseitige Kontrollen ohne Browser (compte 2, I166)

**Clé** : `read_from["concept:v2_server_uhr_echt_1219"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN.
Lue par le client seulement (`src/modules/v2/gedaechtnis/lesen/repli22/serverUhrEcht.js`, `serverUhrEchtAn` : « an » strict, ET `concept:v2_echte_daten_1217` « an » strict).

**Profil** : Geschäftsführung und Administrator (Recht sonder.vollzugriff; ohne Rollentabelle: chefin, master). Mitarbeiter und alle anderen Profile: es wird nichts gelesen.

**Empfehlung: an** — en même temps que `concept:v2_echte_daten_1217` : sans elle, R35 n'a que la copie (REPLI KOPIE du rapport
ECHT-R-SERIE) ; avec elle, l'écran dit la vraie valeur, ou « nicht gelesen » si la source manque.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lecture seule : rien n'est écrit, réservé ni annulé ; la paie n'est ni lue ni importée
(banc : graphe d'import parcouru, aucun fichier de paie atteint). Jamais de montant, jamais de motif, jamais de ville.

## Ce qui est lu (SELECT seul, aucune migration, aucune porte neuve)

| Source | Champs | Règle |
|---|---|---|
| Funktion `public.waechter_uhr_stand()` (20261031122000_w1k2_waechter_uhr.sql, stable, nur lesen, `authenticated` darf ausführen; schon gelesen von notifications/waechterUhr.js) | aktiv, uebernommen, letzter_tick_alter_s, letzter_lauf_alter_s, letzter_lauf_ok | aktiv = false → « nur, solange ein Browser offen ist » (Hinweis); Takt älter als 15 Min. → « unterbrochen » (Hinweis); sonst « laufen weiter, auch ohne Browser ». Doppelte Meldung nach Wiederverbindung: nicht gemessen |

- Source absente, illisible, JSON cassé ou vide → « nicht gelesen » (jamais la Kopie, jamais 0).

## Standardwerte (valeurs par défaut)
`TAKT_MAX_S` = 900 (15 Min., drei verpasste Takte von 5 Min.). Quelle: `serverUhrEcht.js`. Interrupteur : la clé ET `concept:v2_echte_daten_1217`.

## Rückweg

**Rückweg** : remettre la clé à « aus » (`read_from["concept:v2_server_uhr_echt_1219"] = "aus"`) : `serverUhrEchtLesen` rend `{ aus: true }` sans toucher le client,
`Repli22Echt` ne rend rien. Aucun hôte ne monte l'écran : l'app est identique, à l'octet. En base : rien n'a été écrit, aucune migration,
rien à défaire (state:fuhrpark, state:unterkunft et la Wächter-Uhr restent tels quels). Retrait complet : supprimer
`gedaechtnis/lesen/repli22/`, `ansicht/repli22/` et leur banc.

Banc : `src/__tests__/c2-repli-22-1219/repli-22-echt-1219.test.jsx` (UTC et Berlin, Kopie forcée → rouge). Rapport : `docs/plan-1217/compte2/audit/REPLI-22.md`.
