# DELTA 32h — prod 9a67ffc849 (express 32h depuis 1627764b56)

Fait par M2.chef-preuves, 11.11, fini 21:22Z. Express 32h : l-zero, l-refus-4, 4 rouges de prod (n340, wortlaut-459, datumfeld, praefixliste). Code : src/lib/globalSuche.js, src/lib/assistent/auftragKatalog.js, src/lib/bugs947/umbenennenServer.js (neuf), diagnose/sammler.js, Kraftstoff- et UnterkunftBuchhaltung.

## Méthode
Rejeu complet : les 367 bancs du DELTA-32g + 5 entrés = 372. Worktree détaché @9a67ffc849 ; 2 voies ; BANK_TMP/TMPDIR court et neuf par banc ; comparaison banc par banc avec le 32g.

## Résultat : 372 bancs → 300 verts, 72 rouges
- **0 vert → rouge.** 2 rouge → vert : preuves-1111/p019-umbenennen-ablauf-nach-server.rouge (4/4) et preuves-1111/p083-1-josan-oeffnen-oeffnet-nichts.rouge.
- Les 5 bancs entrés sont verts : parcours-019/umbenennen-ablauf-nach-server.rouge 4/4 ; p028-1-geh-zu-traegt-view 2/2 ; p040-02-lupe… 5/5 et p040-02-schalter-aus-an 6/6 ; p031-uhrzeit-minute-unmoeglich 4/4.
- Non-régression des PROUVÉES : 0 régression. 263 vertes par banc entier ; 046-5 (③) et P075-5 ((d)) relues test par test : vertes.

## Nouvelles PROUVÉES (+3, depuis « pas dans ce train »)
- **P019-F1b** (MAJEUR, renommage annoncé avant la réponse du serveur). Le « 019-F1b neuf » annoncé à 21:07Z est cette faute, déjà au compte (v04). Elle est corrigée par l-refus-4 (umbenennenServer.js) : banc du parcours 4/4, banc de preuve 4/4. Il n'y a donc pas de faute neuve, et la ligne « ouverte, porteur A.chef-lib » est retirée.
- **P028-1** (« Öffnen und zeigen » n'ouvrait pas la vue) : banc p028-1-geh-zu-traegt-view 2/2.
- **P083-F1** (« Josan öffnen » n'ouvrait rien, même cause gehZu → view) : banc p083-1 passé au vert.

## PRÊTE-AUS (décision M2 21:07Z) : bancs verts avec leur interrupteur ALLUMÉ dans le banc ; en prod ils restent AUS
- 031-F2 (lohn_revue_lib) : ouverte PRÊTE-AUS.
- P040-02 (suche:rechnungen_nur_recht) : ouverte PRÊTE-AUS ; p040-02-schalter-aus-an 6/6 prouve que AUS = la loupe d'avant.

## Compte
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont PRÊTE-AUS) | décisions | total |
|---|---|---|---|---|---|---|
| 319 (+3) | 0 | 109 | 17 | 93 | 16 | 554 |

Total 554 = 553 + la faute parcours-002/ln-entfernen (entrée PROUVÉE au 32g, décision M2 20:57Z).
