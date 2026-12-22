# Preuves C2-PS-INTERIEURS-3 : contenus justes des intérieurs (AU-4.1 et AU-4.2a en partie)

**Version** : `c2/planspiel-innen-inhalt-1222` @ @@SHA@@ (base h94 50f7da4be46, avec UEBERNEHMEN P3 5a1b5d46ef1). **Clé** : `planspiel:innen_modell_1222`, avec toutes les clés de CLES-CONTROLE-H94.
**Base** : base en mémoire, données inventées ; aucune vraie base. **Rôles** : Einsatzleitung (aller et retour), Geschäftsführung (tour des lieux). **Largeurs** : 390 et 1440 ; le tour complet des lieux à 1440. **Semaine** : KW 52.
**Rejouer** : `node src/modules/planspiel1215/__tests__/innen-modell-1222-app.mjs --dist <build> --cles <clés> [--orte kommunikation,zwilling]`. Le verdict appartient à ABNAHME.

| N° | Clics | Attendu | Obtenu | Reste |
|---|---|---|---|---|
| AU-4.1, pièces « Stand nicht gelesen » | Zwilling, puis Werkstatt (Umsetzung) | chaque pièce lue, ou sa raison | 0 sur 9 et 0 sur 6 non lues (ABNAHME avait vu 5 sur 9 et 5 sur 6) | Arbeitsunfälle : dit « nicht gelesen » en haut |
| AU-4.1, pièce vide | ouvrir chaque lieu | une raison vraie | « erledigt », « nichts erwartet » ou « nicht gelesen » ; sa fiche nomme les sources | Administration : les comptes ne sont pas lisibles dans la base d'essai, ses 4 pièces le disent |
| AU-4.1, porte fermée | toucher la pièce | cause et rôle | la fiche liste chaque arrêt avec sa cause et son rôle | l'affichage sur la porte attend le Chef |
| Kommunikation | ouvrir ; un message non lu d'un Mitarbeiter dans la base d'essai | il est dans le Posteingang | « Nachricht von … », Posteingang = 1 ; avant : pas lu du tout, et rien ne le disait | |
| AU-4.2a, remplaçant | Einsatzleitung, Schicht à venir, « Ersatz suchen » | personnes, réponses, ce qui reste | moteur du personnel : « Möglich nach Klärung: 5 Personen », chacun avec sa raison | le film avec ABLAEUFE |
| Planentwurf | Schicht dont le plan n'est pas parti | l'étiquette dit pourquoi | « Plan noch nicht gesendet » ; avant : l'heure seule | |
| Relecture | ouvrir « Alle bisherigen Angaben », la ville relit | la vue reste | elle reste, à chaque lieu | |

**N'est pas dans cette branche** (attend « VALIDÉ ») : un étage par pièce au téléphone, panneaux sur les portes, groupes par sorte, objet choisi repris dans le bâtiment. Tout cela est gardé sur `c2/planspiel-innen-modell-1222` @ 6494241ec98 : ne pas prendre.
**Rouge connu, déjà dans h94** : banc de scène à 390, trois étiquettes devant un objet et « + N weitere » cachée. Le remède est l'étage par pièce, donc il attend le Chef.

## EN PAUSE (ordre du Chef, 22.12)
**Dans la branche** : h94 50f7da4be46, UEBERNEHMEN P3 5a1b5d46ef1, KONZEPT 4cb3b873570, contenus de W1 (5e100e71323 et f212e98e498, sans l'apparence). Aucune nouvelle apparence.
**Vérifié sur le code réuni f66eb411718** : tests des intérieurs 484 verts ; app montée : aller et retour de l'Einsatzleitung vert à 390 et 1440. Le tour complet des lieux a été vu vert juste avant les fusions KONZEPT et W1, pas après.
**Reste** : tour des lieux et suite complète (UTC, Berlin, voisins) sur ce code ; lot_fini ; ligne PRÊT. 10 rouges du Planspiel existent aussi sur h94 seule.
**Attend « VALIDÉ »** : c2/planspiel-innen-modell-1222 @ 6494241ec98 (apparence).
