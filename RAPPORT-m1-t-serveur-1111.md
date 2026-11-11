# RAPPORT — m1/t-serveur-1111 (M1.t-serveur : migrations Team, points 1, 4, 8 + borne vidéo point 2)

Source des points : `RAPPORT-claude-komm-12-b.md` §4 (branche `origin/claude/komm-12-b`).
Base : `origin/coord/train-ecrans-5` @ac82d59cc (train 29). Rien n'est posé : ni staging ni prod.

## 1. Fait

### Point 1 — pièces jointes dans les groupes : FAIT, banc vert, poussé (ada23df29)

Migration **20261111410000_team_serveur_gruppen_anhaenge.sql** (additive ; aucune fonction existante modifiée).

- Pourquoi une table propre et pas `app_state file:<id>` : un Mitarbeiter ne lit un `file:` que par la liste blanche
  de `app_state_ma_lese_datei` ; un membre Mitarbeiter d'un groupe n'aurait jamais ouvert la pièce. Par analogie avec
  20261108220200 (Sprachnachricht du chat MA), la pièce vit dans sa table et sa porte est celle du fil. Aucun juge de
  `app_state` touché.
- Table `team_gruppen_anhaenge` (ort, nachricht, von, name, mime, groesse, daten, am) ; clé primaire (ort, nachricht) ;
  index (von, am) pour le quota, (ort, am) pour la lecture « depuis » ; RLS sans policy ; classée `betrieb`.
- `ort` = `dispo` (Ganzes Team) | `alle` (Alle Mitarbeiter) | `gruppe:<uuid>`.
- RPC (authenticated, service_role ; jamais anon) :
  - `team_anhang_senden(p_ort, p_id, p_inhalt jsonb, p_datei jsonb)` → `{ id, neu, anhang:{name,mime,groesse} }` — le
    message ET la pièce en une transaction, par les fonctions d'envoi d'avant (mêmes portes, mêmes cloches).
    `p_datei = { name, mime, daten(base64 nu) }`. Texte vide → le nom du fichier.
  - `team_anhaenge_lesen(p_ort, p_seit)` → `{ <id message>: {name,mime,groesse} }`, sans octets, une lecture par fil.
  - `team_anhang_lesen(p_ort, p_nachricht)` → `{ name, mime, groesse, daten }` ; 42501 uniforme (absent, retiré, non-membre).
- Bornes : jpeg, png, webp, gif, pdf, docx, xlsx ≤ 2 600 000 octets ; mp4, quicktime, webm ≤ 6 000 000 octets ; en-tête
  des octets vérifié ; 40 pièces / 60 Mo par personne et 24 h (54000).
- Collisions : rejeu du même id → `neu:false` sans doublon ; autre auteur → 42501 ; message déjà parti sans pièce → 22023.
- Interrupteur serveur : aucun (capacité neuve, rien de réduit). L'écran garde `GRUPPE_ANHANG_SERVER = false` jusqu'à la pose.
- Retour arrière : les six `drop function` de l'en-tête de la migration ; la table reste.
- Contrat annoncé sur le bus à M1.t-dispoteam, M1.t-mateam, M1.t-chat (ids …e8tj, …k2tr, …ze1m).

