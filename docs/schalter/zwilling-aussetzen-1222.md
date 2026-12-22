# zwilling:aussetzen_1222 — nach zwei Fehlern hintereinander schlägt der Zwilling nur noch vor (clé serveur ; compte 4, K7, 22.12.2026)

**Clé** : `read_from["zwilling:aussetzen_1222"] = "an"`, **livrée AUS** (absente), lue par `public.zwilling_aussetzen_1222_an()`. Seul « an » allume. Ligne AU-6.9.
Migration `supabase/migrations/20261222180700_autopilot_aussetzen_1222.sql`, **écrite seulement** (COORD2 la pose).

**Le défaut** : après huit erreurs, une action restait au niveau 4. L'écran conseillait un niveau plus bas, rien ne s'arrêtait.

**Clé AN** : les deux dernières mesures d'une action, depuis son dernier changement de niveau et dans les 28 jours, sont des erreurs, et elle est au niveau 3 ou plus :
elle passe au niveau 2, « er schlägt vor ». Le changement est dans le journal du Regler (« zwilling », avant, après, pourquoi). Le bâtiment de l'Autopilot le dit ;
« Wieder selbst machen lassen » (Geschäftsführung) rend le réglage d'avant. Pour suspendre encore, il faut deux erreurs nouvelles.

**À savoir** : le nombre deux est un choix de K7 pour « erreur répétée » ; il est écrit à un seul endroit de la migration. Sont comptées les mesures de
`zwilling_autonomie_messung` ; un pas du Netz sans destinataire n'y est pas, il est montré avec « Bereich anhalten ».

**Lohn et Geld** : jamais touchés. **Rechte** : inchangés ; reprendre : Geschäftsführung seule. Jamais une montée.
**Rückweg** : « aus » (effet immédiat), ou l'inverse `supabase/rollback/20261222180700_autopilot_aussetzen_1222_inverse.sql`. Un niveau déjà suspendu reste à 2 et se règle dans le Regler.
**Dépend de** : `zwilling:regler_1213` ; à l'écran, `planspiel:ville_autopilot_1222`.
**Profil** : bureau, Geschäftsführung.

## Empfehlung

**Empfehlung: an**, après la migration.

## Banc

`src/modules/planspiel1215/host/plan1222/ville-autopilot/__tests__/aussetzen-pglite.test.js` (tout l'arbre des migrations) et `aussetzen.test.js`, UTC et Europe/Berlin ; dans l'app : `scripts/planspiel-ville-autopilot-1222/aussetzen.mjs`.
