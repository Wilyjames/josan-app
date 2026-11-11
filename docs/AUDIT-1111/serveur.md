# AUDIT 1111 — domaine SERVEUR (M2.audit-serveur, 11.11.2026)

Lecture seule. Aucune migration, aucun fichier de l'app touché. Base : prod `origin/coord/train-ecrans-5` @c15b37dde7 (32i ; la branche part de 9a67ffc849, avancée en avance rapide). Données inventées seulement.

## 1. Ce qui a été lu, et comment

| Objet | Total | Lu | Comment |
|---|---:|---:|---|
| Migrations posées (manifest produktion, `supabase/baseline/manifest-produktion.json`, lu le 11.11 18:59Z) | 827 | 827 | rejouées dans l'ordre officiel en PGlite (+ les 5 « ausstehend » du dépôt : 20261105030100, 20261111109000, 20261111420400, 20261111421500, 20261111424100), puis catalogue lu |
| Tables de public (manifest) | 383 + 1 partitionnée | toutes | RLS : 384/384 actives ; aucune sans RLS |
| Vues | 6 | 6 | 2 `security_invoker` ; 4 definer + `security_barrier` (ma_dokumente_meta, team_kontakte, mitarbeiter_bewertung, stats_rentabilitaet_baustelle), filtre dans la vue, lecture seule (D03, DROITS-FUITES 5/6) |
| Policies | 608 | 608 | évaluées rôle par rôle (§6) ; 17 `using (true)`, toutes en SELECT sur des catalogues |
| Fonctions | 1426 | 1426 | SECURITY DEFINER sans `search_path` figé : **0** ; exécutables par anon/PUBLIC : **0** ; DEFINER exécutables par authenticated : 368, toutes mesurées en §9 ; les 82 sans `authorize`/`auth.uid()` visible dans le corps lues une à une (interrupteurs, aides pures, ou enveloppes d'une fonction gardée) |
| Triggers | 520 (559 avec internes) | app_state (75) et 13 tables à écriture « propre ligne » lus | §3 |
| Grants anon | — | — | **aucun** droit de table ni d'exécution |
| Fonctions edge | 7 (3832 lignes) | 7 | lecture complète, action par action (§4) |

Outils (non commités, rejouables) : la mesure est celle de M2.s-droits (`src/__tests__/m2-s-droits/_matrice.js` sur `_welt.js`), rejouée sur la prod actuelle ; chaque case = un ESSAI dans une transaction annulée. Comparée à `docs/PREUVES-1111/MATRICE-RLS-1111-mesure.json` (train 30, 742 migrations) : **0 case changée** dans les tables, **1** dans les clés KV (`state:warueck` × Verwaltung : L- → LE, voulu, 20261111400000, la garde des parts refuse encore), **3 tables neuves** (app_state_datei_segmente, push_subscriptions_archiv, team_gruppen_anhaenge : X partout, accès par RPC seulement), **32 RPC neuves** (★ en §9).

Légende : comme la matrice de M2.s-droits — tables `lire/insérer/modifier/supprimer` : **T** toutes les lignes · **P** une partie · **0** aucune (RLS) · **X** pas de GRANT · **E<code>** garde/contrainte · `a→b` : ligne d'autrui → ligne à soi. KV : **L** lit, **E** passe la porte d'écriture (les gardes de contenu jugent ensuite). RPC : **X** 42501 · **T** rend quelque chose · **N** vide/faux · **E<code>** autre (souvent l'argument neutre). Colonnes : 15 profils Dispo, MA, compte désactivé (`inaktiv`), compte sans profil (`ohne`), anon. ★ = neuf depuis la matrice du train 30.

Rôles demandés → colonnes : MA = `MA` ; Dispo = `EL (Dispo)` (einsatzleiter) et `TL` ; Lohn = `Lohn` ; Büro = `Vw (Büro)` ; GF = `GF` (chefin) ; Material = `Mat` ; Kraftstoff = `KS` ; Fuhrpark = `FP` ; anon = `anon`.

## 2. FAUTES NEUVES

| N° | Gravité | Où | Cause | Banc | Porteur |
|---|---|---|---|---|---|
| **AUS-01** | **MAJEURE** | policy `app_state.app_state_aendern` (UPDATE, `using`/`with check` = `app_state_schreibbar(key)`) ; seules les sessions MA (20261027035900 l.895, 20261027110100 l.135, 20261030240200 l.61) et la Lohnklärung (20260924070000 l.163) refusent le changement de `key` | Un profil Dispo qui écrit une clé peut **renommer** la ligne (`update app_state set key = 'plan:week:2099-01-05' where key = 'state:dokumente'`) : le domaine entier disparaît. C'est un DELETE déguisé (app_state n'a aucune policy DELETE), sans Papierkorb ni notbremse (ces gardes sont `UPDATE OF value`, la valeur n'a pas bougé). Mesuré : TL → state:dokumente, state:ln, state:ist, state:material, state:nachtraege, state:koordination, state:abschluss… ; EL idem + unterkunft_zahlungen ; Lohn → state:lohnsaetze, state:monatsabschluss, state:lohnklaerung ; Vw → state:verwaltung, state:dokumente ; KS, FP, Mat, UK sur leurs domaines ; GF sur tout. Cible : n'importe quelle clé écrivable absente (une semaine de plan lointaine, une clé demo:). Correction proposée (derrière interrupteur AUS, c'est un droit réduit) : un trigger BEFORE UPDATE `new.key is distinct from old.key` → 42501 pour toute session authenticated, comme pour la MA. | `src/__tests__/m2-audit-serveur/aus-01-schluessel-umbenennen.rouge.test.js` (4 cas, ROUGE sur la prod : `{code:"ok", reste:0}`) | M2.chef-serveur-2 |
| **AUS-02** | **MAJEURE — à trancher par le propriétaire** | `supabase/functions/admin-accounts/index.ts` l.375-403 (garde A1) et l.860-866 (`updateUserById(userId, { password: newPassword … })`) | La garde A1 ne protège que les comptes **master**. Tout porteur de `sonder.vollzugriff` (Geschäftsführung) pose un mot de passe de son choix sur le compte d'une autre GF, du Lohn, de la Verwaltung… et se connecte à sa place ; le Verlauf signe alors au nom de la victime. Le geste est tracé (`spur("resetPassword")`), pas silencieux. Correction proposée : exiger `rechte.write` dès que la cible porte un profil Dispo (mot de passe temporaire réservé aux comptes MA et aux comptes jamais confirmés), ou décision écrite du propriétaire que c'est voulu. | NON COUVERT par banc (code Deno, aucun harnais edge dans le dépôt pour cette route) — preuve = lecture fichier:ligne | M2.chef-serveur-2 (fonction edge du domaine s-edge) |
| AUS-03 | MINEURE | admin-accounts l.570, 604, 607, 608, 646, 648, 757, 868, 877, 949, 954 ; backfill l.281 (+ l.893, l.1198) | Le texte brut de Postgres / Auth (`error.message`, `roh`) part encore au client (contraire à S-EDGE-10) : noms de tables et de contraintes visibles. Appelants privilégiés seulement (admin, Verwaltung pour invite/reinvite), aucun secret. | NON COUVERT (Deno) | M2.chef-serveur-2 |
| AUS-04 | MINEURE | notify l.341 | Tout profil Disposition, même `ohne_recht` (critère déjà calculé l.298-306 pour le retrait), diffuse à `ma:*` ou à n'importe quel `konto:<uuid>` avec `prio: kritisch` → push sur tous les téléphones. | NON COUVERT (Deno) | M2.chef-serveur-2 |
| AUS-06 | MINEURE | `app_state_lesbar`, 20261103180000 l.450-452 (`coalesce(…, true)`) — ancien constat BUG-HUNTER SIM5 DROITS-ATTENDUS 1.1 | Une clé sans ligne de lecture est lisible par TOUT profil Dispo : FG, UK, KS, Mat lisent state:statistik, state:koordination, state:dossiers. | `src/__tests__/m2-audit-serveur/aus-06-08-anciens-constats.rouge.test.js` (4 cas rouges) | M2.chef-serveur-2 |
| AUS-07 | MINEURE | `wochen_bestaetigungen` unique (woche_tag, namens_schluessel), 20260912140000 l.369 ; `lohn_ma_uuid` ignore `aktiv` (20260912170000 l.131-134) — ancien constat K4 G43 | Deux salariés actifs de même nom partagent une confirmation de semaine ; la confirmation de l'un vaut pour l'autre. | même fichier (rouge : 23505) | M2.chef-serveur-2 |
| AUS-08 | MINEURE — à trancher | `werksreset_tabellen`, 20260912370000 l.54 (`authorize('config.write')`) — ancien constat K4 38#7 | Le client exige `sonder.werksreset` (Adm seul), le serveur `config.write` (Adm + GF) : la GF déclenche le Werksreset par appel direct. | même fichier (rouge : trocken accepté) | M2.chef-serveur-2 |
| AUS-05 | MINEURE (durcissement) | admin-accounts l.196-198 (`redirectTo` borné en longueur seule) ; l.986/1016 (`mitarbeiter_id` de kontoUmhaengen non borné) | Supabase Auth filtre `redirectTo` par sa liste « Redirect URLs » : abus seulement si cette liste a un joker large. `mitarbeiter_id` : admin seulement. | NON COUVERT (Deno) | M2.chef-serveur-2 |

## 3. Vérifications ligne à ligne sans faute (résumé)

- **DEFINER** : 0 sans `search_path` ; 0 pour anon/PUBLIC ; les 82 fonctions DEFINER exécutables par authenticated sans `authorize`/`auth.uid()` visible ont été lues : interrupteurs (`*_an()`, lecture d'app_config), aides pures (masques, comptages, clés), enveloppes qui appellent une fonction gardée (team_*, schicht_*, dispo_*_anheften → `_dispo_anheften` gardée par `schreiben.chat_anheften`). `betriebsdaten_zaehlen` (comptes de lignes de toutes les tables) n'est fermée aux non-Dispo que si la porte C15 E22/38-14 est EIN — information de volume seulement.
- **Policies USING sans WITH CHECK** : en PostgreSQL un UPDATE sans `with check` reprend `using` ; aucune policy UPDATE/ALL n'a un `with check` plus large que son `using` sur une colonne de propriétaire, sauf `nachtraege_update_einreichen` (check = `nachtrag.entscheiden` OU statut ouvert : voulu, l'Einreicher remet en statut ouvert).
- **Écritures « propre ligne » sans protection de colonne** (lues avec leurs triggers) : zuweisungen (`pruefe_spalten_rechte`), mitteilungen (`mitteilung_schutz`), nachrichten, konversation_teilnehmer, notifications, interne_post_empfaenger, fahrgemeinschaft_teilnehmer (triggers `*_schutz`) : gardés. `ziele_rueckmeldung` laisse l'Abteilung réécrire toute la ligne (titre, statut, geprüft) — documenté « porte applicative » (20260912220000 l.1411) ET la table n'est lue par aucun code (l'app lit `state:koordination`) : **sans effet**. `ist_zeiten` (MA écrit ses propres lignes) : fermé par les policies restrictives `s_paie_07_*` dès que `paie_spiegel_nur_server = ein` → CONNUE (S-PAIE, interrupteur).
- **Partitions d'event_log** (13, dans `public`, GRANT authenticated) : chacune porte la même policy `event_log_select` que la mère (authorize('verlauf.select') + masques méd./Lohnsatz), aucune policy d'écriture : pas de contournement par l'accès direct.
- **Grants larges** : 51 tables portent TRUNCATE/TRIGGER/REFERENCES pour authenticated (privilèges par défaut de la plateforme). TRUNCATE ignore la RLS, mais PostgREST n'expose ni TRUNCATE ni CREATE TRIGGER : **non exploitable** par le REST ; hygiène seulement (révoquer serait sans risque). Pas une faute.
- **Triggers d'app_state** : 75 lus. Ceux qui ne regardent que `new.key` (ma_tausch, antraege_ma, ln_ma_inhalt, ist_pruefung, material_*, lohn_zuschlaege, nachtrag_*, tankbeleg_*, d5_regeln…) sont contournés par le renommage de AUS-01 dans un seul sens (sortir la clé) ; vers l'intérieur, ils jouent (ils voient la nouvelle clé).
- **Edge** : CORS en liste blanche partout, `getUser` + `profiles.aktiv` partout, `hat_recht_fuer` qui échoue = refus ; push-dispatch HMAC à temps constant avec anti-rejeu ; kartenlink sans SSRF (liste d'hôtes Google à chaque saut) ; konfig et backfill réservés à `sonder.vollzugriff` ; assistent-ki borné et masqué ; « geheim_detail » absent.

## 4. CONNUES (non refaites)

| Constat de la matrice | Référence |
|---|---|
| Compte **sans profil** (`ohne`) : lit et ÉCRIT 39 clés KV (state:dokumente, state:ln, state:abschluss, plan:week:*…), 45 tables ; compte **désactivé** (`inaktiv`) : lit 39 clés, 46 tables, appelle 35 RPC | S-DROITS-01, porte `e42_40` AUS (docs/schalter/konto-gueltig.md) |
| INSERT d'une clé de paie absente par qui ne la lit pas (TL : state:azkkorrektur…) | S-PAIE-02 (`einfuegen_nur_lesbar`, porte e42_43) |
| MA écrit ses propres `ist_zeiten` par le REST | S-PAIE (policies `s_paie_07_*`, interrupteur `paie_spiegel_nur_server`) |
| Un MA écrase la cloche d'un autre expéditeur par `quelle_id` (notify l.425) | lot L, interrupteur `glocke_fremde_fest` (docs/schalter/lot-l-sicherheit.md) |
| Feldgruppe « ganz » de gf-c-12 ; P059-1 loehne (Lohn) ; antraege lnb ; stunden Dispo | M2.chef-serveur-2 (428500…428900) |
| Vues definer ma_dokumente_meta / team_kontakte | DROITS-FUITES 5 et 6 (20261106120300/120400) |

## 4bis. ANCIENS AUDITS — état sur 32i (ordre du propriétaire)

Lus : BUGS-947 (TOUS-LES-BUGS, RAPPORT-CLOTURE : L01 7, L15 3, L16 65 non faits ; TRAIN-3-DETTES), AUDIT-FINDINGS, SICHERHEITSAUDIT-2026-09-12, TEST-FINAL/03-AUTH-DROITS, TEST-ULTIME/REGISTRE-DEFAUTS (part serveur), SIM5 (BUG-REPORT et REJECTIONS : gabarits vides ; DROITS-ATTENDUS, INSTRUMENT-DROITS), AUDIT-SUPABASE-24-10, DROITS-FUITES, audit-w2, D01-FK-INDEX, W4-SCHREIBMATRIX-LUECKEN, VT2609 offene-anker (0 serveur), AUDIT-BUSINESS K4 et E3–E9. 29 bancs anciens rejoués : 29 verts. `node scripts/db-manifest.mjs vergleich` : 0 écart avec le manifeste de prod.

Non faits de BUGS-947 côté serveur : L01 0/7 ; L15 0/3 (instrument) ; L16 8/65, dont 7 corrigés et prouvés, le 8e = X7①(b) `state:finanzen` (porte e20, ci-dessous).

| Réf. | Constat | État 32i | Preuve |
|---|---|---|---|
| L15 JOSAN-V2-001 | droits d'écriture d'app_state seulement dans le navigateur | CORRIGÉE-PROUVÉE (reste : renommage → AUS-01) | bugs947/l15/josan-v2-001-… vert 12/12 |
| L15 T2 / L16 X7①(a) | clés sensibles, app:stammdaten lus par tous | CORRIGÉE-PROUVÉE | bugs947/l15/t2-… vert 6/6 ; s1/s1-rls-fermer-pglite vert 15/15 |
| L16 2, 22, 23, 24, 39, X6②, A.2 invite ; CLÔTURE §5.1 | admin-accounts : admin désactivée, listUsers 200, delete « ok », setRole MA→Dispo, auto-suppression, drole manquant, compte sans profil, GF crée un master | CORRIGÉE-PROUVÉE | m2-s-edge/admin-accounts 19/19 ; bugs947/l15/routage-l16-admin-accounts-gardes 8/8 ; audit2-serveur/edge-setdroles-kein-ma-wird-dispo 3/3 ; audit-droits/a1-gf-uebernimmt-administrator 10/10 |
| L16 X7①(b), TF-144, K4 38#8, DROITS-ATTENDUS 1.3 | state:finanzen lu par les 15 Dispo | CORRIGÉE derrière porte **e20 AUS** (décision K1E-03 (b), 20261031160300) | c15-e20 vert ; **à basculer par A** |
| L16 X1, P1-002, S060-2 | CAS sans version ; updated_at du navigateur | CORRIGÉE derrière `app_state:stempel` AUS (20261111426000) | m2-s-realtime/app-state-stempel-pglite 17/17 |
| P0-001, TF-145, sondes 34/39 | droits anon | CORRIGÉE-PROUVÉE | rechte/c15-anon-tuer-zu-pglite 6/6 ; matrice §6-9 colonne anon = X |
| SICHERHEITSAUDIT 3.1, sonde 08 | tables sans RLS | CORRIGÉE-PROUVÉE | 0 table sans RLS (§1) ; manifeste |
| SICHERHEITSAUDIT 3.2 ; §5 ; 6.5 | grants par défaut ; un compte se promeut par profiles ; policies du bucket non versionnées | CORRIGÉE (3.2 prouvée ; §5 et 6.5 sans banc dédié) | 20260912070000 ; sonde : update profiles.drole → 0 ligne ; 20261027030000 + §8 |
| TF-107, TF-146 | compte désactivé lit encore | ENCORE PRÉSENTE = CONNUE S-DROITS-01 (porte e42_40) | §4 |
| TF-139, TF-131, TF-163…170 | master hors domaine ; PM décide un Nachtrag ; MA lit salaires/marges/Verlauf | CORRIGÉE-PROUVÉE | w4/w4-rechte-alle-rollen 13/13 ; m2-s-chantier/pd-projekte-rechte ; droits-fuites/matrix-16 |
| TF-143 | KS / Mat / LN réécrivent `plan:week:*` par le REST sans garde de colonne | **NON VÉRIFIABLE ICI** : neutralisé si `read_from.planung = tables` (trg_14 plan_week_kopie_wache, 20261103170000 l.127-149) ; FAUTE MAJEURE sinon | demande à A : lire `read_from.planung` en prod |
| REGISTRE n473 | graphies anciennes (`HIBA`) d'une écriture REST directe non normalisées | ENCORE PRÉSENTE, MINEURE (portes corrigées) | n473 vert 6/6 ; `funktions_code('HIBA')` = 'HIBA' |
| DROITS-FUITES (12) ; K4 G8a, G8b, G9, G20, G25, G28, G39a, G40, G41 ; W4 A1 ; S04 ; D01-FK-INDEX ; D01-ADVISOR ; E3, E4, E5, E6, E8, E9 | fuites MA, cloches, Nachträge, plan, journaux, FK, index, CHECK… | CORRIGÉE-PROUVÉE | matrix-16, glocke-droits/a1, audit-g4b/g9, w4/luecke-g20, g25-nachtrag-archiv, k4/g28, audit-g4b/g39, qcm/los-r1b-c3, w4/g41, w4/r31, ext33/d01-fk-index, audit-e4/e4-rechte-realtime, audit-e7 (verts) |
| DROITS-ATTENDUS 1.1 | `else true` d'app_state_lesbar | ENCORE PRÉSENTE → **AUS-06** | banc rouge |
| K4 G43 | homonymes | ENCORE PRÉSENTE → **AUS-07** | banc rouge |
| K4 38#7 | Werksreset jugé sur config.write | ENCORE PRÉSENTE → **AUS-08** | banc rouge |
| K4 G39b | la MA lit `state:notifv2` en entier (cloches `dispo:lohn` comprises) | corrigée derrière **porte e16 AUS** (20261031160100) ; MAJEURE si la clé est remplie en prod | à basculer par A |
| K4 38#6, 38#9 ; K4 G38 ; K4 G10 | Postfächer d'Abteilung, droits spéciaux ; 2e compte sur une fiche ; montants dans le Verlauf | corrigées derrière portes **e19, e21, c12, `verlauf:lohnsatz_maske` AUS** | état réel en prod NON VÉRIFIABLE ICI |
| E4 NEU-SRV-01 | `am` du Verlauf dans le futur | ENCORE PRÉSENTE en prod : 20261105030100 n'est **pas posée** (manifest-abweichungen « ausstehend ») | e4-verlauf-am-begrenzt vert sur le dépôt seulement ; **pose = A** |
| K4 G42 | aucun contrôle de qualité, `kv_spiegel_fehler` sans alarme | ENCORE PRÉSENTE, MINEURE (exploitation) | aucune tâche cron ni edge ne lit `kv_spiegel_fehler` |
| E3 G6-006 | bascule zuweisungen → schicht_zeilen décidée, pas faite | ENCORE PRÉSENTE, MINEURE (rien ne fuit : aides RLS sur table vide = refus) | 20261105010300 l.5-30 (commentaire seul) |
| SICHERHEITSAUDIT 3.5, 4.1/4.6/4.7 ; D01-ADVISOR mots de passe fuités ; E3 G6-029 verify_jwt ; sonde 22 ; S0x ; G44 | réglages Auth, réseau, déploiement, données de prod | NON VÉRIFIABLE ICI | hors dépôt |
| TABLEAU 23/29, 31/36 ; K06.17 ; K4 6a using(true) ; E7/E9 colonnes ouvertes | matériel TL, jumeau, lectures MA laissées, catalogues | VOULUE | ordre 24.10 ; K06.17 ; D03 ; E9 README |

**Compte par état** (comptes des deux lectures, une ligne peut porter plusieurs constats) — lot A (BUGS-947, AUDIT-FINDINGS, SICHERHEITSAUDIT, TEST-FINAL/03, REGISTRE, SIM5) : CORRIGÉE-PROUVÉE 22 (dont 2 derrière `app_state:stempel` AUS) · CORRIGÉE-SANS-BANC 4 · ENCORE PRÉSENTE 2 (S-DROITS-01 connue ; finanzen = porte e20) · NON VÉRIFIABLE 3 · NON VÉRIFIÉ 1. Lot B (AUDIT-SUPABASE, DROITS-FUITES, audit-w2, D01, W4, SIM5 droits, K4, E3–E9) : CORRIGÉE-PROUVÉE 31 · CORRIGÉE-SANS-BANC 4 · ENCORE PRÉSENTE 7 (G43 → AUS-07, 38#7 → AUS-08, DROITS-ATTENDUS 1.1 → AUS-06, NEU-SRV-01 pose, G39b porte e16, G42, G6-006) · VOULUE 8 · NON VÉRIFIABLE 12 (dont 6 portes AUS). Plus n473 (MINEURE, sans banc) et TF-143 (NON VÉRIFIABLE, MAJEURE si `planung` ≠ tables).

**Attention sur la matrice §6-9** : `supabase/baseline/rollenrechte-produktion.json` date du 03.11, avant G40 (20261109110000 retire la paie à l'Einsatzleitung). Les cases L- de l'EL sur lohnfreigabe / azkkorrektur / lohnkosten sont un reste de ce relevé, pas l'état de la prod. À relever par A.

## 5. NON COUVERT (trou sans banc, avec le risque)

| Trou | Risque |
|---|---|
| AUS-02…AUS-05 (fonctions edge) | code Deno : pas de banc PGlite possible ; preuve par lecture. Un harnais edge (mock `createClient`) serait à écrire par le porteur. |
| RPC aux arguments neutres E22023 (team_anhang_*, ma_chat_*, dispo_chat_*, glocke_senden, verlauf_anhaengen…) | la matrice ne prouve que la porte d'entrée ; les chemins internes avec de vrais arguments ne sont mesurés que pour ceux lus ici (team_anhang_senden, _dispo_anheften, dokument_ma_setzen, planbar_medizinisch, d9_plan_empreinten_angleichen, lohn_klaerung_nummer_vergeben : gardés). Risque faible à moyen : une RPC de chat qui recopierait un champ du client. |
| Interrupteurs : la mesure suit `_welt.js` (matrice et MA armées, le reste AUS). L'état réel de la prod des 37 interrupteurs n'est pas dans le dépôt (alerte M2 22:09Z : 23 jamais passés EIN au banc) | une case peut différer en prod si un interrupteur y est déjà EIN ; AUS-01 ne dépend d'aucun interrupteur (vérifié : seule la porte « MA » le ferme, et seulement pour la MA). |
| `betriebsdaten_zaehlen` sous porte C15 AUS | tout compte (MA compris) lit le nombre de lignes de chaque table « betrieb » : volume d'activité, pas de contenu. MINEURE, dépend de l'interrupteur. |

## 6. MATRICE — tables et vues (402)

| table | Adm | GF | TL | EL (Dispo) | UK | FG | Sta | PM | Lohn | KS | FP | Vw (Büro) | Mat | LN | QM | MA | inaktiv | ohne | anon |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| agg_kosten_baustelle | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| agg_kraftstoff | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| agg_ma_stunden | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| akten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| alle_kanal_profil | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| alle_kanal_profil_verlauf | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| anschlaege | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| anschlag_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| anschlag_lesungen | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | X/X/X/X |
| ansicht_rechte | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| ansprechpartner | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| antraege_kv_eintraege | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| anwesenheit_befunde | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| anwesenheit_selbstmeldungen | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| anzeige_standard | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| app_config | T/0/0/T | T/0/0/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| app_state | T/T/T/0 | T/T/T/0 | P/T/P/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | P/T/P/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| app_state_bereich_override | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_bereich_standard | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_c12_schalter | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_c15_schalter | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_datei_kopf | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_datei_segmente ★ | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_dispo_profil | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_eigen_spec | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_feldgruppe | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_feldprojektion | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_lesematrix | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_listen_wache | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_ma_dateiautor | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_ma_leseliste | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_ma_schalter | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_ma_schreibregel | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_matrix_schalter | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_schreibmatrix | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_schreibmatrix_ergaenzung | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_signal | T/X/X/X | T/X/X/X | T/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | T/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | X/X/X/X |
| app_state_teilrecht | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| audit_b_konv_woche_tag_alt | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| audit_b_ueberhang | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| audit_g3b_versionen_zukunft_backup | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| audit_q14c_laeufe | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| audit_q14c_sicherung | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ausgangsdokumente | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| backfill_sicherungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| barem_gewichte | T/E23503/0/0 | T/E23503/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| bareme | T/T/0/0 | T/T/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| baustellen | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| baustellen_fotos | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | T/0/0/X | T/0/0/X | T/0/0/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| baustellen_hinweise | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T/0 | T/0/T/0 | T/0/0/0 | T/0/T/0 | T/0/T/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| baustellen_kv_hinweise | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| baustellen_loeschlaeufe | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| baustellen_loeschungen | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| bericht_anlagen | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| bericht_kennzahlen | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| berichte | T/T/T/T | T/T/T/T | T/T/T/T | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | T/T/T/T | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→E23503/0 | X/X/X/X |
| bestaetigung_erinnerungen | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| bestaetigung_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| bestaetigung_kv_rueckmeldungen | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| buero_abschluss_verlauf | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| buero_konditionen | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| buero_monatsabschluss | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| buero_zeiten | T/T→E23503/T→E23503/X | T/T→E23503/T→E23503/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/T→E23503/T→E23503/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| c15_e19_abteilung_rollen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| chat_kv_nachrichten | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| checkin_korrekturen | T/E23503/X/X | T/E23503/X/X | T/E23503/X/X | T/E23503/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | X/X/X/X |
| checkins | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| datei_bearbeitung | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | T/0/0/X | T/0/0/X | T/0/0/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| dateien | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | 0→T/0→T/0/0 | 0→T/0→T/0/0 | 0→T/0→E23503/0/0 | X/X/X/X |
| dateien_kv_bleibend | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| dateien_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| datencenter_ansicht | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→E23503/0→E23503/0→T | X/X/X/X |
| datencenter_dokument_overlay | T/E23503→T/T/T | T/E23503→T/T/T | T/E23503→T/T/T | T/E23503→T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/E23503→T/T/T | T/E23503→T/T/T | T/E23503→T/T/T | T/E23503→T/T/T | T/E23503→T/T/T | T/E23503→T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| datencenter_zurueckstellungen | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | T/0/0/X | T/0/0/X | T/0/0/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | T/T/T/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| dispo_chat_angeheftet | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_chat_status | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_chat_status_gesehen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_dm_stumm | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_gruppe_erledigt | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_gruppe_nachrichten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_gruppe_profil | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_gruppe_profil_verlauf | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_gruppe_reaktionen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_gruppe_stumm | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_gruppe_vermerke | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_profile | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| distanz_matrix | T/T/T/T | T/T/T/T | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| divergenz_marken | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| dokument_archiv | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | T/0/0/X | T/0/0/X | T/0/0/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| dokument_typen | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| dokumentation_gliederung | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| dokumentation_nummernkreise | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumentation_schwellen | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| dokumentationen | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| dokumente_auslagerung_laeufe | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumente_blob_stand | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumente_kopf_stand | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| dokumente_kopf_weg | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumente_kopf_zeile | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumente_versionen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumente_wache_probe | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0/0→T | 0→T/0→T/0/0→T | 0→T/0→T/0/0→T | X/X/X/X |
| dokumente_zeilen_stand | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumentkatalog | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumentregister | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumentregister_zeiger | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dossiers | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| durchfuehrung_befunde | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| durchfuehrung_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| edge_drossel | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| einsatz_kontrollen | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| erinnerungen | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_idempotenz | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| event_log | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2026_07 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2026_08 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2026_09 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2026_10 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2026_11 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2026_12 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2027_01 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2027_02 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2027_03 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2027_04 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2027_05 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2027_06 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_default | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| eventlog_archiv_marken | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| fahrgemeinschaft_fahrt_mitfahrer | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrgemeinschaft_fahrten | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/T→E23503/T→E23503/T | T/0/0/0 | T/T→E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrgemeinschaft_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| fahrgemeinschaft_probleme | T/T/T/T | T/T/T/T | T/0/0/0 | T/T/T/T | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrgemeinschaft_regeln | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| fahrgemeinschaft_teilnehmer | T/E23514/E23514/T | T/E23514/E23514/T | T/0/0/0 | T/E23514/E23514/T | T/0/0/0 | T/E23514/E23514/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23514/E23514/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrgemeinschaft_vorschlaege | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/T→E23503/T→E23503/T | T/0/0/0 | T/T→E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrgemeinschaften | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| fahrzeug_anfragen | T/T→E23503/T→E23503/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T→E23503/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrzeug_dokumente | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrzeug_ereignisse | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrzeug_kosten | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrzeug_protokolle | T/E23503/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrzeug_versicherungen | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrzeug_zuordnungen | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrzeuge | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| finanz_ausgaben | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fuehrerscheine | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fuhrpark_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| geo_cache | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| interne_post | T/T/X/X | T/T/X/X | 0/T/X/X | 0/T/X/X | 0/0/X/X | 0/0/X/X | 0/T/X/X | 0/0/X/X | 0/T/X/X | 0/T/X/X | 0/T/X/X | 0/T/X/X | 0/T/X/X | 0/T/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | X/X/X/X |
| interne_post_empfaenger | T/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| ist_zeiten | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kanal_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| kaskade_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| kaskade_zweige | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| kaskaden | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| konto_geloescht | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| konversation_teilnehmer | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | X/X/X/X |
| konversationen | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| koordination_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| kosten_positionen | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kosten_zuordnungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kostenmodell_saetze | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kraftstoff_anfrage_nummern | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kraftstoff_anfragen | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kraftstoff_belegverluste | T/E23514/E23514/X | T/E23514/E23514/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/0/0/X | 0/0/0/X | T/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| kraftstoff_kv_eintraege | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| kraftstoff_lohnabzuege | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kraftstoff_nachrichten | T/E23514/X/X | T/E23514/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | T/0/X/X | 0/0/X/X | T/0/X/X | T/E23514/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | T/0/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | X/X/X/X |
| kraftstoff_rueckzahlungen | T/T→E23503/T→E23503/X | T/T→E23503/T→E23503/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/0/0/X | 0/0/0/X | T/0/0/X | T/T→E23503/T→E23503/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| kraftstoff_tageskosten | T/T/T/T | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | T/0/0/0 | T/T/T/T | 0/0/0/0 | T/T/T/T | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kraftstoff_transaktionen | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kraftstoff_umwege | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kraftstoff_wochen | T/T/T/T | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | T/0/0/0 | T/T/T/T | 0/0/0/0 | T/T/T/T | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kunden_katalog_preise | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kv_dateien_stand | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| kv_kollision_drossel | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_kollision_zaehler | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_lese_abweichungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_lese_form | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_lese_quellen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_lese_teil | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_lese_wert | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_spiegel_fehler | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_spiegel_quellen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_zeilen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_zeilen_domaene_index | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_zeilen_domaenen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_zeilen_form | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_zeilen_fremd | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_zeilen_waechter | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| leistungsnachweise | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_ablehnungen | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_ablehnungsgruende | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| ln_anfrage_empfaenger | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_anfrage_mahnungen | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_anfragen | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_baustellen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ln_dateien | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_entscheidungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ln_klaerung_dateien | T/E23503/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_klaerungen | T/T/T/T | T/0/T/0 | T/0/0/0 | T/0/T/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_kv_anfragen | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| ln_kv_nachweise | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| ln_postfach_abschluesse | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ln_schichten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ln_zeitraum_freigaben | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| lohn_abrechnungen | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_abrechnungsstand | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_exporte | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_feiertage | T/T/T/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_freigaben | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_funktionszusaetze | T/T/T/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_klaerung_nummern | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| lohn_klaerungsfaelle | T/T→E23503/T→E23503/X | T/T→E23503/T→E23503/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/T→E23503/T→E23503/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_konfig | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_kv_eintraege | T/X/X/X | T/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| lohn_nachweis_azk | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_stundensaetze | T/T→E23503/T→E23503/X | T/T→E23503/T→E23503/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/T→E23503/T→E23503/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_vma_regeln | T/T/T/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_zuschlagsregeln | T/T/T/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohnkosten_kv_perioden | T/X/X/X | T/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| lohnsatz_kv_eintraege | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| ma_bewertung_ereignisse | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ma_chat_sprachnachrichten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_chat_status | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_chat_termin_zusagen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_chat_termine | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_chat_umfrage_stimmen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_chat_umfragen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_checkin_status | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | X/X/X/X |
| ma_dokumente | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ma_dokumente_meta (vue) | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | X/-/-/- |
| ma_fg_antwort | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_funktionen | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ma_konten | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ma_konto_bewegungen | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ma_kv_qualis | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| ma_nachweise | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ma_nicht_stoeren | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | X/X/X/X |
| ma_noten_vorschlaege | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_verfuegbarkeit | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| material_bestand | T/E23503/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/E23503/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| material_bewegungen | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| material_inventar | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| material_journal | T/T/X/X | T/T/X/X | T/T/X/X | T/T/X/X | 0/0/X/X | 0/0/X/X | T/0/X/X | 0/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/T/X/X | T/0/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | X/X/X/X |
| material_katalog | T/T/T/T | T/T/0/0 | T/T/0/0 | T/T/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| material_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| material_qr_kategorien | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| material_rueckgaben | T/0/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| material_stammdaten_tombstones | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| material_vorschlag_entscheidungen | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| medizinisch_zugriffe | T/T→E23503/X/X | T/T→E23503/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | T/T→E23503/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | X/X/X/X |
| mitarbeiter | T/T/T/T | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| mitarbeiter_bewertung (vue) | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | X/-/-/- |
| mitteilungen | T/0/T→E23503/X | T/0/T→E23503/X | T/0/T→E23503/X | T/0/T→E23503/X | T/0/0/X | T/0/0/X | T/0/0/X | T/0/0/X | T/0/T→E23503/X | T/0/T→E23503/X | T/0/T→E23503/X | T/0/T→E23503/X | T/0/T→E23503/X | T/0/T→E23503/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| monatsabschluesse | T/E23514/E23514/0 | T/E23514/E23514/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/E23514/E23514/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| monatsabschluss_kennzahlen | T/T/T/0 | T/T/T/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/T/T/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| monatsabschluss_kv_eintraege | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| monatsabschluss_verlauf | T/E23514/E23514/0 | T/E23514/E23514/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/E23514/E23514/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| nachricht_lesungen | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | X/X/X/X |
| nachrichten | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| nachtraege | T/T/T/T | T/T/T/T | T/T/T/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| nachtrag_dateien | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| nachtrag_verlauf | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| notation_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| notation_regeln | T/T/X/X | T/T/X/X | T/T/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | X/X/X/X |
| notation_regeln_stand (vue) | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | X/-/-/- |
| notification_gelesen | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| notification_quittungen | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| notifications | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→E23503/X | X/X/X/X |
| papierkorb | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| papierkorb_verfallen | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| personalakte_dokumente | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| personalakte_kv_dokumente | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| plan_bloecke | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| plan_datum_reparatur | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| plan_kv_index | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| plan_praesenz | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| plan_spalten_rechte | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| plan_week_kopie_ersetzt | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| plan_wochen | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T/0 | T/0/T/0 | T/0/0/0 | T/0/T/0 | T/0/T/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| planung_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| planungs_faelle | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| presence | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| profilbilder | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| profiles | T/0/0/0 | T/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | 0/0/0/0 | X/X/X/X |
| projekt_anummern | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| projekt_baustellen | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| projekt_preise | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| projekt_soll_material | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| projekt_soll_stunden | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| projekte | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| psa_artikel | T/T/T/T | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| psa_bestellungen | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| psa_quittungen | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| push_dispatch_verbraucht | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| push_subscriptions | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | X/X/X/X |
| push_subscriptions_archiv ★ | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| push_uhr | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| qm_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| rechnung_handzuordnungen | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| rechnung_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| rechnung_register_importe | T/T/T/T | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| rechnung_register_zeilen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| rechnung_zuordnungen | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| rechnungen | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| rechte_katalog | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| reset_protokolle | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| rest_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| role_permissions | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| sakra_kanal_dateien | T/E23503/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| sakra_kanal_empfaenger | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| sakra_kanal_lesungen | T/0→T/X/0→T | T/0→T/X/0→T | T/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | T/0→T/X/0→T | T/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→E23503/X/0→T | X/X/X/X |
| sakra_kanal_nachrichten | T/0→T/T/X | T/0→T/0/X | T/0→T/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | T/0→T/T/X | T/0→T/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | X/X/X/X |
| schicht_bestaetigungen | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| schicht_zeilen | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| schichten | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| schreib_quittungen | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | X/X/X/X |
| schulungen | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| sentinelle_konstate | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| sentinelle_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| showroom_antworten | T/0→E23503/T→E23503/0 | T/0→E23503/T→E23503/0 | T/0→E23503/T→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | X/X/X/X |
| showroom_beitraege | T/0→T/T/0 | T/0→T/T/0 | T/0→T/T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→E23503/0→E23503/0 | X/X/X/X |
| sicherung_tabellen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| sicherungen | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| sonstige_antraege | T/E23503/T→E23503/0 | T/0/0/0 | T/0/0/0 | T/E23503/T→E23503/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| statistik_eigene_kosten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| statistik_entscheidung_verlauf | T/E23514/E23514/T | T/E23514/E23514/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23514/E23514/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| statistik_entscheidungen | T/T/T/T | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| statistik_kosten_aufteilung | T/E23503/T/T | T/E23503/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| statistik_kostenmodell | T/T/T/T | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| statistik_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| statistik_wirtschaftsregeln | T/E23503→T/T/T | T/E23503→T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| stats_rentabilitaet_baustelle (vue) | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- |
| stellungnahme_antworten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| stellungnahme_verursacher | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| stellungnahmen | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| steuerfall_antworten | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| tabellen_klassen | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| tankbeleg_zuordnungen | T/T/T/T | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| tankbelege | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| team_alle_erledigt | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_alle_gelesen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_alle_nachrichten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_anforderung | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_anforderung_empfaenger | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_anforderung_verlauf | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_anzeigename | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_bauleitung_rollen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_chat_archiv | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_chat_merker | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_checkin_korrekturen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_checkin_pruefungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_eingaenge | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_einreichen_ziel | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_gruppen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_gruppen_anhaenge ★ | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_gruppen_bestaetigungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_gruppen_gelesen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_gruppen_mitglieder | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_gruppen_nachrichten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_kontakte (vue) | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | X/-/-/- |
| team_markierungen | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| team_nachricht_versionen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_namen_verlauf | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_reaktionen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_schulungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_tausch | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_tausch_verlauf | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| todo_dateien | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| todo_mitwirkende | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| todo_nachrichten | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| todo_status_verlauf | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| todo_unteraufgaben | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| todos | T/0/T/T | T/0/T/T | T/0/T/T | T/0/T/T | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→E23503/0 | X/X/X/X |
| unterkuenfte | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| unterkunft_belegungen | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| unterkunft_betten | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| unterkunft_entscheidungen | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| unterkunft_kandidaten | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| unterkunft_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| unterkunft_regeln | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| unterkunft_vertraege | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| unterkunft_zahlungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| unterkunft_zahlungseingaenge | T/T/T/T | T/T/T/T | T/0/0/0 | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| unterkunft_zuordnungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| urlaub_buchungen | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| urlaub_freigaben | T/T→E23503/T→E23503/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| urlaub_konto | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| urlaub_stand (vue) | T/-/-/- | T/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | X/-/-/- |
| verlauf_domaene_recht | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| verlauf_domaenen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| waechter_uhr | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| whatsapp_rueckmeldungen | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/E23514/0 | T/0/E23514/0 | T/0/0/0 | T/0/E23514/0 | T/0/E23514/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| whatsapp_rueckmeldungen_17_07 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| wiederherstellung_abbrueche | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| wochen_abschluesse | T/T/T/0 | T/T/T/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/T/T/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| wochen_abschluss_verlauf | T/E23503→T/T/0 | T/E23503→T/T/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/E23503→T/T/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| wochen_bestaetigungen | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| wochenplan_versand | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| zeitbefunde | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23514/E23514/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23514/E23514/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ziele | T/T/T/T | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| zuweisungen | T/E23502/T→E23503/T | T/E23502/T→E23503/T | T/E23502/T→E23503/T | T/E23502/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |

## 7. MATRICE — clés KV app_state (181)

| clé | Adm | GF | TL | EL (Dispo) | UK | FG | Sta | PM | Lohn | KS | FP | Vw (Büro) | Mat | LN | QM | MA | inaktiv | ohne | anon |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `#gesundheitsdateien` | L- | L- | L- | L- | -- | -- | -- | -- | -- | -- | -- | L- | -- | -- | -- | -- | -- | -- | X |
| `#lohndateien` | L- | L- | -- | -- | -- | -- | -- | -- | L- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `app:aufgabenfilter` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `app:berichtleser` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `app:demoglobal` | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | LE | L- | LE | X |
| `app:modulnav:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `app:stammdaten` | LE | LE | -E | -E | -E | -- | -- | -- | -E | -E | -- | -E | -- | -- | -- | -- | -- | -- | X |
| `app:ui` | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | X |
| `app:uk-bedarf:m2x` | LE | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `backup:admin_reset:latest` | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `backup:excel` | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `backup:excel-import:latest` | LE | LE | LE | LE | -- | -- | -- | -- | -- | LE | LE | -- | LE | LE | -- | -- | -- | -- | X |
| `backup:m2x` | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `backup:vor_monat_oeffnen:latest` | LE | LE | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `backup:vor_wiederherstellung:latest` | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `backup:werksreset:latest` | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `chat:bilanz` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `chat:konv:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `demo:app:stammdaten` | LE | LE | -E | -E | -E | -- | -- | -- | -E | -E | -- | -E | -- | -- | -- | -- | -- | -- | X |
| `demo:file:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `demo:state:msgs` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `dispo:dm:m2x` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `dispo:gruppe` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `dispo:lohn` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `dispo:master` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `dispo:material` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `file:dokp-m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `file:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `foto:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `geo:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `geoadr:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `m2:unbekannt` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `ma:anna-a` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `ma:bernd-b` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `plan:index` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | L- | LE | LE | L- | LE | L- | LE | X |
| `plan:praesenz:` | LE | LE | LE | LE | L- | L- | L- | L- | L- | LE | LE | LE | LE | LE | L- | -- | -- | -- | X |
| `plan:praesenz:2026-W45` | LE | LE | LE | LE | L- | L- | L- | L- | L- | LE | LE | LE | LE | LE | L- | -- | -- | -- | X |
| `plan:praesenz:m2x` | LE | LE | LE | LE | L- | L- | L- | L- | L- | LE | LE | LE | LE | LE | L- | -- | -- | -- | X |
| `plan:week:2026-W45` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | LE | LE | L- | LE | L- | LE | X |
| `plan:week:m2x` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | LE | LE | L- | LE | L- | LE | X |
| `retest:m2x` | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `route:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `sakra:m2x` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:abschluss` | LE | LE | LE | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | X |
| `state:admin_reset_audit` | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:akten` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:anschlaege` | LE | LE | LE | LE | LE | L- | L- | LE | L- | L- | L- | LE | LE | L- | L- | -- | -- | -- | X |
| `state:anschlag_lesungen` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:antraege` | LE | LE | -E | -E | -E | -E | -E | -E | -E | -E | -E | -E | -E | -E | -E | -- | -- | -- | X |
| `state:anwesen` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | L- | LE | LE | L- | LE | L- | LE | X |
| `state:auditmappen` | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | LE | -- | -- | -- | X |
| `state:aufgabenerinnerung` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:aufgabenerinnerungm2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:azkeinstellungen` | LE | LE | -E | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:azkkorrektur` | LE | LE | -E | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:bareme` | LE | LE | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:baustelle_delete_audit` | LE | LE | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:baustellenfotos` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:baustellenfotos_papierkorb` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:brett` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:brettack` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:buero` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:bueroabschluss` | LE | LE | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:buerokonfig` | LE | LE | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:chatindex` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:conf` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | LE | LE | L- | LE | L- | LE | X |
| `state:conf2` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | LE | LE | L- | LE | L- | LE | X |
| `state:dateien_archiv` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:dateien_status` | LE | LE | LE | LE | LE | L- | L- | LE | LE | LE | LE | LE | LE | LE | L- | -- | -- | -- | X |
| `state:datencenter` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:dispomsgs` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:dispoprofiles` | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:distanzmatrix` | LE | LE | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:dokumentation_regeln` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:dokumentationen` | LE | LE | -E | -E | -E | -E | -E | -E | LE | -E | -E | -E | -E | -E | -E | -- | -- | -- | X |
| `state:dokumente` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:dokumentkatalog` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:dokumentregister` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | LE | L- | LE | X |
| `state:dokumentregister_zeiger` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | LE | L- | LE | X |
| `state:dokumenttypen` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:dossiers` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | -- | -- | -- | X |
| `state:durchfuehrung` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | LE | LE | L- | LE | L- | LE | X |
| `state:elkontrolle` | LE | LE | LE | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:erinner` | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:erloeszuordnung` | LE | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | L- | L- | LE | L- | -- | -- | -- | X |
| `state:eventlog` | LE | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | X |
| `state:eventlog_archiv` | LE | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | X |
| `state:eventlog_archiv_stand` | LE | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | X |
| `state:eventlog_archiv_tag_m2x` | LE | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | X |
| `state:eventlog_stand` | LE | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | X |
| `state:eventlog_tag_m2x` | LE | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | X |
| `state:eventlogm2x` | LE | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | X |
| `state:fahrgemeinschaft` | LE | LE | LE | LE | L- | LE | L- | L- | L- | L- | LE | LE | L- | L- | L- | LE | L- | LE | X |
| `state:fahrgemeinschaft_papierkorb` | LE | LE | L- | LE | L- | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | -- | -- | -- | X |
| `state:fahrgemeinschaft_probleme` | LE | LE | L- | LE | L- | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | LE | L- | LE | X |
| `state:fahrgemeinschaft_regeln` | LE | LE | L- | LE | L- | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | -- | -- | -- | X |
| `state:fahrgemeinschaft_vorschlaege` | LE | LE | L- | LE | L- | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | LE | L- | LE | X |
| `state:fahrgemeinschaften` | LE | LE | LE | LE | L- | LE | L- | L- | L- | L- | LE | LE | L- | L- | L- | LE | L- | LE | X |
| `state:feiertage` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:fileindex` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:finanzen` | LE | LE | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:fuelreq` | LE | LE | -E | -E | -- | -- | -- | -- | LE | LE | -E | -E | -- | -E | -- | -- | -- | -- | X |
| `state:fuelwk` | LE | LE | L- | LE | -- | -- | L- | -- | L- | LE | -- | L- | -- | L- | L- | -- | -- | -- | X |
| `state:fuhrpark` | LE | LE | LE | LE | -- | L- | -- | -- | L- | L- | LE | LE | -- | -- | L- | -- | -- | -- | X |
| `state:hinweise` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:ist` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | L- | LE | LE | L- | LE | L- | LE | X |
| `state:kaskade_journal` | LE | LE | LE | LE | LE | -- | -- | -- | -- | LE | LE | LE | LE | LE | -- | -- | -- | -- | X |
| `state:ketten` | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:koordination` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:kundenkataloge` | LE | LE | LE | LE | L- | L- | LE | LE | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:lehren` | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:ln` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | LE | L- | LE | X |
| `state:ln_postfach` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:lnablehnungsgruende` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:lnanfragen` | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | LE | L- | -- | -- | -- | X |
| `state:lnklaerung` | LE | LE | LE | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | LE | L- | -- | -- | -- | X |
| `state:lohn` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnabschluss` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnexporte` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnfreigabe` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnklaerung` | LE | LE | -- | LE | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnkonditionen` | LE | LE | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnkonfig` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnkosten` | LE | LE | -- | L- | -- | -- | L- | L- | LE | -- | -- | -- | -- | -- | L- | -- | -- | -- | X |
| `state:lohnsaetze` | LE | LE | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnsonderfall` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:material` | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | LE | LE | LE | L- | L- | LE | L- | LE | X |
| `state:monatsabschluss` | LE | LE | -E | -- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:msgs` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:nachfassen` | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | LE | -- | -- | -- | X |
| `state:nachtraege` | LE | LE | LE | LE | L- | L- | LE | LE | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:nachweis` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:nichtkonformitaeten` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:notation` | LE | LE | LE | LE | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | L- | -- | -- | -- | X |
| `state:notationregeln` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:notifstatus` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:notifv2` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:personalakte` | LE | LE | -E | -E | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | X |
| `state:planrechte` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:planungsfaelle` | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:projekte` | LE | LE | LE | LE | L- | L- | LE | LE | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:psaq` | LE | LE | LE | LE | L- | L- | L- | L- | L- | LE | LE | LE | LE | LE | L- | LE | L- | LE | X |
| `state:qm_freigaben` | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | LE | -- | -- | -- | X |
| `state:qualis` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:rechnreg` | LE | LE | LE | LE | L- | L- | LE | L- | L- | L- | L- | L- | L- | LE | L- | -- | -- | -- | X |
| `state:rechnungzuordnung` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:sakrakanal` | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | LE | L- | -- | -- | -- | X |
| `state:sentinelle` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:showroom` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:smart` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:smart-bilanz` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:sonstige_antraege` | LE | LE | -E | -E | -- | -- | -- | -- | LE | -- | -- | -E | -- | -- | -- | -- | -- | -- | X |
| `state:statistik` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:statistik_befunde` | LE | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:statistik_entscheidungen` | LE | LE | LE | L- | L- | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:statistik_m2x` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:statistik_wirtschaftregeln` | LE | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:steuerfaelle` | LE | LE | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:tankbelegzuordnung` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:team` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:unterkunft` | LE | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft:elmarke` | LE | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft_entscheidung_regeln` | LE | LE | L- | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft_entscheidungen` | LE | LE | L- | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft_pruefung` | LE | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft_regeln` | LE | LE | L- | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft_vertraege` | LE | LE | L- | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft_zahlungen` | LE | LE | L- | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft_zuordnungen` | LE | LE | L- | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunftm2x` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:verf` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:verwaltung` | LE | LE | -E | -E | -- | -- | -- | -- | -E | -- | -- | LE | -- | -- | -- | -- | -- | -- | X |
| `state:wa` | LE | LE | LE | LE | L- | L- | L- | L- | L- | LE | LE | LE | LE | LE | L- | LE | L- | LE | X |
| `state:warueck` ★ | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | LE | L- | L- | L- | -- | -- | -- | X |
| `state:weeks` | LE | LE | LE | LE | L- | L- | L- | L- | L- | LE | LE | L- | LE | LE | L- | -- | -- | -- | X |
| `state:woerterbuch` | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:zeitbefunde` | LE | LE | -E | -E | -- | -- | -- | -- | LE | -- | -- | -- | -- | -E | -- | -- | -- | -- | X |
| `team:alle` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `team:gruppe:m2x` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `v2:read_from` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `v2:write_to` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |

## 8. MATRICE — Storage (bucket kv-dateien)

| objet | Adm | GF | TL | EL (Dispo) | UK | FG | Sta | PM | Lohn | KS | FP | Vw (Büro) | Mat | LN | QM | MA | inaktiv | ohne | anon |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `kv-dateien/file:m2x` | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | 0/T/0/0 | 0/0/0/0 | 0/T/0/0 | 0/0/0/0 |
| `kv-dateien/foto:m2x` | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 |
| `kv-dateien/file:dokp-m2x` | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | 0/T/0/0 | 0/0/0/0 | 0/T/0/0 | 0/0/0/0 |
| `kv-dateien/demo:file:m2x` | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | 0/T/0/0 | 0/0/0/0 | 0/T/0/0 | 0/0/0/0 |
| `kv-dateien/state:lohn` | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 |
| `kv-dateien/m2/unbekannt.json` | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 |

## 9. MATRICE — RPC SECURITY DEFINER exécutables par authenticated (368)

| fonction | Adm | GF | TL | EL (Dispo) | UK | FG | Sta | PM | Lohn | KS | FP | Vw (Büro) | Mat | LN | QM | MA | inaktiv | ohne | anon |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `_dispo_dispomsgs_master_weg()` | T | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `aktuelle_rollen()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | X |
| `aktuelle_rollen_enum()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | X |
| `alle_kanal_profil_lesen()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `alle_kanal_profil_lesen_schlank()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `alle_kanal_profil_setzen(p_name text, p_beschreibung text, p_bild text, p_bild_setzen boolean)` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `anfrage_ablehnen(p_anfrage_id uuid, p_grund text, p_request_id text)` | EP0001 | EP0001 | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X | X | X |
| `anfrage_annehmen(p_anfrage_id uuid, p_betrag_freigegeben numeric, p_notiz text, p_request_id text)` | EP0001 | EP0001 | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X | X | X |
| `app_speicher_statistik()` | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `app_state_bereich_droles(p_bereich text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_datei_gesundheit(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_datei_kopf_an()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_datei_kopf_holen(p_key text, p_version bigint, p_am timestamp with time zone, p_laenge bigint)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_datei_leeren_erlaubt(p_key text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `app_state_datei_umschreibbar(p_key text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `app_state_datei_urteil(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_dispo_schreib_urteil(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_drole()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | T | N | X |
| `app_state_eigen_lesen(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_eigen_ohne(p_spec jsonb, p_wert jsonb, p_alt jsonb)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_eigen_ohne(p_spec jsonb, p_wert jsonb, p_alt jsonb, p_lesen boolean)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_eigen_schreiben(p_key text, p_wert text, p_version bigint)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `app_state_eigen_schreiben_eintrag(p_key text, p_wert text, p_version bigint, p_basis text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `app_state_eigen_schreiben_zeile(p_key text, p_wert text, p_version bigint, p_basis text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `app_state_eigen_spec_fuer(p_spec jsonb)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_eigene_ids()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | T | N | N | X |
| `app_state_eigener_name()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_feld_oeffnet(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_feld_scharf(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_hat_eigen(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_lesbar(p_key text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `app_state_lese_recht(p_permission text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_lese_urteil(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_listen_bewacht(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_lohn_enger(p_key text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `app_state_luecken_urteil(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_ma_lesen_urteil(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_matrix_urteil(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_schreibbar(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_stammdaten_ohne_plan_an()` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_stempel_modus()` ★ | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `app_state_zeile_nur_teil(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `archiv_marken_kandidaten(p_praefix text, p_jetons text[], p_nach text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `audit_g6_plan_schreiber_urteil(p_tabelle text, p_op text, p_spalten text[], p_ns text, p_ma uuid)` | N | N | N | N | N | N | N | N | N | X | X | N | X | X | N | N | N | N | X |
| `audit_med_verdeckt(p_payload jsonb)` | N | N | T | T | T | T | T | T | T | T | T | N | T | T | T | T | T | T | X |
| `aufrechnung_freischalten(p_mitarbeiter_id uuid, p_an boolean, p_request_id text)` | EP0001 | EP0001 | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X | X | X |
| `authorize(p_permission text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `baustelle_tabellen_loeschen(p_baustelle text, p_lauf_id uuid, p_trocken boolean)` | E23503 | E23503 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `baustellen_loeschlauf_oeffnen(p_wer text, p_grund text, p_kaskade_key text, p_drole text)` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `baustellen_loeschlauf_schliessen(p_lauf_id uuid, p_kaesten integer, p_vollstaendig boolean, p_unvollstaendig text[])` | N | N | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `befaehigung_fuehrerschein_setzen(p_mitarbeiter_id text, p_nummer text, p_klasse text, p_gueltig_bis text, p_privat_auto boolean, p_geprueft_von text, p_erwartet_version bigint)` | E22023 | X | X | X | X | X | X | X | X | X | E22023 | X | X | X | X | X | X | X | X |
| `bestaetigung_erinnerungen_woche(p_tag text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X | X |
| `betriebsdaten_zaehlen()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `c15_e22_14_zu()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `c15_tuer_zu(p_tuer text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `chantier_spiegel_fest_an()` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `chantier_spiegel_lesen_wie_kv_an()` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `chat_faeden_nebendaten_verschieben(p_paare jsonb)` ★ | E22023 | E22023 | E22023 | E22023 | X | X | X | X | X | E22023 | E22023 | X | E22023 | E22023 | X | X | X | X | X |
| `d5_schreib_zeile_gleich(p_key text, p_teil text, p_id text, p_neu text)` | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | X |
| `d9_plan_empreinten_angleichen(p_tag text, p_kanon jsonb, p_gelesen jsonb)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `d9_plan_tabellen_fuehren()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dateien_register_lesbar(p_source text, p_klassifikation text, p_autor uuid)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `direkt_konversation_oeffnen(p_partner_profil uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_chat_angeheftet_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X | X |
| `dispo_chat_status_gesehen(p_id text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_chat_status_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X | X |
| `dispo_chat_status_setzen(p_id text, p_text text, p_farbe text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_chat_status_zurueckziehen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_chat_termin_absagen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_chat_termin_anlegen(p_faden text, p_id text, p_titel text, p_beginn timestamp with time zone, p_ort text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `dispo_chat_termin_zusagen(p_id text, p_ja boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_chat_termine_lesen(p_faden text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `dispo_chat_umfrage_abstimmen(p_id text, p_optionen integer[])` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_chat_umfrage_anlegen(p_faden text, p_id text, p_frage text, p_optionen text[], p_mehrfach boolean)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `dispo_chat_umfrage_schliessen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_chat_umfragen_lesen(p_faden text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `dispo_dm_stumm_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X | X |
| `dispo_dm_stumm_setzen(p_partner uuid, p_stumm boolean)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_gruppe_anheften(p_id text, p_an boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_gruppe_erledigt_setzen(p_id text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_gruppe_lesen(p_seit timestamp with time zone)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `dispo_gruppe_lesen_schlank(p_seit timestamp with time zone)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `dispo_gruppe_lesen_seite(p_vor timestamp with time zone, p_vor_id text, p_anzahl integer)` ★ | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `dispo_gruppe_profil_setzen(p_name text, p_beschreibung text, p_bild text, p_bild_setzen boolean)` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_gruppe_reagieren(p_id text, p_emoji text)` | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | X | X | X | X |
| `dispo_gruppe_reagieren(p_id text, p_emoji text, p_an boolean)` ★ | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_gruppe_seit_lesen(p_seit timestamp with time zone)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `dispo_gruppe_senden(p_id text, p_inhalt jsonb)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X | X |
| `dispo_gruppe_stumm_setzen(p_stumm boolean)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X | X |
| `dispo_gruppe_vermerken(p_ids text[], p_gelesen boolean)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X | X |
| `dispo_gruppe_zurueckziehen(p_id text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X | X |
| `dispo_nachricht_anheften(p_id text, p_an boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_nachricht_feld(p_id text, p_was text, p_wert text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_nachricht_grenze_an()` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dispo_nachricht_grenze_pruefen(p_msg jsonb)` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dispo_nachricht_reagieren(p_id text, p_emoji text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_nachricht_senden(p_msg jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_nachricht_vermerken(p_ids text[], p_was text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_praesenz_broadcast_darf()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `dispo_praesenz_kanal_darf()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `dispo_status_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dispo_status_setzen(p_text text, p_emoji text, p_bis timestamp with time zone)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X | X |
| `dispo_team_konten()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `divergenz_aufheben(p_wer text, p_grund text, p_erwartet integer)` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `divergenz_marke_aufheben(p_id uuid, p_wer text, p_grund text)` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `divergenz_quelle_aufheben(p_quelle text, p_wer text, p_grund text)` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `divergenz_setzen(p_geste text, p_wer text, p_grund text, p_kv_stand jsonb, p_tabellen_stand jsonb, p_quelle text)` | E23514 | E23514 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dokument_ist_medizinisch(p_typ uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokument_kette_archiv(p_key text, p_wurzel text, p_schon jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | T | T | T | X |
| `dokument_kette_lesen(p_wurzel text, p_demo boolean)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `dokument_lesen(p_id text, p_demo boolean)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `dokument_ma_setzen(p_key text, p_dok text, p_version bigint)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `dokument_medizinisch_oeffnen(p_dokument_id uuid)` | EP0001 | EP0001 | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X |
| `dokument_sperrregel()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `dokument_version_archivieren(p_key text, p_id text, p_version bigint)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `dokumente_blob_nachziehen(p_key text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `dokumente_blob_zusammensetzen(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_direkt_bereit(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_fiches_folgen(p_key text, p_ids text[], p_texte text[], p_alt text[], p_version bigint, p_am timestamp with time zone)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dokumente_ketten_aus_zeilen(p_wurzeln text[], p_version bigint, p_am timestamp with time zone, p_laenge bigint)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_ketten_der_ids(p_ids text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_kopf_ausgabe(p_key text, p_version bigint, p_am timestamp with time zone, p_laenge bigint, p_zug bigint)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_kopf_je_fiche(p_key text, p_version bigint, p_am timestamp with time zone, p_laenge bigint)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_kopf_liste(p_key text, p_version bigint, p_am timestamp with time zone, p_laenge bigint, p_art text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_kopf_zeilen(p_key text, p_version bigint, p_am timestamp with time zone, p_laenge bigint)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_ma_eingeschraenkt()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_ma_koepfe_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_ma_koepfe_seit(p_marke text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_versionen_lesen(p_wurzel text, p_demo boolean)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `dokumente_vor_ganzer_geste(p_key text, p_version bigint)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `dokumente_zeilen_alt(p_key text, p_ids text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dsgvo_export(p_mitarbeiter_id uuid)` | T | T | X | X | X | X | X | X | X | X | X | T | X | X | X | X | X | X | X |
| `eigene_leser_id()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `eigene_meldungs_kanaele()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `eigene_mitarbeiter_id()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `eigener_namens_schluessel()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `erinnerung_med_verdeckt(p_ref_tabelle text, p_ref_id uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `eventlog_schreib_zeile_an()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ext28_dokument_cas_basis(p_key text, p_ids text[], p_dok jsonb, p_version bigint)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `fg_antworten_lesen(p_seit date)` | N | N | X | N | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `geld_sicht_an(p_teil text)` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `glocke_buero()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `glocke_ist_meine(p_an text, p_empfaenger uuid, p_ids text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `glocke_lesestand(p_profil text, p_quelle_ids text[], p_gelesen boolean, p_an text[])` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `glocke_med_verdeckt(p_quelle_id text, p_an text)` | N | N | T | T | T | T | T | T | T | T | T | N | T | T | T | T | T | T | X |
| `glocke_meine_ids()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | T | N | N | X |
| `glocke_meldungen(p_typen text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `glocke_senden(p_liste jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `glocke_unveraendert_lesen(p_liste jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `glocke_zurueckziehen(p_ids text[])` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X |
| `hat_recht(p_recht text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `hat_zuweisung_auf_baustelle(p_baustelle uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `interne_post_ist_absender(p_post uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `interne_post_ist_empfaenger(p_post uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_eigene_fahrgemeinschaft(p_fg uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_eigene_fahrt(p_fahrt uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_eigene_kraftstoff_anfrage(p_anfrage uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_eigene_kraftstoff_transaktion(p_transaktion uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_eigene_zuweisung(p_zuweisung uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_eigener_name(p_namens_schluessel text, p_mitarbeiter uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_im_gleichen_schicht(p_schicht uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_kollege(p_mitarbeiter uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_sakra_auf_schicht_key(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_teilnehmer(p_konversation uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kollision_zaehlen(p_keys text[])` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `konto_gueltig()` ★ | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `konto_vor_anfrage()` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kosten_zuordnung_ablehnen(p_zuordnung uuid, p_client_request_id text)` | EP0001 | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X |
| `kosten_zuordnung_bestaetigen(p_zuordnung uuid, p_client_request_id text)` | EP0001 | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X |
| `kosten_zuordnung_manuell(p_zuordnung text, p_baustelle text, p_client_request_id text)` | EP0002 | X | X | X | X | X | EP0002 | X | X | X | X | X | X | X | X | X | X | X | X |
| `kosten_zuordnung_zuruecksetzen(p_zuordnung uuid, p_client_request_id text)` | EP0001 | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X |
| `kraftstoff_anfrage_einreichen(p_payload jsonb, p_request_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `kraftstoff_anfrage_nummern_lesen(p_ids text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_dateien_fremd_urteil(p_name text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `kv_dateien_lesbar(p_name text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_dateien_ma_urteil(p_name text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `kv_dateien_schreibbar(p_name text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_eintrag_cas_modus(p_key text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `kv_spiegel_an(p_domaene text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_spiegel_lesbare_quellen(p_tafel regclass)` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_tabellen_lesen(p_keys text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_zeilen_basis(p_key text, p_teil text, p_id text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_zeilen_buchen(p_key text, p_domaene text, p_zeilen jsonb, p_kv_version bigint)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `kv_zeilen_domaene(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_zeilen_fremd_version(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_zeilen_lesen(p_keys text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_zeilen_stand(p_key text, p_teil text, p_id text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_zeilen_waechter_buchen(p_key text, p_bereiche text[], p_kv_version bigint)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `kv_zeilen_waechter_version(p_key text, p_bereich text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `lies_zeile_an(p_domaene text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ln_einreichen(p_ln_id uuid, p_datei_id uuid, p_request_id text)` | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | X |
| `ln_erfassen(p_quelle ln_quelle, p_datei_id uuid, p_mitarbeiter_id uuid, p_request_id text)` | E23503 | X | X | X | X | X | X | X | X | X | X | X | X | E23503 | X | X | X | X | X |
| `ln_ma_digital_an()` ★ | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `ln_neu_zuordnen(p_ln_id uuid, p_baustelle_id uuid, p_request_id text)` | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X |
| `ln_pruefen(p_ln_id uuid, p_akzeptiert boolean, p_grund_id uuid, p_note text, p_request_id text)` | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X |
| `ln_zeitraum_vorschlag(p_baustelle_id uuid, p_von date, p_bis date, p_request_id text)` | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X |
| `ln_zeitraum_zuordnen(p_ln_id uuid, p_von date, p_bis date, p_request_id text)` | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X |
| `ln_zuordnung_bestaetigen(p_ln_id uuid, p_request_id text)` | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X |
| `ln_zuordnung_manuell(p_ln_id uuid, p_baustelle_id uuid, p_von date, p_bis date, p_request_id text)` | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X |
| `lohn_klaerung_nummer_vergeben(p_fall_id text, p_monat text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `lohnmonat_geschlossen(p_monat text, p_vor text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `lohnsatz_schreiben(p_liste jsonb)` | E22023 | E22023 | X | X | X | X | X | X | E22023 | X | X | X | X | X | X | X | X | X | X |
| `ma_chat_sprache_ablegen(p_schluessel text, p_id text, p_mime text, p_dauer_ms integer, p_daten_b64 text, p_wellenform integer[])` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_sprache_archivieren(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `ma_chat_sprache_lesen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `ma_chat_status_lesen(p_schluessel text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_status_meiner()` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | N | X | X | X |
| `ma_chat_status_setzen(p_emoji text, p_text text, p_bis timestamp with time zone)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_termin_absagen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `ma_chat_termin_anlegen(p_schluessel text, p_id text, p_titel text, p_beginn timestamp with time zone, p_ort text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_termin_zusagen(p_id text, p_ja boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `ma_chat_termine_lesen(p_schluessel text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_umfrage_abstimmen(p_id text, p_optionen integer[])` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_umfrage_anlegen(p_schluessel text, p_id text, p_frage text, p_optionen text[], p_mehrfach boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_umfrage_schliessen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_umfragen_lesen(p_schluessel text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_fg_antwort_meine(p_seit date)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `ma_fg_antworten(p_ref text, p_kommt boolean, p_grund text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `ma_status_lesen(p_seit date)` | N | N | X | N | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `ma_status_melden(p_ref text, p_status text, p_start timestamp with time zone, p_baustelle text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `material_miete_zeilen_an()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `material_rueckgabe_einreichen(p_rueckgabe jsonb, p_audit jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `med_detail_erlaubt()` | T | T | N | N | N | N | N | N | N | N | N | T | N | N | N | N | N | N | X |
| `med_maske()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `med_stueck_verdeckt(p_dok text, p_typ text, p_wer text, p_kategorie text, p_medizinisch boolean)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `meine_lohnabrechnungen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `mitarbeiter_umbenennen(p_mitarbeiter_id text, p_alt text, p_neu text)` | T | T | T | T | X | X | X | X | X | X | X | T | X | X | X | X | X | X | X |
| `nachrichten_teilnahme_ids()` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `nicht_stoeren_lesen()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `nicht_stoeren_setzen(p_an boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `papierkorb_darf_lesen(p_domaene text)` | T | T | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `papierkorb_endgueltig_archivieren(p_id uuid)` ★ | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `papierkorb_leeren(p_id uuid)` | N | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `papierkorb_wiederherstellen(p_id uuid)` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `plan_ueberschneidungen(p_von date, p_bis date)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X | X |
| `plan_week_kopie_pruefen(p_tag text, p_wert text, p_version bigint)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `plan_woche_lesen(p_tag text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `plan_woche_schreiben(p_tag text, p_woche jsonb, p_gelesen jsonb)` | T | T | T | T | X | X | X | X | X | T | T | X | T | T | X | X | X | X | X |
| `plan_wochen_lesen(p_tags text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `planbar_medizinisch(p_fragen jsonb)` | E22023 | E22023 | E22023 | E22023 | X | X | X | X | E22023 | X | X | E22023 | X | X | E22023 | X | X | X | X |
| `planbar_medizinisch_berechtigt()` | T | T | T | T | N | N | N | N | T | N | N | T | N | N | T | N | N | N | X |
| `push_abdeckung()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `push_erreichbarkeit()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X | X |
| `push_geraet_austragen(p_endpoint text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `push_geraet_eintragen(p_endpoint text, p_p256dh text, p_auth text, p_user_agent text, p_einwilligung boolean)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X |
| `push_kette_bereit()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `push_probe_anfordern(p_endpoint text, p_titel text, p_text text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `realtime_thema_lesbar(p_topic text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `rechte_setzen(p_aenderungen jsonb)` | E22023 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `s_paie_spiegel_rest_offen()` ★ | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `sakra_kanal_empfaenger_nur_an()` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `sakra_kanal_hat_empfaenger(p_nachricht uuid)` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `sakra_schreiben_fest_an()` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `schicht_ablehnen(p_zuweisung_id uuid, p_grund text, p_request_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `schicht_bestaetigen(p_zuweisung_id uuid, p_request_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `schicht_pendeln(p_zuweisung_id uuid, p_request_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `schreib_quittung(p_intent uuid)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `schreib_zeile_an(p_domaene text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `server_heute()` ★ | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `sicherung_ablegen(p_art sicherung_art, p_inhalt jsonb, p_welt text, p_wer text, p_quelle text, p_grund text, p_monat text, p_kv_key text, p_wochen integer, p_schluessel integer, p_source_key text)` | E23502 | E23502 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `sicherung_tabellen_schreiben(p_sicherung_id uuid)` | E23503 | E23503 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `sieht_anschlag(p_anschlag uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `stammdaten_buero_zeilen_nachziehen(p_refs text[])` | T | T | X | X | X | X | X | X | T | X | X | X | X | X | X | X | X | X | X |
| `stammdaten_fiche_schreiben(p_liste jsonb)` | E22023 | E22023 | E22023 | X | X | X | X | X | X | X | X | E22023 | X | X | X | X | X | X | X |
| `stammdaten_fichen_lesen(p_refs text[])` | N | N | N | X | X | X | X | X | X | X | X | N | X | X | X | X | X | X | X |
| `stammdaten_warnliste()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X | X |
| `tankbeleg_baustelle_zuordnen(p_tankbeleg_id uuid, p_baustelle_id uuid, p_note text, p_request_id text)` | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X |
| `tankbeleg_einreichen(p_transaktion_id uuid, p_datei_id uuid, p_beleg_betrag numeric, p_ocr_betrag numeric, p_request_id text)` | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | X |
| `tankbeleg_pruefen(p_tankbeleg_id uuid, p_betrag_final numeric, p_ocr_uebernommen boolean, p_request_id text)` | EP0001 | EP0001 | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X | X | X |
| `team_abwesenheit_erfassen(p_id text, p_ma text, p_typ text, p_von date, p_bis date, p_notiz text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_abwesenheit_erfassen(p_id text, p_profil uuid, p_typ text, p_von date, p_bis date, p_notiz text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_alle_erledigt_setzen(p_id text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X |
| `team_alle_geburtstage_heute()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_alle_gelesen_setzen(p_ids text[])` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X |
| `team_alle_lesen(p_seit timestamp with time zone)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | X |
| `team_alle_lesen_seite(p_vor timestamp with time zone, p_vor_id text, p_anzahl integer)` ★ | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | X |
| `team_alle_senden(p_id text, p_inhalt jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X |
| `team_alle_senden(p_id text, p_text text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X |
| `team_alle_zitat_senden(p_id text, p_inhalt jsonb, p_zitat text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X |
| `team_alle_zitate(p_seit timestamp with time zone)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_alle_zurueckziehen(p_id text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X |
| `team_anforderung_antworten(p_id text, p_antwort jsonb)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_anforderung_erinnern(p_ids text[])` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X | X |
| `team_anforderung_stellen(p_id text, p_typ text, p_frist timestamp with time zone, p_an text[], p_details jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_anforderung_zurueckziehen(p_id text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X | X |
| `team_anforderungen_lesen(p_mit_zurueckgezogenen boolean)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `team_anforderungen_lesen_seite(p_mit_zurueckgezogenen boolean, p_nach timestamp with time zone, p_nach_id text, p_anzahl integer)` ★ | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `team_anhaenge_lesen(p_ort text, p_seit timestamp with time zone)` ★ | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `team_anhang_lesen(p_ort text, p_nachricht text)` ★ | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `team_anhang_senden(p_ort text, p_id text, p_inhalt jsonb, p_datei jsonb)` ★ | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `team_bearbeitet_lesen(p_quelle text, p_gruppe uuid)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `team_bilder_lesen(p_gruppen uuid[], p_dispo boolean, p_alle boolean)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_chat_archiv_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_chat_archiv_setzen(p_zeile text, p_archiviert boolean)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_chat_merker_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_chat_merker_setzen(p_zeile text, p_art text, p_an boolean)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_checkin_korrigieren(p_id text, p_ma text, p_ref text, p_feld text, p_neu timestamp with time zone, p_grund text)` | E22023 | E22023 | E22023 | E22023 | X | X | X | X | E22023 | X | X | X | X | E22023 | X | X | X | X | X |
| `team_checkin_korrigieren(p_id text, p_profil uuid, p_ref text, p_feld text, p_neu timestamp with time zone, p_grund text)` | E22023 | E22023 | E22023 | E22023 | X | X | X | X | E22023 | X | X | X | X | E22023 | X | X | X | X | X |
| `team_checkin_protokoll(p_ma text, p_seit date)` | E22023 | E22023 | E22023 | E22023 | X | X | X | X | E22023 | X | X | E22023 | X | E22023 | X | X | X | X | X |
| `team_checkin_protokoll(p_profil uuid, p_seit date)` | E22023 | E22023 | E22023 | E22023 | X | X | X | X | E22023 | X | X | E22023 | X | E22023 | X | X | X | X | X |
| `team_checkin_pruefung_entscheiden(p_korrektur text, p_ergebnis text, p_notiz text)` | E22023 | E22023 | E22023 | E22023 | X | X | X | X | E22023 | X | X | E22023 | X | X | X | X | X | X | X |
| `team_checkin_pruefung_offen(p_alle boolean)` | N | N | N | N | X | X | X | X | N | X | X | N | X | X | X | X | X | X | X |
| `team_eingaenge_lesen(p_seit timestamp with time zone)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_eingang_melden(p_id text, p_art text, p_ref text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `team_einreichen_abteilung(p_art text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_faden_runde(p_konv text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `team_fuer_dich_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | T | N | N | X |
| `team_gruppe_anlegen(p_name text, p_typ text, p_mitglieder uuid[])` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_anlegen_einmal(p_name text, p_typ text, p_mitglieder uuid[], p_anfrage uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_bestaetigen(p_nachricht text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_bild_setzen(p_gruppe uuid, p_bild text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_dringend_senden(p_gruppe uuid, p_id text, p_text text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_gelesen_setzen(p_gruppe uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_kandidaten(p_gruppe uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_lesen(p_gruppe uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_lesen_seite(p_gruppe uuid, p_vor timestamp with time zone, p_vor_id text, p_anzahl integer)` ★ | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_mitglieder_setzen(p_gruppe uuid, p_hinzu uuid[], p_weg uuid[], p_verwalter uuid[])` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_nachricht_info(p_nachricht text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_schlank_lesen(p_gruppe uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_senden(p_gruppe uuid, p_id text, p_text text, p_bestaetigung boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_umbenennen(p_gruppe uuid, p_name text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_verlassen(p_gruppe uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_zitat_senden(p_gruppe uuid, p_id text, p_text text, p_zitat text, p_bestaetigung boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_zitate(p_gruppe uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_zurueckziehen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppen_meine()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X |
| `team_gruppen_meine_nachweise()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X |
| `team_gruppen_meine_schlank()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X |
| `team_kollege(p_mitarbeiter uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_markierte_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X |
| `team_nachricht_bearbeiten(p_quelle text, p_id text, p_text text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `team_nachricht_entmarkieren(p_quelle text, p_id text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X |
| `team_nachricht_markieren(p_quelle text, p_id text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X |
| `team_name_setzen(p_profil uuid, p_name text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_namen_lesen(p_quelle text, p_gruppe uuid)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `team_reaktion_setzen(p_schluessel text, p_nachricht text, p_emoji text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X |
| `team_reaktionen_lesen(p_schluessel text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X |
| `team_schulung_archivieren(p_id text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_schulung_zuweisen(p_id text, p_ma text, p_thema text, p_datum date, p_notiz text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_schulung_zuweisen(p_id text, p_profil uuid, p_thema text, p_datum date, p_notiz text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_schulungen_lesen(p_ma text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_schulungen_lesen(p_profil uuid)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_schulungen_verwaltung_lesen(p_seit date, p_mit_archiv boolean)` | N | N | N | X | X | X | N | X | X | X | X | N | X | X | N | X | X | X | X |
| `team_tausch_antworten(p_id text, p_ja boolean, p_grund text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_tausch_entscheiden(p_id text, p_genehmigt boolean, p_grund text)` | E22023 | E22023 | E22023 | E22023 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_tausch_lesen()` | T | T | T | T | X | X | X | X | X | X | X | X | X | X | X | T | X | X | X |
| `team_tausch_lesen_seite(p_vor timestamp with time zone, p_vor_id text, p_anzahl integer)` ★ | T | T | T | T | X | X | X | X | X | X | X | X | X | X | X | T | X | X | X |
| `team_tausch_vorschlagen(p_id text, p_woche text, p_bi integer, p_d integer, p_pi integer, p_an_ma text, p_grund text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_tausch_zurueckziehen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `umzug_d6_zeile(p_key text, p_teil text, p_id text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `unterkunft_monat_garde_an()` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `verlauf_anhaengen(p_eintraege jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `verlauf_direkt_verdeckt(p_aktion text, p_payload jsonb)` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `verlauf_korrektur_med_verdeckt(p_aktion text, p_payload jsonb)` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `verlauf_lesbare_domaenen()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `verlauf_lohnsatz_maske_an()` ★ | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `verlauf_med_verdeckt_pruefen(p_ref text, p_details jsonb)` | N | N | T | T | T | T | T | T | T | T | T | N | T | T | T | T | T | T | X |
| `verlauf_nutzung(p_rolle text, p_von timestamp with time zone, p_ohne_ids text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `verlauf_richtigstellungen(p_aktion text, p_limit integer, p_ziele text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `verlauf_seite(p_domaene text, p_von timestamp with time zone, p_bis timestamp with time zone, p_ref text, p_vor_am timestamp with time zone, p_vor_id bigint, p_limit integer)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `verlauf_zu_refs(p_refs text[], p_limit integer)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `verwaiste_verweise()` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `waechter_uhr_stand()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `werksreset_tabellen(p_wer text, p_grund text, p_trocken boolean)` | E42804 | E42804 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `whatsapp_rueckmeldung_erfassen(p_zuweisung_id uuid, p_antwort whatsapp_antwort, p_zeitpunkt timestamp with time zone, p_notiz text, p_request_id text)` | EP0001 | EP0001 | EP0001 | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `whatsapp_rueckmeldung_validieren(p_id uuid, p_akzeptiert boolean, p_request_id text)` | EP0001 | EP0001 | EP0001 | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `wiederherstellung_tabellen(p_sicherung_id uuid)` | E23514 | E23514 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `woche_bestaetigen(p_jahr integer, p_kw integer, p_request_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
