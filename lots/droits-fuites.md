# Passation — lot « droits-fuites » (LAUF 4, josan-app), 06.11.2026

Tu reprends le lot « droits-fuites » du LAUF 4 de josan-app. Ce fichier te suffit : ne demande rien.

Au début de la session :
- Charge le skill `lauf4-lot` et suis-le.
- Réponds en français, court.
- Ton coordinateur est la session coordinatrice du LAUF 4 (son id est dans `KANAL.md` / `UEBERGABE-KOORDINATOR.md` de cette branche).
- Tu lui envoies RENDU, BLOQUÉ ou RECYCLE avec `send_message` (outil MCP claude-code-remote), en 12 lignes au plus.
- Le propriétaire a délégué ses décisions au coordinateur le 06.11 : toute restriction de droit se tranche par le coordinateur (dans le RENDU ou par BLOQUÉ). N'attends jamais le propriétaire.

## 1. Identité

- Branche : `coord/droits-fuites`. Tu ne pousses que là, en avance rapide, jamais de force-push.
- Tête : `626cee9d9` (tour 3, pas encore relu). Base du lot : `d61b5c158`.
- Tête relue et REJETÉE au tour 2 : `8f4fa7e04`. Ne réécris rien à ou sous `8f4fa7e04`. `7da3731ce` (requête de comptage) est accepté tel quel.
- Commits (sha court, patch-id `git show <sha> | git patch-id --stable`, 12 premiers caractères) :
  - `d304cf10e` 687981bbc7bc — B1 + glocke_zurueckziehen, dokumente, ma_dokumente_meta, team_kontakte (tour 1)
  - `8a6e3c8a1` 3aff9ba866a1 — B2 (tour 1)
  - `db8795799` fa15cb9a270a — B2 dokumentSperre (tour 1)
  - `de2078b49` cb9a619553c8 — tour 2, relectures B1 et B2
  - `5dd408bf6` dc1da0d81b45 — tour 2, voisins
  - `2f596b5c1` 16c2c720baad — inventaire (abbrechen de la Kette fermée par K3)
  - `33f3138f6` 87b948124fa2 — inventaire, droit `kette`
  - `8f4fa7e04` 435cb205e0d1 — tour 2, voisins (manifeste, H2, ordre W4)
  - `7da3731ce` bd005dff62fd — comptage ist sans maId hors fenêtre
  - `626cee9d9` 6fe2f5e472d9 — tour 3
- Ne fusionne jamais une autre branche de lot. Un autre lot (ma-erreichbarkeit) a renuméroté sa migration en 120600 : ne renumérote pas les tiennes.

## 2. Mandat et décisions, dans l'ordre (06.11.2026)

1. Brief de départ : fermer les fuites de droits.
   - B1 : la session Mitarbeiter ne reçoit plus les blobs entiers ist, conf, conf2, verf, wa, qualis, durchfuehrung — seulement sa part.
   - B2 (option 3 du propriétaire) : les pièces médicales de `state:verwaltung` ne partent plus vers les profils sans `dokumente.medizinisch.select` ; la planifiabilité se juge au serveur (`planbar_medizinisch`, oui / non + motif générique).
   - Ajouts : glocke_zurueckziehen, dokumente_vor_ganzer_geste, ma_dokumente_meta, team_kontakte.
   - INTERDITS : deploy, merge, base réelle (prod ou staging), SQL sur une vraie base, PR, force-push, toucher main, identifiant de modèle ou donnée personnelle dans le dépôt. Les migrations ne partent en base que par le coordinateur : staging d'abord, puis prod.
2. Tour 1 rendu, puis relecture : B1 accepté avec réserves, B2 rejeté → tour 2 (8 points B2 + 7 points B1), fait en `de2078b49`…`8f4fa7e04`.
3. Décisions du coordinateur (après le RENDU du tour 2) :
   - `planbar_medizinisch` passe de 15 profils à 7 : ACCEPTÉ. Les 7 : master, chefin, einsatzleiter, teamleiter, lohn, qm, verwaltung. Les 8 qui perdent l'accès : fuhrpark, kraftstoff, fahrgemeinschaft, lnb, material, projektmanager, statistiker, unterkunft (ils voyaient un oui / non et un motif générique par MA et par jour, jamais type ni échéance ; 42501 maintenant).
   - QM garde l'accès par `sonder.lohnsperren_baustelle` : ACCEPTÉ. Ce droit est donc dans `SERVER_GEPRUEFT` (src/lib/rechteKatalog.js).
   - L'effet de bord ist (entrée sans maId hors fenêtre) : ACCEPTÉ. Mesuré en prod par le coordinateur : 106 entrées, toutes dans la fenêtre, 0 dehors. Toutes les entrées ist de prod sont sans maId : un lot suivant écrira le maId côté ist — pas toi.
   - La porte `abbrechen` de la Kette : fermée par K3 (branche k3/fn-kette, droit `kette`). Ne la refais pas ; elle est dans l'inventaire.
