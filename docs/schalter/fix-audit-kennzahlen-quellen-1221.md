# fix:audit_kennzahlen_quellen_1221

**Clé** : `read_from["fix:audit_kennzahlen_quellen_1221"]` = "an". Livrée AUS. Agit seulement avec `audit:kennzahlen_schirm` AN. Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture. AN : deux lectures de plus (Koordination, `state:ln`), à l'ouverture de l'Audit-Mappe.
**Profil** : Geschäftsführung et Administrator (« Lebendiges Unternehmen — Kennzahlen », sous l'Audit-Mappe). Autres profils : rien.
**Rückweg** : clé absente, illisible ou ≠ "an" → l'écran d'hier à l'octet. SQL : `update public.app_config set value = value - 'fix:audit_kennzahlen_quellen_1221' where key = 'read_from';`

**Pourquoi** : recensement C2-NICHT-GELESEN (22.12), n° 57 à 62 (24 mentions) : six indicateurs sur sept disent « Nicht gemessen — Quelle nicht gelesen ». Trois ont une source dans l'app, jamais branchée ici.

**Ce que la clé fait** :
- « Tage von der festgestellten Leistung bis zum akzeptierten LN » (règle validée par COORD2) : du jour de la Schicht à la date de vérification d'un LN accepté (WhatsApp et Excel, saisis déjà acceptés : leur date de saisie). Un LN accepté sans date n'est pas mesuré. Lu dans `state:ln` : aucune migration, car la RPC `v2_ln_ruecklauf_lesen` passe par `schicht_id`, que les LN repris de `state:ln` ne portent pas ;
- « Rückgaben, Pflichten und Kontrollen in Verzug » : compte les Maßnahmen échues et non signalées faites du registre des Nichtkonformitäten, avec la règle de la QM-Übersicht (`audit/parcours.js`). L'écran dit « nur Maßnahmen aus Nichtkonformitäten » ;
- « Vorschläge » : compte les reports et refus motivés, non retirés, de la file de décisions. L'écran dit « angenommen, geändert: keine Quelle » : ces deux gestes ne sont pas enregistrés sous cette forme.

- « Risiken », « Nachweis-Paket », « beobachtete Ergebnisse » : aucune source → « keine Quelle », avec ce qu'il faudrait saisir (décision COORD2).

**Reste « Quelle nicht gelesen »** : toute lecture refusée, en échec ou en cours (jamais 0).

**Fichiers** : `src/modules/kennzahlenSchirm/quellen1221.jsx` (nouveau) ; `src/modules/kennzahlenSchirm/KennzahlenSchirm.jsx` : 4 lignes complétées en place. Généré : `fichenIndex.json`.
**Bancs** : `src/modules/kennzahlenSchirm/__tests__/quellen-1221.test.jsx` (UTC et Europe/Berlin).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an**.
