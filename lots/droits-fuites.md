# Passation DÉTAILLÉE — lot « droits-fuites » (LAUF 4, josan-app), 06.11.2026

Tu reprends le lot « droits-fuites » du LAUF 4 de josan-app. Ce fichier te suffit : ne demande rien.
Le bloc « PROMPT DE REPRISE » (§11) se colle tel quel dans une nouvelle session.

Au début de la session :
- Charge le skill `lauf4-lot` et suis-le : pas de sous-agent, verdict par le code de sortie nu, ne touche ni v2-socle ni le fichier d'un autre lot.
- Réponds en français, court.
- Le coordinateur est la session coordinatrice du LAUF 4 (son id est dans `KANAL.md` / `UEBERGABE-KOORDINATOR.md` de cette branche `coord/uebergabe`).
- Tu lui envoies « RENDU <tête> », « BLOQUÉ » ou « RECYCLE » par `send_message` (MCP claude-code-remote), en 12 lignes au plus.
- Délégation du propriétaire au coordinateur (06.11, vers 15:05) : toute restriction de droit se tranche par le coordinateur. N'attends jamais le propriétaire.

INTERDITS (brief d'origine, mot pour mot) : « deploy, merge, base réelle (ni prod ni staging), SQL sur une vraie base, PR, force-push, toucher main, un identifiant de modèle dans un commit ou un fichier, une donnée personnelle dans le dépôt. La migration ne part en base que par le coordinateur, staging d'abord, puis prod sur le go du propriétaire. »
Ajouts du coordinateur : pas de `git stash`, aucun DELETE en prod.

---

## 0. ÉTAT ACTUEL — T4 rendu (06.11.2026, ~20:45). PRIME sur §1, §4, §5, §7 (7 migrations), §9, §10 et §11.

### Têtes (poussées, arbres propres)
- **Lot `coord/droits-fuites` = `ce17d6730`** (patch-id `e00c22cf8708`, un commit au-dessus de `d62f27259`).
- **Kit `coord/droits-fuites-pose` = `d5ef38fbc`** (commit seul `998ef5a04a17`, delta depuis `14141a87b` : `799b1770d21f`). Le kit reprend le lot par fusion (`0dd017b7e`).
- Ne réécris rien : commits au-dessus seulement. Patch-id : `git show <sha> | git patch-id --stable`.
- **Il y a 7 migrations** : 120000, 120100, 120200, 120300, 120400, 120500, **120510** (Ma-2 : texte EL, garde `waechter_uhr`, policy `erinnerungen`). Plus **140300** d'anrufen (`coord/glocke-zwei-masken` `d772bf88e`, ACCEPTÉE, inséparable du lot : Z-1).

### Historique depuis le T3
| tête | contenu | verdict |
|---|---|---|
| `781db5849`, `d5019bcb0` | 120510 (Ma-2), mi-1, mi-2, MV16, inventaire | — |
| kit `784798b3c` → `74355e997` | kit de pose : script `scripts/pose/droits-fuites-kit.mjs`, `docs/DROITS-FUITES/kit-de-pose.md`, contrôles SQL, md5 attendu, banc kit-pose | REJETÉ (K-1) |
| `d62f27259` / kit `14141a87b` | Ma-3 (fixture k4 `bleibt:1` en `nachricht`), K-1, mi-K1 (`set transaction read only;` + `q`), mi-K2 (contrôle 10, 7 greffes) | kit ACCEPTÉ ; lot REJETÉ (Ma-4, Ma-5, Ma-6) — preuve `coord/preuves-df-t3` `3c8debfff` |
| **`ce17d6730` / kit `d5ef38fbc`** | Ma-4, Ma-5, Ma-6, banc b5-t4, mutants T4 recalés ; le kit reprend le lot (md5 et contrôle 9) | **RENDU, en contre-relecture (compte C)** |

### Ce que fait le T4
- **Ma-4 :** `audit_med_verdeckt` (120500) juge « libre » d'après le KV (id KV `source_key` dans le champ 6 de `med_maske`). Hors KV (ni champ 3 ni champ 6), il juge d'après `dokument_typen.daten->>'kategorie'` (miroir). Jamais d'après l'enum, où le miroir écrit `sonstiges` pour un type sans catégorie. Sans `source_key` → caché. 120510 ② suit, puisqu'il appelle cette fonction.
- **Ma-5 :** dans `_basis.js`, `DF_ALLE` = le lot seul (anrufen/glocke-zwei-masken:65 le joue comme « droits-fuites »). `DF_OHNE` = lot + 140300 si présente, pour les mondes « sans le lot » (matrix-16 `vorher`, `DF_ROT` de b3, b4, b5, ajouts).
- **Ma-6 :** 120510 ① → l'EL reçoit toujours « Ein Nachweis läuft in N Tagen ab. ». `typ_frei` est retiré ; la cloche est gardée ; la Verwaltung garde le nom du type.

### Chiffres du RENDU T4 (codes bruts)
- Lot : 11 fichiers, 187/187 (+ k4). Banc b5-t4 (vrai miroir `kv_spiegel_angleichen`) : 6/6. Sur le SQL de d62f27259 : 3 rouges sur 5. `DF_ROT` : 5 rouges sur 6.
- Arbre fusionné (kit + d772bf88e) : anrufen/glocke-zwei-masken, kit-pose, matrix-16, b3, b4, b5, k4 → 97/97. `DF_ROT` : b3 29/39, b4 19/24, ajouts 9/12, construction OK.
- Mutants T4 (`docs/DROITS-FUITES/mutanten/mutanten-t4.py`, bancs b4 + b5) : tous tués, sauf `mi2-medical-aveugle`, équivalent (écrit).
- Voisins waechter_uhr / erinnerungen / audit (22 fichiers) : 695/695. Rejeu des 241 + 18 fichiers sur d62f27259 : 258 verts, 1 sauté.
- Coût : 76,8 ms et 99,5 ms (B1 non touché, machine chargée ; à remesurer seul si besoin). Manifeste `vergleich` : 0 écart. ESLint : 0. Chaîne et portes : 0 ; lauf4 1859 verts.

### Ce qui reste
1. Verdict de la contre-relecture T4 (compte C ; la ronde suivante est chez le compte B). Elle lit seulement le delta `d62f27259..ce17d6730` et `14141a87b..d5ef38fbc`.
2. Si REJETÉ : corriger au-dessus de `ce17d6730`, puis le kit reprend le lot par fusion : `md5-attendu --schreiben`, contrôle 9 si une fonction change, kit-pose.
3. mi-T4 (la garde de `waechter_uhr` se contente du repère « DROITS-FUITES Ma-2 ») : non durci, secondaire depuis Ma-6.
4. mi-K1 : la forme `set transaction read only;\n<q>` est prouvée sur PGlite seulement. Un essai unique en staging revient au coordinateur.
5. Pose : par le coordinateur seulement (staging ×2, puis prod). Ordre : le lot, puis 140300 juste après 120510, même session. Rollback : 140300 d'abord.
6. Après acceptation : le tour 3 du propriétaire (§2.5).

### Pièges nouveaux
- **Lignes de 120500 :** `src/__tests__/anrufen/glocke-zwei-masken-pglite.test.js:33` lit 120500 **par numéros de ligne (897–930)**. Garde 120500 à 1050 lignes, et la queue (≥ l. 820) identique. Vérifie avec `wc -l`.
- **Fixtures des types :** un `dokument_typen` inséré à la main sans `source_key` ni `daten` est caché (fail-closed Ma-4). Donne-lui `source_key` + `daten {"kategorie": …}`, comme le miroir.
- **Lecture dans les bancs :** Verwaltung n'a ni `erinnerungen.select` ni l'audit : le profil médical de référence est `master`. La session TL ne peut pas joindre `ma_dokumente` / `dokument_typen` : lire les ids dans la session, et les noms hors session.
- **Mutants :** `python3` crée `docs/DROITS-FUITES/mutanten/__pycache__` ; le supprimer avant le commit (ne jamais faire `git add -A` sur ce dossier).
- **Arbres jetables :** `git worktree add` (+ lien `node_modules` et `dist`) pour le kit et la fusion avec 140300. Jamais de fusion poussée avec 140300.
- **K-1 :** tout monde « sans le lot » saute aussi 140300 (`DF_OHNE`, et `F140300` dans kit-pose). Toute pose du lot, ou tout rejeu de 120500, est suivie de 140300.

## 1. Identité et historique tour par tour

- Branche : `coord/droits-fuites`. Push en avance rapide seulement, jamais de force-push.
- Base du lot : `d61b5c158`.
- **Tête actuelle : `bd3a9f153`** (poussée, arbre propre, tour 3 pas encore rendu).
- Ne réécris rien à ou sous `8f4fa7e04`. Les commits du tour 3 vont au-dessus de `7da3731ce` (c'est le cas).
- Patch-id : `git show <sha> | git patch-id --stable`, 12 premiers caractères.
- Diff du lot : 78 fichiers, +4683 / −175.

| sha | heure (commit) | patch-id | contenu |
|---|---|---|---|
| `d304cf10e` | 06.11 11:46 | 687981bbc7bc | T1 : B1 (sept clés en part MA) + 120100, 120200, 120300, 120400 |
| `8a6e3c8a1` | 12:35 | 3aff9ba866a1 | T1 : B2 (pièces médicales de state:verwaltung, oui/non serveur) + banc Bestätigen de B1 |
| `db8795799` | 13:03 | fa15cb9a270a | T1 : B2 dokumentSperre sur les lignes existantes |
| `de2078b49` | 14:43 | cb9a619553c8 | T2 : relectures B1 et B2 |
| `5dd408bf6` | 15:34 | dc1da0d81b45 | T2 : voisins de la suite complète |
| `2f596b5c1` | 15:59 | 16c2c720baad | inventaire (abbrechen de la Kette fermée par K3) |
| `33f3138f6` | 16:10 | 87b948124fa2 | inventaire, droit `kette` (correction) |
| `8f4fa7e04` | 17:08 | 435cb205e0d1 | T2 : voisins (manifeste, H2, ordre W4). **Tête du T2, REJETÉE.** |
| `7da3731ce` | 17:24 | bd005dff62fd | requête de comptage ist sans maId hors fenêtre. **ACCEPTÉ.** |
| `626cee9d9` | 18:02 | 6fe2f5e472d9 | T3 : B-1..B-3, M-1..M-3, mineurs a–e |
| `bd3a9f153` | 18:21 | 511d32ccf546 | T3 : cloches d'une pièce resserrées, r35 sans B2 |

### Tour 1 (rendu après `db8795799`)
- **Verdict :** B1 accepté avec réserves ; B2 rejeté.
- **Constats du relecteur.**
  - B2 (8 points) : maId partout, cloches, oui/non par RPC serveur, gardes, glocke/verlauf, « wird geprüft », deletedAt.
  - B1 (7 points) : homonymes, mutants M2–M12, fail-closed, glocke par ma_sitzung, team storniert, perf, inventaire.
- **Fix :** `de2078b49` → `8f4fa7e04`.

### Tour 2 (rendu `8f4fa7e04`)
- **Verdict :** REJETÉ.
- **Preuve :** `origin/coord/preuves-df-t2`, `PREUVE-T2.md`, commit `78c9afd6f`.
- **Acquis du T2 (dans la preuve) :**
  - planbar_medizinisch : ok pour les 7 rôles, 42501 pour les 8 retirés et la MA ;
  - fenêtre : 22023 hors borne, changement d'année ;
  - balayage des 16 rôles : hors journal et cloches, aucune pièce médicale ;
  - écriture directe de `state:verwaltung` refusée (0 ligne) ;
  - 6 migrations rejouables, 0 conflit de fusion avec 78c7a3e0d ;
  - db-test 826/826, les deux portes à 0, build 0, eigen_viele 85–92 ms.

**Constats du T2 et commits qui les ferment :**

| constat | commit | où |
|---|---|---|
| B-1 audit event_log `ma_dokumente.*` (typ_id, ablauf_am) | 626cee9d9 | 120500 `audit_med_verdeckt` @780, `verlauf_med_verdeckt(…,tabelle)` @811, policy @957 |
| B-2 journal : ref_text objet + details.kategorie | 626cee9d9 | 120500 `verlauf_med_verdeckt_pruefen` @734 |
| B-3 cloches dokument_geloescht / unklar / tout dokument_* d'une pièce | 626cee9d9, resserré bd3a9f153 | 120500 `glocke_ist_stueck` @848, `glocke_meldungen` @897, `glocke_zurueckziehen` @860 |
| M-1 masque des cloches fail-closed | 626cee9d9 | 120500 `glocke_med_verdeckt` @826 + `med_stueck_verdeckt` @703 |
| M-2 aucune cloche médicale dans state:notifv2 | 626cee9d9, bd3a9f153 | 120500 `notifv2_ohne_stueck` @998, trigger @1036 ; `src/modules/notifications/repository.js` (`sende`) |
| M-3 greffe sans motif → exception | 626cee9d9 | 120500 @159, @261, @933 (`raise exception … P0001`) |
| a MA sans maId → aucune résolution par nom | 626cee9d9 | 120000 `app_state_eigene_ids` @145, `app_state_eigener_name` @164 |
| b ist sans maId dans sa cellule (maId) → livrée toute semaine | 626cee9d9 | 120000 `app_state_ma_wochen_kurz` @206, `ist_sicht` @285 |
| c bancs MU02 / MU16 / MU12 | 626cee9d9 | b3-tour3 ; `planbar_medizinisch_fenster(p_heute date default null)` @481 |
| d le serveur fixe `regel` | 626cee9d9 | 120500 @493 (`v_regel := v_regel0`) ; `medizinUrteil.js` (regel hors clé et hors question) |
| e db-test `erwMitarbeiterM1` storniert/abgelehnt | 626cee9d9 | `scripts/db-test.mjs` |
| f search_path `public, pg_temp` | accepté tel quel | — |

### Tour 3 (tête `bd3a9f153`, PAS ENCORE RENDU)
- Règle unique : le détail médical d'une pièce ne se lit que par la personne elle-même et par `med_detail_erlaubt()`.
  - Le détail couvre typ_id médical, kategorie, ablauf_am, note de contrôle et nom du type.
  - Une seule fonction, réutilisée partout.
- `bd3a9f153` corrige deux choses de 626cee9d9.
  - **Masque trop large.** Le préfixe `dokument_` masquait aussi les cloches de signature, ce qui rougissait le banc n483. Le masque est resserré aux cloches d'une pièce : dokument_ablauf, geloescht, unklar, ungueltig, angefordert, ou l'un des 5 préfixes d'id.
  - **Monde r35 « sans r35 ».** Il faut aussi y retirer B2, puisque M-3 lève maintenant.

## 2. Décisions, dans l'ordre (06.11.2026)

L'heure exacte de chaque message est dans KANAL.md. Les heures ci-dessous sont celles des commits voisins.

1. **Matin — brief :** fermer les fuites de droits.
   - B1 : la session MA ne reçoit plus les blobs entiers ist, conf, conf2, verf, wa, qualis, durchfuehrung, seulement sa part.
   - B2 (option 3 du propriétaire) : les pièces médicales de `state:verwaltung` ne partent plus vers les profils sans `dokumente.medizinisch.select`. La planifiabilité se juge au serveur : oui / non + motif générique.
   - Ajouts 3 à 6 : glocke_zurueckziehen, dokumente_vor_ganzer_geste, ma_dokumente_meta, team_kontakte.
2. **Vers 15:05 — délégation du propriétaire au coordinateur :** les restrictions de droit sont tranchées par le coordinateur.
3. **Après le RENDU T2 (17:08), avant 17:24 — décisions du coordinateur :**
   - planbar_medizinisch passe de 15 profils à 7 : **ACCEPTÉ**.
     - Les 7 : master, chefin, einsatzleiter, teamleiter, lohn, qm, verwaltung.
     - Les 8 qui perdent l'accès : fuhrpark, kraftstoff, fahrgemeinschaft, lnb, material, projektmanager, statistiker, unterkunft. Ils voyaient un oui/non et un motif générique, jamais le type ni l'échéance ; ils reçoivent maintenant 42501.
   - QM garde l'accès par `sonder.lohnsperren_baustelle` : **ACCEPTÉ**. Ce droit est donc dans `SERVER_GEPRUEFT` (`src/lib/rechteKatalog.js`).
   - Effet de bord ist (entrée sans maId hors fenêtre) : **ACCEPTÉ**.
     - Mesure en prod par le coordinateur : 106 entrées, toutes dans la fenêtre, 0 dehors.
     - Toutes les entrées ist de prod sont sans maId. Un lot suivant écrira le maId côté ist ; ce n'est pas ce lot.
   - Porte `abbrechen` de la Kette : fermée par K3 (branche k3/fn-kette, droit `kette`). Ne la refais pas : inventaire seulement.
4. **Vers 17:30 — T2 REJETÉ, ordre du tour 3** (§1).
5. **Pour plus tard — tour 3 du propriétaire**, à faire APRÈS l'acceptation du tour 3 de relecture (ce n'est pas le même tour).
   - **Principe :** la MA voit ce qui la concerne, plus ce qui est public par nature.
   - **Ce qu'elle voit, clé par clé :**
     - unterkunft : la sienne ; notifv2 / notifstatus : les siennes ; lnanfragen / lnklaerung : les siennes ;
     - dokumente / dokumentregister(_zeiger) / fileindex : adressés à elle ou publics ;
     - nichtkonformitaeten : déclarées par elle ou la concernant ; hinweise : à tous, à son équipe ou à elle ;
     - sakrakanal : son équipe ; chatindex : ses conversations ; anschlaege et brett : entiers ;
     - plan:index : gardé si la mesure confirme qu'il ne porte rien de personnel.
   - **Méthode :**
     - d'abord la requête de comptage (`docs/DROITS-FUITES/inventaire-ma-cles-lecture-seule.sql`) ;
     - puis des projections serveur sur le modèle de B1 ;
     - bancs : parcours réel, 2 MA, fail-closed ; rouge / vert / mutant ;
     - coût < 100 ms ; chaîne et db-test ; App.jsx reste à 22520 lignes ;
     - aucune réduction pour les profils bureau.

## 3. Fichiers touchés et rôle

**Migrations** : §7.

**Client** (diff contre d61b5c158) :
- `src/modules/verwaltung/medizinUrteil.js` (+269, nouveau) : le oui/non médical du serveur pour un profil masqué.
  - La file regroupe jusqu'à 2000 questions par appel `supabase.rpc("planbar_medizinisch")`.
  - Le cache est indexé par `maId|datum` (sans regel depuis le T3).
  - FAIL-CLOSED : réponse absente, refusée ou hors ligne → « Prüfung nicht möglich », jamais planbar.
  - `medizinVerdeckt()` : profil Dispo sans le droit médical (standard master/chefin/verwaltung).
  - `medizinVorab(fn)` : lance fn pour poser les questions, attend les réponses, puis relance fn.
- `src/lib/rechteLive.js` : `useRechteStand(drole)` pose le profil (`medizinProfilSetzen`) et fait rendre de nouveau la racine quand une réponse arrive.
- `src/lib/kvEigen.js` : les 7 clés B1 entrent dans `EIGEN_SCHLUESSEL` (miroir de `app_state_eigen_spec`).
- `src/modules/verwaltung/logic.js`, `repository.js`, `components/VerwaltungBereich.jsx`, `angefragteSperren.js`, `regimeVorschau.js` : maPlanbar consulte medizinUrteil, et une pièce masquée devient « Nachweis » (pas de type, pas de date).
- `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx`, `logic.js`, `src/modules/koordination/components/TeamleiterBereich.jsx` et `src/modules/lohn/*` (LohnBereich, repository, sammelfreigabe, lohnSperrenBaustelle) : les appelants de maPlanbar passent maId.
- `src/lib/{bedarfsprognose,echtzeitKarte,vorschauAblauf}.js`, `smart/{beifahrerPlan,verbunden}.js`, `zwilling/machbarkeit.js` : appelants qui tiennent la personne par son nom → maId via medizinUrteil.
- `src/modules/notifications/repository.js` : la garde de `sende`, sur la même ligne, empêche toute cloche d'une pièce de partir en KV (notifv2).
- `src/lib/rechteKatalog.js` : `sonder.lohnsperren_baustelle` ajouté à `SERVER_GEPRUEFT`.
- `src/legacy/App.jsx` : §7, jetons.
- `scripts/db-test.mjs` : attente `erwMitarbeiterM1` (filtres storniert/abgelehnt).
- `scripts/rechte/zurueck-auf-27-10.mjs` : la liste des droits serveur suit.

**Docs :**
- `docs/DROITS-FUITES/inventaire-fuites.md` (à jour T3).
- `inventaire-ma-cles-lecture-seule.sql` et `comptage-ist-sans-maid-hors-fenetre.sql` : en lecture seule, exécutés par le coordinateur seulement.
- `docs/W4-ROLLEN-16.md`.

**Manifeste :** `supabase/baseline/manifest-abweichungen.json` contient les entrées « ausstehend » 120000…120500 du T2. **À régénérer pour le T3** (§10).

### Fonctions SQL clés (migration:ligne → garantie)

**120000 (B1)**
- `app_state_ma_wochen_zellen` @82 : les cellules d'une semaine dont la maId (ou, sans maId, le nom) est celle de la MA.
- Greffe homonymes `schichten_sicht` @114/129 : la cellule d'un autre maId de même nom n'est pas livrée.
- `app_state_eigene_ids` @145 et `app_state_eigener_name` @164 : en session MA, aucune résolution par `ma_von_name(profiles.name)` ni par `profiles.name`. Sans maId, rien (fail-closed).
- `app_state_ma_woche_im_fenster` @182 : la fenêtre va de J−76 à J+63.
- `app_state_ma_wochen_kurz` @206 : préfiltre par bloc, drapeau `im_fenster` dans `roh`.
  - Une semaine hors fenêtre dont le texte brut ne contient pas `"p_id"` n'est pas parsée.
  - eigen = la maId de la cellule si elle existe, sinon `(p_id et c.maid=p_id) ou (c.im_fenster et nom=p_name)`.
- `app_state_ma_ist_sicht` @285 : étiquettes extraites par `split_part(k,'_',1)`, plus de filtre de semaine. Type inattendu → warning, part vide.
- `app_state_ma_wkarte_sicht` @325 : nk calculé une fois par nom distinct.
- `app_state_ma_leer_typ` @379 : forme vide par clé (fail-closed).
- Greffe `app_state_ma_projektion` @393 : les 7 arts. Elle lève P0001 si « else null end » n'est pas unique.
- Greffe `verborgen` @427 : les 7 clés deviennent cachées à la MA.
- `app_state_zeile_nur_teil` @475.

**120100**
- `glocke_zurueckziehen` @32 : compte sans profil actif → 42501 ; en session MA, ne retire que ses propres cloches (critère `app_state_ma_sitzung`).
- Elle est **redéfinie par 120500 @860**.

**120200**
- `dokumente_vor_ganzer_geste` @29 : même garde que le portier `dokumente_blob_nachziehen`. Une session client qui n'écrit pas la clé est refusée.

**120300**
- `med_detail_erlaubt()` @29 : `select not app_state_ma_sitzung() and coalesce(authorize('dokumente.medizinisch.select'), false)`, security definer. C'est LA règle.
- Vue `ma_dokumente_meta` @41 : `med_detail_erlaubt() or d.mitarbeiter_id = eigene_mitarbeiter_id()`.

**120400**
- `team_kollege` @36 : même Schicht ou même Kasten, Schicht non stornée, zuweisung non refusée.
- Vue `team_kontakte` @63.

**120500 (B2)**
- `app_state_verwaltung_frei_typen` @109, `med_eintraege` @123 et `dispo_sicht` @137 : la part dispo de verwaltung sans pièce médicale.
- Greffe du projecteur @159 et greffe `eigen_schreiben` @261 : `raise exception` si le motif manque (M-3).
- `app_state_verwaltung_med_garde` @194 : une écriture ne peut ni effacer ni forger une pièce médicale cachée.
- `app_state_fn_*` @310–405 : fonctions et contexte de régime côté serveur.
- `planbar_medizinisch_berechtigt` @459 : `plan.anlegen` | `schreiben.plan` | `lohn.write` | `schreiben.lohn` | `sonder.lohnsperren_baustelle` | `dokumente.medizinisch.select` ; MA → non.
- `planbar_medizinisch_fenster(p_heute date default null)` @481 : de `least(J−45, 1er du mois précédent)` à J+62. L'ancienne signature est supprimée avant.
- `planbar_medizinisch(p_fragen jsonb)` @493 : oui/non + motif générique par (maId, jour).
  - `v_regel := v_regel0` : c'est le régime de la maison, le client ne choisit pas.
  - Hors fenêtre → 22023 ; non autorisé → 42501.
- `med_maske()` @654 : en cache par transaction (GUC `josan.med_maske`). Retourne `'V'` (tout voir) ou `'M|ids cachées|types cachés|mes ids|ids libres connues|types libres'`.
- `med_stueck_verdeckt(dok,typ,wer,kategorie,medizinisch)` @703 : LA règle fail-closed. Une pièce inconnue est masquée, sauf pour la porteuse ou si 'V'.
- `verlauf_med_verdeckt_pruefen` @734 : lit ref_text en JSON (objet : dokument_geprueft | unklar | ungueltig) et `details.kategorie='medizinisch'`.
- `verlauf_med_verdeckt` à 3 arguments @762, et à 4 arguments (`tabelle`) @811.
- `audit_med_verdeckt` @780 : masque sauf si 'V', si c'est la porteuse, ou si tout typ_id est un dokument_typ connu non médical.
- `glocke_med_verdeckt` @826 : extrait la pièce des ids dok-ablauf(-ma), dok-pruefung, dokument-geloescht, et le typId de `dokument-angefordert:<ma>:<typ>`.
- `glocke_ist_stueck` @848 : typ dans (dokument_ablauf, geloescht, unklar, ungueltig, angefordert) ou l'un des 5 préfixes d'id. Les cloches de signature ne sont PAS concernées.
- `glocke_zurueckziehen` @860 et `glocke_meldungen` @897 : `glocke_ist_stueck and glocke_med_verdeckt` → non rendue.
- Greffe `verlauf_*` @933 : lève si la fonction ou le motif manque. Le motif de verlauf_seite apparaît plusieurs fois, donc on teste seulement l'absence (position = 0).
- Policy `event_log_select` @957 : fonction à 4 arguments ; parent + partitions + `event_log_partition_anlegen` patchée.
- `notifv2_ohne_stueck` @998 et trigger `trg_13_notifv2_ohne_stueck` @1036 (before insert or update of value, clé state:notifv2) : retirent toute cloche d'une pièce. `angefordert` n'est retiré que si son type n'est pas connu comme libre.

## 4. Bancs

Toutes les commandes se lancent depuis la racine du dépôt, avec `TZ=Europe/Berlin`.

| banc | ce qu'il prouve | `it` | état (bd3a9f153) |
|---|---|---|---|
| `src/__tests__/droits-fuites/b1-ma-eigene-zeilen-pglite.test.js` | les 7 clés en part MA, 2 MA, fail-closed | 16 | vert |
| `…/b1-tour2-pglite.test.js` | homonymes (wochen_zellen, kurz, schichten_sicht) | 9 | vert |
| `…/b1-bestaetigung-parcours-pglite.test.js` | parcours réel Bestätigen de la MA | 8 | vert |
| `…/b1-kosten-perf-pglite.test.js` | coût : monde T2 68–71 ms ; ist sur 26 semaines 86–98 ms (< 100) | 2 | vert, à lancer SEUL |
| `…/b2-verwaltung-medizin-pglite.test.js` | B2 : parts, garde d'écriture, planbar 7/8/MA, fenêtre, regel serveur | 35 | vert |
| `…/b2-tour2-appelants.test.js` | les appelants client passent maId | 2 | vert |
| `…/b3-tour3-pglite.test.js` | B-1, B-2, B-3/M-1 (angefordert, signature), M-2, a, b, c (MU02/16/12), M-3 | 23 (38 cas) | 38/38 vert ; sur le code de 8f4fa7e04 : 29 rouges ; DF_ROT : 29 rouges |
| `…/ajouts-3-6-pglite.test.js` | glocke_zurueckziehen, dokumente_vor_ganzer_geste, ma_dokumente_meta, team_kontakte | 12 | vert |
| `…/matrix-16-pglite.test.js` | balayage des 16 rôles | 8 | vert |
| `scripts/db-test.mjs` | db-test global (826/826 au T2) | — | **à relancer (T3)** |

**Commandes :**
- Lot : `TZ=Europe/Berlin npx vitest run src/__tests__/droits-fuites/` (exclure le perf, ou lancer le perf à part).
- Rouge sans le lot : `DF_ROT=1 TZ=Europe/Berlin npx vitest run src/__tests__/droits-fuites/<banc>`. `_basis.js` @24 retire les migrations du lot.
- Coût : `DF_MESSUNG=$PWD/df-messung.txt TZ=Europe/Berlin npx vitest run src/__tests__/droits-fuites/b1-kosten-perf-pglite.test.js`. Lire le fichier, puis le supprimer.
- Voisins : `TZ=Europe/Berlin npx vitest run src/__tests__/w4/ src/__tests__/lot-c/ src/__tests__/h2/ src/__tests__/rechte/ src/__tests__/r3638* src/modules/verwaltung/__tests__/ src/__tests__/umzug-u3/ src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js src/__tests__/wortlaut-532-k14-kein-instant-ohne-zeitzone.test.js`.
  - Dernier passage (AVANT bd3a9f153) : rouges sim5-t6u (préexistant), r35 et n483 (corrigés par bd3a9f153, NON relancés depuis), m02 (manifeste à régénérer).
  - Rouges préexistants de la suite complète : sim5-t6u, n486, flex-zeilen.
- db-test : `TZ=Europe/Berlin node scripts/db-test.mjs > dbtest.log 2>&1; echo EXIT=$?`.

**Voisins ajustés par le lot :**
- `src/__tests__/h2/_h2-welt.js` : B2 exclu.
- `w4-reihenfolge-31-32` : NACH_32 contient 20261106120500.
- `r35-ma-nur-eigene-zeilen` : le monde sans r35 saute aussi B2.
- Aussi : ext13, ext13-perf, w4-lese-eigen, k1, r07-a13, ablauf-meldung-09-10, s1-*, rls-lesen*, r355-*, rollen-16, g2-ist-garde, ext20, conf2-vorbei, lies-zeile-kollision, eigen-lesen-schnell, spiegel-inkrementell, los-r1b, zurueck-auf-27-10, rechte-live, w4-kv-eigen-adapter, aud-d20-g5-003, e40.

## 5. Mutants

Les scripts sont copiés sur CETTE branche, dans `lots/droits-fuites-mutanten/`.
- Ils se lancent depuis la racine du dépôt : `python3 lots/…/mutanten-t3.py [nom…]`.
- Chaque script remplace une ligne de migration, lance le banc visé, puis restaure le fichier (`.bak`).
- Un mutant est tué si le banc rougit.

| script | mutants | état |
|---|---|---|
| `mutanten-t3.py` (T3) | audit-B1, ref-objet-B2, kategorie-B2, MU12-typId, M1-fail-open, B3-seul-ablauf, B3-angefordert-typ, M2-client, porteuse-cloche, M2-notifv2, M3-silence, a-nom-profil, b-maid-fenetre, b-nom-sans-fenetre, MU02-J46, MU16-sans-1er, d-regel-client | **tous tués** (sur bd3a9f153) |
| `mutanten-b1.py` (B1, T1–T2) | MH-homonyme, MH2-homonyme-kurz, MP-prefiltre-faux, MH3-schichten-sicht, M2-tous-les-jours, M3-toutes-schichten, M4-branche-maid, M5-maid-autre, M7-nur-teil, MF-fail-closed, M8-aktiv, MG-critere, M11-fenetre, M12-kasten, MT-storniert, MT-storniert-s1, MT-abgelehnt | **tous tués** (repères mis à jour au T3) |
| `mutanten.py` (B2, T2) | M2-zurueckziehen, M2-client, M3a-schluessel, M3b-fenster, M3c-rollen, M4-frei, M5-kategorie, M6a-meldungen, M6b-seite, M6b-direkt, M7-vorab, M8-deleted | **À REJOUER.** Il s'arrête sur M2-zurueckziehen (assert) parce que les repères ont changé au T3. Il faut les recaler sur le texte actuel de 120500 et de `notifications/repository.js`. |

Survivants équivalents connus : aucun. Si un mutant survit après recalage, prouver l'équivalence ou ajouter un banc ; ne jamais le taire.

## 6. Limites déclarées

- **Homonymes.** conf, conf2, wa et durchfuehrung sont rangés par `<tag>_<nom>` : deux homonymes partagent la clé. Une cellule SANS maId se rattache par le nom, dans la fenêtre seulement, donc aussi aux homonymes.
- **Oracle planbar.** Interrogé jour par jour, `planbar_medizinisch` révèle à l'un des 7 rôles le jour où une pièce cesse de valoir. Limite acceptée (mineur d).
- **Régime.** C'est celui de la maison : la prévisualisation d'un changement de régime ne vaut plus pour les types médicaux chez un profil masqué.
- **Masquer.** La ligne ou la cloche n'est pas rendue (pas réécrite en « Nachweis erfasst »). L'historique n'est pas réécrit (requête de comptage en lecture seule dans B2).
- **notifv2 en mode KV pur** (sans table de cloches) : la cloche d'une pièce n'existe plus nulle part. Il est lu en entier par les profils Dispo ET la MA (inventaire). Mesuré en prod : 0 « dok-ablauf », 0 « dokument_ ».
- **MA sans maId.** Elle ne voit plus rien de ses lignes (fail-closed). Il y a 1 MA réelle active à relier ; c'est le coordinateur qui le fait.
- **ist.** Toutes les entrées de prod sont sans maId : la part MA d'ist repose sur le repli par nom dans la fenêtre J−76..J+63. Un lot suivant écrira le maId.

## 7. Les 6 migrations (aucune posée, nulle part) et jetons App.jsx

**Ordre de pose : numérique, toutes ensemble, dans le même train.** Le coordinateur pose : staging d'abord, puis prod sur le go du propriétaire. Chaque fichier porte son ROLLBACK en tête. Les fichiers sont corrigés sur place à chaque tour, numéros inchangés. Un autre lot (ma-erreichbarkeit) est en 120600 : ne renumérote pas.

1. **`supabase/migrations/20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql`** (503 lignes)
   - Constat : la session MA lisait ist, conf, conf2, verf, wa, qualis, durchfuehrung ENTIERS. Cause : S1, « qui écrit doit lire ».
   - Geste : une part « ma » par clé (projecteurs greffés sur app_state_ma_projektion), cachées en lecture directe, homonymes séparés par maId.
   - Tour 3 : plus de résolution par nom de profil en session MA ; maId pour toutes les semaines, repli par nom dans la fenêtre.
2. **`…/20261106120100_droits_fuites_glocke_zurueckziehen.sql`** (64)
   - Constat : un MA retirait les cloches du bureau chez tous les destinataires.
   - Geste : compte sans profil actif → 42501 ; une session MA ne retire que ses propres cloches.
   - B2 (120500) redéfinit la fonction : ne jamais poser 120100 APRÈS 120500.
3. **`…/20261106120200_droits_fuites_dokumente_vor_ganzer_geste.sql`** (61)
   - Constat : dokumente_vor_ganzer_geste réécrivait state:dokumente sans la garde du portier.
   - Geste : même garde en tête (app_state_schreibbar), sinon refus.
4. **`…/20261106120300_droits_fuites_ma_dokumente_meta.sql`** (56)
   - Constat : la vue ma_dokumente_meta rendait les métadonnées médicales à einsatzleiter, teamleiter et verwaltung.
   - Geste : `med_detail_erlaubt()` (la règle unique) ; la vue n'en rend le détail qu'à elle et à la personne.
   - 120500 la réutilise : 120300 doit précéder 120500.
5. **`…/20261106120400_droits_fuites_team_kontakte.sql`** (78)
   - Constat : team_kontakte donnait le téléphone et l'e-mail de tout collègue jamais croisé.
   - Geste : seulement les collègues planifiés avec la MA (même Schicht ou Kasten), sans les stornées ni les refusées.
6. **`…/20261106120500_droits_fuites_b2_verwaltung_medizin.sql`** (1050)
   - Constat : Lohn, Einsatzleiter, Teamleiter, QM et la part dispo voyaient personne, type et échéance des pièces médicales. Aussi par le journal, event_log, les cloches et notifv2.
   - Geste : la part dispo de verwaltung sans pièce médicale ; le oui/non serveur `planbar_medizinisch` ; le masquage fail-closed du journal, de l'audit et des cloches ; le trigger notifv2.
   - Les greffes lèvent P0001 si un motif manque.

**Si le client part AVANT les migrations :**
- **B2 manque (le cas grave).** Pour un profil masqué (tout profil Dispo sans le droit médical : einsatzleiter, teamleiter, lohn, qm et les autres), `medizinVerdeckt()` est vrai.
  - Le client appelle `rpc("planbar_medizinisch")`, qui n'existe pas → erreur → FAIL-CLOSED.
  - Résultat : chaque MA est en « Prüfung nicht möglich » ; toggleAb et les portes plan / Teamleiter / paie bloquent. La planification de ces profils est à l'arrêt.
  - → **Poser 120500 AVANT le client** (ou dans le même train, migration d'abord).
- **B1 manque.** Rien ne casse : la ligne reste lisible en entier, la porte kvEigen ne demande la part que si la ligne revient absente. Mais la fuite reste ouverte.
- **120100–120400 manquent.** Pas de dépendance client ; les fuites restent ouvertes.
- **La garde `sende` de notifications** est purement client et sans risque. `SERVER_GEPRUEFT` (sonder.lohnsperren_baustelle) n'a d'effet que si le serveur vérifie ce droit, c'est-à-dire 120500.

**Si le serveur part sans le client :** l'ancien client ne connaît pas la part dispo masquée et calcule planbar localement sans les pièces médicales. Le jugement est donc faux pour les profils masqués. → Même train.

**App.jsx** (`src/legacy/App.jsx`, 22520 lignes, remplacements de lignes seulement, diff contre d61b5c158) :
- l. 446 : la ligne d'imports verwaltung ajoute `medizinVorab`, `medizinVerdeckt` (medizinUrteil.js).
- l. 4036 : `useRechteStand(drole);const[gewaehlteAnsicht,setView]=…` (était `useRechteStand();`).
- l. 16451 : `const toggleAb=async(name)=>{…` (était `(name)=>`). toggleAb attend le serveur.
- l. 16468 : `const pruefen=()=>{` (était `const gesperrt=m&&(()=>{`).
- l. 16472 : `const p=maPlanbarFuerEinsaetze(docs,vwLohn.dokumentTypen||[],eins,sd,new Date(),{maId:m.id});`.
- l. 16473 : `return p&&!p.planbar?p:null;};const gesperrt=m&&(medizinVerdeckt()?await medizinVorab(pruefen):pruefen());` + commentaire.

**Fichiers à lignes égales** (ne pas changer leur nombre de lignes) :
- `src/legacy/App.jsx` (22520)
- `src/modules/verwaltung/logic.js`
- `src/modules/verwaltung/repository.js`
- `src/modules/verwaltung/components/VerwaltungBereich.jsx`
- `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx`
- `src/modules/notifications/repository.js` (2406)
- `src/lib/rechteKatalog.js`

## 8. Pièges

- **Greffes.** Elles passent par `pg_get_functiondef` + `replace` et lèvent P0001 si le motif manque.
  - Un monde de banc sans H2 (177500/177600) ou sans r35 doit exclure B2, ou rejouer B2 APRÈS H2 : `_h2-welt.js`, `w4-reihenfolge-31-32` (NACH_32), `r35-ma-nur-eigene-zeilen` (monde OHNE).
  - Un nouveau banc qui retire une migration voisine doit faire de même.
- **verlauf_seite** ne rend pas de colonne `payload` : sélectionner `to_jsonb(v)`.
- **Perf.** Un CTE matérialisé qui recopie le JSON du plan a fait régresser le coût. `im_fenster` vit donc dans `roh`, et `split_part` a fait passer ist de 85 à 57 ms.
  - Les bancs `*-perf-pglite.test.js` se lancent SEULS (ZEITBAENKE).
- **Préfixe large `dokument_`.** Il masque aussi les cloches de signature (n483 rougit). Ne garder que les cloches d'une pièce.
- **Mutants.** Ils cherchent un texte exact : après toute retouche de migration, recaler les repères des scripts (assert sinon).
- **Sortie console** muette sous vitest : passer par `DF_MESSUNG`.
- **Suite complète** > 50 min : ne pas la couper par `timeout 3000`.
- **Artefacts** à retirer avant chaque commit : `git checkout -- docs/AUTOPILOT/VT2609/LAUF-4 src/diagnose/gate-sweep.json`.
- **Ordre 120100 / 120500 :** glocke_zurueckziehen est redéfinie par 120500. **Ordre 120300 → 120500 :** med_detail_erlaubt.
- **Interdits git.** Jamais de `git stash`. Jamais de force-push. Jamais de fusion d'une autre branche de lot.

## 9. Où en est le travail

- `coord/droits-fuites` = `bd3a9f153`, poussée, arbre propre.
- Tour 3 codé, bancs du lot verts, mutants T3 et B1 tués.
- Le RENDU du tour 3 n'est PAS envoyé.

## 10. File ordonnée (critère de sortie de chaque étape)

1. **Voisins** (§4) sur bd3a9f153. Sortie : tout vert sauf sim5-t6u, n486, flex-zeilen (préexistants) et m02 (étape 3).
2. **Mutants B2** : recaler `mutanten.py` sur le texte actuel, puis lancer. Sortie : 12/12 tués, ou équivalence prouvée par écrit.
3. **Manifeste** : régénérer les écarts « ausstehend » 120000…120500 dans `supabase/baseline/manifest-abweichungen.json`.
   - Ce qui a changé : `planbar_medizinisch_fenster(date)`, `verlauf_med_verdeckt` à 4 arguments, `med_maske`, `med_stueck_verdeckt`, `audit_med_verdeckt`, `glocke_ist_stueck`, `glocke_med_verdeckt`, `notifv2_ohne_stueck`, trigger `trg_13_notifv2_ohne_stueck`, `app_state_eigene_ids` / `eigener_name`.
   - Sortie : `TZ=Europe/Berlin node scripts/db-manifest.mjs vergleich` à 0 écart, et m02 vert.
4. **db-test** : `TZ=Europe/Berlin node scripts/db-test.mjs`. Sortie : EXIT=0, ≥ 826/826.
5. **eslint** sur les fichiers touchés : 0 erreur. Les lignes de §7 restent égales (`wc -l`).
6. **Chaîne LAUF 4 :**
   - `node scripts/v10/lauf4/kontrollen.mjs` jusqu'au point fixe ;
   - puis `liens.mjs`, `profil-tage.mjs`, `joubar.mjs`, `ecran/leseplan.mjs`, `leser-anker.mjs` ;
   - puis `kontrollen.mjs` encore.
7. **Portes et gate-sweep :**
   - `node scripts/v10/lauf4/liens.mjs --plan --controle` (EXIT=0) ;
   - `node scripts/v10/lauf4/refus-motif-leer.mjs` (EXIT=0) ;
   - `ERZEUGEN=1 TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js src/__tests__/lauf4/` (vert) ;
   - puis retirer les artefacts.
8. **Commit** au-dessus de bd3a9f153 (avec les lignes d'attribution de la session), puis `git push -u origin coord/droits-fuites`.
9. **RENDU tour 3** au coordinateur (≤ 12 lignes) : sha, patch-id, rouges (b3 : 29/38 sur 8f4fa7e04 et en DF_ROT), mutants (T3 17/17, B1 17/17, B2 n/12), coût, db-test, portes, limites (§6).
10. **Après acceptation :** tour 3 du propriétaire (§2.5).

## 11. PROMPT DE REPRISE (à coller tel quel)

```
Tu reprends le lot « droits-fuites » du LAUF 4 de josan-app. Têtes : lot coord/droits-fuites ce17d6730, kit coord/droits-fuites-pose d5ef38fbc.
1. Charge le skill lauf4-lot et suis-le (pas de sous-agent, verdict par code de sortie, pas de stash, pas de force-push).
2. Lis la section 0 de lots/droits-fuites.md sur coord/uebergabe (git fetch origin coord/uebergabe && git show origin/coord/uebergabe:lots/droits-fuites.md),
   puis la fin de PREUVE-T3.md sur origin/coord/preuves-df-t3 (verdict de la dernière contre-relecture).
3. INTERDITS : deploy, merge, base réelle (prod/staging), SQL sur une vraie base, PR, force-push, main, identifiant de modèle ou donnée personnelle
   dans le dépôt. Les migrations ne partent en base que par le coordinateur.
4. Commits au-dessus des têtes seulement. Le kit reprend le lot par fusion (md5-attendu --schreiben, contrôle 9, kit-pose).
5. RENDU au coordinateur (send_message, français, ≤ 12 lignes) : sha et patch-id lus après push, codes bruts, sans suite entière.
Réponds en français, court. Ne demande rien au propriétaire : le coordinateur tranche.
```
