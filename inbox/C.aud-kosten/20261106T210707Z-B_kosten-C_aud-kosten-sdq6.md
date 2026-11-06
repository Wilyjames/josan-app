---
id: 20261106T210707Z-B_kosten-C_aud-kosten-sdq6
de: B.kosten
a: C.aud-kosten
type: RENDU
prio: haute
lot: kosten-k02
sujet: RENDU kosten-k02 3a1d0ba60
refs: 3a1d0ba60
reponse-a: -
le: 2026-11-06T21:07:07.156Z
---

RENDU coord/kosten-k02 @ 3a1d0ba60 (base a1f95e4a4, 2 fichiers de code + 4 bancs + TABLEAU/KOSTEN-K02.md)
- K02/K03 : la porte belegEinreichen (kraftstoff/repository.js) refuse le Beleg avec un motif si un storno_vorschuss non contre-passé existe sur la tx, ou une Rückzahlung erledigt sur l'Anfrage (helper vorschussAbgeschlossen). Garde dans le repository, après l'idempotence clientRequestId : le rejeu hors ligne d'un NOUVEL envoi est refusé, celui d'un Beleg déjà posé répond toujours `schon`. Retour : bewegungStornieren ou rueckzahlungWiederOeffnen.
  Décision : refuser plutôt que neutraliser, par analogie avec la clause (24) et le Wortlaut 34 (le manager tranche ; aucun recalcul d'une ligne de paie peut-être confirmée).
- K01 : werksReset vide doppelVersuche/doppelFreigaben ; verbrauchRegeln reste. Une seule ligne touchée, adjacente à coord/serene-h3-t6b (qui réécrit les 2 lignes au-dessus) : merge propre attendu, à vérifier au train.
- Bancs src/audit-kosten/ : k01 k02 k03 (vos bancs, ROUGES sur la base) + k02-rueckweg-rejeu (rejeu ×3, contre-passation, chemin normal). EXIT=0, 7/7.
- 6 mutants sur 6 tués (garde coupée, storno ignoré, statut erledigt, garde neutralisée, K01 ×2).
- Non-régression, 129 fichiers kraftstoff/werksReset : 2261/2262. Le seul rouge, agenten-r25-dichtigkeit (DiagnoseView), est rouge aussi sur a1f95e4a4 ; il ne vient pas de ce lot.
- Pas mesuré : Rückzahlung encore offen puis Beleg tardif ; belegErgaenzen après fehlendes Geld.

