# fix:planspiel_innen_listen_1220

**Clé** : `read_from["fix:planspiel_innen_listen_1220"]` = "an". Livrée AUS.
**Profil** : jedes Büro-Profil mit Planspiel — „Mein Zwilling“, Reiter „Planspiel“, Inneres einer Baustelle und eines Mitarbeiters. Le Mitarbeiter n'a pas de Planspiel ; si un Mitarbeiter ouvrait la vue, il ne verrait que « Du ».
**Rückweg** : clé absente, illisible ou différente de "an" → `listenAn()` (lesen/innen/ansicht/listen1220.jsx) = false : `baustelle.jsx` et `mitarbeiter.jsx` ne montent rien de plus, le balisage est celui de la base 437ee538df, octet pour octet (banc `listen-1220`, ①, sha256 des 7 cas de la base, TZ=UTC et Europe/Berlin). Pour revenir en arrière : mettre la clé à AUS (ou la retirer), sans déploiement.

**Pourquoi** : rapport PLANSPIEL-PROD-1220 § 2.3 et § 4 (manques de type c, points 13 et 14) : les lecteurs de l'intérieur Baustelle et de l'intérieur Mitarbeiter mettent déjà Tagesberichte, Leistungsnachweise et Tankanfragen dans leur modèle, mais aucune vue ne les montrait. Et un Material ou des Fahrzeuge non lus disparaissaient de la frise sans un mot.

**Ce que fait la clé** (vue pure du modèle que le lecteur a déjà rendu) :
- Baustelle : sous la frise de la semaine, un bloc « KW n · Berichte » avec deux listes, Tagesberichte et Leistungsnachweise ; sous une Schicht dont le Material ou les Fahrzeuge n'ont pas été lus, la ligne « Material: nicht gelesen » / « Fahrzeuge: nicht gelesen ».
- Mitarbeiter : dans la semaine de chaque personne, trois listes de plus : Tankanfragen, Tagesberichte, Leistungsnachweise.
- Chaque entrée : date TT.MM.JJJJ et un mot de statut connu (offen, angefordert, eingereicht, abgelehnt, geprüft, akzeptiert, erledigt, …) ; un statut inconnu ne s'écrit pas (aucun code de machine à l'écran) ; une date illisible s'écrit « Datum nicht gelesen ».
- Source absente : « nicht gelesen » (jamais 0). Liste lue et vide : « keine in KW n » (réel, pas un défaut).

**Ce que la clé ne fait PAS** : aucune lecture nouvelle, aucune écriture (ni insert, update, upsert, delete, rpc, ni file d'envoi) ; aucun lecteur changé ; aucune donnée de paie ni montant ; aucun motif d'absence (une absence reste « abwesend ») ; aucun id technique ni ville ; un Mitarbeiter ne voit que lui-même (« Du »). Les listes restent « nicht gelesen » tant que l'hôte ne passe pas leur source (voir la fiche des sources, lot suivant). Sans `planspiel:innen_ansicht_1218` et `planspiel:innen_baustelle_1218` / `planspiel:innen_mitarbeiter_1218`, la clé n'a aucun effet.

**Empfehlung** : an (après `planspiel:innen_ansicht_1218` et les clés des deux intérieurs).
**Lohn/Projekte** : manuell, auf Wunsch des Chefs — cette clé n'y touche pas.
**À allumer avec** : `planspiel:innen_ansicht_1218`, `planspiel:innen_baustelle_1218`, `planspiel:innen_mitarbeiter_1218`, `fix:planspiel_null_1218`.

**Fichiers** : `src/modules/planspiel1215/lesen/innen/ansicht/listen1220.jsx` (nouveau), `baustelle.jsx` (+4 lignes), `mitarbeiter.jsx` (+2 lignes) ; bancs : `ansicht/__tests__/listen-1220.test.jsx`, `ansicht/__tests__/_listen1220-faelle.jsx` (cas communs), `ansicht-spezial.test.jsx` (liste des imports permis : + `./listen1220.jsx`, rien d'affaibli).

**Bancs** : `listen-1220.test.jsx` — ① AUS = octet de la base (7 cas, toute valeur non « an », carte illisible, contre-épreuve : AN change le balisage) ; ② AN : chaque liste rendue, « nicht gelesen », « keine in KW n », « Du » seul, 0 paie / motif / id / ville ; ③ aucune écriture ni dépôt ni Supabase dans le module de vue, pas de `<select>`, pas de px sauf 1px, pas de lookbehind.

**Standardwerte** : `fix:planspiel_innen_listen_1220` = aus (absente = aus).
