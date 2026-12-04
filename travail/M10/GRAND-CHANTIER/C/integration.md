# C5 fiche-integration — rapport FINAL (M10-C5, 04.12 ~20:10Z)

Branche **`m10/c-integration-1204` @873c8ae212** (poussée, sans force), base prod `ecb654f141`, worktree `/home/user/wt/c-integration`.
Commits signés M10-C5 / m10@bus, sans attribution. Rien posé (ni staging ni prod), ni PR, ni main.

## 1. Fusions de l'équipe
- C4 `m10/c-tracker-lose-1204` @ad5aaa9a33 (final) ; C3 `m10/c-mail-verlauf-1204` @7e227f4e6c (final) ;
  C1 `m10/c-circuit-pglite-1204` @9b2c3f24a1 (final) ; C2 `m10/c-circuit-chromium-1204` @93f88b1588 (final).
- `git merge-tree` de la tête : PROPRE contre m11/projekt-format-1204 @4b0dad7fb4, m12/projekt-format-1204 @47c11e5213,
  m13/ln-format-1204 @06114eb323, m9/hotfix-schrift-1204 @71b006fc36 (la branche M9 existe maintenant).

## 2. Clés neuves (toutes AUS par défaut ; AUS = hier à l'octet ; fiche docs/schalter/<clé>.md)
| clé | où | défaut / décision |
|---|---|---|
| `ln:versand_text_1204` | client | D-C3-9 |
| `ln:versand_spur_1204` | client | D-C3-8 |
| `ln:freigabe_buero_lnprojekt_1204` | client | D-C2-5 (M10 pt 55) |
| `ln:nummer_kopf_1204` | client (lecteur pur schalterKarte) | M10 pt 53 |
| `ln:nummer_geburt_rolle_1204` | serveur (SQL) | D-C2-1 (M10 pt 56) |
| `ln:mail_baustelle_1204` | serveur (edge ln-mail) | D-C3-6 / C1-D4 |
| `ln:mail_nummer_pflicht_1204` | serveur (edge) | D-C3-5 / C1-D3 |
| `ln:mail_verlauf_1204` | serveur (edge + SQL) | D-C3-10 / C1-D6 |
| `ln:mail_signatur_pflicht_1204` | serveur (edge + SQL) | C1-D2 (M10 pt 8) |
| `projekte:nachtrag_teilbetrag_1204` | client | C4-D5 |
| `projekte:ln_menge_ab_null_1204` | client | C4-D6b |
| `projekte:rechnung_mehrere_ln_1204` | client | M10 pt 33 |
| `projekte:budget_bestellt_referenz_1204` | client | M10 pt 34 |
| `projekte:lv_summe_tracker_1204` | client | C4-D2b |
| `projekte:ln_zeile_korrigieren_1204` | client | C4-D6a (couche données) |
C4-D2, D3a/b, D4 : sous la clé existante `projekte:nachtrag_modell_1203` + case cochée (hors modèle = hier).

## 3. Pour la pose (M3)
- **Migrations** (plage équipe C) : `20261204202010_ln_mail_verlauf_1204.sql` (crée `public.ln_mail_verlauf_eintragen(bigint)`) ;
  `20261204202020_ln_mail_signatur_1204.sql` (crée `public.ln_mail_buero_signiert(text[])`, lecture seule) — SECURITY DEFINER, search_path '',
  service_role seul ; `20261204202030_ln_nummer_geburt_rolle_1204.sql` (**redéfinit** `public.ln_nummer_ziehen(text,integer)` et
  `public.ln_nummer_zuordnen(text,integer,integer,text)`, même signature, corps de 20261204000100, seule la garde de droit change sous la clé).
  Inverses : `supabase/rollback/20261204202010_…`, `…202020_…`, `…202030_…_inverse.sql` (ce dernier rejoue les corps de 20261204000100).
