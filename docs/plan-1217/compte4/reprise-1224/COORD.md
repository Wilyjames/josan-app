# COORD · compte neuf · à partir du 24.12.2026, 11:26

Session session_01UVC4Srg8TShc5YeVUNWr2w. Seul à mettre en ligne.
- 11:28 : file complète lancée (45 lots) ; premier essai refusé par Cloudflare (971), relancée à 11:35 ; la chaîne réessaie seule après 971.
- 11:28 à 11:32 : cinq fenêtres neuves et 28 fenêtres ouvertes. MA-RECETTE, RECETTE, ABNAHME-3 et CSS-TELEFON créées mais pas démarrées : limite du nombre de fenêtres ; à relancer dès qu'une place se libère.
- 11:36 : cloche Kraftstoff remise, kartenlink posée.
- À faire avant h127 : migration 20261224003100 en production. Après h167 : clé `fix:urlaub_nachholen_1224` = an.
- Numéros de migration : 20261224003900 réservé à JUMEAU-3. Prochain libre : 20261224004000.

## 24.12. 11:45 à 11:54
- **Ordre du Chef, 11:44 : ne rien accumuler ; un lot prêt part en production tout de suite ; trains permis.** File refaite : zug1 (18 lots), h198 Offenbach (369099f699f) seul, zug2 (25 lots, 1035da7f62f). Branches poussées : c4/zug1-1224, c4/zug2b-1224. Dehors : h185 (Z4 réunit), h193 (App.jsx, sans effet aujourd'hui).
- Migrations 003600 et 003800 posées en test 11:49. En production : 003100, 003600, 003800 juste avant zug2.
- Lectures en production (lecture seule) : n° 1 montants : 0 LN avec un montant de facture, 0 Abruf rangé, aucun Nachtrag : rien n'a pu être mille fois trop petit. n° 2 Krank : 2 demandes Krank, 0 genehmigt : 0 jour touché. JUMEAU-2 : signale-v2-fuhrpark 6 appels sur 6, signale-v2-ln-woche 2 sur 2, waechter_uhr aktiv.