4. Tour 2 REJETÉ (preuve `origin/coord/preuves-df-t2`, `PREUVE-T2.md`, commit 78c9afd6f). Tour 3, règle unique du coordinateur :
   - le détail médical d'une pièce (typ_id médical, kategorie, ablauf_am, note de contrôle, nom du type) ne se lit que par la personne elle-même et par les rôles qui lisent déjà la pièce médicale dans Verwaltung — UNE fonction SQL, `med_detail_erlaubt()`, réutilisée partout. Pour les autres : masqué.
   - B-1 : event_log, audit `trg_99_audit` de `ma_dokumente.*` (typ_id, ablauf_am). Banc : TL et QM en direct.
   - B-2 : `verlauf_med_verdeckt_pruefen` lit aussi `ref_text` objet (dokument_geprueft|unklar|ungueltig) et `details.kategorie = 'medizinisch'` (pièce purgée). Banc : TL, QM, Lohn par verlauf_seite et en direct.
   - B-3 : `glocke_meldungen` masque aussi dokument_geloescht, dokument_unklar, tout dokument_* médical ; une MA ne lit jamais la cloche médicale d'une autre. Banc : anna et les 8 rôles retirés.
   - M-1 : `glocke_med_verdeckt` FAIL-CLOSED (pièce introuvable : masquée). Banc : pièce purgée.
   - M-2 : `state:notifv2` — le serveur n'y écrit jamais de cloche médicale ; un banc fige « aucune cloche dok-* ne part en KV » ; inventaire : notifv2 est lu par les Dispo et la MA. Mesuré en prod : 0 « dok-ablauf », 0 « dokument_ », rien à nettoyer.
   - M-3 : toute greffe B2 dont le motif manque lève une EXCEPTION. Banc.
   - a : MA sans maId : plus aucune résolution par le nom du profil (fail-closed). Banc « Bert Brandt ». Le coordinateur relie la seule MA réelle concernée.
   - b : ist sans maId dans une cellule dont la maId est celle de la MA : livrée quelle que soit la semaine ; la fenêtre ne s'applique qu'au repli par nom. Mesurer le coût (sinon fenêtre J−190).
   - c : bancs pour tuer MU02 (J−46), MU16 (1er du mois précédent), MU12 (journal sans typId).
   - d : le serveur fixe `regel` (régime de la maison) ; l'oracle jour par jour pour les 7 rôles est une limite acceptée, à déclarer.
   - e : db-test, l'attente `erwMitarbeiterM1` applique storniert / abgelehnt.
   - f : search_path `public, pg_temp` accepté.
   - RENDU avec sha, patch-id, rouges et mutants.
5. Tour 3 de Wilfrid (DIFFÉRENT du tour 3 de relecture ci-dessus), à faire APRÈS l'acceptation : les clés que la MA lit encore entières — elle voit ce qui la concerne + ce qui est public par nature :
   - unterkunft : la sienne ; notifv2 / notifstatus : les siennes ; lnanfragen / lnklaerung : les siennes ;
   - dokumente / dokumentregister(_zeiger) / fileindex : adressés à elle ou publics ;
   - nichtkonformitaeten : déclarées par elle ou la concernant ; hinweise : à tous, à son équipe ou à elle ;
   - sakrakanal : son équipe ; chatindex : ses conversations ; anschlaege, brett : entiers ;
   - plan:index : gardé si la mesure confirme qu'il ne porte rien de personnel.
   - Méthode : requête de comptage d'abord (docs/DROITS-FUITES/inventaire-ma-cles-lecture-seule.sql), puis projections serveur sur le modèle B1, banc parcours réel, banc 2 MA, fail-closed, rouge / vert / mutant, coût < 100 ms, chaîne, db-test, App.jsx 22520. Aucune réduction pour les profils bureau.

## 3. Fait et accepté (preuve `origin/coord/preuves-df-t2`, PREUVE-T2.md)

