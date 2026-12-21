# planspiel:eingestellt_real_1221

**Clé** : `read_from["planspiel:eingestellt_real_1221"]` = "an". AUS par défaut.
**Rückweg** : clé absente, illisible ou différente de "an" → les niveaux et les Fristen d'hier, à l'octet. Serveur : inverse `20261221900000_planspiel_eingestellt_real_inverse.sql` (bus, compte2/besoins/ps-eingestellt-p2).

**Pourquoi** : ordre du Chef du 21.12.2026 — « tout fonctionne automatiquement jusqu'au niveau 4 » ; « chaque paramètre a un réglage standard et fonctionne d'abord avec ». Paquet 2 de C2-PS-EING (inventaire `docs/plan-1217/compte2/PLANSPIEL-EINGESTELLT-1221.md`).

**Ce que fait la clé** (exécution RÉELLE, pas seulement le Planspiel) :
- `src/lib/vernetzung/leser.js` `vernetzungQuellen` : `standard: 4` → un Ablauf jamais réglé a le niveau 4 (au lieu de 1), plafonds V3 et protections compris.
- `src/lib/vernetzung/lauf.js` `automatikStufe` : la source « Standard » agit aussi (aujourd'hui : « faire comme avant »).
- `src/modules/v2/autonomie/zulaessigkeit.js` `effektiveStufe` : Bereich jamais réglé → Stufe 4, origine « Standard ».
- `src/modules/v2/ausfuehrung/voreinstellung.js` : défaut 4 au lieu de 2.
- `src/modules/zwillingRegler/leitstand/bedingungParameter.js` : Frist eines Ablaufschritts ohne `frist_werktage` = 2 Werktage (Standard).
- Serveur (à poser par COORD2) : `zwilling_selbst_wert('global')` → 4 si rien n'est réglé ; `zwilling_schritt_frist_standard()` = 2.

**Attention avant d'allumer** : à 4, les gestes partent seuls (opposition possible 24 h) — vrai plan, Glocken/messages/push aux salariés, demandes Verwaltung. Les gardes Lohn / Lexoffice / Tausch / Projekte relèvent de C2-GARDES-RETRAIT.

**Bancs** : `src/lib/vernetzung/__tests__/eingestellt-real-1221.test.js`, `src/modules/v2/autonomie/__tests__/eingestellt-real-1221.test.js`.
