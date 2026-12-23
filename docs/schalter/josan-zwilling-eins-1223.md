# josan:zwilling_eins_1223 — Josan et le jumeau numérique : une seule tête (étape C de l'ordre du Chef, 23.12.2026)

**Clé** : `read_from["josan:zwilling_eins_1223"] = "an"` — **livrée AUS** (absente). Seul « an » exact allume. COORD2 l'allume à la pose.
Module : `src/modules/planspielFassung/josan/schalter.js`.

**Retour / Rückweg** : « aus » ou absente → Josan répond comme hier, avec ses propres lectures ; aucun bouton vers la ville en plus.

## Ce que la clé AN change

- Josan répond avec les Teile du direct (`planspielFassung/direkt/`) : même question, même chiffre à l'écran, chez Josan et dans la ville.
- « Was brennt heute? », « Wer kann einspringen? », « Was passiert, wenn … ausfällt? » : la réponse nomme le cas et les options possibles, et ouvre CE cas dans le Planspiel.
- « Wenn? » est joué par le moteur du Planspiel, en simulation. Rien ne s'écrit.
- « Frage an Josan » porte aussi le cas ouvert dans la ville.

- **« Dein Tag » (S3-PROFILE)** : dans la Lage, chaque profil de bureau a sa fiche à la place de « Heute zuerst » : le matin ce qui presse dans SON métier, à partir de 16 h (Berlin) ce qui est fait et ce qui compte pour demain, et ses trois ordres. Dans Heute du Mitarbeiter, à partir de 16 h : demain, l'heure, le Treffpunkt, ce qui reste à faire. Code : `src/modules/smart/profil/`. Le plan, les Stammdaten et les Anträge arrivent par la porte du Vorausblick (`zwilling:ablauf_kontrolle_1213`, allumée) ; éteinte, ces lignes disent « nicht gelesen ».

## Ce que la clé ne change pas

La paie (ni lue, ni montrée), les droits, les freins de l'autopilote. Une lecture qui manque se dit « nicht gelesen », jamais 0.