- planbar_medizinisch : ok pour les 7 rôles, 42501 pour les 8 retirés et le MA.
- La fenêtre (22023 hors borne, changement d'année).
- Balayage des 16 rôles : hors journal et cloches, aucune pièce médicale.
- Écriture directe de `state:verwaltung` refusée (0 ligne).
- Les 6 migrations rejouables, 0 conflit de fusion avec 78c7a3e0d.
- db-test 826/826, les deux portes à 0, build 0, eigen_viele 85–92 ms (tour 2).
- `7da3731ce` (comptage).

## 4. Fait, pas encore relu (tour 3, `626cee9d9`)

- `med_detail_erlaubt()` dans 120300 (vue ma_dokumente_meta) ; B2 la réutilise par `med_maske()`.
- B2 ⑧ : `med_stueck_verdeckt(dok, typ, wer, kategorie, medizinisch)` — une règle, fail-closed ; `verlauf_med_verdeckt_pruefen` (ref objet, kategorie) ; `audit_med_verdeckt` + `verlauf_med_verdeckt(…, tabelle)` dans la policy `event_log_select` (parent, partitions, event_log_partition_anlegen) ; `glocke_ist_stueck` + `glocke_med_verdeckt` (préfixes dok-ablauf, dok-ablauf-ma, dok-pruefung, dokument-geloescht) dans glocke_meldungen et glocke_zurueckziehen.
- B2 ⑫ : trigger `trg_13_notifv2_ohne_stueck` (retire toute cloche d'une pièce de `state:notifv2`) ; le navigateur ne l'envoie plus (`src/modules/notifications/repository.js`, `sende`, ligne neutre).
- M-3 : `raise exception` (P0001) partout où une greffe B2 manque son motif.
- c : `planbar_medizinisch_fenster(p_heute date default null)`. d : `v_regel := v_regel0` ; le client n'envoie plus `regel` (`medizinUrteil.js`).
- a : `app_state_eigene_ids` / `app_state_eigener_name` redéfinies dans 120000 : en session MA, ni `ma_von_name(profiles.name)` ni `profiles.name`.
- b : `app_state_ma_wochen_kurz` : maId de la cellule pour toutes les semaines, repli par nom dans la fenêtre seulement ; une semaine hors fenêtre sans son id n'est pas parsée ; étiquette par `split_part`. ist_sicht / wkarte_sicht ne filtrent plus les semaines.
- e : `scripts/db-test.mjs` (erwMitarbeiterM1).
- Bancs : `src/__tests__/droits-fuites/b3-tour3-pglite.test.js` 38/38 verts ; sur le code de `8f4fa7e04` : 29 rouges ; DF_ROT : 29 rouges. 15 mutants du tour 3 tous tués (MU02, MU12, MU16 compris ; script : voir §8). Coût (b1-kosten-perf, 2 cas) : monde du tour 2 68–71 ms ; ist sur 26 semaines 86–98 ms.
- Inventaire `docs/DROITS-FUITES/inventaire-fuites.md` à jour.

## 5. Reste à faire (tour 3), avec les critères

1. Lire le résultat des bancs du lot et voisins (droits-fuites, w4, lot-c, h2, rechte, r3638, verwaltung, umzug-u3, m02, K14) : tout vert sauf sim5-t6u, n486, flex-zeilen (rouges AVANT le lot).
2. Rejouer les mutants B1 / B2 des tours 1–2 (dont les repères ont pu bouger) : tous tués.
3. Régénérer les écarts « ausstehend » du manifeste (signatures changées : planbar_medizinisch_fenster(date), verlauf_med_verdeckt à 4 arguments, nouvelles fonctions, trigger) : `node scripts/db-manifest.mjs vergleich` à 0 écart ; les écarts nommés par version 120000…120500 dans `supabase/baseline/manifest-abweichungen.json`.
4. `TZ=Europe/Berlin node scripts/db-test.mjs` : 826/826 (ou plus), EXIT=0.
5. Chaîne LAUF 4 et portes (§8), gate-sweep ERZEUGEN=1 vert ; retirer les artefacts avant commit.
6. eslint propre sur les fichiers touchés ; App.jsx 22520 lignes et les fichiers cités à lignes égales.
7. Commit au-dessus de `626cee9d9`, push, RENDU tour 3 (sha, patch-id, rouges, mutants, coût, limites §7).

## 6. Migrations (aucune posée, nulle part) et jetons App.jsx

Ordre de pose (numérique ; le coordinateur pose, staging puis prod) :
1. `supabase/migrations/20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql`
2. `supabase/migrations/20261106120100_droits_fuites_glocke_zurueckziehen.sql`
3. `supabase/migrations/20261106120200_droits_fuites_dokumente_vor_ganzer_geste.sql`
4. `supabase/migrations/20261106120300_droits_fuites_ma_dokumente_meta.sql`
5. `supabase/migrations/20261106120400_droits_fuites_team_kontakte.sql`
6. `supabase/migrations/20261106120500_droits_fuites_b2_verwaltung_medizin.sql`

Corrigées sur place à chaque tour, numéros inchangés. Chacune porte son ROLLBACK en tête.

App.jsx (`src/legacy/App.jsx`, 22520 lignes, remplacements de lignes seulement, diff contre d61b5c158) :
- l. 446 : la ligne d'imports verwaltung — ajoute `medizinVorab`, `medizinVerdeckt` (medizinUrteil.js) ;
- l. 4036 : `useRechteStand(drole);const[gewaehlteAnsicht,setView]=…` (était `useRechteStand();`) ;
- l. 16451 : `const toggleAb=async(name)=>{…` (était `(name)=>`) — toggleAb attend le serveur ;
- l. 16468 : `const pruefen=()=>{` (était `const gesperrt=m&&(()=>{`) ;
- l. 16472 : `const p=maPlanbarFuerEinsaetze(docs,vwLohn.dokumentTypen||[],eins,sd,new Date(),{maId:m.id});` ;
- l. 16473 : `return p&&!p.planbar?p:null;};const gesperrt=m&&(medizinVerdeckt()?await medizinVorab(pruefen):pruefen());` + commentaire.
Fichiers à lignes égales (ne pas changer leur nombre de lignes) : `src/modules/verwaltung/logic.js`, `src/modules/verwaltung/repository.js`, `src/modules/verwaltung/components/VerwaltungBereich.jsx`, `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx`, `src/modules/notifications/repository.js`, `src/lib/rechteKatalog.js`.

## 7. Pièges et limites

- Homonymes : conf, conf2, wa et durchfuehrung sont rangés par `<tag>_<nom>` — deux homonymes partagent la clé (limite déclarée). Une cellule SANS maId se rattache par le nom (repli), donc aussi aux homonymes.
- Oracle planbar : interrogé jour par jour, `planbar_medizinisch` dit à un des 7 rôles le jour où une pièce cesse de valoir (limite acceptée).
- Le régime est celui de la maison : la prévisualisation d'un changement de régime ne vaut plus pour les types médicaux chez un profil masqué.
- Masquer = la ligne / la cloche n'est pas rendue (pas réécrite en « Nachweis erfasst ») ; l'historique n'est pas réécrit.
- notifv2 : en mode KV pur (sans table de cloches), une cloche d'une pièce n'existe plus nulle part.
- Les greffes B2 (pg_get_functiondef + replace) lèvent si le motif manque : un monde sans H2 177500/177600 rejoue B2 APRÈS H2 (`src/__tests__/h2/_h2-welt.js`, `w4-reihenfolge-31-32` NACH_32).
- La suite complète prend > 50 min : ne la coupe pas avec `timeout 3000`.
- Les sorties console sont muettes sous vitest : le banc de coût écrit sa mesure par `DF_MESSUNG=<fichier>`.
- Artefacts fabriqués à retirer avant commit : `git checkout -- docs/AUTOPILOT/VT2609/LAUF-4 src/diagnose/gate-sweep.json`.

## 8. Commandes exactes

- Bancs du lot : `TZ=Europe/Berlin npx vitest run src/__tests__/droits-fuites/`
- Rouge sans le lot : `DF_ROT=1 TZ=Europe/Berlin npx vitest run src/__tests__/droits-fuites/<banc>`
- Coût : `DF_MESSUNG=$PWD/df-messung.txt TZ=Europe/Berlin npx vitest run src/__tests__/droits-fuites/b1-kosten-perf-pglite.test.js` (puis supprimer df-messung.txt)
- Voisins : `TZ=Europe/Berlin npx vitest run src/__tests__/w4/ src/__tests__/lot-c/ src/__tests__/h2/ src/__tests__/rechte/ src/__tests__/r3638* src/modules/verwaltung/__tests__/ src/__tests__/umzug-u3/ src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js src/__tests__/wortlaut-532-k14-kein-instant-ohne-zeitzone.test.js`
- Mutants : les scripts de la session précédente ne sont pas dans le dépôt ; les refaire (une ligne de migration remplacée, le banc visé doit rougir, restaurer) — liste des mutants du tour 3 au §4.
- db-test : `TZ=Europe/Berlin node scripts/db-test.mjs > log 2>&1; echo EXIT=$?`
- Manifeste : `TZ=Europe/Berlin node scripts/db-manifest.mjs vergleich` (lit le fichier de référence, aucune base réelle).
- Chaîne : `node scripts/v10/lauf4/kontrollen.mjs` (jusqu'au point fixe), `liens.mjs`, `profil-tage.mjs`, `joubar.mjs`, `ecran/leseplan.mjs`, `leser-anker.mjs`, puis `kontrollen.mjs` encore (tous sous `scripts/v10/lauf4/`).
- Portes : `node scripts/v10/lauf4/liens.mjs --plan --controle` (EXIT=0) et `node scripts/v10/lauf4/refus-motif-leer.mjs` (EXIT=0).
- Gate-sweep : `ERZEUGEN=1 TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js src/__tests__/lauf4/`
- eslint : `npx eslint <fichiers touchés>`.

## 9. État de l'arbre

Arbre propre, tout est poussé : `coord/droits-fuites` = `626cee9d9` (vérifié au moment de cette passation).

## 10. Le prochain geste

Lancer les voisins (§8) et lire leur résultat ; puis §5 points 2 à 7, dans l'ordre ; RENDU tour 3 au coordinateur.