Banc d'inventaire mis à jour AVEC la migration (même commit) : `supabase/baseline/manifest-abweichungen.json`,
`ausstehend["20261111410000"]` (35 écarts déclarés, inséré AVANT l'entrée 20261105030100 pour ne pas se heurter à
l'ajout 208000 de a/rev-chat). À retirer par A.mig après la pose et la réécriture du manifeste.

### Point 8 — photos de groupe : RIEN À REFAIRE côté serveur

Déjà servi par 20261110111000_team_bilder_schlank.sql, **en prod** (présente dans manifest-produktion.json) :
`team_gruppen_meine_schlank`, `dispo_gruppe_lesen_schlank`, `alle_kanal_profil_lesen_schlank`, `team_bilder_lesen`.
Client : `src/modules/chat/bilderSchlank.js`. Non vérifié : que tous les écrans dispoteam passent bien par les lectures
« schlank » (c'est le côté écran, M1.t-dispoteam). Aucune migration écrite pour ce point.

## 2. Pas fait

- **Point 4 (anniversaires : refus / confidentialité)** — rien d'écrit. Conception retenue, non codée :
  table `team_geburtstag_privat` (clé = id de la fiche Mitarbeiter, `verborgen`, jamais de DELETE) ; RPC de lecture et
  d'écriture de SON propre choix ; `team_alle_geburtstage_heute` redéfinie pour l'honorer, derrière l'interrupteur
  `app_config.read_from["geburtstag_privat"] = "ein"` (absent = AUS, comportement d'aujourd'hui) ; la RPC de lecture
  rend l'état de l'interrupteur pour que l'écran (M1.c-ma2) ne montre le réglage que s'il a un effet.
  Question ouverte pour le chef : un Mitarbeiter SANS compte ne peut pas refuser lui-même ; il n'existe pas de droit
  `personal.write` (seulement `personal.select`) pour le faire à sa place. Le Wortlaut ne dit rien sur les anniversaires.
  Numéro prévu : 20261111410100.
- **Point 2 (vidéos)** — RENDU « FAUTE » à A.l-revue-a NON envoyé, banc `.rouge` non écrit. Constat prêt :
  `src/lib/files.js:18` — `if(data.length>DATEI_DATA_URL_MAX)throw new Error("Datei zu groß (max. ~2,5 MB)");`
  avec `DATEI_DATA_URL_MAX = 3400000` (`src/lib/dateiGrenze.js:4`), la même borne pour une vidéo que pour un document.
  Côté serveur, aucune borne sur la taille d'une valeur `app_state` n'a été trouvée ; la seule est le bucket
  `kv-dateien` (8 Mo par objet, 20261027030000). Proposition : une borne vidéo distincte (≈ 8 000 000 caractères de
  data-URL, soit ~6 Mo de vidéo), alignée sur le bucket et sur la borne vidéo de 410000. Pour les GROUPES, la borne
  vidéo est déjà portée par 410000 (6 000 000 octets).
- **RENDU (wagon) à A** pour le point 1 : non envoyé (arrêt demandé avant).

## 3. Bancs joués (codes nus)

| Banc | Résultat | Code |
|---|---|---|
| `src/__tests__/team-serveur-1111/team-serveur-anhang-pglite.test.js` | 24/24 | 0 |
| le même, `TS_ROT=1` (sans la migration) | 22 rouges, 2 verts | 1 |
| `node scripts/db-manifest.mjs vergleich` avant la déclaration | 35 écarts non acceptés | 1 |
| `node scripts/db-manifest.mjs vergleich` après | 0 écart (55 acceptés) | 0 |
| hygiene-base, wortlaut-477-migrationen, agenten-migrationen-drei-entscheidungen, team-t2k, komm-12, team-confort-1011, team-ma-dispo-k7, team-dispo-server-k7, ma-chat-plus, okt-tabellen-pglite, dispoteam-gruppe-pglite (après la migration) | 45 fichiers, 420/420 | 0 |

Non joué : ces mêmes bancs AVANT la migration (pas de chiffre « avant ») ; la suite vitest complète ; `npm run test:db`.

## 4. Demande à A.mig (quand le wagon sera rendu)

Pose de 20261111410000 seule, staging puis prod ; aucune dépendance d'ordre avec d'autres migrations en attente ;
retour arrière = les `drop function` de l'en-tête. Ensuite retirer `ausstehend["20261111410000"]` et réécrire le manifeste.

## 5. POINT D'ARRÊT

Arrêt sur ordre de la relève (PROTOCOLE §8, M1.chef-modules, 11.11). Tête : voir `git log -1` de la branche.
Reprise, dans l'ordre : ① RENDU (wagon) du point 1 à A ; ② point 4, migration 20261111410100 + banc
`team-serveur-geburtstag-pglite` + contrat à M1.c-ma2 ; ③ point 2, RENDU « FAUTE » à A.l-revue-a avec banc `.rouge` ;
④ point 8, confirmer avec M1.t-dispoteam qu'aucune lecture ne renvoie encore les photos entières.
Fautes reçues non traitées : aucune (boîte du bus vide).

## 6. Écart à la règle §7 (signalé, non réécrit)

Le commit **ada23df29** (point 1), déjà poussé, porte une ligne « Co-Authored-By » avec un nom de modèle : la consigne
de M1 (mise en file à 03:54Z) n'a atteint cette fenêtre qu'à 09:00Z, après le push. Il est laissé tel quel (aucun
force-push). Les commits suivants n'en portent pas.
