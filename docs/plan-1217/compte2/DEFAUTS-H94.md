# Défauts vus sur la version de contrôle h94 (une ligne par défaut)

Écrit par les testeurs des deux comptes. COORD2 transmet à la fenêtre responsable. « État » : ouvert, transmis, corrigé @SHA, revu par le testeur.

| N° AU | Où et clics exacts | Attendu | Obtenu | Vu sur | Fenêtre responsable | État |
|---|---|---|---|---|---|---|
| AU-8.1 | Einsatzleitung, 1440, Schicht bestätigen, carte avant le « Ja » | la date de la Schicht | « Mittwoch, 22.12.2026 » pour le 23.12. | 405f0ba69ec | C2-UEBERNEHMEN | transmis ; à revoir sur e501a72ff2c (calcul du jour refait) |
| AU-8.6 | même geste, « Rückgängig », puis Verlauf | l'auteur du retour est la personne connectée | la trace porte le nom de l'employée | 405f0ba69ec | C2-UEBERNEHMEN | transmis |
| AU-4.2c | App du Mitarbeiter, « Heute » puis « Mein digitaler Zwilling » | le même nombre et UNE prochaine action | « Noch offen · 3 offen » contre « 0 bei dir » | 405f0ba69ec | C2-PLAN-PROFILE | transmis |
| AU-5.15 | Profil avec file vide | jamais « erreicht » si des Schichten ne sont pas confirmées | « Plan bestätigt : erreicht » avec 10 Schichten non confirmées | 405f0ba69ec | C2-PLAN-PROFILE | transmis |
| AU-4.3 | Fiche d'un Sakra | « Was ist das? », « Was passiert hier? », « Was wäre, wenn? » | les trois questions ont disparu | 405f0ba69ec | C2-PS-INNEN-W1 | transmis |
| AU-4.2l | Bâtiments « Regler » et « Umsetzung » | pièces lues | 5 pièces « Stand nicht gelesen » | 405f0ba69ec | C2-PS-INTERIEURS-3, C2-PLAN-MOTOR | corrigé chez INTERIEURS-3, à revoir |
| AU-5.2 | Fiche de la gare 5 | un seul état | « nicht gelesen » en haut, « 75 Std. · 100 % » plus bas | 405f0ba69ec | C2-PLAN-BILD | transmis |
| AU-4.2j | Bâtiment Kommunikation | des pièces dessinées | rien n'est dessiné dans l'app montée | 405f0ba69ec | C2-PS-INNEN-W3 | transmis |
| AU-2.1 | Tagesübersicht et Lage, même semaine | le même écart | « 180 Std. fehlen, Engpass: Durchgeführt » contre 75 Std. faites sur 82,5, Engpass « Bestätigt » | 405f0ba69ec | C2-PLAN-STUNDE | transmis |
