# zuordnung:suchen_server_1223 — Zuordnungen für Tankbelege sucht der Server (23.12.2026)

**Clé** : `read_from["zuordnung:suchen_server_1223"] = "an"` — **livrée AUS** (absente). **Empfehlung: an**, après la pose de la migration 20261223144100 et un premier passage regardé en préproduction.

**Pourquoi** : ordre COORD2 du 23.12.2026. En production, 98 Tankbelege et 14 pièces de demande n'ont jamais reçu de proposition : la recherche sautait toute pièce qui a déjà un lien, et leur entrée au registre en crée toujours un.

## Ce que fait la clé AN
- Chaque heure (minute 51), le serveur regarde au plus 200 pièces et propose une Baustelle. **Il ne range jamais rien** : une personne dit Ja ou Nein dans le Datencenter.
- Chaque proposition dit sa raison et son score, par exemple « Sicherheit 80 von 100 » et « Dieses Fahrzeug hatte am 14.12.2026 genau eine Fahrt ».
- Deux possibilités : les deux sont proposées, la meilleure d'abord. Quand une personne en confirme une, l'autre se ferme avec la raison.
- Aucune : la raison est gardée (« kein Treffer, weil kein Fahrzeug eingetragen ist »).
- Le bouton « Vorschläge suchen » appelle la même fonction. Le navigateur ne cherche plus en double.
- La Verwaltung reçoit une seule cloche groupée, pas une par pièce. Elle part quand plus rien n'attend.

## Le score
| Indice | Points |
|---|---|
| La demande nomme la Schicht | 90 |
| Même A-Nummer sur la pièce | 85 |
| Véhicule et jour, une seule Fahrt (plusieurs) | 80 (50) |
| Même ticket, déjà rangé par une personne | 70 |
| La personne n'était qu'à un seul endroit ce jour-là | 60 |

Chaque indice de plus ajoute 5, au plus 98.

## À savoir
- Un Beleg déjà rangé par une personne dans le Kraftstoff ne reçoit pas de question.
- Un Ja dans le Datencenter relie le document à la Baustelle. Il **ne change pas** la répartition des coûts du Kraftstoff.

**Rückweg** : « aus » ou absente → comme hier. Les propositions déjà posées restent et se décident à la main. Inverse dans `supabase/rollback/`.

**Bancs** : `src/__tests__/c2-blockaden-1223/zuordnung-pglite.test.js`, `src/modules/datencenter/__tests__/suchen-server-1223.test.js`.
