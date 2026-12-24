# Écrans remis · CSS-BUERO, 1440 (24.12.)

Comparé : a638160e5ba avec les clés du 22.12., contre e693a0bb127 avec les clés d'aujourd'hui, même monde inventé, profil Chef, 67 pages. Hauteurs en px depuis le haut de la page.

**Branche** : `c4/ecrans-remis-buero-1224` @ 3f80f62895e, base `c4/planungsassistent-oben-1224` @ e23292700f3 (sur la production). Contient de39b2b0859. Aucune clé, aucune migration.

| Écran | Avant | Au 24.12. | Cause | Remis |
|---|---|---|---|---|
| Wochenplan, question à Josan | 416 | 3 030 | css:info_unten_1223 | oui |
| Wochenplan, « Matrix füllen », « Entfernung korrigieren » | 616 | 3 228 | css:info_unten_1223 | oui |
| Wochenplan, bandeaux à boutons (Reihenfolge, Zwilling…) | 1 518 | 3 352 | css:info_unten_1223 | oui |
| Wochenplan, Planungsassistent | ouvert | une ligne | css:info_unten_1223 | par COORD4, fc7f457df58 |
| Rentabilität, Alarme et Regeln | 209 et 1 596 | 2 208 et 3 596 | css:info_unten_1223 | oui |
| Lohn-Monat, « Aggregat ablegen » | 160 | 1 993 | css:info_unten_1223 | oui |
| Stammdaten, Arbeitszeitregelung | 141 | 16 472 | css:info_unten_1223 | oui |
| WhatsApp, « jetzt erinnern » | 404 | 1 493 | css:info_unten_1223 | oui |
| Zahlen-Cockpit, Kette der Stunde | ouverte | fermée | 63334cbd004 | oui |
| Téléphone : sections fermées des lots 25 à 27 (Szenario, Referenz, Befund, Postfach, Anträge, Bilanz, Material, Rentabilität, Lohnsperren) | ouvertes | fermées | SecFalte, Wirtschaft.jsx | ouvertes ; un toucher les ferme |

**Restent en bas** : les cartes qui informent seulement (Kosten du Wochenplan, cartes du Zwilling de Wirtschaft, Kosten & Erlöse, Baustellen-Postfach) et ce que css:neu_unten_1221 descend (ordre du Chef du 21.12.).
**Gardé** : Lohn (automatisch), le Prüfassistent dans 24rem. Sans cette borne, le Lohn-Monat passe de 1 051 à 2 170.
**Gardé** : les longues listes défilent dans leur boîte (ordre du Chef du 24.12.).

**Prix au téléphone (360)** : le but de huit écrans (6 240) n'est plus tenu : Zahlen-Cockpit 16 720, Postfach 9 192, Material 9 073, Defizit 8 264, Bilanz 6 483, Anträge 6 358, Rentabilität 6 335.

**Vu, pas de mes feuilles** : Stammdaten, tout ce qui suit « → Kraftstoff » est environ 3 000 plus bas (ABNAHME-2) ; Quality-Cockpit, « Nachfassen » 1 516 → 3 327 (ABNAHME-3) ; Kosten-Zuordnung, « Zurücksetzen » 2 016 → 3 872 (Z2).
**Pas fait** : les autres profils que le Chef ; 768, 1024 et 1906 ; les écrans « partis » du relevé (386 lignes, beaucoup de textes ou de dates changés), pas triés.
