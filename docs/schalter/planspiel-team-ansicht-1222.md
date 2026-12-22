# `planspiel:team_ansicht_1222` — « Im Team zeigen »: die Stadt auf dem großen Bildschirm, Baustellen, Namen und Gründe verdeckt (AU-8.9)

Empfehlung: an (C2-KONZEPT-RECHTE, 22.12.2026). Aucune migration.

**Profil** : tous ceux qui ouvrent la ville. Aucun droit de plus : la vue montre moins que celle d'aujourd'hui, jamais davantage.

**Clé** : `read_from["planspiel:team_ansicht_1222"] = "an"` — livrée **AUS**. AUS : rien n'est chargé, la barre de la ville reste celle d'hier.

## Ce que fait la clé AN
- Un bouton « Im Team zeigen » dans la barre de la ville. Pressé : plein écran, et chaque texte, bulle et étiquette passe par un masque
  avant d'être peint, y compris ce qui s'ouvre ensuite (bâtiment, réponse de Josan, « Wenn? », recherche).
- Une personne devient « Person 3 », une Baustelle ou un client « Baustelle 2 », toujours le même numéro pendant la séance. Un motif
  (krank, Urlaub, Attest …) devient « abwesend ». **La conséquence reste** : heures, places vides, Lücke, Schicht à risque.
- En bas à droite, « Verdeckt » ouvre le choix : Baustellen et noms se dévoilent séparément. Les motifs restent toujours masqués. « Beenden » termine.
- Quitter le plein écran (Échap) ou recharger la page n'arrête **pas** la vue : aucun nom n'apparaît par accident devant l'équipe.
- Noms pas lus → la vue ne s'ouvre pas et le dit. Dans le doute, le masque cache un mot de trop plutôt qu'un nom de moins.

## Limites
- Un nom inconnu des Stammdaten et du Wochenplan (tapé à la main dans une note) n'est pas reconnu.
- Les photos sont floutées. Ce que quelqu'un tape lui-même dans un champ reste lisible.

## Rückweg
« aus » : le bouton disparaît au prochain chargement. Rien n'a été écrit, rien n'est à défaire.

## Fichiers
`src/modules/planspiel1215/host/pied1221/teamAnsicht.js`, `host/plan1222/rechte/{teamAnsicht1222,teamMaske1222}.js`.
Banc : `host/plan1222/rechte/__tests__/team-ansicht-1222.test.js`.
