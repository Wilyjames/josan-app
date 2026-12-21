# fix:planspiel_innen_listen_baustelle_1220

**Clé** : `read_from["fix:planspiel_innen_listen_baustelle_1220"]` = "an". Livrée AUS.
**Profil** : jedes Büro-Profil mit Planspiel — Inneres einer Baustelle, Band „Unterkunft“. Le Mitarbeiter n'a pas de Planspiel (« Du » seul s'il l'ouvrait).
**Rückweg** : clé absente, illisible ou ≠ "an" → `innenListenBaustelle()` (host/innenListenBaustelle1220.js) rend le MÊME objet, rien n'est lu (banc `innen-listen-baustelle-1220`). Retour : clé AUS, sans déploiement.

**Pourquoi** : rapport PLANSPIEL-PROD-1220 § 4 pt 13 : la source `unterkunft` de l'intérieur Baustelle n'était lue par personne (« nicht gelesen »).

**Ce que fait la clé** : à l'ouverture d'une Baustelle, avec l'écran `unterkunft`, appelle les lectures EXISTANTES `unterkunftRepository.liste()` et `unterkunftZuordnungRepository.liste()`, croise belegungen et Zuordnung (quelle Baustelle loge quand) et passe `[{ ma, baustelle, von, bis }]` : id de la personne, id de la Baustelle (par le nom), période commune. Belegung sans id de personne, Zuordnung d'une Baustelle inconnue : écartées. Échec de lecture : « nicht gelesen ». Tables vides : liste lue et vide (0 réel).

**Ce que la clé ne fait PAS** : aucune écriture (seul `.liste()` des deux dépôts, banc) ; ni nom, ni lieu, ni ville, ni prix, ni lit, ni capacité ; aucune paie, aucun motif d'absence, aucun Projekte ; aucun fichier épinglé.

**Empfehlung** : an (avec `planspiel:innen_baustelle_1218`).
**Lohn/Projekte** : manuell, auf Wunsch des Chefs — cette clé n'y touche pas.
**À allumer avec** : `planspiel:innen_ansicht_1218`, `planspiel:innen_baustelle_1218`.
**Fichiers** : `src/modules/planspiel1215/host/innenListenBaustelle1220.js` (neuf), `host/innen.js` (1 import, 1 appel) ; banc `host/__tests__/innen-listen-baustelle-1220.test.js`.
**Bancs** : ① AUS = même objet, 0 lecture ; droit, autre domaine, échec, table vide ; ② bout en bout avec le lecteur Baustelle ; ③ seul `.liste()`, aucune écriture.
**Standardwerte** : aus (absente = aus).
