# fix:planspiel_innen_organisation_1220

**Clé** : `read_from["fix:planspiel_innen_organisation_1220"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js.
**Profil** : jedes Büro-Profil, das im Digitalen Zwilling den Modus „Organisation“ öffnet (`OrganisationEcht.jsx`, sous `concept:v2_profile15_ecran_1220`).
**À allumer avec (condition serveur)** : `concept:v2_zwilling_echt_1218` = "an" — la RPC lit `v2_zwilling_echt_an()` et refuse sinon (55000 → « nicht gelesen »). **Dans la carte de la prod mesurée à 13:30Z (CLES-PROD-1330.tsv), cette clé est ABSENTE** : la clé de ce lot seule ne change rien à l'écran (aucun dégât : « nicht gelesen » comme avant). Décision de pose : Chef / COORD2.
**Rückweg** : clé absente, illisible ou différente de "an" → aucun appel ; `zeilenMitKonten` rend les lignes reçues elles-mêmes : HTML des 9 scènes de V2Modi identique à l'octet à la prod d427e8be69 (après fusion ; d'abord mesuré sur af681c95c5) (banc ①, empreintes `src/modules/v2/ansicht/zwilling/__tests__/fixtures/organisation-1220-aus.json` calculées sur d427e8be69). SQL : `update public.app_config set value = value - 'fix:planspiel_innen_organisation_1220' where key = 'read_from';`

**Pourquoi** : ordre n°102, lot Organisation. Relevé `docs/plan-1217/compte3/INNEN-BRANCHEMENT-1220.md` (branche c3/innen-releve-1220) : l'écran est monté par V2Zwilling SANS `daten` → Konten 15/15, Personen 15/15 « nicht gelesen », Kapazität 15/15 « nicht gemessen », Ergebnisse 34/34 « nicht gelesen ».

**Ce que fait la clé AN** : une lecture à l'ouverture, la MÊME que l'écran Büro de ce Zwilling (`ReelModi.jsx`, `BueroEcht.jsx`) : RPC `zwilling_buero_offen_lesen` (migration 20261218510000 ; garde serveur bureau ; profil `lohn` exclu par le serveur), par la porte commune `kern/appTor.js` (aucun import de `supabase.js`), garde client `bueroTor.js` (Mitarbeiter ou sans profil : AUCUN appel). Seul le **nombre de comptes par profil** est gardé → ligne « Konten ». Un profil absent de la réponse (lohn) garde « nicht gelesen », jamais 0.

**Ce que la clé ne fait PAS (déclaré, rien d'inventé)** :
- **Personen / « mit mehreren Funktionen » / « Funktion besetzt »** : restent « nicht gelesen » — aucune lecture existante ne lie un compte à une personne (un Zweitkonto n'est pas une 2e personne). BESOIN : un lien compte → personne lisible (sans migration ici).
- **Abwesend** : aucune absence n'est lue (la seule source des absences est la paie, jamais lue ici) ; jamais de motif. Banc PIÈGE : une réponse portant noms, e-mails, motifs, montants, villes → rien à l'écran.
- **Kapazität** : « nicht gemessen » — aucune plage de travail du bureau n'existe dans l'app. BESOIN.
- **Ergebnisse** : « nicht gelesen » — aucun fait par profil hors paie ne correspond à leurs clés (`profile15.js`) ; les « offen » de la RPC ne sont pas des Ergebnisse.
- Aucune écriture, aucune minuterie, aucune paie, aucun nom ni id à l'écran.

**Fichiers** : `src/modules/v2/ansicht/zwilling/organisationKonten1220.js` (`ORGANISATION_1220_SCHALTER`, `organisation1220An`, `bueroAntwortLesen`, `kontenAusBuero`, `zeilenMitKonten`) ; `src/modules/v2/ansicht/zwilling/OrganisationEcht.jsx` (import, 2 lignes d'état/effet, la ligne des Zeilen).
**Bancs** : `src/modules/v2/ansicht/zwilling/__tests__/organisation-konten-1220.test.jsx` (① AUS = octet, ② calcul, ③ PIÈGE, ④ garde) ; `…/organisation-konten-1220-browser.test.js` (Chromium, vite local, client factice : AUS 0 appel ; AN 1 appel, Konten 1/2/0, lohn « nicht gelesen », Personen « nicht gelesen », aucun piège ; Mitarbeiter : aucun appel).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an** — nach Relecture. Indépendante des autres clés 1220.
**Paie/Projekte : non concernées.**
