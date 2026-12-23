# zwilling:vorschlag_ja_1223 — Einen Vorschlag des Zwillings übernehmen (23.12.2026)

**Clé** : `read_from["zwilling:vorschlag_ja_1223"] = "an"` — **livrée AUS** (absente). **Empfehlung: an**, après la pose de la migration 20261223140000.

**Pourquoi** : ordre du Chef du 23.12.2026, « pourquoi est-ce que ça ne va pas plus loin ? ».

## Ce que fait la clé AN
- « Aufträge des Zwillings » : un Vorschlag a « Ja, ausführen » quand son geste sait s'exécuter ; « Stammdaten öffnen » quand la valeur ne peut venir que d'une personne.
- La carte se montre aussi dans « Mein Zwilling » quand `zwilling:mein_fokus_1208` est allumée (hier, cette page la cachait) ; vingt lignes d'abord, puis « Weitere anzeigen ».
- Un ordre en erreur a « Noch einmal » et « Verwerfen ». Un ordre « unklar » reste à la fonction du compte 4.
- **À savoir** : au niveau 2, rien ne part sans ce clic. Après le clic, l'écriture part vraiment (par exemple la demande de document au salarié).
- Refusé : la paie, un Bereich arrêté ou réglé sous 2, un compte hors du bureau.

**Rückweg** : « aus » ou absente → comme hier. Inverse dans `supabase/rollback/`.

**Bancs** : `src/__tests__/c2-blockaden-1223/`, `src/lib/vernetzung/__tests__/pflege-1223.test.jsx`, `src/modules/zwillingRegler/stau/__tests__/`.
