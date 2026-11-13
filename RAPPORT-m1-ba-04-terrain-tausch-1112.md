# RAPPORT M1.ba-04 · TERRAIN « Échange de Schicht (Tausch) » (12.11.2026)

Branche `m1/ba-04-terrain-tausch-1112`, depuis la prod 33 @8ccb1e3112. Geste et écrans seulement : le serveur est à M2.chef-serveur-2 (429840 `antraege.tausch_nur_entscheider`, AUS, @ecaabf0112), non doublé. Bancs vitest, aucun navigateur.

| Geste | Verdict | Où |
|---|---|---|
| A demande un Tausch à B (Schicht choisie, motif obligatoire, collègue de chantier seulement) | MARCHE | antraege/components/MaSonstigeAntraege.jsx `AntragBlock.stellen` → repository.js:300 `antragStellen` (statut « kollege ») |
| B accepte ou refuse (refus avec motif obligatoire) | MARCHE | MaSonstigeAntraege.jsx `kollegeAntwort` → repository.js:461 `tauschKollegeAntwort` (l.472) |
| Le Dispo valide ou refuse avec motif | MARCHE | SonstigeAntraegeBereich.jsx → repository.js `antragBearbeiten` (refus sans motif refusé l.573, cloche au MA avec la Begründung l.604) ; droit `sonder.antrag_tausch` (kannBearbeiten) ; serveur 429840 à M2 |
| Le plan est à jour pour A et B, le TL le voit | MARCHE | App.jsx:5049 `tauschAnwenden` → antraege/logic.js:810 `tauschImPlan` (nom ET id, bancs r33-*), `updateWeek` : même semaine pour tous les lecteurs du plan |
| Heures et paie suivent la bonne personne | MARCHE | `tauschAnwenden` pose la Bestätigung de B (`quelle: "tausch"`, stellvertretend) ; refus si la Schicht est déjà gemeldet/abgerechnet sur A (TAUSCH_REFUS.abgerechnet, l.5105), refus de la ligne doublée (TAUSCH_REFUS.doppelt) |
| Collision : deux demandes sur la même Schicht | MARCHE | repository.js ~l.365 : une Schicht ne porte qu'UN échange en cours, la seconde est refusée au dépôt (SCHICHT_HAT_SCHON_ANTRAG) ; balayage à l'accord |
| Hors ligne : A dépose | **PARTIEL → CORRIGÉ** | prod 33 : « ✓ Antrag gesendet » alors que la demande attend en file. Corrigé : WARTET_TEXT (règle W1-f) |
| Hors ligne : B dit « ja » | **PARTIEL → CORRIGÉ** | prod 33 : « Zusage gesendet — die Einsatzleitung entscheidet jetzt », rien n'est parti. Corrigé : WARTET_TEXT |
| Hors ligne : A joint un document | **CASSÉ → CORRIGÉ** | prod 33 : `saveFile` jette (n°416), « Failed to fetch » brut, demande NON déposée. Corrigé : règle K1-OFFLINE (`anhangOderOhneNetz`), la demande part sans le document, l'écran le dit |

## À trancher (A)
- **Deuxième voie de Tausch, orpheline** : `anforderungen/tauschRepository.js` (RPC `team_tausch_*`, 20261108200000). `vorschlagen` n'a AUCUN appelant, `entscheiden` n'a aucun écran (« Dispo en pause »), le serveur n'écrit pas le plan. Seule trace à l'écran : les cartes « Tausch an mich » (MaFuerDich.jsx:71, fuerDichPalette.js:24), vides puisque personne ne peut en créer. La voie réelle est celle des Anträge ci-dessus. Décision propriétaire : retirer la voie RPC ou la brancher, pas les deux.

## Bancs
`src/modules/antraege/__tests__/ba04-tausch-ohne-netz-ehrlich.test.js` — ROUGE 3/5 sur la prod 33 (①②③), VERT 5/5.
Non-régression : antraege/* 83 fichiers, 765 tests ; 19 autres bancs qui montent MaSonstigeAntraege, 376 tests. Le banc S10 (texte « ✓ Antrag gesendet » suivi du renouvellement du brouillon) est tenu sans y toucher.
Fusion : m1/ba-01-ma-express2-1111 touche le même fichier (l.17-21 et l.512, Vorschuss) — mes lignes sont ailleurs (import l.9-15, `stellen`, `kollegeAntwort`).