- **Edge à redéployer** : `ln-mail` (index.ts, kern.js ; partagé : src/modules/projekte/lnVersand/lnMailRegeln1204.js).
- **Fichiers M12 touchés (arbitrage M3)** : `supabase/functions/ln-mail/index.ts`, `supabase/functions/ln-mail/kern.js`,
  `src/modules/projekte/lnVersand/LnVersandSchirm.jsx`, `lnVersandDaten.js` ; neufs dans le dossier : `lnVersandText.js`, `lnMailRegeln1204.js`
  (+ bancs). `lnMailRegeln.js` : touché puis rendu (D-C3-6 d95f7175a5 retiré par 9ffb322072), aucun écart final.
- **Fichiers M13 touchés (arbitrage M3)** : `src/modules/ln/projektBuero.js` (une condition), `src/lib/dokument/objekt.js` (`dokumentFeld`) ;
  neufs : `src/modules/ln/lnBuero1204.js`, `src/lib/dokument/lnNummerKopf1204.js`.
- **Fichiers M11 touchés (arbitrage M3)** : `src/modules/projekte/eingabe.js`, `ntAntrag.js`, `components/TrackerAntrag.jsx`, `repository.js`,
  `alarmZentrale.js`, `lvCockpit.js`, `tracker.js`, `nachtragModell.js`, `trackerDaten.js`, `components/LvLosePanel.jsx` (3 montants de l'en-tête,
  même présentation) ; neuf : `trackerSchalter1204.js`. Aucune retouche de présentation chez M9/M11/M12/M13.

## 4. Liste consolidée (DEFAUTS.md + passations)
**Corrigé** (un défaut par commit ; banc rouge des collègues avant, banc C5 vert après, UTC et Berlin) :
- C4 : D2 @fd5e382498 · D3a/D3b @e20220c421 · D4 @8a74947bba · D5 @f91c9416f3 puis sous clé @f292a902d9 · D6b @fb1e4c3810 puis sous clé
  @9886fb5d65 · D2b @e0098b5b17 · D6a (couche données) @7a3c9b81bc · pt 33 @47fae71b86 · pt 34 @8ed7402a78.
- C3 : D-C3-1 @819976d367 · D-C3-2 @e3cb9e5631 · D-C3-3 @7e4cc02ca9 · D-C3-4 @87048e4d1e · D-C3-7 @5d0345dc09 · D-C3-9 @6dae6a9fff
  (+18eaf75fa8, 4ebe312dbd : placement sans conflit M12) · D-C3-8 @0155fdfe41 · D-C3-6 @45bbd1dde9 · D-C3-5 @0a60bb2380 · D-C3-10 @319219926a.
- C1 : C1-D2 @48f3732437 · C1-D3 = D-C3-5 · C1-D4 = D-C3-6 · C1-D6 = D-C3-10.
- C2 : D-C2-5 @dc17d942f1 · pt 53 (numéro dans l'en-tête) @4dca48221a · D-C2-1 @4321485b4d · D-C2-6 = D-C3-10 · D-C2-2 = C1-D3 (refus d'envoi
  seulement ; le rattrapage du numéro reste). Porte visuelle LN-Versand @fd86e68ede.
