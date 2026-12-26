# Parcours au téléphone : Mitarbeiter, Einsatzleitung, Teamleiter (MA-TELEFON, 26.12.)

Banc avec `karte-66.tsv`. Pas un vrai téléphone. Réparations : `c4/ma-telefon-rouges-1226` @ b87a52f657cac8a9944ab198853875b7b44e75f9.

| Profil | Largeurs | Écrans et feuilles photographiés | Erreurs de page | Page plus large que l'écran |
|---|---|---|---|---|
| Mitarbeiter | 390 et 360, clair et sombre | 128 et plus de 160 | 0 | aucune |
| Einsatzleitung | 390 et 360 | 106 et 77 | 0 | aucune |
| Teamleiter | 390 et 360 | 100 et 113 | 0 | aucune |

Tout a été mesuré par programme (texte coupé, bouton trop petit, dépassement). À l'œil : les pages principales et les feuilles, pas chaque image une par une. Pages longues : photographiées jusqu'à 4200 px.

## Réparé
| Où | Ce qui n'allait pas |
|---|---|
| Lignes du Zwilling, tous profils | marge et grille perdues (`.zn-zeile` partagé) : part dans le 67b |
| Team, « Status setzen » | boutons de 20 px : 44 |
| Team, Geburtstag | « Glückwunsch schreiben » sortait de son cadre |
| Heute, geste refusé | la carte n'avait pas de marge et nommait deux bureaux |
| Baustellen-Postfach | **WhatsApp et e-mail étaient coupés, on ne voyait que le téléphone** ; bord blanc dans la barre sombre |
| Material | « 1 Positionen », « 1 Baustellen » |
| Verlauf du Teamleiter | « Zugriff verweigert » s'écrivait tout seul en ouvrant le plan |
| Lohn, Projektierung | « Ihnen » est devenu « dir » |
| Zwilling-Steuerung, Mietmaterial | lettres de 10,8 px : 12 |
| Ersatzplan et réglages, Live et Leitstand | noms de style partagés, séparés |

## Pas réparé, à décider ou à donner
| Où | Quoi | Pour |
|---|---|---|
| Teamleiter, Lohn | bandeau « Quelle fehlt: Lohn » qui reste partout, alors que c'est un refus de droit | K7, écrit |
| Teamleiter, Lohn (automatisch) | l'écran dit « Beträge … diese Ansicht zeigt sie dir nicht » et montre « Brutto gesamt » avec un montant | le Chef : le total est-il voulu ? Rien changé |
| Teamleiter, Lohnabrechnungen | le formulaire d'envoi s'affiche, puis « Keine Berechtigung » | COORD |
| Fuhrpark, TÜV & Wartung | XX-UE 101 : « TÜV abgelaufen », et « verfügbar » dans la liste dessous | fenêtre Fuhrpark |
| Fuhrpark | « 2 Fahrer brauchen eine Entscheidung » sur une page, « 3 Fahrer » sur l'autre, le même jour | fenêtre Fuhrpark ; peut-être une lecture pas finie, pas vérifié |
| Zwilling-Steuerung | « Projektmana-ger » coupé sans trait | petit, pas fait |
| Tagesbericht à 360 | « HH:MM » coupé dans les deux champs d'heure | petit, pas fait |

Outils : `outils/MA-TELEFON/` (rundgang.mjs, buero.mjs, ausw2.py, doppel2.py).
