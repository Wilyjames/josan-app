# zwilling:auftrag_klartext_1223 — Ein Auftrag des Zwillings ist lesbar (23.12.2026)

**Clé** : `read_from["zwilling:auftrag_klartext_1223"] = "an"` — **livrée AUS** (absente). **Empfehlung: an**, avec `zwilling:vorschlag_ja_1223`.

**Pourquoi** : 331 ordres en 30 jours, un seul exécuté. La ligne montrait des clés techniques (« ma: 41 · dok: … ») : personne ne pouvait décider.

## Ce que fait la clé AN
- « Aufträge des Zwillings » dit la personne, le type, la pièce et sa date, ce qui manque, depuis combien d'heures cela attend.
- Les noms se lisent à l'affichage, avec les droits du compte ouvert. L'ordre garde ses seuls ids ; rien n'est écrit.
- Une pièce médicale ne dit jamais son type. Introuvable : « nicht gefunden ». Illisible : « nicht gelesen ». Jamais un id.
- Lecture : Stammdaten si une personne est citée, Verwaltung si une pièce ou un type l'est. Sinon aucune.

**Rückweg** : « aus » ou absente → la ligne d'hier. Aucune migration.

**Banc** : `src/modules/zwillingRegler/vernetzung/__tests__/auftrag-klartext-1223.test.jsx`.
