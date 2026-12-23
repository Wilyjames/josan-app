# zwilling:ersatz_person_1223 — Kein Hinweis ohne Person (23.12.2026)

**Clé** : `read_from["zwilling:ersatz_person_1223"] = "an"` — **livrée AUS** (absente). **Empfehlung: an**, après la pose de la migration 20261223141000.

**Pourquoi** : ordre du Chef du 23.12.2026, « pourquoi est-ce que ça ne va pas plus loin ? ».

## Ce que fait la clé AN
- Un compte actif jamais ouvert ne compte pas comme une personne ; il garde ce qu'il voyait.
- Un profil sans personne : ses faits se voient aussi chez sa Vertretung, sinon l'Einsatzleitung, sinon la Geschäftsführung, sinon l'Administrator (le premier qui a un compte actif).
- Une étape d'Ablauf sans destinataire passe au palier suivant, jusqu'à la Geschäftsführung.
- Jamais : la paie, un fait protégé. Aucun droit d'écran n'est ajouté.

**Rückweg** : « aus » ou absente → comme hier. Inverse dans `supabase/rollback/`.

**Bancs** : `src/__tests__/c2-blockaden-1223/`, `src/lib/vernetzung/__tests__/pflege-1223.test.jsx`, `src/modules/zwillingRegler/stau/__tests__/`.
