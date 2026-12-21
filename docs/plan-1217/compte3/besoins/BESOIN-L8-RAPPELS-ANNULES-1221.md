# BESOIN L8 §4.1 — fonction serveur des rappels annulés (totaux seulement)

Décision du Chef, 21.12, dans la session C3 : « J'autorise la fonction des rappels annulés (L8 §4.1, totaux seulement) et la vue téléphone réelle par salarié pour la direction (L9 §10.5). »

À poser par COORD2, seul à faire les migrations (staging, puis prod). C3 ne crée rien dans supabase/.

## Fonction
- Nom : v2_erinnerungen_zurueckgezogen(p_von date, p_bis date).
- SECURITY DEFINER, search_path fixé.
- Droit : seulement les profils qui ont la vue « plan » (même contrôle que les autres fonctions v2 de lecture plan).
- Lit les rappels retirés, ou annulés, entre p_von et p_bis.
- Rend SEULEMENT des agrégats : jour (date), typ (texte), anzahl (entier).
- Ne rend jamais l'identité du destinataire, ni un id de rappel, de source ou de salarié.
- Aucune écriture.

## Côté client (à faire par K-PS-HOTES quand la sécurité de session le permet)
- Sous la clé fix:planspiel_l8_ecrans_v2_1221 AUS : appel de la fonction ; affichage des totaux par jour et par type.
- Inscription de cette seule fonction dans la liste autorisée de la garde garde-serveur H4 ③, avec l'autorisation du Chef du 21.12. Cette étape a été refusée par la sécurité de session C3 à 11:57Z ; elle n'est pas relancée sans réglage du Chef.
- Tant que la fonction est absente du serveur : « nicht gelesen ».
