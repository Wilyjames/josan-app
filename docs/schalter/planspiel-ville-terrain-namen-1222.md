# planspiel:ville_terrain_namen_1222 — Planspiel : la plaque « Sakra » / « Mitarbeiter » quand leur étiquette manque sur la carte (compte 4, K8, 22.12.2026)

**Clé** : `read_from["planspiel:ville_terrain_namen_1222"] = "an"` — **livrée AUS** (absente). Agit seulement avec `planspiel:ville_terrain_1222`. Lue par le client seulement : `src/modules/planspiel1215/host/plan1222/ville-terrain/schalter.js`.
**Retour** : « aus » ou absente → aucune plaque ; tout le reste de `planspiel:ville_terrain_1222` fonctionne. Aucune donnée écrite.

**Pourquoi** : à certaines tailles, la ville replie l'étiquette d'un des deux nœuds et le Sakra devient introuvable. La plaque change l'image de la carte : elle attend l'accord du Chef (`docs/plan-1217/maquette-1222/ATTENTE-VALIDATION.md`), séparée du reste.

**Profil** : les 15 profils du bureau dans le Planspiel. Aucun nom de personne.

## Ce que fait la clé AN

Quand la ville replie ou retire l'une des deux étiquettes, une petite plaque garde son nom (« Sakra », « Mitarbeiter ») à la place libre la plus proche, jamais sur une autre étiquette ; si la ville estompe le nœud, la plaque s'efface. Un clic sur la plaque ouvre le même lieu que le nœud.

## Empfehlung

**Empfehlung: an** — après « VALIDÉ » du Chef.

## Rückweg

Clé à « aus » : effet immédiat au prochain dessin de la carte.
