# josan:zwilling_eins_1223 — Josan et le jumeau numérique : une seule tête (étape C de l'ordre du Chef, 23.12.2026)

**Clé** : `read_from["josan:zwilling_eins_1223"] = "an"` — **livrée AUS** (absente). Seul « an » exact allume. COORD2 l'allume à la pose.
Module : `src/modules/planspielFassung/josan/schalter.js`.

**Retour / Rückweg** : « aus » ou absente → Josan répond comme hier, avec ses propres lectures ; aucun bouton vers la ville en plus.

## Ce que la clé AN change

- Josan répond avec les Teile du direct (`planspielFassung/direkt/`) : même question, même chiffre à l'écran, chez Josan et dans la ville.
- « Was brennt heute? », « Wer kann einspringen? », « Was passiert, wenn … ausfällt? » : la réponse nomme le cas et les options possibles, et ouvre CE cas dans le Planspiel.
- « Wenn? » est joué par le moteur du Planspiel, en simulation. Rien ne s'écrit.
- « Frage an Josan » porte aussi le cas ouvert dans la ville.

## Ce que la clé ne change pas

La paie (ni lue, ni montrée), les droits, les freins de l'autopilote. Une lecture qui manque se dit « nicht gelesen », jamais 0.
