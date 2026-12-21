# planspiel:ablaeufe_takt_1221

**Clé** : `read_from["planspiel:ablaeufe_takt_1221"]` = "an". AUS par défaut.
**Rückweg** : clé absente ou différente de "an" → le lanceur des Auslöser ne passe qu'à l'ouverture de « Mein Zwilling », comme hier ; `laufTakt1221.js` ne charge rien.

**Pourquoi** : ordre du Chef du 21.12.2026 — « tout fonctionne automatiquement jusqu'au niveau 4 » ; « les Abläufe déclenchés, tout interconnecté ». Paquet 4 de C2-PS-EING.

**Ce que fait la clé** : `src/lib/vernetzung/laufTakt1221.js`, appelé à chaque carte des clés par l'oreille déjà posée (`leserRpc.js`) : au plus une fois par 5 min, onglet visible, le même passage que Mein Zwilling — `wirkungLaden` → `vernetzungLauf` → `faelligeAusfuehren`. Chaque geste garde son niveau (avec `planspiel:eingestellt_real_1221` AN : standard 4), ses plafonds et ses protections.

**Attention** : avec les clés des domaines AN, les gestes de niveau 4 partent sans ouvrir Mein Zwilling (opposition 24 h) — vrai plan, Glocken/messages aux salariés.

**Banc** : `src/lib/vernetzung/__tests__/lauf-takt-1221.test.js`.
