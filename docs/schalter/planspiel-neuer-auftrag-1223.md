# planspiel:neuer_auftrag_1223 — « Neuer Auftrag » devient un cas dans la ville (A1, 23.12.2026)

**Clé** : `read_from["planspiel:neuer_auftrag_1223"] = "an"` — **livrée AUS** (absente). Lue par `planspielFassung/direkt/faelle/auftrag.js`.
**Migrations** : aucune. **Empfehlung: an.** **Retour / Rückweg** : clé absente ou ≠ "an" → la ville d'hier. SQL : `update public.app_config set value = value - 'planspiel:neuer_auftrag_1223' where key = 'read_from';`

- Avant : l'app met « Neuer Auftrag — Baustelle vorbereiten » en tête chez la Projektleitung et le Fuhrpark ; la ville n'en montrait rien (C2-UEBUNG, O1).
- Avec la clé : un cas à la Projektleitung (machbar ou non), puis qui prépare quoi : Einsatzleitung, Material, Unterkunft, et le Fuhrpark quand le fait le nomme.
- Le fait ne porte qu'une empreinte : le nom du projet vient de la maison « Projekte ». Pas retrouvé : « Projekt nicht gelesen », jamais l'empreinte.
- Aucun droit de plus : le cas ne lit que les faits que ce compte reçoit déjà. Aucune écriture.
- Essai : `src/modules/planspielFassung/direkt/__tests__/faelle_b.test.js` (O1).
