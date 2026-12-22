# fix:planspiel_innen_kw_1221

**Clé** : `read_from["fix:planspiel_innen_kw_1221"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture en base, aucune lecture de plus.
**Profil** : tout profil qui ouvre un tiroir (intérieur) du Planspiel — Geschäftsführung, Administrator, Einsatzleitung, Verwaltung et les autres profils Dispo qui voient la ville.
**Rückweg** : clé absente, illisible ou ≠ "an" → la fenêtre de semaine garde la chaîne reçue, comme hier. SQL : `update public.app_config set value = value - 'fix:planspiel_innen_kw_1221' where key = 'read_from';`

**Pourquoi** : recensement C2-NICHT-GELESEN (22.12, app montée, monde PGlite inventé et complet, clés de prod AN, GF / Einsatzleitung / Verwaltung, 390 et 1280, UTC et Berlin) : dans CHAQUE tiroir du Planspiel, l'en-tête affichait « nicht gelesen » à la place de la KW, et l'image du lieu « Stand 22.12.2026 · nicht gelesen ». Cause : la ville passe le LUNDI de sa semaine (`2026-12-21` : `host/innenMotor.jsx` `oeffnen` et `kwSetzen`, `host/zeitHost.jsx`) là où le contrat des lecteurs attend `AAAA-Wnn`. `kwFenster` (`lesen/innen/_kw.js`) acceptait la date mais gardait la chaîne brute ; comparée à `2026-W52`, `2026-12-21` est « plus petite » (comparaison de chaînes) : la semaine COURANTE était lue « vergangen ». Effets : KW illisible dans l'en-tête et l'image, et tout ce qui n'existe qu'au présent (stocks, files, états du jour) passait à « nicht gelesen » alors que la donnée était lue.

**Ce que la clé fait** (`src/modules/planspiel1215/lesen/innen/_kw.js`, `kwFenster`) : la fenêtre prend la KW de la date reçue (`kwGrenzen(kw).kw`). La semaine courante redevient « aktuell » ; une semaine passée reste « vergangen » (ce qui n'existe qu'au présent y reste « nicht gelesen » : jamais un faux 0) ; une semaine future reste « kuenftig ». Une KW déjà au format `AAAA-Wnn` ne change pas.
Tiroir REFUSÉ (« Kein Recht auf dieses Innere », droit du profil) : le modèle refusé n'avait pas de `stand`, l'en-tête disait « nicht gelesen ». AN : `host/innen.js` (`innenLesen`) lui donne la KW de la semaine regardée (`stand: { kw }`) et rien d'autre : aucun contenu du tiroir n'est lu ni montré.

**Fichiers** : `src/modules/planspiel1215/lesen/innen/_kw.js`, `src/modules/planspiel1215/host/innen.js` (deux lignes complétées). Générés : `fichenIndex.json`, `schalterManifest.json`.
**Bancs** : `src/modules/planspiel1215/lesen/innen/__tests__/innen-kw-1221.test.js` (UTC et Europe/Berlin) : AUS reproduit le défaut (« vergangen », KW « nicht gelesen ») ; AN : « 2026-W52 », « aktuell », l'état du jour lu ; semaine passée : le présent reste « nicht gelesen » ; sans `kw` : la sortie du lecteur à l'octet ; tiroir refusé : AUS sans KW (« nicht gelesen »), AN `{ verweigert, text, stand: { kw: "2026-W52" } }` seulement. App montée : `scripts/c2-nicht-gelesen/bank.mjs` (relevé dans `docs/plan-1217/compte2/NICHT-GELESEN-1221.md`).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an.**
