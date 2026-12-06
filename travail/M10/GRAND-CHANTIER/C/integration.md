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

## C-bis (M40-CB, 05.12 ~01:45–02:45Z)

**Branche `m10/c-integration-1204` @dc82df61bc** (poussée, sans force, depuis a7d700c21f), **base prod 36f731e830** (train 18 : M11 03cc8187a4,
M12 b97d6436e7, M13 81d89dfe85 + lnb-projekte). Commits `M40-CB <m40@bus>`, sans attribution. Rien posé (ni staging ni prod), ni PR, ni main.
Fenêtre neuve : n'a écrit ni C (M40-CI) ni sa relecture (M40-RC), conformément à D34.

### 1. Fusion de la prod 36f731e830 — 425fe329f4 (merge, pas de rebase)
Un seul conflit, celui annoncé : `src/modules/projekte/lnVersand/LnVersandSchirm.jsx` l. 332 (onglet Verlauf). Choix, ligne par ligne :
- **la ligne d'erreur** (`antwort && !antwort.ok`) : même ligne modifiée des deux côtés (C l'avait laissée = base ; M12 la passe de `lnv-fehler`
  à `lnv-meldung` / `lnv-meldung-t`) → **le code de M12 l'emporte** ; C n'y perd rien (il ne l'avait pas changée) ;
- **la ligne neuve de M12** (hint « Bitte einen Grund angeben (mindestens 3 Zeichen) », `pa2-hinweis`) : ajout → **gardée** ;
- **le `<label>` de C** « Text für diesen Versand » : ajout → **gardé**, placé après les deux lignes de M12, déjà sous sa clé
  `ln:versand_text_1204` (`textAn`), inchangé.
`lnVersandDaten.js` (M12 + lecture `internet_message_id` de C) : fusion automatique. Aucun autre fichier en conflit.

### 2. R1 — fe96c9bc60
`ln:mail_verlauf_1204` (lue par 20261204202010) et `ln:nummer_geburt_rolle_1204` (lue par 20261204202030) inscrites dans
`docs/schalter/ETAT-CIBLE.json` (2 lignes à l'état AUS : prod/staging `null`, `valeur_ein` « an », fiche, migration) et `ETAT-CIBLE.md`
(section « Gardes de l'intégration C »). Aucune assertion touchée. **t12-etat-cible : 6/6 en UTC et en Berlin** (était 5/6).

### 3. R2 (décision 109) — 11015c80da
Clé neuve **`ln:mail_regeln_1204`**, AUS, `read_from`, lue par l'**edge seule** (`index.ts` lit la carte, `regeln1204()` → `mailRegeln`, transmis
à `kern.js`) ; seul « an » allume. Sous la clé : **D-C3-1** (`kern.js` : repli sur zuständige / Vertretung de « Standard »), **D-C3-2** (cloche
Termin bloqué et son retrait), **D-C3-3** (cloche jeton Microsoft), **D-C3-4** (pas de reprise d'un envoi remplacé par « Erneut senden », y compris
la lecture qui le décide), **D-C3-7** (Testmail passager). AUS = les lignes de la prod 36f731e830.
- **Banc AUS contre la prod nue** (neuf) `src/modules/projekte/lnVersand/__tests__/offenbach-mail-1204-regeln-aus-pglite.test.js` : pour chacun
  des 5 défauts (6 cas, D-C3-2 ×2), le décor exact du banc C3 est joué sur le même PGlite avec **l'edge de la prod nue 36f731e830** (index.ts et
  kern.js lus par `git show`, jamais copiés dans le dépôt ; le banc vérifie que les 3 modules partagés de l'edge sont ceux de la prod à l'octet),
  puis avec l'edge de la tête sous les **4 formes d'AUS** (absente, « aus », « true », "") : trace égale (réponses, messages Graph et appels Graph,
  cloches, journal des envois, état des adresses, appels RPC). Contre-épreuve « an » : la trace diffère, pour chaque cas. **Mutation** (garde de
  D-C3-7 retirée) : le cas rougit. 7/7 UTC et Berlin.
- Bancs C3 de ces défauts **passés sous AN** : dans `offenbach-mail-1204-defauts-pglite`, les 6 cas D-C3-1/2/3/4/7 posent la clé AN ; assertions
  inchangées ; verts.
- Décor `offenbach-mail-1204-welt.js` : `edgeQuelle()` extrait (même contrôle des 3 imports) et `welt.edgeSetzen()` ; défaut inchangé.
- Fiche `docs/schalter/ln-mail-regeln-1204.md` ; `ETAT-CIBLE.md` : clé lue par l'edge seule, **pas de ligne dans le .json** (t12 refuse une garde
  qu'aucune migration ne lit — même règle que `auth:einladung_ms_1203`).
- Pour M3 : la clé **s'ajoute** à la liste des clés de C (16 au lieu de 15), serveur, allumable dès le redéploiement de l'edge ; R2 fermé.

### 4. Empreintes AUS ln-versand-spur/text — dc82df61bc (preuve D15, cas par cas)
Les 8 cas AUS rougissaient sur la fusion (M12 change la carte). **Preuve avant de toucher** : sonde hors dépôt (mêmes rendus que les deux bancs,
HTML complet ; `travail/M40/CB/sonde-d15.test.jsx`) jouée dans un worktree de la **prod nue 36f731e830** et sur la tête, 4 formes d'AUS,
UTC et Berlin : chaque rendu est **identique octet pour octet** (prod = tête, 4 formes, 2 fuseaux) :
| banc | cas | md5 = nouvelle empreinte | octets |
|---|---|---|---|
| spur | `erfunden-e990000010|chefin` | fcff67493522e671a0985a2ca56cc3ab | 8 457 |
| spur | `erfunden-e990000010|lnb` | c4fd5b36e1b572bfa8f9c8f6fdc65589 | 8 033 |
| spur | `*|chefin` | 1976dd92133bc6c4bc57798f8c9c340b | 8 055 |
| text | `erfunden-e990000010|chefin` | 338d7ac023c75118e671a1c0240cd651 | 7 637 |
| text | `erfunden-e990000010|lnb` | c1527575ebe72a1279b246a4c2ec5d40 | 7 213 |
| text | `*|chefin` | b745fb51371fc70d3f1e1d652a111f7f | 7 235 |
Assertions inchangées (md5 exact, 4 formes, contre-épreuves AN actives) ; seuls les fixtures et l'en-tête des deux bancs changent. 14/14 UTC et Berlin.
→ à confirmer par M3 au GO (troisième reprise, avec sa preuve).

### 5. Point (c) de M3 — ce que C change chez M11, M12 et M13, après le train 18 (prod 36f731e830)
Méthode : `git diff --numstat 36f731e830 <tête>` sur les fichiers **existants dans la prod** que C modifie (les 56 autres fichiers du delta sont
neufs). « Poste » = qui signe le dernier commit du fichier sur la prod ; « T51 » = lots du tracker antérieurs aux postes (domaine actuel M11).
Colonne « train 18 » : ce que M11 (03cc8187a4), M12 (b97d6436e7) et M13 (81d89dfe85), entrés dans la prod par 36f731e830, font au même fichier.

| fichier | poste | lignes C (+/−) | ce que fait C | clé | train 18 |
|---|---|---|---|---|---|
| `src/modules/projekte/lnVersand/LnVersandSchirm.jsx` | M12 | +7 / −2 | champ « Text für diesen Versand », ligne « von … · Message-ID … » | `ln:versand_text_1204`, `ln:versand_spur_1204` | **M12 : conflit résolu** (merge 425fe329f4, §1) ; empreintes AUS reprises (§4) |
| `src/modules/projekte/lnVersand/lnVersandDaten.js` | M12 | +1 / −1 | lit `internet_message_id` dans `ln_mail_versand` | lecture ; affichage sous `ln:versand_spur_1204` | M12 : même fichier, fusion automatique |
| `supabase/functions/ln-mail/index.ts` | M12 | +74 / −21 | Verlauf (D-C3-10), refus sans signature (C1-D2), règles 1204 au noyau ; **D-C3-2, -3, -4, -7 désormais sous clé** (R2) | `ln:mail_verlauf_1204`, `ln:mail_signatur_pflicht_1204`, `ln:mail_nummer_pflicht_1204`, `ln:mail_baustelle_1204`, **`ln:mail_regeln_1204`** | non touché |
| `supabase/functions/ln-mail/kern.js` | M12 | +18 / −4 | refus sans numéro / sans signature ; {Baustelle} de l'Einsatzleiter ; texte sans « (, …) » ; **D-C3-1 désormais sous clé** | `ln:mail_nummer_pflicht_1204`, `ln:mail_signatur_pflicht_1204`, `ln:mail_baustelle_1204`, **`ln:mail_regeln_1204`** | non touché |
| `supabase/baseline/manifest-abweichungen.json` | commun (dernier : M14) | +8 / −0 | `ausstehend` 202010, 202020 | — | non touché |
| `docs/schalter/ETAT-CIBLE.json` | commun (dernier : M9) | +20 / −0 | 2 gardes lues par 202010 / 202030 (R1) | `ln:mail_verlauf_1204`, `ln:nummer_geburt_rolle_1204` | non touché |
| `docs/schalter/ETAT-CIBLE.md` | commun (dernier : M10) | +5 / −0 | les 2 gardes (R1) + `ln:mail_regeln_1204` (edge seule, hors .json) | — | non touché |
| `src/modules/projekte/components/LvLosePanel.jsx` | M11 | +3 / −2 | en-tête « Alle Lose » = montants du Tracker (C4-D2b) | `projekte:lv_summe_tracker_1204` | non touché |
| `src/modules/projekte/components/TrackerAntrag.jsx` | M11 | +3 / −2 | le PDF NT porte le n° de l'écran (C4-D4) | `projekte:nachtrag_modell_1203` + case (R8) | non touché |
| `src/modules/projekte/nachtragModell.js` | M11 | +7 / −5 | facture pour plusieurs LN ≠ doublon (pt 33) ; budget commandé = référence (pt 34) | `projekte:rechnung_mehrere_ln_1204`, `projekte:budget_bestellt_referenz_1204` | non touché |
| `src/modules/projekte/repository.js` | M11 | +3 / −2 | accord partiel : Σ prix × quantité accordée (C4-D5) | `projekte:nachtrag_teilbetrag_1204` | non touché |
| `src/modules/projekte/alarmZentrale.js` | T51 (domaine M11) | +5 / −1 | projet du modèle : cloches depuis les blocs du modèle (C4-D3) | `projekte:nachtrag_modell_1203` + case (R8) | non touché |
| `src/modules/projekte/lvCockpit.js` | T51 (domaine M11) | +13 / −0 | Cockpit d'un projet du modèle lu dans le modèle (C4-D2) | `projekte:nachtrag_modell_1203` + case (R8) | non touché |
| `src/modules/projekte/ntAntrag.js` | T51 (domaine M11) | +3 / −2 | n° du modèle d'abord (C4-D4) | `projekte:nachtrag_modell_1203` + case (R8) | non touché |
| `src/modules/projekte/tracker.js` | T51 (domaine M11) | +3 / −3 | facture pour plusieurs LN ≠ doublon (pt 33) | `projekte:rechnung_mehrere_ln_1204` | non touché |
| `src/modules/projekte/trackerDaten.js` | M3 (dernier commit) ; domaine M11 | +16 / −2 | corriger / retirer une ligne LN, quantités ≥ 0 (C4-D6a, couche données) | `projekte:ln_zeile_korrigieren_1204` | non touché |
| `src/modules/projekte/eingabe.js` | T51 (domaine M11) | +3 / −3 | quantité LN négative refusée (C4-D6b) | `projekte:ln_menge_ab_null_1204` | non touché |
| `src/lib/dokument/objekt.js` | M9 (OF-1) ; gabarit LN = M13 | +8 / −4 | en-tête « lnNr » vide = numéro F/K/L/M (pt 53) | `ln:nummer_kopf_1204` | non touché |
| `src/modules/ln/projektBuero.js` | M9 (OF-1) ; domaine M13 | +3 / −2 | LN né du plan (lnProjekt) = LN Büro à la Freigabe (D-C2-5) | `ln:freigabe_buero_lnprojekt_1204` | non touché |

Résumé train 18 :
- **M11** (`src/styles/projektFormat.js` + 1 banc) : aucun fichier commun avec C.
- **M12** (14 fichiers de code dont `roles.js`, `styles.js`, `DokumentAnsicht.jsx`, `LinienIcon.jsx`, `projektDetailStil.js`, migration 20261204400000 lnb-projekte) :
  2 fichiers communs, `LnVersandSchirm.jsx` (1 conflit, résolu §1) et `lnVersandDaten.js` (automatique).
- **M13** (`src/styles/lnModul.js` + 1 banc) : aucun fichier commun ; C ne touche aucun fichier signé M13.
- C ne touche ni `roles.js` ni `styles.js` (changés par M12 dans le train : arrivés par la prod, intacts dans la tête).

### 6. Bancs sur la tête dc82df61bc (UTC ET Europe/Berlin, `--maxWorkers=1`, un groupe à la fois sous `flock /tmp/banc.lock`, rapports JSON)
| groupe | UTC | Berlin |
|---|---|---|
| `src/modules/projekte` entier (155 fichiers, PGlite et navigateur compris) | 1 280 verts, **10 rouges VOULUS** | idem, **mêmes noms** |
| Offenbach hors projekte (24 fichiers : OF-1/OF-3, ln of1-*, `ln-freigabe-buero-lnprojekt`, `ln-nummer-kopf`, C1 `offenbach-circuit-1204-pglite`, sakra-gsmr ×2) | 245/245 (dont 5 `it.fails` C1 attendus) | 245/245 |
| `src/lib/dokument` (72) | 587/587 | 587/587 |
| **Chromium C2** `offenbach-circuit-1204-browser` (app construite, 1280 et 390) | 40 verts (dont 12 `it.fails` attendus), **2 rouges : voir ci-dessous** | idem |
| `t12-etat-cible` | 6/6 | 6/6 |
| `audit-*` + `design.*` de tête (`src/__tests__`, 19 fichiers) | 707/707 | 707/707 |
| tous les `audit-*` + `design.*` du dépôt (173 fichiers) | 1 270/1 270 | 1 270/1 270 |
| `db-manifest vergleich` | 0 écart (2 551 acceptés) | — |
| `npx vite build` | sortie 0, **140 assets** (MAX_ASSETS 140, borne non relevée) | — |
| eslint (47 fichiers JS/JSX/MJS du delta C contre 36f731e830) | 0 erreur | — |
Les 10 rouges voulus (UTC = Berlin) : C4 D1, D2b, D5, D6a, D6b ; C3 D-C3-5, D-C3-6, D-C3-8 ×2, D-C3-10.

**Seul autre rouge : D-C2-3 ④ du Chromium C2, à 1280 et à 390 (« Expect test to fail »).** C'est un `it.fails` (« le LN-Manager atteint
l'écran LN-Versand ») qui **passe** maintenant. Cause vérifiée : avec `C2_ROUGE=1` (les cas `defaut` joués en `it`), seul D-C2-3 ④ est vert aux deux
largeurs ; les 6 autres défauts C2 restent rouges. D-C2-3 a été **corrigé par la prod** : lnb-projekte de M12 (migration 20261204400000 + `roles.js`,
entré avec 36f731e830 ; décision M10 106). C ne touche pas `roles.js`. **Je n'ai pas changé l'`it.fails`** (règle absolue) : passer D-C2-3 de
`defaut` à `it` (ou le retirer de la liste des défauts) est à décider par M10 / M3. Sur a7d700c21f (avant la fusion), M40-CI et M40-RC le voyaient
en échec attendu.

Balayage du delta contre la prod (75 fichiers : 56 neufs, 19 modifiés) : aucun intouchable (App.jsx, styles.js, roles.js, AuthGate.jsx, CSS communes,
Istzeit), 0 lookbehind ajouté, 0 secret (seule clé : la clé de banc inventée sur `http://banc.invalid`), aucun nom de personne, aucune donnée de paie ;
bancs existants de la prod modifiés : 0 ; `it.fails` inchangés ; auteurs M10-C1…C5, M40-CI, M40-CB, 0 ligne d'attribution.

### 7. Pour M3 (mise à jour de la demande de pose)
- SHA **dc82df61bc**, base **36f731e830** ; migrations, inverses et ordre inchangés (202010 → 202020 → 202030 ; inverses 202030 → 202020 → 202010).
- **Edge ln-mail à redéployer** : `index.ts`, `kern.js`, partagé `lnMailRegeln1204.js` (porte désormais `ln:mail_regeln_1204`).
- **16 clés**, toutes AUS (les 15 du §2 + `ln:mail_regeln_1204`, serveur, à allumer après le redéploiement de l'edge, cmp avant / après).
- À trancher : empreintes AUS reprises sur 36f731e830 (§4) ; D-C2-3 ④ (`it.fails` devenu vert par la prod, §6) ; restent ouverts R3, R4, R8 de la
  relecture, D-C2-4 (pt 57), lettres F/K/L/M, fiche propriétaire 1–17.

## C-bis — décision 119 (M40-R17)
- Commit **e723c40373** sur `m10/c-integration-1204` (base dc82df61bc), auteur M40-R17 : Chromium C2 D-C2-3 ④ passe de `it.fails` à `it` (390 et 1280). Le commentaire cite la pose de M3 b00df8f9fd (20261204400000 + roles.js, décision 106 ; seule la migration fait passer le cas) et la décision 119. Aucune assertion retirée, rien d'autre de changé.
- Chromium C2 `offenbach-circuit-1204-browser`, UTC ET Europe/Berlin : **30 verts + 12 expected fail** (les 6 autres défauts C2 × 2 largeurs restent `it.fails`).
- Relecture du commit avec le delta : M40-RCB.

## C — fusions de prod jusqu'au train22 (M40-P8, 05.12 ~07:00–16:45Z) — tête c692460e37

- Branche `m10/c-integration-1204` : e723c40373 → **c692460e37**, en avance rapide (merges seulement, aucun rebase, aucun force-push).
- Prod contenue : front **e3873c04c0** (train22, verrou LIBRE à 13:35:33Z) ; base + 100700 + 100800 + 100000 + 100100…100500 + 100900…100920 + 101100. Le train23 (8de73ed3ef) et le lot Admin (9544f12474) ne sont **pas** dans C : M3 les fusionne à la pose (message de 14:33Z). C ne redéfinit ni fuhrpark_fristen_ticken, ni _mat_miete_soll, ni tagesbericht_dialog_gf ; à blanc, la fusion donne LIENS-*, ETAT-CIBLE.json/.md et vertretung.

### 1. Fusions (la prod dans un commit à part, D67) et conflits
| commit | fusion | conflits et résolution |
|---|---|---|
| fad69bdcc7 | prod 08fbe1140e (int5) | union D59, la prod d'abord : ETAT-CIBLE.md (5 entrées de l'int5, puis la section de C), ETAT-CIBLE.json (305 entrées, 0 doublon), manifest-abweichungen ausstehend (200100…201910, puis 202010 et 202020) |
| 7ff2776937 | prod 92fc1205c6 (M9 primaire) | aucun |
| fa09b19c38 | prod afd5b1e51c (M9 adac-speichern) | aucun |
| 133adece1e | lot 32 @0c3bbd76e0 (= afd5 + 100700 + 100800) | union D59 : ETAT-CIBLE.json (2 + 2), ETAT-CIBLE.md (2 lignes en fin de la liste netz), ausstehend (100700 + 202010/202020). C n'a pas T8 : la ligne zwilling:schritt_steuerung_1204 du lot 32 est la seule |
| 2b5a6cd77b | prod 9e6fed5808 (train19) | vertretung NACH + 100000 trié ; LIENS-* pris côté prod |
| ea0c996107 | prod c64e02ad4e (train20) | ETAT-CIBLE + fuhrpark:glocke_lot2_1205 (texte de la prod, après les lignes des lots 29/32) ; vertretung + les 8 migrations du train20 ; LIENS-* côté prod |
| 05b89e82f8 | 29-bis @cbff73f919 (posé 6edf9df64a, 101100) | vertretung + 101100 ; ausstehend 100700 = version de la prod, + 101100 |
| 45f0d19eea | prod 2a6dfe85c4 (train21) | vertretung : un commentaire de M13 ; LIENS-* côté prod |
| f550e56988 | prod e3873c04c0 (train22) | vertretung : un commentaire de la prod, aucun nom neuf ; LIENS-* côté prod |

- Ajout séparé **4e1055138c** (accord de M3, 10:35Z) : 202010, 202020 et 202030 entrent à leur place triée dans NACH de vertretung-pglite. Le rouge existait déjà sur toutes les têtes de C, car la liste « après D1 » ne les nommait pas. Aucune assertion n'est touchée.
- Registres lauf4 réglés par leurs générateurs (D61, voie D28), toujours dans un commit séparé, sans retouche : 447bbe909c, 51958966e5, cd87299c80, d43eafefed, ef60af2357, ef39ef2041, c692460e37. Commandes : `TZ=Europe/Berlin node scripts/v10/lauf4/liens.mjs ; liens.mjs --plan ; leser-anker-poser.mjs ; kontrollen.mjs`.

### 2. Preuve 137
- **(A)** La prod du journal e3873c04c0 est ancêtre de la tête, et la base posée est contenue. Les bancs ci-dessous ont été refaits APRÈS cette dernière fusion.
- **(B)** Croisement du delta de prod depuis la dernière relecture de C (36f731e830 → e3873c04c0, 297 fichiers) avec le lot C (76 fichiers hors lauf4). Fichiers communs :
  - ETAT-CIBLE.json et .md, manifest-abweichungen.json : unions D59, détaillées au §1 ;
  - vertretung-pglite.test.js : liste NACH.
  Aucun fichier de code commun. Aucune migration de la prod ne touche `ln_nummer_ziehen`, `ln_nummer_zuordnen`, `ln_mail_verlauf_eintragen` ni `ln_mail_buero_signiert`, et l'edge `ln-mail` n'est pas touchée par la prod. **Recouvrement vide côté code** : la décision 136 s'applique, sans relecture imposée.
- **(C)** md5 du corps de base, c'est-à-dire la prod du journal rejouée sans les 3 migrations de C :
  | migration | fonction redéfinie | md5 de base (prod) | md5 après C |
  |---|---|---|---|
  | 202030 | `ln_nummer_ziehen(text,integer)` | 0bb105761915b2b5fa240ddb29b1a7d6 | 7d09db4773e579483720b52f5b8ab4d4 |
  | 202030 | `ln_nummer_zuordnen(text,integer,integer,text)` | 5e49a5b0fc5006f43187a59bf2d55f86 | 40215276a26bb3333615c676a4b5bccb |
  202010 et 202020 ne créent que des fonctions neuves. À recalculer par M3 en staging et en prod sous le verrou, avant la pose.

### 3. Bancs sur c692460e37 (UTC ET Europe/Berlin, `--maxWorkers=1`, un groupe à la fois sous `flock /tmp/banc.lock`, rapports JSON)
| groupe | UTC | Berlin |
|---|---|---|
| x : les 9 tests du train22 + Chromium C2 Offenbach (30 verts et 12 `it.fails` voulus, comptés verts) + primaire + u4 + t12 + lots 29, 29-bis et 32 + netz-echt-alles + vertretung + doppelglocke M13 + bestand M12 | 230/230 | 230/230 |
| projekte (src/modules/projekte) | 1283 verts + **10 rouges VOULUS** (défauts D-C3-5/6/8/10, D1, D2b, D5, D6a/b documentés), **identiques à la référence** (même liste, nom par nom) | idem, identiques |
| fuhrpark (tous) | 1561/1561 | 1561/1561 |
| audit-* + design.* | 1275/1275 | 1275/1275 |
| lauf4 | 2223 verts, 0 test rouge ; 4 fichiers refusent l'UTC par construction | 2402 verts, 5 sautés, 0 rouge |
- Manifeste `db-manifest.mjs vergleich` : **0 écart** (2717 acceptés), en UTC et en Berlin.
- Build avec les 4 `VITE_SUPABASE_*` factices (D70) : rc=0, **140 assets** ; grep des 4 valeurs réelles dans dist/ : 0, 0, 0, 0. dist/ supprimé, rien de commité.

### 4. Pour la pose (M3)
- Migrations, dans l'ordre : 20261204202010 → 202020 → 202030. Inverses : 202030 → 202020 → 202010. Edge `ln-mail` à redéployer après les migrations (`index.ts`, `kern.js`, partagé `lnMailRegeln1204.js`).
- Rien d'autre hors prod : aucune autre migration, aucun cron.

### Clés à allumer après la pose
Toutes AUS à la pose. Je n'allume rien. Ordre :
1. Serveur :
   - `ln:mail_signatur_pflicht_1204`, après 202020 et l'edge ;
   - `ln:mail_verlauf_1204`, après 202010 et l'edge ;
   - `ln:nummer_geburt_rolle_1204`, après 202030 ;
   - `ln:mail_baustelle_1204` ;
   - `ln:mail_regeln_1204`, après le redéploiement de l'edge, avec cmp avant et après ;
   - `ln:mail_nummer_pflicht_1204`, seulement après la pose des lettres F/K/L/M sur les 4 projets ; sinon, tout LN est refusé.
2. Client :
   - `ln:freigabe_buero_lnprojekt_1204`, `ln:nummer_kopf_1204` ;
   - `projekte:budget_bestellt_referenz_1204`, `projekte:ln_menge_ab_null_1204`, `projekte:ln_zeile_korrigieren_1204`, `projekte:lv_summe_tracker_1204`, `projekte:nachtrag_teilbetrag_1204`, `projekte:rechnung_mehrere_ln_1204`.
3. `ln:versand_text_1204` et `ln:versand_spur_1204` : la refonte M12 est en prod (décision 92) ; il reste la porte visuelle et un GO de M3.

## C — correction C-4 de RC (M40-P8, 05.12) — tête **07257f7ae9**
RC a rendu NON sur c692460e37 pour un seul constat bloquant, C-4 (travail/M40/REVUE-RC-C.md) : aucun des 3 inverses de C n'avait de garde 55000 sous clé AN. Correction décidée par M3 (17:34Z), dans les **scripts de rollback seulement**. Migrations, edge et md5 inchangés.
- **Commit 07257f7ae9**, en avance rapide depuis c692460e37. Un DO-block D43 en tête de chaque inverse, sur le modèle de 20261205100700⁻¹ : 55000 tant que la clé est « an », rien n'est touché. Le reste de chaque script n'a pas changé.
- **Choix des clés** : chaque inverse lit la clé qui protège SON objet.
  | inverse | clé | pourquoi |
  |---|---|---|
  | 202010⁻¹ (retire `ln_mail_verlauf_eintragen(bigint)`) | `ln:mail_verlauf_1204` | l'edge ln-mail n'appelle la fonction que sous cette clé (`index.ts`, `verlauf`) ; joué sous AN, la trace Verlauf se perdrait sans bruit |
  | 202020⁻¹ (retire `ln_mail_buero_signiert(text[])`) | `ln:mail_signatur_pflicht_1204` | l'edge n'appelle la fonction que sous cette clé (`signaturPflicht`) ; joué sous AN, plus aucun envoi contrôlé ne partirait |
  | 202030⁻¹ (rend `ln_nummer_ziehen` / `ln_nummer_zuordnen` à 20261204000100) | `ln:nummer_geburt_rolle_1204` | seule clé lue par la ligne que 202030 ajoute ; joué sous AN, l'Einsatzleitung reprendrait le refus 42501 |
- **Banc neuf** `src/modules/projekte/lnVersand/__tests__/offenbach-1204-inverse-gardes-c4-pglite.test.js` (monde entier). Pour chaque inverse :
  - la garde est en tête ;
  - clé AN → 55000, message citant la clé, les 4 objets inchangés (md5) ;
  - clé « aus » et clé absente → passe : 202010 et 202020 retirent leur fonction, 202030 rend les deux corps de 000100 **à l'octet** (md5 0bb10576… et 5e49a5b0…) ;
  - rejouable.
  Résultat : **4/4 en UTC et en Berlin**.
- **Bancs de contrôle** sur 07257f7ae9 (t12 + src/modules/projekte/lnVersand + audit-* + design.*), UTC puis Berlin : 1442 verts. Les 5 rouges sont les défauts D-C3-5, -6, -8 ×2 et -10, déjà dans la liste voulue (C-5 de RC), identiques dans les deux fuseaux. Les registres lauf4 et t12 ne lisent pas supabase/rollback : rien à régénérer.
- Pose : inchangée. Inverses : 202030⁻¹ → 202020⁻¹ → 202010⁻¹, **chaque clé AUS d'abord**.

### Clés à allumer après la pose
Inchangées : les 16 clés de la section précédente, toutes AUS. Je n'allume rien.

## C sur le train25 (M40-P8, 05.12 ~19:36–20:42Z) — branche `p8/c-sur-train25-1205`, tête **78df0b5901**
Demande de M3 (19:34Z), pour le train26 : partir de C **07257f7ae9** (C-4 corrigé, GO de RC) et fusionner `m3/train25-1205` @**9a974c34a3** dans une branche neuve, `p8/c-sur-train25-1205`. `m10/c-integration-1204` n'est pas touchée. Merges seulement, aucun rebase.

### 1. Commits
| commit | objet |
|---|---|
| 99f01c3197 | fusion de la prod 9a974c34a3 (D67), 9 conflits, détaillés au §2 |
| 8771edde01 | C4-D5 couvert par B3 en prod : `teilbetragAn` retiré, banc c5 adapté, fiche mise à jour (§3) |
| 78df0b5901 | lauf4 réglé par ses générateurs (D61) : `TZ=Europe/Berlin node scripts/v10/lauf4/{liens.mjs, liens.mjs --plan, leser-anker-poser.mjs, kontrollen.mjs}` ; `kontrollen.mjs --pruefen` sort rc 0 |

### 2. Conflits (99f01c3197)
- **src/modules/projekte/repository.js** (code) : arbitrage de M3.
  - La ligne de la **prod** est prise telle quelle : M10-B3 02dd68c1cd, décision de la propriétaire. `betragGen` se calcule sans clé et `betragBeantragt` garde le demandé.
  - La branche `teilbetragAn()` de C sort du chemin, son import aussi : pas de double calcul. Le fichier est maintenant **identique à celui de la prod**.
- **ETAT-CIBLE.json / .md** : union D59 par clé. Les entrées de la prod sont recopiées telles quelles, après leur prédécesseur dans la prod.
  - json : + `fuhrpark:glocke_lot3_1205`, `zwilling:mein_zwilling_1205`, `zwilling:admin_voll_1205`, soit 311 entrées, 0 doublon ;
  - md : + 9 lignes de la prod (audit_bild, mein_zwilling, lot 3, admin_voll, les 4 clés de B, emoji_lot4) ;
  - `zwilling:schritt_steuerung_1204` : une seule ligne, en .json comme en .md.
- **manifest-abweichungen.json** : union par version (`ausstehend` + 102200, 112300).
- **vertretung-pglite.test.js** : NACH en union triée sans doublon (+ 100930, 100940, 102200, 112300), avec les commentaires de la prod.
- **LAUF-4** : ANKER-APP-A-POSER, LIENS-LAUF-4, LIENS-PLAN et drehbuch/2026-11-26.kontrolle.json sont pris côté prod, puis régénérés (78df0b5901).
- Fusionnés sans conflit, mais modifiés des deux côtés (**à relire par RC**) :
  - `LvLosePanel.jsx` : la prod ajoute `key={antragLos}` sur TrackerAntrag ; C ajoute l'en-tête `lvSummeKopf` (D2b, sous clé). Lignes distinctes.
  - `TrackerAntrag.jsx` : la prod (B3) remet `crid` à neuf à chaque changement de Los ; C passe `nachtragNr` au PDF (D4). Lignes distinctes, intentions indépendantes.

### 3. C4-D5 et la clé `projekte:nachtrag_teilbetrag_1204` (8771edde01)
- `trackerSchalter1204.js` : `teilbetragAn` et `TEILBETRAG_SCHALTER` sont supprimés, car plus rien ne les lit.
- Banc `offenbach-tracker-1204-c5-schalter`, bloc C4-D5, adapté à la règle en prod (demande de M3). Sous AUS (clé absente et « aus »), il attend le montant accordé : `betrag` 40,00 €, `betragBeantragt` 160,00 €, Erlös 4000 ct. « an » ne change rien. L'accord entier reste inchangé. Les autres blocs du banc ne bougent pas.
- Les bancs de B3 ne sont pas touchés (`b3-nachtrag-teilgenehmigt-erloes-1204`, `b3-export-ohne-preis-1204`) ; ils sont verts.
- **La clé ne pilote plus rien.** Elle sort de la liste des clés à allumer de C, et sa fiche porte « couvert par B3 en prod ».
- Effet de bord attendu : le rouge VOULU « DÉFAUT D5 » de `offenbach-tracker-1204-defauts-kreis` passe au vert, puisque la prod corrige ce défaut. Il reste **9** rouges voulus dans projekte au lieu de 10.

### 4. Preuve 137
- **(A)** 9a974c34a3 est ancêtre de la tête. Il contient la prod du journal : train22 à 24, lot 3, lot Admin, B, M13, NZ et le lot 4 de M12. Les bancs ont été refaits après la fusion.
- **(B)** Delta e3873c04c0 → 9a974c34a3, croisé avec C :
  - migrations 100930, 100940, 102200 et 112300 : aucune ne touche `ln_nummer_*`, `ln_mail_*` ni l'edge `ln-mail` ;
  - fichiers communs : les registres (§2), et en code `repository.js` (arbitré), `LvLosePanel.jsx` et `TrackerAntrag.jsx` (fusion automatique, lignes distinctes).
  - **Recouvrement NON VIDE côté code** : relecture par RC.
- **(C)** Inchangé : 202030 redéfinit `ln_nummer_ziehen` (base 0bb10576…) et `ln_nummer_zuordnen` (base 5e49a5b0…). Le delta ne les touche pas. Le banc C-4 vérifie encore les md5 de base à l'octet.

### 5. Bancs sur 78df0b5901 (UTC PUIS Europe/Berlin, `--maxWorkers=1`, un groupe à la fois sous `flock`)
| groupe | UTC | Berlin |
|---|---|---|
| projekte (src/modules/projekte : C, B3, c5, C-4 et voisins) | 1335 verts + **9 rouges VOULUS** (D-C3 et D1–D6, liste de référence moins D5, maintenant corrigé par la prod) | idem, identiques nom par nom |
| x : bancs du delta de prod hors projekte (64 fichiers), circuit Offenbach C2 Chromium, m13-ln-format, t12-etat-cible, vertretung, netz-echt-alles | 778/779 ; 1 rouge de course : `design.klassen-existieren` a lu un fichier temporaire `.tb-ersatz-basis-*.jsx` créé puis supprimé par `tb-ersatz-bericht-tag` (prod) → **6/6 seul** | **779/779** |
| fuhrpark (tous) | 1576/1576 | 1576/1576 |
| audit-* + design.* | 1297/1297 | 1297/1297 |
| lauf4 | 2223 verts, 0 test rouge ; 4 fichiers refusent l'UTC par construction | 2402 verts, 5 sautés, 0 rouge |
- En plus, c5 + `b3-nachtrag-teilgenehmigt-erloes-1204` + `b3-export-ohne-preis-1204` : 19/19 en UTC et en Berlin.
- `kontrollen.mjs --pruefen` : rc 0 (deux passes).
- Manifeste `db-manifest.mjs vergleich` : **0 écart** (2721 acceptés), en UTC et en Berlin.
- Build avec les 4 `VITE_SUPABASE_*` factices (D70) : rc=0, **140 assets** ; grep des 4 valeurs réelles dans dist/ : 0, 0, 0, 0. dist/ supprimé, rien de commité.
- Poussée : `p8/c-sur-train25-1205` @**78df0b5901** (branche neuve).

### 6. Pour la pose
- Migrations : 20261204202010 → 202020 → 202030. Ensuite, redéployer l'edge `ln-mail`.
- Inverses (gardes C-4) : 202030⁻¹ → 202020⁻¹ → 202010⁻¹, chaque clé AUS d'abord.
- Rien de la prod n'est à fusionner à la pose : le train25 est contenu.

### Clés à allumer après la pose
Nouvelle liste ordonnée de C : **15 clés**. `projekte:nachtrag_teilbetrag_1204` en est retirée, car elle est couverte par B3 en prod. Toutes AUS à la pose ; je n'allume rien.
1. Serveur :
   1. `ln:mail_signatur_pflicht_1204`, après 202020 et l'edge ;
   2. `ln:mail_verlauf_1204`, après 202010 et l'edge ;
   3. `ln:nummer_geburt_rolle_1204`, après 202030 ;
   4. `ln:mail_baustelle_1204` ;
   5. `ln:mail_regeln_1204`, après le redéploiement de l'edge, avec cmp avant et après ;
   6. `ln:mail_nummer_pflicht_1204`, seulement après la pose des lettres F/K/L/M sur les 4 projets ; sinon, tout LN est refusé.
2. Client :
   7. `ln:freigabe_buero_lnprojekt_1204` ; 8. `ln:nummer_kopf_1204` ;
   9. `projekte:budget_bestellt_referenz_1204` ; 10. `projekte:ln_menge_ab_null_1204` ; 11. `projekte:ln_zeile_korrigieren_1204` ; 12. `projekte:lv_summe_tracker_1204` ; 13. `projekte:rechnung_mehrere_ln_1204`.
3. 14. `ln:versand_text_1204` et 15. `ln:versand_spur_1204`, après la porte visuelle et un GO de M3.

## C sur le train25 + int6 posée (M40-P8, 05.12 ~21:40–23:06Z) — branche `p8/c-sur-train25-1205`, tête **b018cd7460**
Demande de M3 (21:39Z) : l'int6 f7dcc0fc8d est POSÉE en prod (migrations 20:52Z, front 21:02Z). La branche C doit la contenir. Branche : 78df0b5901 → **b018cd7460**, en avance rapide. Merges seulement.

### 1. Commits
| commit | objet |
|---|---|
| dcc0af8ed9 | fusion de `m10/a-integration-6-1204` @f7dcc0fc8d (D67), qui contient déjà le train25 ; 7 conflits, tous des registres |
| b018cd7460 | lauf4 réglé par ses générateurs (D61) : `TZ=Europe/Berlin node scripts/v10/lauf4/{liens.mjs, liens.mjs --plan, leser-anker-poser.mjs, kontrollen.mjs}` |

### 2. Conflits (union D59, entrées de l'int6 recopiées telles quelles après leur prédécesseur)
- ETAT-CIBLE.json : + 10 entrées de l'int6, soit 321, 0 doublon. ETAT-CIBLE.md : + 9 lignes. Vérifié : aucune clé de C ni de l'int6 ne manque. `zwilling:schritt_steuerung_1204` : une seule ligne (.json et .md).
- manifest-abweichungen.json : `ausstehend` + les 17 migrations de l'int6.
- vertretung NACH : + les 17 migrations de l'int6, union triée sans doublon, commentaires de l'int6 recopiés.
- LAUF-4 (ANKER, LIENS, LIENS-PLAN) : côté int6, puis régénérés.

### 3. Preuve 137
- **(A)** f7dcc0fc8d (int6 posée, train25 compris) est ancêtre de la tête. Les bancs ont été refaits après.
- **(B)** Delta 9a974c34a3 → f7dcc0fc8d (l'int6) croisé avec C : seuls les registres sont communs (§2). Aucun fichier de code commun. Aucune migration de l'int6 ne cite `ln_nummer_*` ni `ln_mail_*`. L'edge `ln-mail` et src/modules/projekte ne sont pas touchés. **Recouvrement vide côté code.** La relecture RC de la tête précédente (repository.js, LvLosePanel, TrackerAntrag) reste à faire.
- **(C)** Inchangé : `ln_nummer_ziehen` (base 0bb10576…) et `ln_nummer_zuordnen` (base 5e49a5b0…).

### 4. Bancs sur b018cd7460 (UTC PUIS Europe/Berlin, `--maxWorkers=1`, sous `flock`)
| groupe | UTC | Berlin |
|---|---|---|
| projekte | 1335 + **9 rouges VOULUS** (identiques à la tête précédente, nom par nom) | idem |
| x : bancs du delta de prod depuis e3873c04c0 (int6 comprise, 150 fichiers hors projekte et lauf4) + a16, g6, a16e, circuit C2, m13-ln-format, t12, vertretung, netz-echt-alles | 1526/1527 | 1526/1527 |
| fuhrpark | 1595/1595 | 1595/1595 |
| audit-* + design.* | 1306/1306 | 1306/1306 |
| lauf4 | 2223 verts, 0 test rouge ; 4 fichiers refusent l'UTC par construction | 2402 verts, 5 sautés, 0 rouge |
- Le rouge de x est le même dans les deux fuseaux : la mesure de temps de `zwilling-verteilung-1204` (int6, « gestes < 1 s », sous charge). **Seul, il passe 1/1 en UTC et en Berlin.** Aucune borne relevée.
- `kontrollen.mjs --pruefen` : rc 0 (deux passes). Manifeste : **0 écart** (3178), en UTC et en Berlin.
- Build factice (D70) : rc=0, **140 assets** ; grep des 4 valeurs réelles : 0, 0, 0, 0. dist/ supprimé.

### 5. Pour la pose
Inchangée : 20261204202010 → 202020 → 202030, puis l'edge `ln-mail`. Inverses : 202030⁻¹ → 202020⁻¹ → 202010⁻¹, chaque clé AUS d'abord. Rien de la prod n'est à fusionner : train25 et int6 sont contenus.

### Clés à allumer après la pose
La liste ordonnée des **15 clés** de C reste celle de la section précédente (« C sur le train25 »). `projekte:nachtrag_teilbetrag_1204` n'y figure plus : elle est couverte par B3 en prod. Toutes AUS ; je n'allume rien.

## C — correction R-1 de RC (M40-P8, 05.12 ~23:16Z) — tête **b715f41bc6**
RC a rendu NON sur b018cd7460 pour un seul constat, R-1 (inbox/M3/20261205T231443Z-RC-revue-C-int6-b018cd7460-NON.md) : la résolution de dcc0af8ed9 gardait le texte de la base pour des entrées d'ETAT-CIBLE que l'int6 avait réécrites.
- **Commit b715f41bc6**, en avance rapide depuis b018cd7460, docs seulement. Repris TELS QUELS de f7dcc0fc8d :
  - ETAT-CIBLE.json : `zwilling:schritt_steuerung_1204` (bemerkung M10-A9, lot t8) et `netz:schritt_ende_1204` (entrée enrichie). Aussi `fuhrpark:glocke_lot3_1205`, dont l'indentation diffère d'un caractère entre le train25 et l'int6 : c'est la version de la prod qui est prise ;
  - ETAT-CIBLE.md : la ligne `zwilling:schritt_steuerung_1204` M10-A9 remplace celle du lot 32. Il n'y a toujours qu'une ligne.
- **Règle** : quand C ne touche pas une entrée (même texte en 9a974c34a3 et en 78df0b5901), on prend le texte de la prod.
- **Vérification par diff contre f7dcc0fc8d** : 0 entrée absente et 0 entrée différente, en .json comme en .md. En plus de la prod, il n'y a que l'apport de C : `ln:mail_verlauf_1204` et `ln:nummer_geburt_rolle_1204` dans le .json, 4 lignes de la section C dans le .md.
- **Contrôles** : régénération lauf4 en Berlin → seul `erzeugtAm` diffère, non commité. `kontrollen --pruefen` : rc 0. t12-etat-cible + vertretung : 30/30 en UTC et en Berlin. Manifeste : 0 écart (3178) dans les deux fuseaux. Aucun code touché.

### Clés à allumer après la pose
Inchangées : les 15 clés de C, toutes AUS. Je n'allume rien.

## C sur train27 (int7 + train25b) — M40-P8, 05.12 ~23:22Z – 06.12 00:24Z — branche `p8/c-sur-train27-1205`, tête **c760c9b893**
Demande de M3 (23:21Z), dans l'ordre de pose de la nuit : train25b → train27 (int7 + train25b) → C → D1. Branche neuve `p8/c-sur-train27-1205` = b715f41bc6 (R-1 corrigé) + fusion de `m3/train27-1205` @**9deda9507b**. `p8/c-sur-train25-1205` n'est pas touchée. Merges seulement, aucun rebase.

### 1. Commits
| commit | objet |
|---|---|
| 61b71a091c | fusion de 9deda9507b (D67), qui contient train25b 9d27783c78 et l'int6 f7dcc0fc8d ; 6 conflits, tous des registres |
| 9a9931c59c | lauf4 réglé par ses générateurs (D61) : `TZ=Europe/Berlin node scripts/v10/lauf4/{liens.mjs, liens.mjs --plan, leser-anker-poser.mjs, kontrollen.mjs}` |
| **c760c9b893** | **banc de l'int7, cas ① seul** (décision (a) de M3, 23:41Z), **à relire par RC** (§4) |

### 2. Registres
- ETAT-CIBLE.md : union D59 par clé, texte de train27 tel quel (+ `netz:material_lage_1204`, `netz:signal_einmal_kanaele_1204`, `ui:emoji_gemeinsam_1205`). Diff contre 9deda9507b : aucune ligne absente ; en plus, seulement les 4 lignes de la section C. Grep des `read_from` en double : seul `komm:antraege_ansicht`, admis.
- ETAT-CIBLE.json (fusion automatique) : 323 entrées, 0 doublon (quelle, cle), 0 entrée différente de train27. En plus, l'apport de C seul : `ln:mail_verlauf_1204`, `ln:nummer_geburt_rolle_1204`.
- Manifeste : `ausstehend` + les 7 de l'int7. vertretung NACH : + 202100…202140, 202210, 202220 (union triée).
- LAUF-4 : côté train27, puis régénération ; `kontrollen --pruefen` rc 0.

### 3. Ordre de pose : C (202010 → 202030) APRÈS les 7 de l'int7
- **Aucune fonction commune.**
  - C redéfinit ou crée `ln_mail_buero_signiert`, `ln_mail_verlauf_eintragen`, `ln_nummer_ziehen` et `ln_nummer_zuordnen`.
  - L'int7 crée ou redéfinit les `netz_plan_*`, `netz_signal_regler_waechter_tage`, `netz_signal_regler_material_lage`, `netz_material_lage_an`, `_mat_rg_positionen` et `tagesbericht_netz_ereignisse_plan`.
  - L'int7 ne crée ni ne modifie aucune table ni vue.
- **Aucun appel croisé** : l'int7 ne cite aucune fonction de C, et C ne cite aucune fonction de l'int7. Les fonctions que C appelle (`hat_recht`, `dokument_setzen`, `app_state_schreibbar`, `ln_mail_an`, `ln_nummer_an`) ne sont pas redéfinies dans le delta f7dcc0fc8d → 9deda9507b, dont les seules migrations sont les 7 de l'int7.
- L'ordre numérique (C avant l'int7) diffère de l'ordre de pose (C après). Cet écart n'a pas d'effet sur le schéma : le banc de chaîne de l'int7, cas ② à ⑤, joue la chaîne entière avec C (gardes 55000, hors-ordre, aller-retour des 7 inverses égal au monde sans les 7) et passe. pose-sure.sh pose fichier par fichier, sans contrainte d'ordre croissant (M3).

### 4. Banc de l'int7, cas ① (c760c9b893) — à relire par RC
- **Constat** : `integration-7-kette-pglite` ① exigeait `alle[pos[0] - 1] === 20261204201990…` (« 202100 suit 201990 »). Avec C dans l'arbre, c'est 20261204202030 qui précède 202100 : le cas tombait en UTC.
- **Correction**, décision (a) de M3 :
  - « 202100 suit 201990 » est exigé sur la liste sans les 3 migrations de C, nommées explicitement ;
  - **assertion positive neuve** : entre 201990 et 202100, il y a exactement ces 3 migrations, dans l'ordre.
- Rien d'autre n'est relâché : numéro unique, présence et ordre des 7, inverses, md5 de 201910, cas ② à ⑤.
- Contrôle à blanc : un intrus 202050 fait tomber les deux assertions ; une migration de C manquante fait tomber l'assertion positive.
- Banc : **5/5 en UTC et en Berlin**.

### 5. Preuve 137
- **(A)** 9deda9507b est ancêtre de la tête (train25b 9d27783c78, int6 f7dcc0fc8d, int7). Les bancs ont été refaits après.
- **(B)** Delta f7dcc0fc8d → 9deda9507b croisé avec C : seuls les registres sont communs. Aucun fichier de code commun, aucune migration commune ni dépendante (§3). **Recouvrement vide côté code** ; il reste le commit de banc du §4.
- **(C)** Inchangé : `ln_nummer_ziehen` (base 0bb10576…) et `ln_nummer_zuordnen` (base 5e49a5b0…). L'int7 ne les touche pas.

### 6. Bancs sur c760c9b893 (UTC PUIS Europe/Berlin, `--maxWorkers=1`, sous `flock`)
| groupe | UTC | Berlin |
|---|---|---|
| projekte | 1335 + **9 rouges VOULUS** (identiques, nom par nom) | idem |
| x : bancs du delta de train27 (27 fichiers hors projekte et lauf4) + a16, g6, a16e, circuit C2, m13-ln-format, t12, vertretung, netz-echt-alles | 1010/1011 sur 9a9931c59c : le seul rouge était le cas ① de l'int7, corrigé par c760c9b893 (5/5 en UTC et en Berlin) | **1011/1011** |
| fuhrpark | 1596/1599 : **3 rouges de DATE, préexistants** (voir dessous) | **1599/1599** |
| audit-* + design.* | 1308/1308 | 1308/1308 |
| lauf4 | 2223 verts, 0 test rouge ; 4 fichiers refusent l'UTC par construction | 2402 verts, 5 sautés, 0 rouge |
- **Rouges de date, préexistants (lot 3 de M12, pas C)** : `fuhrpark-ziele-ikonen-browser` F5 ×2 et `lot3-fuhrpark-browser` J-20 attendent « in 20 Tagen » ; l'écran dit « in 19 Tagen ». La passe UTC tombait entre minuit à Berlin et minuit UTC (~23:45Z).
  - **Reproduit sur la prod** 9a974c34a3, à 23:45Z : les mêmes 3 rouges.
  - **Relancés à 00:09Z** dans C, en UTC : 37/37 ; en Berlin : verts.
  - C'est un défaut de bord de jour dans ces bancs (date du test et date de l'écran prises dans deux fuseaux), à signaler au lot 3 de M12. Aucune borne relevée.
- `kontrollen --pruefen` : rc 0 (deux passes). Manifeste : **0 écart** (3249), en UTC et en Berlin.
- Build factice (D70) : rc=0, **140 assets** ; grep des 4 valeurs réelles : 0, 0, 0, 0. dist/ supprimé.

### 7. Pour la pose
- Après train25b et train27 : 20261204202010 → 202020 → 202030 (pose-sure.sh), puis redéploiement de l'edge `ln-mail`.
- Inverses (gardes C-4) : 202030⁻¹ → 202020⁻¹ → 202010⁻¹, chaque clé AUS d'abord. Ils ne touchent aucun objet de l'int7.

### Clés à allumer après la pose
Inchangées : les **15 clés** de C, dans l'ordre de « C sur le train25 ». `projekte:nachtrag_teilbetrag_1204` est retirée (couverte par B3 en prod). Toutes AUS ; je n'allume rien.
