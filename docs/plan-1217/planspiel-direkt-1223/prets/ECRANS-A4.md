# Écrans remis, A4 (Kraftstoff, Lexoffice, Fuhrpark, et le relevé Unterkunft, Fahrgemeinschaft, Material)

24.12.2026. App montée, données inventées, serveur simulé. Avant : a638160e5ba avec les clés du 22.12. Aujourd'hui : e693a0bb127 et h124 (c2a7bf47348) avec les clés de production. 1440 et 390. Chaque onglet ouvert, textes, boutons et hauteurs comparés.

## Remis
| Écran | Avant | Aujourd'hui, avant réparation | Cause | Remis |
|---|---|---|---|---|
| Kraftstoff, Belege & Konten, Prüfung | un seul Beleg : « ✂ Zuschneiden » à côté | un Beleg à Teile n'avait pas ✂, le premier lien ne débloquait pas « Prüfen » | `kraftstoff:mehrere_belege_1201` donne des Teile à chaque Beleg | cf9c9ac91d8 (dans h120) |
| Kraftstoff, Lexoffice, « Vor dem Senden prüfen » | bouton d'envoi sous le bord (déjà le 22.12.) | à 1993 pour un écran de 844 ; un refus se lisait quelques secondes | la feuille est longue, le bouton était à sa fin | 382e91921ca |
| Kraftstoff, bande rouge « Tankbelege FEHLEN » | nommait les personnes | seulement le nombre | `ressourcen:info_1223` | bb42b4ee4ec |
| Fuhrpark, Liste, Zuordnung, TÜV & Wartung | **ligne corrigée** : avec les clés du 22.12., la carte était SOUS la liste | en haut depuis 716ce5e535b (erreur de A4) | — | ceea9d6525e (Z3) la remet en bas |
| Kraftstoff, Belege & Konten, téléphone | 65 987 px, aussi long | trois listes dans leur boîte, 5 081 px | — | 70caf9f0db4 |
| Kraftstoff, feuilles de Beleg | bouton final sous le bord | pied toujours visible | — | bc243b80ac3 |
| Kraftstoff, Auswertung, téléphone | « Auto · Kraftstoff » ouvert | replié | — | 15d4559fd90 |

## Comparé, rien à remettre
- Kraftstoff, tous les onglets : mêmes boutons, mêmes champs. « Belege & Konten » avec 144 Belege : même longueur et même place qu'au 22.12. (65 835 contre 65 987 à 1440).
- Fuhrpark, 12 pages : aucun autre geste parti. Unterkunft, 4 groupes et leurs onglets : l'ancre `unterkunft.neue-anfragen` est à la même hauteur (282 contre 280, 326 contre 330).
- « Automatische Prüfung » (Unterkunft) arrive 6 à 18 secondes après l'écran, puis reste : les moteurs démarrent après l'écran.
- Fahrgemeinschaft, 4 groupes : les mêmes gestes ; « ↩ Name » s'appelle « ↩ Name aussteigen ».
- Au téléphone, les tableaux Verträge et Bedarf sont des cartes : toutes les colonnes se lisent, avant elles étaient coupées.

## Voulu par le Chef, laissé
- Les longues listes au téléphone défilent dans une boîte (ordre du 24.12., 00:51 UTC, `listenBox1224.js`).
- Les cartes d'information du Zwilling sont en bas.
- Les onglets n'ont plus de petite image (`css:v2_reiter_ohne_emoji_1222`).
- « Stunden im Spiel : nicht gemessen » et « Kosten : 0 € gemessen » ne s'affichent plus : c'était un zéro faux.

## Ailleurs
Material : Z4. Fuhrpark, le reste : Z3. Unterkunft et Fahrgemeinschaft : S2. « Josan denkt mit » : déjà réparé dans 168c4e86904.