- Note bancs : sous AUS, les cas rouges de C3/C4 (et les `it.fails` de C1) restent rouges/attendus : la correction n'agit que clé AN, prouvée
  par les bancs C5 qui posent la clé. Les cas `defaut` de C1/C2 ne sont PAS passés en `it` : ils jouent la clé AUS, et le harnais de C1 appelle
  kern.js directement (pas l'edge index.ts où vivent D-C3-10 et C1-D2), C2 joue l'app construite sans mes clés. Les passer en `it` les
  rendrait rouges ; la preuve AN est dans les bancs C5 (chemin réel de l'edge, PGlite).
**Retiré, avec raison** : D-C2-4 @c37b5dec89, retiré par @3148f34736 (décision M10 pt 57 : choix de M3 entre client et grant ciblé) ;
la preuve SQL n'est pas reproductible dans le décor PGlite (il accorde l'UPDATE de table) : elle reste celle de C2 (son rapport).
**Transmis** :
- C4-D6a, le geste à l'écran « korrigieren / entfernen » (TrackerLos.jsx, présentation) → M11.
- D-C2-4 (upsert LN-Versand 42501) → M3 (pt 57). Défauts visuels V-C2-1…6 → M3 (pt 58).
- D-C2-3 / lnb sans vue « projekte » (roles.js interdit) → M3 / propriétaire.
- C1-D3 / D-C2-2 rattrapage du numéro d'un LN né avant la lettre (lnNummerNoetig sans appelant) → M13 ; question 17 de la fiche.
- C1-D5 (repli A-Nummer, anrs vides) et C1-D7 (fraîcheur dokumente:blob) : constats sans banc → M12 / M3 (fait de prod, pt 9).
**Reste** :
- C4-D1 / C1-D1 (Abruf PROPOSÉ à la Freigabe + table Tätigkeit → position, confirmé d'un clic, M10 pt 7/31) : PAS codé. Il faut lire les
  lignes de travail du LN dans le gabarit (tabellen × colonne taetigkeit, M13) et un geste de confirmation à l'écran (M11) ; la table de
  correspondance est une donnée à saisir (question 15). Bancs rouges C4 « D1 » et C1 ⑩ inchangés.
- Revue visuelle M3 (bus travail/M3/revue-int15-1204/DEFAUTS.md) : n°10 titre LV & Lose (LvLosePanel.jsx l.235), n°23 erreur brute
  « (PGRST301) » au LN-Versand, n°24 grille des onglets 390 `.lnv-reiter` : présentation M11/M12, non touchés.
- Soupçons C3 sans banc (« Jetzt versenden » après échec, erneut embarquant des LN jamais partis, CC/BCC sans To, conversation partie 1,
  jeton au Testmail affiché « Adresse nicht freigegeben », commentaire Vault) : non traités.

## 5. Repris / corrigé / retiré
- Repris de l'agent précédent : fiche propriétaire (relue, complétée : A-Nummern, SAP-Nr., accès LN-Manager, questions 12–17), bancs de
  référence (28 légers 310/310, 7 PGlite 97/97, UTC+Berlin), RELAIS-integration.md.
- Retiré, avec raison : D-C3-6 d95f7175a5 (revert 9ffb322072, ordre M10 « attend la propriétaire ») puis refait sous clé après sa réponse
  (45bbd1dde9). D5 et D6b d'abord corrigés sans clé, repassés sous clé (décision M10 « tout sous clé AUS »).
- Le rouge C1 « ⑧ e-mail » vu à l'intégration venait du banc C1 (URL attendue non encodée) ; C1 l'a corrigé (@9b2c3f24a1).

## 6. Porte visuelle (règle de la propriétaire, PORTE-VISUELLE-1204)
Écrans de mon lot touchés : UN seul écran à nouveaux éléments, l'onglet « Verlauf » du LN-Versand (M12 en refonte) :
champ « Text für diesen Versand » (ln:versand_text_1204) et ligne « von … · Message-ID … » (ln:versand_spur_1204). Les autres corrections
n'ajoutent rien à l'écran : D2b (3 montants dans l'élément existant « Alle Lose », même présentation), refus ohne_nummer / ohne_signatur
(texte dans le message d'erreur existant), D-C2-5 (refus dans la boîte de Freigabe existante), pt 53 (le numéro dans le champ d'en-tête
existant), le reste est serveur / données.
Pour ne pas dupliquer M12 : mes deux éléments prennent SON vocabulaire (`lnv-feld lnv-feld-breit`, `lnv-meta`, aucune règle CSS ajoutée),
et la porte est jugée sur la fusion tête C5 + m12/projekt-format-1204 @47c11e5213 (arbre temporaire, jamais poussé), clés de PROD
(ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf, ln:mail_ms_1203) + mes deux clés AN, données inventées.
Captures (regardées une à une) : bus `travail/M10/captures-visuel-1204/C5-integration/` lnv-an-{light,dark}-{390,1280}.png, lnv-aus-light-{390,1280}.png.
| défaut | corrigé | capture |
|---|---|---|
| champ texte en `lnv-zeile` + `lbl` (ancien style, pleine ligne, libellé à côté) | libellé au-dessus, majuscules légères, largeur 720 max comme les champs de M12 (@fd86e68ede) | lnv-an-light-1280, lnv-an-light-390 |
| ligne adresse/Message-ID : classe propre sans style | `lnv-meta` (--t-klein, --tx-muted), Message-ID coupé proprement (overflow-wrap de .lnv-haupt) | lnv-an-dark-390, lnv-an-light-1280 |
Mesures Chromium (390 et 1280, clair et sombre) : débordement horizontal 0 ; mes éléments : graisses 600 (libellé, comme les libellés de M12)
et 400 ; contraste muted ≈ 5,9:1 clair, ≈ 7:1 sombre (AA). La carte entière montre 3 graisses (400/600/700) dès l'AUS : vient de la refonte
M12 (titre), pas de mon lot → signalé à M12. Condition : n'allumer ln:versand_text_1204 / ln:versand_spur_1204 qu'APRÈS la pose de la refonte
M12 (sans elle, les deux éléments n'ont pas leur style). AUS = hier à l'octet (bancs md5 verts).

## 7. Bancs (tête finale @873c8ae212, sous /home/user/rapports/banc.sh, UTC ET Europe/Berlin)
- `src/modules/projekte` entier (161 fichiers, PGlite compris) + les 28 légers Offenbach : 1296 verts, 12 rouges dans les deux fuseaux.
  10 rouges VOULUS (clé AUS) : C4 D1, D2b, D5, D6a, D6b ; C3 D-C3-5, -6, -8 ×2, -10. 2 rouges = mes deux cas PGlite D-C2-1 (AUS) et
  preuve D-C2-4, faux dans le décor (droits du banc) : D-C2-1 corrigé, preuve D-C2-4 retirée, @873c8ae212 ; rejoué vert au lot suivant.
- Mail / OF-1 / OF-2 / OF-3 / C1 circuit / bancs C5 (24 fichiers, PGlite) : 255 verts, 5 rouges VOULUS (C3 sous AUS : D-C3-5, -6, -8 ×2, -10),
  5 « expected fail » (it.fails de C1 : D1, D2, D3, D4, D6), identiques en UTC et Berlin. Mes bancs : offenbach-mail-1204-c5-antworten-pglite
  (AUS ×3 projets, D-C3-5/6/10, C1-D2, D-C2-1), ln-versand-spur/text-1204-aus (md5), offenbach-tracker-1204-c5-schalter / -c5-kopf,
  ln-freigabe-buero-lnprojekt-1204, ln-nummer-kopf-1204 (+ suite lib/dokument 72 fichiers 587/587), offenbach-integration-1204-c5 : verts.
- Build : 140 assets (MAX_ASSETS 140, borne non relevée). eslint des fichiers touchés : propre. Aucun lookbehind, aucun secret, aucun nom
  de personne, aucune donnée de paie dans le diff ; commits signés M10-C1…C5 sans attribution.
- Le banc Chromium de C2 (app construite) n'a pas été rejoué par moi.
- Incident : deux bancs lancés en tâche de fond ont été coupés à 2 h d'attente du verrou (file de ~60) ; relancés détachés, ils ont tourné.

## 8. Questions ouvertes
Fiche `/home/user/rapports/C/FICHE-PROPRIETAIRE.md`, questions 1–17 (nouvelles : 14 NT sur budget commandé, 15 table Tätigkeit → position,
16 part de facture par LN, 17 LN nés sans numéro).

## Intégration sur la prod actuelle (M40-CI, 04.12 ~21:15–22:05Z)

**Branche `m10/c-integration-1204` @a7d700c21f** (poussée, sans force), **base prod 24e94a47d2** (V-C2-5 posé par M3 à 20:33Z sur train17 6e93260ea5 ;
VERROU-POSE « LIBRE 20:33:28Z », journal CMP-PAIE-1122 : « prod = 24e94a47d2 »). Commits `M40-CI <m40@bus>`, sans attribution. Rien posé, ni PR, ni main.

### 1. Fusion et merge-tree
- **b85c259e04** : merge de la prod 24e94a47d2 dans C5 @873c8ae212 — **aucun conflit** (97 fichiers apportés par la prod, dont 58 dans projekte/ln/
  lib/dokument/ln-mail : la refonte M11/M12/M13 de train17). Aucun choix d'union nécessaire.
- `git merge-tree` de la tête contre les têtes d'origin : m11/projekt-format-1204 @4b0dad7fb4, m12/projekt-format-1204 @47c11e5213,
  m9/hotfix-schrift-1204 @71b006fc36 : **déjà contenues** (par la prod) ; m13/ln-format2-1204 @e72da033f5 (non contenue) : **propre**. Aucun conflit nouveau.
- **c0fa3b1ab7** : `ln-versand-spur-1204-aus` et `ln-versand-text-1204-aus` étaient ROUGES après la fusion (8 cas, les 4 formes d'AUS × 2) : leurs
  empreintes avaient été prises sur ecb654f141, et train17 a posé la refonte M12 de `LnVersandSchirm.jsx`. **Preuve avant de toucher** : sonde (même
  rendu que le banc, non commitée) jouée sur la prod nue 24e94a47d2 et sur la tête → rendus AUS **identiques octet pour octet** pour les 3 cas de chaque
  banc. Empreintes reprises sur la prod 24e94a47d2 ; **assertions inchangées** (md5 exact, 4 formes d'AUS ; la contre-épreuve AN reste active).
  → à confirmer par M3 au GO (empreinte AUS réécrite, avec sa preuve).
- **a7d700c21f** : `db-manifest vergleich` donnait **4 écarts** (funktion + koerper de `ln_mail_verlauf_eintragen` 202010 et `ln_mail_buero_signiert`
  202020) : ces deux migrations n'avaient JAMAIS été déclarées dans `manifest-abweichungen.json` (absentes de 873c8ae212 aussi ; le « 0 écart » du §7
  ne pouvait pas valoir pour cette tête). Ajoutées en « ausstehend » sous leur numéro (forme des autres lots) → **0 écart** (2 551 acceptés).

### 2. Pour la pose (M3)
- **Migrations, dans l'ordre de pose** (minutes 20 : hors {0,1,14} ; un seul fichier par numéro sur toutes les branches d'origin, vérifié) :
  1. `20261204202010_ln_mail_verlauf_1204.sql` — crée `public.ln_mail_verlauf_eintragen(bigint)` ;
  2. `20261204202020_ln_mail_signatur_1204.sql` — crée `public.ln_mail_buero_signiert(text[])` (lecture seule) ;
  3. `20261204202030_ln_nummer_geburt_rolle_1204.sql` — **redéfinit** `ln_nummer_ziehen(text,integer)` et `ln_nummer_zuordnen(text,integer,integer,text)` :
     vérifié à l'octet, corps = 20261204000100 (dernier corps de la prod) avec la SEULE garde de droit élargie sous `ln:nummer_geburt_rolle_1204`.
  Toutes SECURITY DEFINER, `search_path ''`, service_role ; 0 DELETE/DROP de données, 0 cron.
- **Inverses** (dans l'ordre inverse : 202030 → 202020 → 202010) : `supabase/rollback/20261204202030_ln_nummer_geburt_rolle_1204_inverse.sql` (rend les
  deux corps de 20261204000100 À L'OCTET, vérifié md5), `…202020_ln_mail_signatur_1204_inverse.sql`, `…202010_ln_mail_verlauf_1204_inverse.sql`.
- **Edge à redéployer** : `ln-mail` (`supabase/functions/ln-mail/index.ts`, `kern.js` ; partagé : `src/modules/projekte/lnVersand/lnMailRegeln1204.js`).
- **Clés** (toutes AUS ; voir §2) et **ordre d'allumage** :
  1. serveur : `ln:mail_signatur_pflicht_1204` (après 202020 + edge), `ln:mail_nummer_pflicht_1204` (après la pose des lettres F/K/L/M sur les 4 projets,
     sinon tout LN est refusé), `ln:mail_baustelle_1204`, `ln:mail_verlauf_1204` (après 202010 + edge), `ln:nummer_geburt_rolle_1204` (après 202030) ;
  2. client : `ln:freigabe_buero_lnprojekt_1204`, `ln:nummer_kopf_1204`, les 6 clés `projekte:*_1204` ;
  3. **`ln:versand_text_1204` et `ln:versand_spur_1204` : seulement après la pose de la refonte M12 de l'écran** (décision 92) — elle est maintenant en
     prod (train17) : la condition est remplie ; reste la porte visuelle (3 graisses de la carte, défaut transmis à M12/M3) et un GO de M3.
- **Fichiers d'autres postes touchés** : inchangés depuis le §3 (liste C5 : M12 ln-mail/index.ts, kern.js, LnVersandSchirm.jsx, lnVersandDaten.js ;
  M13 projektBuero.js, lib/dokument/objekt.js ; M11 eingabe.js, ntAntrag.js, TrackerAntrag.jsx, repository.js, alarmZentrale.js, lvCockpit.js, tracker.js,
  nachtragModell.js, trackerDaten.js, LvLosePanel.jsx) ; la fusion avec leurs refontes (train17) est passée sans conflit.

### 3. Bancs sur la tête (UTC ET Europe/Berlin, `--maxWorkers=1`, un groupe à la fois sous `flock /tmp/banc.lock`)
| groupe | UTC | Berlin |
|---|---|---|
| `src/modules/projekte` entier (152 fichiers de banc, PGlite et Chromium compris), sur a7d700c21f | 1 247 verts, **10 rouges VOULUS** | idem |
| Offenbach hors projekte : OF-1/OF-3, ln (of1-*, ln-freigabe-buero-lnprojekt), offenbach-circuit-1204-pglite (C1), sakra-gsmr (18 fichiers) | 186 verts + 5 `it.fails` attendus (C1 : D1, D2, D3, D4, D6) | idem |
| `src/lib/dokument` (72) | 587/587 | 587/587 |
| **Chromium C2** `offenbach-circuit-1204-browser` (app construite, 390 et 1280) — jamais rejoué par C5 | 28 verts + 14 `it.fails` attendus (7 × 2 largeurs) | idem |
| `audit-schirm-rendu` + `design.*` (13 fichiers) | 682/682 | 682/682 |
| `db-manifest vergleich` | 0 écart (2 551 acceptés) | — |
| `npx vite build` | sortie 0, **140 assets** (MAX_ASSETS 140, borne non relevée) | — |
| eslint (43 fichiers JS/JSX du delta C contre la prod) | 0 erreur | — |
Les 10 rouges voulus, nommés dans la sortie, UTC = Berlin : C4 D1, D2b, D5, D6a, D6b ; C3 D-C3-5, D-C3-6, D-C3-8 ×2, D-C3-10. **Aucun autre rouge.**
Les 8 rouges vus avant c0fa3b1ab7 (empreintes AUS) sont expliqués au §1. Aucun `it.fails` changé, aucune assertion affaiblie, aucune borne relevée.
Balayage du delta C contre la prod : aucun fichier intouchable, 0 lookbehind ajouté, 0 secret (la seule touche « service_role » est une clé de banc
inventée sur `http://banc.invalid`), aucun nom de personne, aucune donnée de paie ; auteurs M10-C1…C5 et M40-CI, 0 ligne d'attribution.

### 4. Questions (M10 / M3)
1. M3 au GO : accepter les deux empreintes AUS reprises sur 24e94a47d2 (c0fa3b1ab7, preuve dans le message de commit) ?
2. M3 au GO : les 2 entrées « ausstehend » ajoutées (a7d700c21f) — à retirer après la pose de 202010/202020, comme pour les autres lots.
3. Toujours ouvertes : D-C2-4 (pt 57, choix client / grant ciblé), D-C2-3 (accès lnb, roles.js), lettres F/K/L/M avant le 14.12, fiche propriétaire 1–17.
