# Écrans remis : Zwilling-Steuerung et Leitwerk (Z1-MEIN, 24.12.2026)

Comparé dans l'app montée, même monde inventé, clés du 22.12. contre clés d'aujourd'hui : a638160e5ba et e693a0bb127, Chefin et Administrator, 1440 et 390. Les onglets : Chefin, 1440, tous ceux qui s'ouvrent dans la page.

| Écran | Avant (22.12.) | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Leitwerk, Unternehmen | Dienste in den nächsten 24 Std., Einzelne Ausfallpunkte, Optionen, Seit deinem letzten Besuch | une seule phrase : « Wochenplan nicht geladen », jusqu'à l'ouverture du Wochenplan | `josan:zwilling_eins_1223` (trouvé en essayant les 244 clés neuves par moitiés) : le panneau « Josan denkt mit » faisait lire la semaine et les ressources ; la ligne qui le remplace ne le fait pas | af59a75ea23, contient 8ae74912f39 d'ABNAHME-3 |
| Leitwerk, Dienste et Ausfallpunkte | « fehlt: 1 × Bett », véhicules, « nicht möglich » | absents même avec la semaine lue : lits, véhicules et matériel pas demandés | la même | af59a75ea23 |
| Leitwerk, tout ce qui suit Optionen | à sa place | jusqu'à 7 000 px plus bas : une ligne par échéance, trente fois la même (ECRANS-RECETTE, « plus bas ») | plus d'échéances lues | af59a75ea23 : les pareilles sur une ligne, « 14 × » ; le nombre total ne change pas |
| Autres écrans qui montrent la semaine : Szenarien, Zeit, Stammqualität, Ergebnis | la semaine | même défaut possible | la même | af59a75ea23 (Szenarien, Vergleich vus ; les autres : essais seulement) |
| Zwilling-Steuerung | onze onglets, quatre chemins, recherche, Kette der Stunde, Schritte in ihrer Frist | derrière le lien « Alle weiteren Einstellungen » | `zwilling:nach_planspiel_1223` | ea08a7d49f0 : sous la nouvelle page, sans clic. **Fichiers de COORD2** : `Z1-STEUERUNG-SEITEN.patch` |
| Zwilling-Steuerung, « Was wäre, wenn? » venu d'un autre écran | ouvrait Szenarien | s'arrêtait sur la nouvelle page | la même | ea08a7d49f0 (pas rejoué à l'écran) |

## Différent, laissé
- Speichern, Setzen, « Ja, so einstellen » manquent à la Chefin : `planspiel:rechte_1223`, ordre du Chef du 23.12. (l'Administrator règle). La page le dit.
- « Digitaler Zwilling » s'appelle « Leitwerk », « Planspiel » s'appelle « Digitaler Zwilling » : ordre du Chef.
- Le panneau « Josan denkt mit » est une ligne : même contenu, plus court.
- « Der Stunden ohne Verlust » : la semaine seule au lieu de deux semaines, avec « bis jetzt ». Autre calcul, pas un écran.
- todosall, « plus bas » (ECRANS-RECETTE) : pas encore regardé.
