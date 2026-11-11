# M2.chef-serveur — fenêtres (lancées 11.11 03:44–03:49Z)
| adresse | session | branche | plage migrations |
|---|---|---|---|
| M2.s-paie | session_01CJuqposTB3e4ukkK33X7E6 | m2/s-paie-1111 | 420000–420999 |
| M2.s-chantier | session_01CJuqppacfWSTwhfcKokDTM | m2/s-chantier-1111 | 421000–421999 |
| M2.s-flotte | session_01CJuqppnjRmXDzBYgkF25Sn | m2/s-flotte-1111 | 422000–422999 |
| M2.s-komm | session_01CJuqpkQjFSCJHXtqUbwwaf | m2/s-komm-1111 | 423000–423999 |
| M2.s-droits | session_01CJuqpprbrM7kLSqJpAiCZZ | m2/s-droits-1111 | 424000–424999 |
| M2.s-index | session_01CJuqpnS799ufMStwjpw39a | m2/s-index-1111 | 425000–425999 |
| M2.s-realtime | session_01CJuqpkE15VSqMxi1yvdL6A | m2/s-realtime-1111 | 426000–426999 |
| M2.s-edge | session_01CJuqppAGx91xENp9eKVqw9 | m2/s-edge-1111 | 427000–427999 |
| M2.rapport | session_01CJuqpnnPXzaCSB4rRhTmRY | m2/rapport-1111 | — |
Réserve : 428000–429999. Numéros pris : aucun. Wagons rendus : 0.
Coordinateur M2 : session_01CJuqpnx8RQr5NYYLra4xsN
## Numéros pris (vus dans git, 04:09Z)
- s-index : 425000 app_state_updated_at (couvre PR-gf-l-03), 425100 policies_fonction_une_fois, 425200 papierkorb_lesen_une_fois
- s-realtime : 426000 app_state_stempel_server
- s-edge : 427000 push_abos_archiv (+ à venir : RPC read_from pour PR-gf-c-04)
## Fautes reçues et routées
- P021-F6 → s-droits ; PR-gf-c-12 → s-droits ; PR-gf-c-04, PR-gf-c-03(edge), F22b → s-edge ; PR-gf-l-03 → s-index (425000)
- WAGON 1 s-realtime rendu à A 04:14Z (426000, tête 0f0abbcc77) ; DEMANDE comptages relayée
- WAGON 1 s-index rendu à A 04:19Z (425000/425100/425200, tête c73efe93d0), réserve 425100
TRAIN 30 EN PROD @b8f4157fed (09:16Z) ; 400000 = 1 ligne app_state_schreibmatrix (state:warueck, verwaltung) ; aucun recoupement avec 42xxxx
