# concept:v2_sicht_baustelle_1220 — Rechte je Baustelle: verborgene Baustelle nur „nicht verfügbar“ (Konzept §16.5, §10.2)

**Clé** : `read_from["concept:v2_sicht_baustelle_1220"] = "an"` — AUS par défaut (absente). Client seulement
(`src/modules/v2/anschluss/baustelleSicht1220.js` lit la clé et le droit et porte le filtre ; `src/modules/v2/anschluss/sicht.js` l'appelle par ses crochets).
Écrans servis : tout ce qui passe par `sicht.js` (Lage, Wochenplan, Doppelbelegungen, Dossier, Vergleich, Krise, Josan V2).
Aucun écran n'est modifié. Il faut l'état réel déposé (`concept:v2_echte_daten_1217`), comme avant.

**Décision du Chef (20.12.2026, 21:22Z, §10.2 / §16.5 ; MESSAGES-C3.md, bloc « C3 21:23Z »)** : OUI. « Un salarié qui travaille sur
un chantier que l'utilisateur n'a pas le droit de voir apparaît SEULEMENT comme « nicht verfügbar », sans nom de chantier, sans
personne, sans motif ni horaire du chantier caché. Ce même périmètre vaut PARTOUT : écrans, exports, historique, assistant. »

**Profil** : alle Profile mit dem Recht „plan“. Eingeschränkt wird nur ein Konto, für das die Tabelle `v2_baustelle_sicht_1220`
mindestens eine Zeile hat (BESOIN COORD2). Ohne Zeile: alles wie heute.

**Retour / Rückweg** : clé ≠ "an" → la porte rend le MÊME lecteur (aucun champ `baustellen`), la marque de mémo vaut 0, aucune lecture
serveur : chaque forme d'écran est identique à l'octet (banc : porte posée = porte vide, 5 profils, clé absente et « aus »).

## Ce que fait la clé AN
- Le droit est lu une fois par compte (`public.v2_sichtbare_baustellen_1220()`, relu toutes les 10 min) et posé sur le lecteur V2 :
  `L.baustellen` = index en Map des chantiers visibles. Aucun recalcul au démarrage ni dans le relais appStand : le lecteur est mémorisé
  (`aktuellerLeser`) et ne change qu'avec la version du droit lu.
- Un verdict d'un chantier caché : SEULEMENT `nicht verfügbar` (aucun nom, aucune Schicht, aucune équipe, aucun motif, aucune source ;
  l'id est remplacé par une empreinte).
- Dans une liste (Lage, Wochenplan, variantes) : le chantier caché ne figure pas ; la somme de la Lage est recomptée sur le visible.
- Doppelbelegung entre un chantier visible et un caché : la personne reste (elle est sur le chantier visible), l'autre côté = `nicht verfügbar`,
  sans heure ni phrase.
- Tout texte qui nomme un chantier caché (« Baustelle Süd · … », le nom seul comme mot entier) ou l'id d'engagement d'un chantier caché →
  `nicht verfügbar`.
- `propagation/sichtbarkeit.js verdiktFuer` : même index Map ; ni l'id ni l'état du chantier caché.
- Lecture en cours, refus ou erreur : FERMÉ (tout chantier nommé est caché). Fonction absente (migration pas posée) ou aucun client
  serveur déposé : la règle d'aujourd'hui.
- Jamais : un montant, un nom de salarié de plus qu'hier, un motif d'absence. Ni paie, ni Projekte.

## BESOIN COORD2
Aucun droit par chantier n'existe en base (`app_state_lesbar` est par clé). SQL écrit, NON posé :
`docs/plan-1217/compte3/besoins/concept-v2-sicht-baustelle-1220.sql` (table + RLS + fonction ; nom proposé
`20261220710000_v2_sicht_baustelle_1220.sql`) et son inverse `concept-v2-sicht-baustelle-1220.down.sql`.
- Preuve TEXTE dans le banc normal (⑤) : idempotence, RLS et politiques, seule fonction de droit existante (`hat_recht`), inverse qui retire
  tout, aucun mot de paie.
- Preuve PGlite (`concept-v2-sicht-baustelle-1220.pglite.mjs`) : **NON PROUVÉE sous la garde n°46 : à jouer par COORD2 en mode autorisé
  avant la pose.**
Le code marche sans la migration (fonction absente : la règle d'aujourd'hui).

## À allumer avec
`concept:v2_echte_daten_1217` (AN en prod), APRÈS la pose de la migration et la saisie des lignes par un compte `rechte.write`.

**Empfehlung: aus** jusqu'à la pose de la migration ; ensuite `an`. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`src/modules/v2/anschluss/baustelleSicht1220.js` (neuf : clé, lecture du droit, porte ET filtre) ; `src/modules/v2/anschluss/sicht.js`
(lignes complétées, aucune ligne ajoutée : porte `baustellenPorteSetzen` et crochets ; sicht.js reste une feuille) ;
`src/modules/v2/anschluss/echt.js` (ligne complétée : charge la porte, comme `namenSicht.js`) ; `src/modules/v2/propagation/sichtbarkeit.js`
(index Map) ; ligne dans `src/modules/v2/pilot/plan.js`. `src/supabase.js` : inchangé.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/anschluss/__tests__/sicht-baustelle-1220.test.js` : AUS = octet ; AN = aucun champ de Süd (nom, personne seule, ids) dans
Lage, Wochenplan, Doppelbelegung, verdict seul, Vergleich, Krise, verdiktFuer ; lecture du droit (fermé pendant la lecture) ; contre-épreuve ;
⑤ preuve texte du SQL.

## Limites déclarées
- Un verdict passé SEUL (hors liste, ex. `reel.js`) ne connaît pas les autres chantiers : son motif n'est nettoyé que de la forme
  « Baustelle X · ». Les listes (Lage, Plan, Doppelt, Vergleich, Krise) nettoient aussi le nom seul et les ids.
- Les compteurs des annexes de la Lage (parallel, vertrag…) ne sont pas recomptés ; leurs textes sont nettoyés.
