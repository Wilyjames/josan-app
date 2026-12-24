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

## 24.12. 12:10
- **Verdict ABNAHME-2 (12:08) : les deux clés du décompte `zeitbefund:abrechnung_*` sont BONNES** (mois de novembre fermé juste au centime ; clés éteintes : 129,75 € de trop). Pas allumées : elles attendent `lohn:krank_tag_antwort_1224` (jamais avant elle), qui attend le sha de Z4 (bonne semaine, question visible) rejoué par ABNAHME-2. Les trois ensemble.
- zug1 en production 12:03. `fix:urlaub_nachholen_1224` = an, test et production. Migrations 003100, 003600, 003800 en production 12:07.
- zug2 et zug3 refusés à 12:05 par la chaîne : lookbehind dans hoeflich1224.js (h146), corrigé (ff40e0ff26d), 25 essais verts, remis en file. La chaîne s'arrête à la réunion pour toute expression `(?<!` : la chercher avant de donner un sha.
- `ln:box_datei_zuerst_1223` : proposition de LOTS-RESTES de l'éteindre (« Akzeptieren » gris tant que chaque fichier n'est pas ouvert ; pas d'ordre du Chef trouvé). **Pas fait : encore « an » en test et en production.** Le retrait a été refusé par la protection de la session ; question posée au Chef à 12:17. Personne d'autre ne la touche.
- S5 reprend tout CSS-TELEFON, LOTS-RESTES reprend RECETTE (deux fenêtres fermées, jamais démarrées).
- zug2 : test vert 12:14, en route vers la production. zug3 en test. zug4 ouvert. `zwilling:schwellen_admin_1224` = an en test seulement.
