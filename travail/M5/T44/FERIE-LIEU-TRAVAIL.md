# T44 — férié du lieu de travail (étude, M5)

read_from : code au commit 8b2c35a640 (lecture seule, rien modifié). Aucun nom, aucun montant.

## Constat
- Une seule liste de fériés pour toute l'entreprise (Hesse) : `sd.zuschlaege.feiertage`, défaut lohn.js:150 ; calendrier `deutscheFeiertage` lohn.js:209-226 (pas de paramètre Land) ; fusion `feiertageFuerJahr` lohn.js:229-235.
- Réglage `A12-land` (katalog.js:89, valeur HE) : existe, **aucun calcul ne le lit**.
- L'Einsatz (woche.js:806-845) ne porte ni Land ni PLZ. Carnet `sd.baustellenAdr` vide en prod (baustellen-adresse.js:4). `baustellenAdrFelder.land` = pays, pas Bundesland. Pas de table PLZ → Land.
- FZ / 8102 : tout passe par `zuschlaegeFuer` (lohn.js:669, Set l.695) → Lohn-Monat, Brutto, DATEV, Statistik, Nachweis, LN.
- Feiertag payé (1004) : `kategorienAusDaten` nachweis.js:1219-1228, date seule.
- Comptes / congés : abwesenheit/wirkung.js, verwaltung, antraege, buero, bueroKalender, stundenkontoGutschrift lisent la même liste.

## Écarts trouvés en route (hors lot, à signaler)
1. antraege/logic.js:992-996 : secours `deutscheFeiertage(j)` **sans sd** → peut ignorer la liste éditée.
2. stundenzettelRegel.js:57-61 : fériés Hesse 2026 **en dur**.

## Options
- A — FZ seulement selon le Land du chantier (≈ 5-6 fichiers).
- B — A + Feiertag payé selon le lieu prévu, + alignement comptes/congés (≈ 10-12 fichiers).
- C — listes par Land modifiables + raccord complet (≈ 14-18 fichiers).

## DÉCIDÉ (M5, ordre durable) / RECOMMANDATION à M6
- Faire **A d'abord**, derrière `lohn:feiertag_arbeitsort` **AUS** par défaut ; B ensuite, en lot séparé.
- Règle de lieu (EFZG § 2, salaire perdu) : Einsatz prévu ce jour (même annulé) → sinon dernier/prochain chantier → sinon `A12-land` → sinon liste actuelle.
- La règle « une liste qui contient l'année remplace le calendrier » garde sa priorité ; la clé du cache `FEIERTAG_MERK` inclut le Land.
- Avec le carnet vide en prod, l'interrupteur allumé = **0 écart** tant que les Länder des chantiers ne sont pas saisis : à prouver par un banc témoin (carte AUS = carte ON sans Land).
- Les bancs oracles (vt-lns, vt2609, vt10f, sim5-a17) doivent rester identiques interrupteur éteint.
- Les 2 écarts hors lot ci-dessus : lot DIAG séparé, pas dans A.

## À trancher par le propriétaire (via M6, pas M5)
- Existe-t-il des chantiers hors Hesse ? Si non, le lot peut attendre.
