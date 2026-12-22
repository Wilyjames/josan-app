# fix:auftrag_nur_buero_1222 — les ordres du Zwilling ne sont demandés que par le bureau

**Clé** : `read_from["fix:auftrag_nur_buero_1222"] = "an"` — **livrée AUS** (absente).

**Rückweg** : « aus » ou absente → l'appel d'hier.

**Pourquoi** : environ 1000 refus 42501 par semaine sur `zwilling_auftrag_anlegen` (relevé COORD2, 22.12). Le passage des Abläufe part dans
chaque session, y compris celle des Mitarbeiter ; le serveur réserve ces ordres au bureau (`zwilling_regler_garde`).

**Ce que fait la clé** : hors bureau, ni passage automatique, ni appel (`src/lib/vernetzung/bueroTor1222.js`, même règle que C25). Aucun droit
élargi, aucune migration. Un fait né dans l'app d'un Mitarbeiter est repris par la prochaine session du bureau, comme aujourd'hui.

**Empfehlung: an**

**Banc** : `src/lib/vernetzung/__tests__/auftrag-nur-buero-1222.test.js`.
