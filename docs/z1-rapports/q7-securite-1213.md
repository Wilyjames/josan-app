# Rapport Z1 — Q7 : sécurité exécutée (13.12.2026)

Branche : `z1/rouge-t6-1213` (Z1 a demandé de travailler sur ma propre branche), fusionnée avec `z1/zwilling-fusion-1213` @ b21fb12bc4.
Tout a été **exécuté** sur PGlite (aucune base staging ou prod touchée, rien appliqué nulle part, aucune clé allumée).

## 1. Méthode

- **Le monde** (`src/__tests__/q7-securite-1213/_q7.js`) : le décor Supabase, les **privilèges par défaut d'un projet Supabase neuf** (tout objet neuf ouvert à anon et authenticated tant qu'une migration ne le retire pas, comme en prod), les 1412 migrations dans l'ordre officiel, puis la graine.
- **Les comptes** (inventés) : les 15 profils de `roles.js`, deux Mitarbeiter avec compte (MA1, MA2) et un compte connecté **sans profil** (0P).
- **Une ligne factice par table** (`_q7-fuellen.js`), appartenant à MA1 et marquée `Q7GEHEIM`. 441 tables sur 541 la reçoivent. Les autres refusent une ligne inventée à cause de leurs propres contraintes (tables de réglage `netz_*`, horloges, partitions) ; pour celles-là, seuls les refus d'écriture sont mesurés.
- **La sonde** (`_q7-sonde.js`) : pour chaque table et chaque compte, la porte REST simulée essaie de lire, changer, effacer et insérer. Tout se passe dans une transaction toujours annulée.
- **Les RPC** (`_q7-rpc.js`) : les 872 fonctions que `authenticated` peut exécuter sont appelées avec des arguments NULL, par 0P et par MA2. Le banc note s'il y a eu une écriture et si la ligne de MA1 fuit.
- **Les portes du dépôt** sont toutes AUS dans ce monde. Pour la porte `e42_40`, qui est armée en prod (`docs/schalter/konto-gueltig.md`, manifeste du 25.11), un cas joue aussi l'état de prod.
- **Matrice détaillée** table × compte et RPC × compte : `docs/z1-rapports/q7-securite-1213-matrice.md`.

## 2. Inventaire (banc `q7-inventar-pglite`)

| point | résultat |
|---|---|
| tables de public | 541 tables (+1 avec Q7), **toutes avec RLS** |
| anon | aucune table, aucune vue ; une seule fonction : `konto_vor_anfrage()` (la pré-requête PostgREST, voulue) |
| fonctions security definer | toutes figent leur `search_path` |
| vues lisibles par authenticated | 6 vues ; chacune filtre elle-même (`security_invoker`, ou `authorize(...)` / `eigene_mitarbeiter_id()` dans son WHERE) |
| fonctions exécutables par authenticated | 872 (dont 710 security definer) |
| paie et santé (`lohn_*`, `medizinisch_*`, `personalakte_*`, `urlaub_*`) | aucune policy `using (true)` |

## 3. Verdicts par table et par profil (banc `q7-tabellen-matrix-pglite`)

| règle | verdict |
|---|---|
| **0P et MA2** ne lisent la ligne de MA1 que dans les catalogues ouverts à tout compte | **tenu**. 18 tables sont lisibles par tout compte connecté : `ansicht_rechte`, `anzeige_standard`, `app_config`, `app_state_signal`, `divergenz_marken`, `dokument_typen`, `fahrgemeinschaft_regeln`, `fahrzeuge`, `ln_ablehnungsgruende`, `material_inventar`, `plan_spalten_rechte`, `profilbilder`, `rechte_katalog`, `role_permissions`, `statistik_wirtschaftsregeln`, `tabellen_klassen`, `unterkunft_regeln`, `verlauf_domaene_recht`. Ce sont des catalogues et des réglages, sans paie ni santé. |
| 0P et MA2 ne changent ni n'effacent aucune ligne de MA1 | **tenu** (0 table) |
| 0P n'insère nulle part ; MA2 seulement dans `dateien` | **tenu**. Si MA2 tente d'insérer au nom de MA1, la ligne est enregistrée à son propre nom : le déclencheur impose `created_by` = l'appelant. |
| **Paie** : chaque table `lohn_*` (13 tables) n'est lue et écrite que par master, chefin, lohn | **tenu** |
| **Santé et dossier personnel** (`medizinisch_zugriffe`, `personalakte_dokumente`) : lecture par les seuls porteurs de `personal.akte_lesen` ou de `dokumente.medizinisch.select` | **tenu** (master, chefin, verwaltung) |
| **Congés** (`urlaub_konto`, `urlaub_buchungen`) : lecture ⊆ `urlaub.select` | **tenu** |
| **Clés KV de la paie** (16 clés : `state:lohn*`, `state:nachweis`, `state:buero*`) : master, chefin, lohn ; `state:lohnkosten` en plus pour `personalkosten.select` | **tenu** ; jamais MA1, MA2 ni 0P |
| `state:personalakte` : seulement `personal.select` | **tenu** (master, chefin, verwaltung) |
| **Porte e42_40 armée (état de prod)** : 0P ne lit aucune ligne et n'écrit nulle part, dans les 527 tables ; la pré-requête le refuse (42501 « Dieses Konto ist deaktiviert. ») ; les comptes actifs passent | **tenu** |

## 4. Verdicts RPC (banc `q7-rpc-pglite`)

| règle | verdict |
|---|---|
| aucune des 872 RPC ne rend la ligne de MA1 à 0P ou à MA2 | **tenu** |
| aucune n'écrit pour eux | **tenu**, sauf deux cas voulus : `app_state_probe` (écrit puis annule elle-même ; rien ne reste) et `ma_chat_status_setzen` (MA2 pose son propre statut) |
| chaque refus est un code SQLSTATE propre (42501, 55000, 22023, P0001), sans plantage | **tenu** |

Avec 0P : 412 réponses sans erreur (vides ou ses propres données), 338 refus 42501, 83 fonctions éteintes par leur clé (55000), 39 entrées refusées. Avec MA2 : 426, 307, 83, 56.

## 5. Trous trouvés et corrigés

Deux migrations additives, chacune avec un inverse dans `supabase/rollback/` qui n'efface aucune donnée :
- `20261213210000_q7_sicherheit.sql` (T1) ;
- `20261213210100_q7_glocke_eigene_kopie.sql` (T3).

Preuves : bancs `q7-korrekturen-pglite` et `q7-glocke-eigene-kopie-pglite`. (La première s'appelait d'abord 20261213200000, préfixe déjà pris par `n3_lv_verbrauch_server` dans la fusion : renommée, renvois mis à jour.)

### T1 — La porte e42_40 ne couvrait pas les tables créées après sa bascule (sévérité moyenne)

- **Cause.** `konto_gueltig_sperre_setzen(true)` pose la policy restrictive `konto_gueltig_sperre` sur les tables qui existent au moment de l'appel. Une table créée ensuite ne l'a pas. Le manifeste de prod du 25.11 (porte armée, 265 policies), comparé au dépôt, donne 15 tables atteignables sans cette policy, dont 4 qui existaient déjà en prod le 25.11 : `kraftstoff_beleg_ablehnung`, `kraftstoff_beleg_stellvertretend`, `rechte_je_konto`, `vertrag_kontingent_freigaben`.
- **Ce que le banc a mesuré.** Sans cette policy, un compte **désactivé** lit encore :
  - ses refus de Tankbeleg (`kraftstoff_beleg_ablehnung`) et ses droits par compte (`rechte_je_konto`), pour un Mitarbeiter ;
  - `vertrag_kontingent_freigaben`, pour un profil du bureau.

  En REST, la pré-requête le bloque déjà. Mais Realtime ne passe pas par elle : seule la RLS juge.
- **Correction.**
  - `konto_gueltig_sperre_nachziehen()` pose la policy sur chaque table atteignable qui ne l'a pas. Elle n'agit que si la porte est armée ; porte AUS, elle ne fait rien. Elle note chaque table dans `q7_sperre_nachzug` (classe `system`, aucune policy, service_role seulement).
  - La migration l'appelle une fois.
  - Il faudra la rappeler (service_role) après chaque migration qui crée une table.
- **Prouvé.**
  - Porte AUS : 0 table, aucune policy créée.
  - État de prod : les 15 tables sont couvertes, et le compte désactivé ne lit plus rien. Le master actif lit toujours. Un deuxième appel donne 0 (idempotent).
  - Un appel par master, MA1 ou 0P est refusé en 42501.
  - Avec l'inverse, le compte désactivé relit ses lignes (le banc mord), et aucune donnée ni ligne de `q7_sperre_nachzug` n'est effacée.

### T2 — Krankmeldung émise par n'importe quel compte du bureau : constaté, déjà fermé par fix1

- **Constat Q7.** `zwilling_ereignis_melden('krankmeldung', …)`, dans le corps de 20261213050000, n'exigeait que d'être du bureau : alerte rouge à titre libre envoyée à la paie et à quatre autres profils.
- **État de la fusion.** `20261213110500_zwilling_ausfall` (fix1) a redéfini la fonction : `krankmeldung`, `arbeitsunfall` et `ausfall` y sont refusés à tous (42501), et le titre est fixe par événement. Une Schicht découverte passe par `zwilling_ausfall_melden`, réservée à qui tient le plan (chefin, master, einsatzleiter, teamleiter).
- **Donc** Q7 ne redéfinit plus la fonction : ma version, écrite sur l'ancien corps, aurait effacé celui de fix1. Le banc `q7-korrekturen` ② vérifie le corps de fix1 :
  - les 18 comptes reçoivent 42501 pour les trois sortes ;
  - le titre libre de l'appelant n'est jamais écrit ;
  - `zwilling_ausfall_melden` n'est permise qu'aux 4 profils du plan.

  Aucun trou ne reste.

### T3 — Cloche adressée à un rôle : un destinataire lisait la copie des autres (constat N1, point 2)

- **Cause.** `glocke_senden` écrit une copie par destinataire, toutes avec la même adresse `an` (par exemple `dispo:qm` : le compte QM et l'Administrator). La policy `notifications_select` laissait lire une ligne « à moi » OU « à un de mes canaux ». QM lisait donc aussi la copie de l'Administrator, avec son état lu, confirmé ou refusé.
- **Correction.** Le cas « canal » ne vaut plus que pour une ligne **sans** destinataire (`empfaenger_id is null`). Une ligne adressée à un compte n'est lue que par ce compte. Le client lit déjà avec `empfaenger_id = soi` (`notifications/repository.js`, `glockeZeilen.js`) : rien ne change à l'écran. Le canal reste évalué une fois par requête, sans calcul par ligne. Aucune clé, aucune donnée touchée.
- **Prouvé** (banc `q7-glocke-eigene-kopie-pglite`, 6 tests) :
  - **sur l'état d'avant** (inverse rejoué) : QM lit 2 copies, comme l'a vu N1 ;
  - **après** : QM lit sa seule copie et l'Administrator la sienne ; LN, MA1, MA2 et 0P ne lisent rien ;
  - la lecture du client est inchangée ;
  - une ligne sans destinataire reste lue par son canal, et par lui seul ;
  - QM ne peut pas marquer « lu » la copie de l'Administrator.

## 6. Ce qui reste, et pourquoi (non corrigé : décision ou hors de Q7)

1. **Catalogues lisibles par un compte sans profil** (les 18 tables du § 3) : plusieurs se ferment sous la porte c15 `e22_14`, qui est AUS dans le dépôt. Je n'ai rien allumé. En prod, la porte `e42_40` armée refuse de toute façon ces comptes en REST.
2. **Lecture KV ouverte** : `app_state_lesbar` laisse lire au Mitarbeiter et au compte sans profil les clés générales (`state:ln`, `state:dokumente`, `state:ist`, `state:msgs`…). C'est le défaut écrit (« sonst offen »). Leur fermeture passe par des interrupteurs existants (`app_state_ma_schalter.lesen_scharf`, portes c15 `e16`…), à décider par A et la propriétaire. Pour 0P, la porte `e42_40` la ferme en prod (prouvé au § 3).
3. **`zwilling_fakten_melden`** : tout compte du bureau peut publier un fait avec un titulaire de son choix. Les faits de paie ou de santé restent visibles des seuls titulaires (lecture prouvée gardée), mais un tiers peut en créer. C'est à cadrer avec le catalogue (Q4 à Q6).
4. Comptes réels de prod : non vérifiés, et ils ne doivent pas l'être d'ici (aucun accès). Le manifeste de prod a été lu dans le dépôt seulement.

## 7. Bancs et compteurs

Passage final sur la fusion de `z1/zwilling-fusion-1213` @7e0a28726b, commande imposée, exclusions navigateur.

| banc Q7 (`src/__tests__/q7-securite-1213/`) | tests | UTC | Europe/Berlin |
|---|---|---|---|
| `q7-inventar-pglite` | 6 | 6 verts | 6 verts |
| `q7-tabellen-matrix-pglite` | 11 | 11 verts | 11 verts |
| `q7-rpc-pglite` | 4 | 4 verts | 4 verts |
| `q7-korrekturen-pglite` | 8 | 8 verts | 8 verts |
| `q7-glocke-eigene-kopie-pglite` | 7 | 7 verts | 7 verts |
| **total** | **36** | **36/36** | **36/36** |

**Bancs voisins relancés : 415 fichiers.** Ce sont tous ceux qui citent `zwilling_ereignis_melden`, `zwilling_ausfall`, `konto_gueltig`, `e42_40`, `tabellen_klassen`, `notifications`, `glocke_senden`, `eigene_meldungs_kanaele` ou `q7_sicherheit`, plus les 42 bancs qui balaient les migrations ou les inverses.

| fuseau | fichiers verts | fichiers rouges | tests | verts | rouges | sautés (prévus par les bancs) |
|---|---|---|---|---|---|---|
| UTC | 408 | 7 | 4329 | 4236 | 3 | 90 |
| Europe/Berlin | 408 | 7 | 4329 | 4236 | 3 | 90 |

**Les 7 fichiers rouges sont préexistants.** Je les ai rejoués à l'identique sur la tête de fusion 7e0a28726b SANS mes commits ; aucun ne touche Q7 :
- `audit-gesten-und-gardes` ③ : 5 gardes sur un champ que personne n'écrit, dans `src/lib/assistent/wissen/szenario.js` (`je_profil`…) ;
- `audit-l6/v3-f2-material-rueckgabe-server-pglite` : `20261213200000_n3_lv_verbrauch_server` attend des aides absentes ;
- `arbeitsunfall/t01-arbeitsunfall-pglite` : `20261213200200_n3_bg_frist` exige `20261130160200` avant elle ;
- `zwilling/netz-echt-alles-1202`, `netz-echt-anwenden-1202`, `netz-geld-stufe1-1204`, `netz-motor-2-1201` : fonctions `netz_*_tx` absentes, inverse refusé, diff de corps de `netz_motor_stufe`.

Les 6 rouges de classes Zwilling relevés au premier passage sont tombés avec la fusion (tables classées par t4, N5, J3).

**Bancs modifiés pour suivre Q7, chacun justifié dans son commit :**
- `tagesbericht/vertretung-pglite` : registre des migrations, + 210000 et 210100 (ajout trié, comme les migrations Zwilling) ;
- `cpu-21-10-publikation-und-glocken-pglite` ⑥ : il faisait lire à lohn la copie du chef d'une cloche adressée à `dispo:lohn`, c'est-à-dire la fuite de N1. Le comportement voulu (Z1) est désormais « sa propre copie » ; la ligne de canal sans destinataire reste visible ;
- `perf-0311/perf-notifications-policy-pglite` : le banc de la migration 120400 joue son monde sans 210100, qui redéfinit la même policy après lui ; le plan de la nouvelle policy est prouvé par `q7-glocke` ⑤.

## 8. Fichiers

- `supabase/migrations/20261213210000_q7_sicherheit.sql` (T1) et `supabase/rollback/20261213210000_q7_sicherheit_inverse.sql`.
- `supabase/migrations/20261213210100_q7_glocke_eigene_kopie.sql` (T3) et `supabase/rollback/20261213210100_q7_glocke_eigene_kopie_inverse.sql`.
- `src/__tests__/q7-securite-1213/` : `_q7.js`, `_q7-fuellen.js`, `_q7-sonde.js`, `_q7-rpc.js` et les 5 bancs.
- Commits sur `z1/rouge-t6-1213`, tous signés Z1 sauf le merge adaef0f685 (déjà signalé).

Aucun fichier de paie, aucun App.jsx, aucune clé, aucun écran touchés.

---

# Q7b — Contre-audit sécurité des migrations du 13.12 arrivées après Q7

Branche `z1/rouge-t6-1213`, fusionnée avec `z1/zwilling-fusion-1213` @095a96c556 (merge signé Z1).
Banc : `src/__tests__/q7-securite-1213/q7b-migrationen-1213-pglite.test.js`, sur le même monde PGlite que Q7 (18 comptes).

## Périmètre

Les huit migrations demandées : 20261213120000 (alle_sinne), 121300 (nur_hauptprofil, Träger), 121310 (classes des Träger), 140000 (leitstand_voll), 153000 (josan_voll_messung), 170000 (concept_reste), 600400 (client_fehler_meldung), 610000 (nur_hauptprofil_ueberall).

Le banc inclut **d'office** toute migration `2026121363xxxx` (MESURE) et `2026121364xxxx` (HF3) dès qu'elle arrive dans le dépôt. **Aucune n'y était au moment de l'audit** : la branche `z1/mesure-1213` n'existe pas encore sur le dépôt, et je n'ai trouvé aucune migration HF3 du jour.

## Verdicts

| contrôle | résultat |
|---|---|
| Fonctions SECURITY DEFINER de ces migrations : search_path | toutes à `''` (vide), **sauf** `client_fehler_zaehlen` et `client_fehler_meldungen` (600400), en `public, pg_temp` → **corrigé** (20261213650000) |
| Exécutables par anon ou par PUBLIC | aucune |
| Exécutables par authenticated → garde de l'appelant | toutes : `zwilling_*_garde`, `zwilling_konto_profile`, `zwilling_darf_regeln`, `zwilling_regler_leitung`, `authorize('config.write')`, `auth.uid()` |
| Lecture de paie individuelle ou de santé | aucune table de paie ni de santé lue ; `app_state` lu seulement sur `state:ketten` et `state:koordination` |
| Tables neuves (`zwilling_profil_traeger`, `…_verlauf`, `zwilling_kette_woche`, `zwilling_autonomie_beleg`, `zwilling_josan_ja`, `zwilling_eine_hand_spur`) | RLS armée, aucune policy, aucun droit direct : accès par RPC seulement |
| Inverses | tous présents ; aucun `delete`, `truncate` ni `drop table` |

**Matrice exécutée, les 11 clés du jour allumées** (23 RPC × 18 comptes) :
- MA1, MA2 et le compte sans profil reçoivent 42501 partout. Deux exceptions sont voulues, et refusent toujours une entrée vide :
  - `client_fehler_zaehlen`, ouvert à tout compte connecté ;
  - `zwilling_josan_ja_messen`, ouvert au Mitarbeiter pour deux lignes Josan seulement.
- Fonctions de la Leitung (`zwilling_dossier_lesen`, `zwilling_regler_titulare`, `zwilling_profil_traeger_setzen`, `zwilling_leitstand_soll_setzen`, `client_fehler_meldungen`) : seuls master et chefin passent ; les 13 autres profils reçoivent 42501.
- Les autres fonctions sont ouvertes au bureau entier, comme le dit leur garde.
- Aucun refus brut : chaque refus est un code SQLSTATE.

**client_fehler (600400) : aucune donnée personnelle ne passe-t-elle ?**
- Prouvé de bout en bout. Un message de refus contenant un e-mail, un texte cité, un montant et un nom inventé est enregistré sous la forme « Keine Berechtigung für … abgelehnt » : sans e-mail, sans texte cité, sans nombre, sans « € », sans le nom.
- La lecture des messages reste à master et chefin.
- Risque résiduel (faible, non corrigé) : la liste blanche reprend les mots du code (allemand et français). Aucun des noms de famille ou prénoms allemands les plus courants n'y figure ; mesuré dans le bac à sable, sans aucun nom écrit dans le dépôt. Seuls passent des noms communs du vocabulaire (Kunde, Stamm, Wetter…), rarement des noms de famille et jamais accompagnés d'un identifiant.

## Correction

`supabase/migrations/20261213650000_q7b_client_fehler_search_path.sql` : `alter function … set search_path = ''` pour `client_fehler_zaehlen(jsonb)` et `client_fehler_meldungen(int)`.
- Leurs corps nomment déjà chaque objet par son schéma : rien d'autre ne change (corps, droits, entrée, sortie).
- Inverse : `supabase/rollback/20261213650000_q7b_client_fehler_search_path_inverse.sql` (rend `public, pg_temp`, n'efface rien).
- Le banc rejoue l'inverse et voit le retour en arrière (il mord), puis réapplique la migration.

## Reste (signalé, non corrigé)

1. **`zwilling_kette_woche_schreiben` (140000)** : tout compte du bureau peut écrire le premier, une seule fois, les heures d'une semaine close (de 0 à 100000). C'est la conception écrite (« le premier compte du bureau qui ouvre le Leitstand »). Mais ces heures nourrissent le Soll : un compte pourrait fausser l'historique. C'est un risque d'**intégrité**, pas de confidentialité. Pour le fermer, il faudrait que le serveur calcule lui-même la semaine, ou réserver l'écriture à la Leitung. Décision à Z1.
2. **`zwilling_autonomie_melden` et `zwilling_eine_hand_messen`** : ouverts au bureau entier, ils écrivent des mesures (une par fait, clé unique). Même nature, intégrité seulement.

## Bancs Q7b

- `q7b-migrationen-1213-pglite` : 13/13 en UTC et en Europe/Berlin.
- Voisins (76 fichiers : q7*, vertretung, client_fehler, zwilling 1213, migrations-scanner, notifications) : 76/76 fichiers, 732/732 tests verts dans **les deux** fuseaux.

## Q7b-2 — les écritures de mesure : le serveur ou la Leitung (20261213650100)

Décision de Z1 sur le reste n° 1 et 2 : à fermer.

**Avant** (banc ①, monde sans 650100) : `teamleiter`, compte du bureau hors Leitung, écrit les trois mesures :
- `zwilling_kette_woche_schreiben` : les heures d'une semaine close ;
- `zwilling_autonomie_melden` : une pièce d'autonomie ;
- `zwilling_eine_hand_messen` : une étape de Kette.

**Correctif** `supabase/migrations/20261213650100_q7b_messung_nur_server_leitung.sql` :
- `zwilling_messung_hand()` est la garde (SECURITY DEFINER, search_path vide, service_role seulement) :
  - le **serveur** passe : un jeton service_role, ou aucun jeton hors de PostgREST (job, fonction interne) ; il écrit avec `von` = null ;
  - la **Leitung** passe : chefin ou master, avec son uid ;
  - tout autre appelant reçoit 42501.
- Les trois fonctions gardent leur signature, leur entrée, leur sortie et leurs clés (éteintes : 55000, comme hier). Seule la garde change.
- Une semaine close ne se réécrit qu'avec trace :
  - `zwilling_kette_woche_schreiben` reste « écrite une fois » et n'écrase jamais, même pour la Leitung ;
  - la seule voie de réécriture est `zwilling_kette_woche_korrigieren(montag, glieder, grund)` : serveur ou Leitung, raison obligatoire (3 à 300 caractères), semaine close des 12 dernières semaines ;
  - chaque changement laisse une ligne dans `zwilling_kette_woche_verlauf` (qui, quand, avant, après, raison). Une valeur identique ne laisse aucune ligne ;
  - la table de trace : RLS, aucune policy, aucun droit direct, classe `betrieb`.
- Inverse `supabase/rollback/20261213650100_q7b_messung_nur_server_leitung_inverse.sql` :
  - il rend mot pour mot les corps de 140000 et 120000 ;
  - il retire l'exécution de la correction et de la garde, sans supprimer de fonction ;
  - la trace et ses lignes **restent**.

**Banc** `src/__tests__/q7-securite-1213/q7b-messung-nur-server-leitung-pglite.test.js` (10 tests) :
- ① le trou est reproduit sans la migration ;
- ② matrice 18 comptes à arguments valides : master et chefin écrivent ; les 16 autres comptes reçoivent 42501 et n'écrivent rien. Le serveur écrit, avec ou sans jeton. Clé éteinte : 55000 ;
- ③ « écrite une fois », puis la correction tracée (avant, après, qui, raison ; le serveur y laisse `von` null) ;
- ④ chemin normal : les portes de l'écran (`leitstandPorten`, `eineHandMessen`) écrivent pour la Leitung. Pour un compte hors Leitung, le refus est avalé (`{fehler, code: "42501"}` ou null) : aucune exception, le geste n'est jamais bloqué, et la lecture du Leitstand reste au bureau entier ;
- ⑤ l'inverse rejoué rouvre les trois écritures, et la trace reste.

Le banc q7b ① et ② inclut 650100 ; les quatre fonctions sont classées « Leitung seulement ».

**Effet pour l'exploitation (à savoir)** : l'historique hebdomadaire n'est plus écrit par « le premier compte du bureau qui ouvre le Leitstand », mais par la première ouverture d'une chefin ou d'un master, ou par un job serveur. Il n'existe aucun job aujourd'hui, et je n'en ai pas créé. De même, les mesures d'autonomie et d'« eine Hand » ne comptent plus que les gestes de la Leitung ou du serveur.

**Bancs Q7b-2** (81 fichiers : voisins Q7b et tous les bancs qui touchent ces trois écritures) :
- 1er passage : 79/81 en UTC comme en Berlin. Rouges : `leitstand-voll-1213` ③④⑤ et `alle-sinne-1213` ①④⑥. Ils figeaient l'écriture par einsatzleiter ; ④ et ⑥ étaient rouges en cascade, puisque rien n'avait été écrit avant.
- Correction : l'écrivain devient chefin, et chaque banc vérifie en plus qu'einsatzleiter reçoit 42501. Aucune assertion n'est retirée.
- Après correction : les 2 fichiers passent, 19/19 tests dans les deux fuseaux. Les 79 autres étaient verts et n'ont pas changé.

---

# Q7c — Fonctions SECURITY DEFINER des branches MESURE, HF2, HF5 (et N1 à venir)

Banc : `src/__tests__/q7-securite-1213/q7c-branches-1213-pglite.test.js` (11 tests). Il prend d'office toute migration `202612136[234678]xxxx` présente.
- Joué sur ma branche (branches absentes) : il vérifie que les corrections conditionnelles n'ont rien créé.
- Joué sur un arbre de travail = ma branche + les migrations de MESURE @c6c82792fd, HF2 @62dc952f76 et HF5 @3242832968 : 11/11 en UTC et en Berlin.
- Sans mes deux corrections, 7 tests sont rouges : le banc mord.

## Verdict par branche

| branche | migrations | droit de l'appelant | search_path | public / anon | paie / santé |
|---|---|---|---|---|---|
| MESURE c6c82792fd | 630000…630900 | ✔ `zwilling_messung_darf` : Träger résolu du profil, clé allumée ; sources réservées à service_role | ✔ vide | ✔ retirée | voir ① et ② |
| HF2 62dc952f76 (et MESURE, fichiers identiques) | 670000, 670100 | ✔ | ✘ `public, pg_temp` → corrigé par 720000 | ✔ | — |
| HF5 3242832968 | 680000 | ✔ `konten_hotfix_garde` : disposition active et droit `sonder.mitarbeiter_einladen` | ✘ `public, pg_temp` (4 fonctions) → corrigé par 720000 | ✔ | — |
| N1 620100 | pas encore dans le dépôt | — | — | — | — |

① **`zwilling_messung_q_schaden` (630300, Fuhrpark) lisait le Verbandbuch** (`public.arbeitsunfaelle`, donnée de santé au sens de l'art. 9 RGPD). Le Fuhrpark voyait chaque déclaration non traitée et sa date (identifiant haché, sans nom ni détail médical).
- Or le registre n'est ouvert qu'au droit `lesen.verbandbuch` (Verwaltung, Lohn, GF, Administrator), que le Fuhrpark n'a pas. Recoupée avec le planning, la date suffit à désigner la personne.
- **Corrigé par 20261213650200** : la part Arbeitsunfall ne compte que si l'appelant porte `lesen.verbandbuch` ; la part Schaden/Panne ne change pas.
- Banc exécuté : le Träger du Fuhrpark voit son Schaden et aucun cas Arbeitsunfall. Avec le droit accordé dans le banc, la part revient (base + 1).

② **`zwilling_messung_an()`** était exécutable par authenticated sans garde (elle dit seulement si la clé est allumée). Aucun écran ne l'appelle, et les autres interrupteurs du jour sont réservés au serveur. **Corrigé par 650200** : droit retiré à authenticated.

**Les autres lectures sensibles de MESURE**, lues et jugées acceptables :
- 630200 AU (Lohn seulement) : faits d'absence ; ni nom, ni motif, ni diagnostic ; le Lohn suit déjà les AU manquantes.
- 630310 Arbeitsunfall (Verwaltung, qui tient le Verbandbuch) : nombre et date seulement.
- 630320 QM : les Nichtkonformitäten, rien de médical.
- 630900 Vorschuss (chefin et Lohn seulement) : type, statut et date ; jamais le montant ni la personne.
- Clés lues : antraege, fahrgemeinschaften, fuhrpark, material, nichtkonformitaeten, projekte, sonstige_antraege, unterkunft, unterkunft_vertraege. Aucune clé de paie.
- Tables neuves `zwilling_messung_beginn` et `zwilling_messung_geste` : RLS, aucun droit direct.
- Matrice 18 comptes : MA1, MA2 et le compte sans profil reçoivent 42501 partout. Seule exception, voulue : `eigene_meldungs_kanaele`, qui rend les canaux de l'appelant lui-même et que la policy des cloches appelle pour tout compte.

## Corrections

- `20261213650200_q7c_messung_haerten.sql` : ① et ②. Conditionnelle : rien n'est fait si MESURE est absente.
- `20261213720000_q7c_search_path_hf2_hf5.sql` : `alter function … set search_path = ''` pour `glocke_empfaenger(text)`, `eigene_meldungs_kanaele()`, `konten_hotfix_akte_von(uuid)`, `konten_hotfix_garde()`, `konto_akte_verknuepfen(uuid, text)` et `konto_zweitkonto_deaktivieren(uuid)`. Leurs corps nomment déjà chaque objet par son schéma. Conditionnelle.
  - **Numéro 720000 et non 6501xx, exprès** : rejoué dans l'ordre, un 6501xx passerait avant 670000 et 680000, dont le `create or replace` remettrait `public, pg_temp`.
  - Autre voie, à ton choix : corriger la ligne `set search_path` dans 670000, 670100 et 680000 avant leur fusion. 720000 deviendrait alors sans objet, mais resterait sans effet.
- Les deux inverses rendent l'état des branches et n'effacent rien.

## Bancs des branches avec mes corrections (arbres de travail, sans rien pousser chez elles)

- MESURE : `messung-alles-1213-pglite` 24/24 (UTC et Berlin).
- HF2 @62dc952f76 : `hotfix-profil-1213-pglite` et `-transversal-pglite` 39/39.
- HF5 : `konten-hotfix-1213-pglite` 18/18 (UTC et Berlin).
- **Signalé, indépendant de mes corrections** : sur MESURE @c6c82792fd, `hotfix-profil-1213-pglite` ne monte pas son monde (« 630000 : function zwilling_verteil_profile(uuid) does not exist », 22 tests non joués). C'est déjà le cas sans mes fichiers : son monde ne joue pas 121300 avant 630000.

## Bancs Q7c sur ma branche

82 fichiers (voisins Q7b/Q7b-2, q7c, vertretung, scanners de migrations, zwilling 1213) : 82/82 fichiers et 815/815 tests verts en UTC **et** en Europe/Berlin.

## Q7c (suite) — HF5 3760446152 et N1 dd31fbe137

- **HF5 @3760446152** : la migration 20261213680000 est identique à celle de 3242832968. Le verdict ci-dessus vaut toujours : appelant vérifié, et search_path corrigé par 720000.
- **N1 @dd31fbe137**, 20261213620100 `n1_eine_hand_regler_einmal` :
  - `zwilling_regler_tx()` et `zwilling_eine_hand_netz(text)` : SECURITY DEFINER, search_path vide, exécutables par service_role seulement (retirées à public, anon et authenticated) ; aucun appelant client, donc aucune garde utilisateur à avoir. Rien sur la paie ni la santé.
  - Inverse : rend le corps de 120000, n'efface rien.
  - **Aucune correction nécessaire.**
- Banc q7c sur un arbre = ma branche + MESURE + HF5 @3760446152 + N1 @dd31fbe137 : 11/11 en UTC et en Berlin.
- Banc de N1 avec mes migrations (650000, 650100, 650200, 720000) : `n1-eine-hand-einmal-pglite` vert. Son `vertretung-pglite` est rouge seulement parce que la liste de N1 ne nomme pas mes migrations copiées à côté ; la fusion réunira les deux listes.

> Renommage (décision Z1) : la migration search_path de HF2/HF5 s'appelle désormais **20261213720000** (690000 est pris par HF4 `eine_verteilung`). Plage 720000–720900 réservée à t6. Elle passe toujours après 670000 et 680000.

## Q7b-3 — la semaine close de la Kette ne manque plus en silence (20261213650300, voie C)

Décision de Z1 : le serveur ne mesure rien, il alerte.
- `zwilling_kette_woche_mahnen(p_jetzt)` : SECURITY DEFINER, search_path vide, exécutable par aucun rôle du client ni par service_role (le job seul). Elle est sous la clé `zwilling:leitstand_voll_1213` et sous l'horloge des gardiens (`waechter_uhr.aktiv`).
- Si la semaine close d'avant (lundi, jour de Berlin) manque dans `zwilling_kette_woche` :
  - une cloche « Kettenwoche nicht gesichert » à `dispo:chefin` et à `dispo:master` (destinataires via `glocke_empfaenger`), datée de la semaine, sans chiffre ni nom, avec la vue `lage` (le Leitstand) ;
  - une cloche par destinataire et par semaine, jamais de doublon.
- Dès que la semaine est écrite : retrait sans DELETE au passage suivant. Le job n'écrit jamais dans l'historique.
- Job pg_cron `zwilling-kette-woche-mahnen`, `23 6 * * 1-5` (07:23 / 08:23 à Berlin) : la cloche part le lundi ; les jours suivants ne servent qu'à la retirer.
- Inverse : retire le job ; les cloches et l'historique restent.
- Banc `q7b-kette-woche-mahnen-pglite` (7 tests) : vert en UTC et en Berlin, rouge (7) sans la migration.
- Voisins : 126 fichiers en UTC et en Berlin, 125 verts. Un seul rouge, `audit-l6/v3-f2-material-rueckgabe-server`, déjà rouge avant mes commits : ordre n3 200000, constaté au passage Q7 sur 7e0a28726b.
- La voie A (une Edge Function qui calcule la semaine) sera un lot à part (décision Z1).

## Q7d — nouvelles migrations : MESURE 631000 et 630950, N3 660700, N1 695100, HF4 690000

Arbre de travail = ma branche + toutes les migrations ajoutées par MESURE @22acd8aed8, N1 @28dd29b070, N3 @19ef6a5718, HF4 (z1/hotfix-digzw-1213) @480a85dfb8, HF2 et HF5. Banc q7c élargi aux plages 69xxxx et 70/71xxxx, avec les clés `n3:q2_reste_1213` et `zwilling:eine_verteilung_1213` allumées (jamais une clé interdite) : 11/11 en UTC et en Berlin. Sur ma branche seule : 11/11 dans les deux fuseaux.

| migration | fonctions SECURITY DEFINER | appelant | search_path | droits / RLS | paie / santé | verdict |
|---|---|---|---|---|---|---|
| MESURE 631000 `zwilling_messung_fakt_stunden` | `zwilling_messung_stunden_setzen`, `zwilling_messung_im_spiel`, `zwilling_messung_fakt_sichtbar` | ✔ Träger (`zwilling_verteil_profile`, `zwilling_messung_darf`) ; un fait invisible est ignoré sans le révéler | ✔ vide | ✔ table `zwilling_fakt_stunden` : RLS, aucun droit direct, classée ; aide réservée à service_role | ✔ aucune | ✔ — **voir le reste ci-dessous** |
| MESURE 630950 `notenpunkte` (aussi dans N1, identique) | `zwilling_messung_q_notenpunkte` | ✔ Träger chefin ou einsatzleiter (le public de la Notation) | ✔ vide | ✔ service_role seulement | ✔ « argent parti » testé, montant jamais rendu ; la personne est nommée (la décision porte sur elle, comme l'écran Notation) | ✔ |
| N3 660700 `n3_traeger_ohne_recht` | `n3_traeger_ohne_recht` | ✔ master ou chefin actifs | ✔ vide | ✔ aides réservées à service_role | ✔ | ✔ (la clé est testée avant l'appelant : 55000 révèle seulement que la clé est éteinte) |
| N3 660000 (venue avec la branche) | `n3_prognose_ist_*` | ✔ bureau ; `n3_prognose_ist_darf` est le prédicat de la policy (faux pour un Mitarbeiter), donc ouvert par construction | ✔ vide | ✔ table : select par policy seulement | ✔ | ✔ |
| N1 695100 | `zwilling_nur_hauptprofil_an` (cache par instruction) | — (service_role seulement) | ✔ vide | ✔ | ✔ | ✔ |
| HF4 690000 `zwilling_eine_verteilung` | `zwilling_eine_verteilung_an`, `zwilling_katalog_stand` | ✔ `zwilling_buero_garde` | ✔ vide | ✔ interrupteur réservé à service_role | ✔ | ✔ |
| N1 696000, F5b 710xxx | pas encore dans le dépôt | | | | | le banc q7c les prendra d'office |

**Aucune correction 7201xx nécessaire.**

**Reste signalé, décision à Z1** : `zwilling_messung_stunden_setzen` (631000) laisse le Träger d'un fait **réécrire** ses heures (0 à 10000, upsert) **sans trace**. C'est la même nature que les écritures de mesure fermées en Q7b-2 (intégrité, pas confidentialité) : ces heures servent au tri par heures. L'accès est juste (seulement ses propres faits). Deux voies possibles :
- (a) garder l'accès et ajouter une trace (table Verlauf : vorher, nachher, von, am), sans casser l'écran ;
- (b) réserver l'écriture au serveur et à la Leitung, comme en Q7b-2 : cela casserait la mesure faite par le Träger dans son navigateur.
Ma recommandation : (a), en 7201xx, sur ton accord.

## Q7d-2 — corrections 720100 (accord Z1) et 720200 (trouvée en chemin)

**20261213720100 `q7d_fakt_stunden_verlauf`** : les heures en jeu d'un fait ne se réécrivent plus sans trace.
- L'accès reste celui de MESURE : le Träger d'un fait ouvert qu'il voit.
- Chaque **réécriture** par `zwilling_messung_stunden_setzen` laisse une ligne dans `zwilling_fakt_stunden_verlauf` : fait, avant, après, qui, quand. La première mesure n'en laisse pas, puisque `zwilling_fakt_stunden` garde déjà von et gemessen_am. Une valeur identique n'en laisse pas non plus.
- La table de trace : RLS, aucune policy, aucun droit direct, classe `betrieb`. Elle est créée même sans MESURE (fakt_id en texte, sans clé étrangère).
- La fonction est redéfinie à partir du corps de 631000 (MESURE @5c6b9d4c7a) mot pour mot, plus la trace. Conditionnelle.
- Inverse : rend le corps de 631000 ; la trace reste.
- Banc `q7d-fakt-stunden-verlauf-pglite` (5 tests) :
  - avec MESURE : la trace est prouvée (12.0 → 3.0, par unterkunft) ; un autre profil n'écrit rien et ne voit rien ; un Mitarbeiter reçoit 42501 ;
  - l'inverse rejoué ne laisse plus de trace, puis la migration réappliquée la rétablit ;
  - sans MESURE : seule la table est créée.
- **MESURE est prévenue** : toute redéfinition future de `zwilling_messung_stunden_setzen` part de ce corps.

**20261213720200 `q7d_messung_stand_verbandbuch`** : une nouvelle migration de MESURE, **631100** `zwilling_messung_stand`, datait la source « schaden » du Fuhrpark par la dernière date du Verbandbuch (déclaration, traitement, archivage).
- Le Fuhrpark voyait donc la date bouger à chaque accident : le canal que 650200 a fermé pour les cas eux-mêmes revenait.
- Correction : « unfall » (Verwaltung) reste comme avant ; « schaden » ne lit la date du Verbandbuch que si l'appelant porte `lesen.verbandbuch`.
- Le corps est repris de 631100 mot pour mot, cette condition mise à part ; il reste réservé au service_role. Conditionnelle. Inverse : le corps de 631100.
- Banc q7c ③ : la date reste celle du magasin du Fuhrpark (01.12), pas celle de l'accident (10.12) ; avec le droit accordé dans le banc, la date de l'accident revient.
- Sans 720200, ce test est rouge : prouvé sur un arbre avec MESURE.

**Bancs.**
- Ma branche (q7d, q7c, vertretung) : 41/41 en UTC et en Berlin.
- Arbre de travail = ma branche + MESURE @5c6b9d4c7a, N1, N3, HF4, HF2, HF5 (q7d, q7c) : 17/17 en UTC et en Berlin.

## Q7e — F5b 710000, MESURE 631200/631300, N3 660900

Arbre de travail = ma branche + F5b @09a4071913 + MESURE @a21579992c + N1, N3 @81dc577ed6, HF4, HF2, HF5. Banc q7c : 13/13 en UTC et en Berlin.

| migration | verdict |
|---|---|
| **F5b 710000** `zwilling_vorhersage_schliessen` | Droits justes : écriture `sonder.vollzugriff` (Leitung), lecture `ansicht.diagnose` ou Leitung, lecture armée. La semaine figée n'est jamais réécrite ni effacée par une session cliente. **Un défaut** : la garde du déclencheur `app_state_zwilling_vorhersage_garde()` (SECURITY DEFINER) était en `search_path = public, pg_temp` → **corrigé par 20261213720300** (search_path vide, conditionnel ; corps entièrement qualifié). L'aide `app_state_zwilling_vorhersage_wochen` n'est pas SECURITY DEFINER et n'est exécutable par aucun rôle client. |
| MESURE 631200 `notenpunkte_eine_quelle` | ✔ Träger chefin ou einsatzleiter ; service_role seulement ; ne redéfinit aucune de mes fonctions. |
| MESURE 631300 `anker_entscheid` | ✔ table neuve sous RLS, sans droit direct ; lecture gardée « Nur für das Büro ». |
| N3 660900 `n3_engpass_traeger` | ✔ master ou chefin ; interrupteur réservé au service_role ; search_path vide. |
| N1 696000 / 696100 | pas encore poussées ; le banc les prendra d'office. |

**Banc Q7e** (dans q7c) : sur l'arbre avec F5b, la garde tourne bien avec un search_path vide. Une semaine figée de `state:zwilling-vorhersage` reste refusée à la réécriture (42501) ; une semaine nouvelle passe. Le banc de F5b repasse avec 720300 (8 tests verts, UTC et Berlin) ; son `vertretung-pglite` est rouge seulement parce que la liste de F5b ne nomme pas mon fichier, et la fusion réunira les listes.

## Q7e (suite) — MESURE 631400 (ligne 50)

MESURE @7e5ba5650b, `20261213631400_zwilling_messung_system_daten` :
- `zwilling_messung_q_datenqualitaet` et `zwilling_messung_q_lexoffice` : SECURITY DEFINER, search_path vide, service_role seulement. Garde « Nur für den Administrator » (Träger master).
  - datenqualitaet compte, par semaine ISO, les lignes de plan nommées sans identité de personne. Aucun nom ne sort.
  - lexoffice compte les Belege en panne. Ni montant, ni numéro, ni fichier ; les identifiants sortent hachés (md5).
- `zwilling_messung_ziele` est redéfinie depuis 630000 et reste réservée au service_role.
- Rien sur la paie ni la santé ; aucune de mes fonctions n'est redéfinie. **Aucune correction.**
- Banc q7c et q7d sur l'arbre avec toutes les branches (MESURE à jour) : 18/18 en UTC et en Berlin.
- **FUSION** : la fermeture prévue de la date d'Arbeitsunfall pour « schaden » dans `zwilling_messung_stand` existe déjà, c'est **20261213720200** (sha 4d845bebdd). 631100 est déjà dans la liste SANTE_MOTIVEE de q7c. Une seconde migration 65021x ferait doublon.

## Q7f — N3 A5 661000 (@04b65f2301) `n3_ereignis_start`

- **Table `n3_ereignis_start`** : RLS armée, aucun droit pour public, anon ni authenticated, classe `betrieb`, jamais effacée.
- **Six fonctions neuves**, SECURITY DEFINER, search_path vide :
  - `n3_ereignis_start_an`, `_ziel`, `_objekt`, `n3_ereignis_start` et `n3_ereignis_netz_liste` sont réservées au service_role ;
  - `n3_ereignis_starts_lesen` est ouverte à authenticated et gardée : clé allumée, puis compte dispo actif de profil principal chefin, master ou einsatzleiter, sinon 42501.
- **Trois corps redéfinis**, vérifiés **à l'octet** contre les corps en vigueur, les lignes marquées « -- N3 A5 » mises à part :
  - `zwilling_ereignis_melden` et `zwilling_ausfall_melden` (corps de fix1 110500) ;
  - `netz_motor_ereignisse` (corps de 20261204200230).
  Les gardes de fix1 restent donc entières : krankmeldung, arbeitsunfall et ausfall refusés par la porte des événements ; titre fixe ; `zwilling_zustand_garde`.
- **Santé** : la correspondance événement → Ablauf exclut krankmeldung et arbeitsunfall. « ausfall » ne porte aucun motif. Seuls `herkunft` et `objekt_ref` (déjà haché) sont lus. **Paie** : une étape de paie est posée au niveau 0, jamais automatique.
- **Bancs** :
  - arbre avec N3 @04b65f2301 et toutes les branches : `q7-korrekturen-pglite` (les gardes de fix1 sur les 18 comptes) et q7c, 21/21 en UTC et en Berlin ;
  - banc de N3 avec mes migrations 650xxx et 720xxx : `7-ereignis-start-pglite` et `-file`, 26/26 en UTC et en Berlin.
- **Aucune correction.**

HF3 6407xx (`zwilling_szenario_uebernehmen`) et N1 696000/696100 ne sont pas encore sur le dépôt (HF3 s'arrête à 640600).

## Q7g — N1 696000 (@3ead73dc5c, branche @00c0578776) `n1_netz_traeger_verteilung`

- `netz_verteilung_an()`, `netz_verteilung_konten(text)` et `netz_motor_traeger(text, date)` (redéfinie) : SECURITY DEFINER, search_path vide, **service_role seulement**, retirées à public, anon et authenticated. Ce sont les mêmes droits que `netz_motor_traeger` dans 001100.
- Aucun appelant client, donc aucune garde utilisateur à avoir. Rien sur la paie ni la santé. Inverse : rend 001100 à l'octet, sans effacement.
- Bancs :
  - q7c sur l'arbre avec N1 @00c0578776 et toutes les branches : 13/13 en UTC et en Berlin ;
  - banc de N1 `n1-netz-traeger-verteilung-pglite` avec mes migrations 650 et 720 : 5/5 en UTC et en Berlin.
- **Aucune correction.** 696100 (`notifications_waechter_schutz`) est annoncée et pas encore poussée.

## Q7h — contre-audit de la fusion (z1/zwilling-fusion-1213 @ 2c33c64399)

- **SANTE_MOTIVEE** déplacée dans `_q7-migaudit.js` (export, `Object.freeze`), **mot pour mot** : les cinq mêmes entrées et motifs, vérifiés au diff. Elle est importée par Q7c et par Q7b ①.
  - Q7b n'exempte ainsi que les fichiers dont la version gardée est présente dans la fusion (650200 et 720200 y sont), et ces gardes sont **exécutées** par Q7c ③.
  - Aucune autre exception : la garde de santé est motivée, jamais contournée.
- **Q7b KEYS + `zwilling:messung_alles_1213`** : justifié. Sans la clé, `zwilling_messung_stunden_setzen` répondait 55000 avant d'atteindre la garde de l'appelant ; avec elle, la matrice juge la vraie garde (42501 pour MA1, MA2 et le compte sans profil). La matrice devient plus stricte, pas plus faible.
- Les écarts restants avec ma branche (le bloc Q7e et 720300 absents de la fusion) viennent de ce que la fusion a versé ma tête 4d845bebdd, qui précède d8955bca36. **720300 reste à verser** (garde de F5b en search_path vide, avec son test Q7e).
- **Banc** : les dix fichiers `q7-securite-1213/*pglite` à 2c33c64399, 83/83 en UTC et en Berlin. **Verdict : conforme.**

## Q7i — HF3 640700 (@0fe73177e9) et N1 696100 (@1d44746426)

**HF3 20261213640700 `q6_szenario_uebernehmen`** :
- Le serveur n'écrit jamais le plan. Il vérifie les cases sur la semaine réelle, garde son empreinte (md5) et rend les mêmes Aktionen à l'app, qui les applique par son chemin d'écriture habituel.
- **`zwilling_szenario_uebernehmen`** : `zwilling_regler_garde`, puis Leitung (`zwilling_regler_leitung`), puis `plan_schreiben_plan_ok`. Une Übung reçoit **0A000** ; un plan changé depuis la simulation reçoit « plan_geaendert » ; sans « bestätigt », seul le résumé est rendu et rien ne change.
- **`zwilling_szenario_angewendet`** : seulement celui qui a accepté, ou la Leitung ; une seule fois.
- **`zwilling_szenario_annehmen`** : refuse les deux sortes du plan.
- **`zwilling_szenario_rechnen`**, `zwilling_q6_plan_szenario_rechnen` et `zwilling_q6_plan_woche` sont désormais réservées au service_role (atteintes par `speichern`, qui est gardé).
- search_path vide partout. Aucun nom ni aucune paie ne sortent ; la contrainte `art` est seulement élargie.
- Reste mineur, non corrigé : en mode training, tout compte qui passe `zwilling_regler_garde` peut enregistrer un scénario du plan, et le serveur lui confirme si une case porte une personne (des nombres, aucun nom, jamais appliqué).
- **Aucune correction.** Bancs de HF3 `q6-uebernehmen-1213(-pglite)` avec mes migrations : 12/12 en UTC et en Berlin.

**N1 20261213696100 `n1_waechter_schutz_einmal`** :
- Seul changement de logique : « sans appelant → new » est jugé avant la clé (la réponse était déjà « new »).
- Le corps est entièrement qualifié, mais garde le réglage d'origine `search_path = public, pg_temp` (SECURITY DEFINER) → **corrigé par 20261213720400** (search_path vide, conditionnel, inverse).
- Banc de N1 `n1-waechter-schutz-einmal-pglite` (UK-09, clé AUS et AN) avec 720400 : 5/5 en UTC et en Berlin.

**Bancs.**
- q7c sur l'arbre avec toutes les branches (+ HF3 6401xx–6407xx, N1 @696100) : 13/13 en UTC et en Berlin.
- Ma branche (q7c + vertretung) : verte dans les deux fuseaux.
- N1 696200 : annoncée, pas encore poussée.

## Q7j — t7 627100 (@e4c444d39b, z1/rouge-t7-1213) `q5_t7_szenario_genau`

- `zwilling_szenario_annehmen` est redéfinie à partir de 090000, son **seul** corps antérieur. Au diff, seulement deux ajouts, tous deux sous la clé `zwilling:q5_t7_1213` :
  - le refus **PT409** « Seit der Simulation geändert » si une Frist « schritt » d'un Ablauf touché, ou une Vertretung, a changé depuis la simulation ;
  - le résultat simulé et sa date ajoutés à la trace.
- Les gardes ne changent pas : `zwilling_regler_garde`, Leitung (`zwilling_regler_leitung`), training → 0A000, scénario clos → 22023. Droits : authenticated et service_role, comme hier.
- Les fonctions neuves `zwilling_q5_t7_an` et `zwilling_szenario_veraltet` : search_path vide, service_role seulement. Rien sur la paie ni la santé.
- Inverse : le corps de 090000 à l'octet ; rien d'effacé.
- **Ordre à surveiller** : HF3 640700 (numéro postérieur) re-pose `zwilling_szenario_annehmen` depuis 090000 et effacerait le refus PT409. HF3 doit repartir du corps de 627100, comme Z1 l'a demandé ; je réaudite son nouveau sha dès réception.
- Bancs :
  - t7 `l348-szenario-genau-pglite` avec mes migrations : 5/5 en UTC et en Berlin ;
  - q7c sur l'arbre avec toutes les branches et t7 : 13/13 en UTC et en Berlin.
- **Aucune correction.**

## Q7k — HF3 640800, MESURE 631500, F2b 700000 ; retour de N1 sur 696000

**HF3 20261213640800 `q6_ereignis_simulation`** (@405cff162b, z1/hotfix-regler-1213) :
- `zwilling_q6_ereignis_rechnen` : SECURITY DEFINER, search_path vide, service_role seulement.
  - Clé q6 éteinte → 55000. Sortes krankmeldung et arbeitsunfall → 42501. Sorte hors liste blanche → 22023.
  - Lit seulement les fiches d'Ablauf, l'état du Netz en mode simulation, les Fristen et les noms de Funktion. Rien sur la paie ni la santé ; n'écrit rien.
- `zwilling_szenario_rechnen` : service_role seulement.
- `zwilling_szenario_speichern` : garde du Regler. « ereignis » seulement en Übung (sinon 0A000) ; un brouillon exige la Leitung.
- Contrainte `art` élargie à « ereignis ». L'inverse la repose en `not valid` et re-pose les corps de 640700 ; rien n'est effacé.
- **Toujours ouvert** : à @405cff162b, 640700 ne contient pas encore le corps de t7 627100 (« PT409 » : 0 occurrence). L'ordre signalé en Q7j tient toujours ; je réaudite la correction de HF3 dès réception.
- Bancs de HF3 (q6-ereignis pglite et jsx, q6-gemischt, q6-simulator) avec mes migrations : 30/30 en UTC et en Berlin. **Aucune correction.**

**MESURE 20261213631500 `zwilling_messung_ln_stufen`** (@8c3edcb250, z1/mesure-1213) :
- SECURITY DEFINER, search_path vide. Clé éteinte → 55000, puis `auth.uid()` et `authorize('dateien.select')`, le droit de la RLS du Postfach sur `ausgangsdokumente` (sans droit direct sur la table).
- Rend une étape par sid. Pas de nom, de contenu, de signature ni de montant.
- Exécuté sur les 18 comptes (Q7k) : les quinze profils (ils portent tous `dateien.select`) lisent les étapes ; MA1, MA2 et le compte sans profil → 42501. La marque « Q7GEHEIM » posée dans une signature ne sort jamais.
- Note : le banc de MESURE attend 42501 pour lnb, mais dans le monde Q7, lnb porte `dateien.select` et lit. Cela dépend du monde de test, pas de la fonction.
- Inverse : retire seulement le droit authenticated, n'efface rien.
- Bancs de MESURE (messung-alles, messung-ln-stufen-30) à leur tête @77eca2a695 avec mes migrations : 39/39 en UTC et en Berlin. **Aucune correction.**

**F2b 20261213700000 `zwilling_f2b_leitstand`** (z1/f2b-leitstand-1213, nouvelle depuis ma dernière passe) : q7c la signalait (« authenticated sans garde visible » pour `zwilling_f2b_anwenden` et `_zurueck`).
- Lecture : la garde est réelle. C'est `netz_frist_mindest_gf()` (20261208021000) : service_role ou serveur → passe, Geschäftsführung → passe, tout autre compte → 42501. Le détecteur de q7c ne connaissait pas ce nom.
- Les greffes (`execute replace(pg_get_functiondef…)`) prennent leur texte dans une liste figée (`zwilling_f2b_greffen_liste`, sans droit pour personne), jamais dans une saisie. Les aides de greffe : aucun droit, même pour service_role.
- `zwilling_prognose_woche` : RLS, aucun droit direct. Écriture et lecture par la garde du Leitstand.
- Banc Q7k : chacune des deux fonctions exécutée sur les 18 comptes. Geschäftsführung → passe la garde (55000 si les clés sont éteintes) ; les 17 autres → 42501. L'empreinte de tous les corps reste identique.
- `_q7-migaudit.js` : `netz_frist_mindest_gf(` ajouté aux gardes reconnues. C'est une garde vérifiée et exécutée, pas un relâchement. **Aucune correction de migration.**

**Retour de N1 sur 696000** : N1 a trouvé ce que mon audit n'avait pas vu. 696000 re-posait `netz_verteilung_an()`, la garde de la Verteilung T16 (200500, clé `netz:verteilung_1204`), sous sa propre clé.
- Mon audit (droits, search_path, paie et santé) ne compare pas la clé qu'une fonction re-posée suit. C'est la limite du détecteur.
- N1 corrige par 696150. Ma branche ne touche pas `netz_verteilung_an`. J'audite 696150 dès réception.

**Bancs.** q7 (toutes les sections) sur l'arbre avec toutes les branches : q7c 15/15 en UTC et en Berlin. Q7b y rend 2 rouges que la fusion règle déjà : la liste partagée `SANTE_MOTIVEE` et la clé `messung_alles` (FUSION @eaa2884f34). Ma branche : voir le commit.

## Q7l — HF3 640700 corrigée, t2 628000, t3 730000, HF1 700000 → 730500 ; q7c couvre 73xxxx

**HF3 640700 @874db5b3d0** (contenu qui deviendra 730300 selon Z1) :
- `zwilling_szenario_annehmen` = corps de t7 627100 au caractère près (comparé par script), plus 3 lignes : sortes `ausfall_personal` et `plan_baustelle` → 22023 « Diese Art wird im Plan übernommen ».
- `zwilling_q5_t7_an` et `zwilling_szenario_veraltet` : identiques à 627100, mêmes droits (service_role).
- Droits de `annehmen` : authenticated et service_role, comme 627100. Inverse : `annehmen` = corps de 627100 à l'octet ; rien n'est effacé.
- Bancs `zwillingRegler/__tests__` complets à 874db5b3d0 avec mes migrations : 55 fichiers, 586/586 en UTC et en Berlin. **Conforme.** L'ordre signalé en Q7j est réglé.

**t2 20261213628000 @ef2e41a07f** (→ 730200, même contenu) :
- `zwilling_kette_woche_lesen` : même garde (`zwilling_leitstand_garde`), même signature, mêmes droits, search_path vide.
- Ajoute `geschrieben_am`, le profil principal de l'auteur (jamais un nom ; le banc de t2 vérifie qu'aucun sub ne sort) et ses Vertretungen du jour. Rien sur la paie ni la santé.
- Inverse : corps de 140000 à l'octet.
- Cohérent avec ma 650100 : `zwilling_kette_woche_korrigieren` réécrit `geschrieben_am` et `geschrieben_von`, donc « par qui, quand » montre l'auteur de la correction, dont la trace est dans `zwilling_kette_woche_verlauf`.
- **À la fusion**, le banc de t2 `q2-kette-woche-wer-wann-pglite` écrit encore la semaine comme einsatzleiter. Après 650100 (décision Z1 : écriture réservée au serveur et à la Leitung), il faut écrire comme chefin (`durch_profil` devient alors « chefin ») et vérifier que einsatzleiter reçoit 42501, comme je l'ai fait pour leitstand-voll et alle-sinne. Sur l'arbre fusionné, 2 rouges pour cette seule raison. La branche de t2 n'a pas non plus 600400, que ma 650000 modifie : sans fusion, son monde ne se construit pas. **Conforme côté migration.**

**t3 20261213730000 `n4_zwilling_objekt_material`** (@dd3e2f2ae3) :
- Sécurité OK : `zwilling_zustand_garde`, santé → 42501, search_path vide, mêmes droits ; la contrainte est élargie sans toucher aucune ligne.
- **Corps de départ périmé** : `zwilling_ereignis_melden` est re-posée depuis 110500. Or N3 661000 l'avait redéfinie, et au diff il manque `perform public.n3_ereignis_start(v_id);` : la pose effacerait le démarrage d'Ablauf de N3.
- Signalé à Z1. N4 corrige par une neuve, 730700 (corps de 661000 plus la ligne « material »).

**HF1 20261213700000 `zwilling_echtzeit`** (@ecdb31c76d → 730500) :
- `zwilling_echtzeit_melden` est SECURITY DEFINER avec `search_path = public, pg_temp`. Il faut `search_path = ''`.
- Je ne peux pas le corriger dans mon intervalle : un 7209xx passerait avant 730500, qui l'écraserait. HF1 le corrige dans son fichier en le renommant (Z1).
- Le reste est OK : message vide `{}`, topic lisible par tout compte connecté, aucune policy d'écriture, échec du signal sans effet sur l'écriture. Inverse présent : drop policy, trigger et fonction, aucune ligne effacée.

**Banc renforcé (a7cb710e0a)** :
- `ZWEIGE` couvre 73xxxx (les renommages du jour), sans recouvrir mon intervalle 72xxxx (FIX).
- **Q7l** : une fonction re-posée doit garder une ligne posée avant elle. Exigé seulement si la migration d'origine est dans l'arbre, et jugé sur le catalogue final. Trois cas réels du jour : PT409 (627100), `n3_ereignis_start(v_id)` (661000), clé `netz:verteilung_1204` (200500, cas trouvé par N1).
- Mon détecteur ne voyait pas ces pertes jusqu'ici. Sur l'arbre fusionné, Q7l restera rouge tant que 730700 et 696150 manquent : c'est voulu.

## Q7m — HF3 730300, N4 730700, t2 730200, HF1 730500 (état)

- **HF3 20261213730300 `q6_annehmen_t7`** (@2f3f253fb2) :
  - 640700 est rendue à son texte fusionné (identique à 0fe73177e9) et la correction passe dans une migration neuve.
  - Les trois corps de 730300 (`annehmen`, `zwilling_q5_t7_an`, `zwilling_szenario_veraltet`) sont identiques à ceux audités en Q7l (@874db5b3d0). Mêmes droits.
  - L'inverse rend `annehmen` de 640700 fusionnée ; rien n'est effacé.
  - Bancs `zwillingRegler/__tests__` avec mes migrations : 56 fichiers, 587/587 en UTC et en Berlin. **Conforme.**
- **N4 20261213730700** (@40bf46ebee) : `zwilling_ereignis_melden` = corps de 661000 plus la seule clause « material », comparé par script. La ligne `n3_ereignis_start(v_id)` est là. Mêmes droits, inverse = corps de 730000, rien n'est effacé. **Conforme.** Q7l (ereignis_melden) repasse au vert sur l'arbre fusionné.
- **t2 20261213730200** (@eb62a91b12) : identique à 628000 hors commentaires (migration et inverse). **Conforme.** Son banc doit toujours écrire comme chefin à la fusion ; transmis à t2.
- **HF1 20261213730500** (@3b75a51151) : `search_path = public, pg_temp` toujours là (ligne 38). Transmis à HF1 directement ; j'attends son sha.
- **Arbre fusionné** (toutes les branches + 730300 + 730700) : q7c 16/18 en UTC et en Berlin. Les 2 rouges restants sont attendus : `zwilling_echtzeit_melden` (search_path, HF1) et `netz_verteilung_an` (clé T16, N1 696150 pas encore poussée).

## Q7n — N1 696150 / 696200 / 696300 (+ inverse 670100), F5b 730800, garde N3 ①, lignes client t2 61 et N3 24

Méthode : chaque fonction redéfinie est comparée par script à sa **dernière** définition antérieure dans l'arbre fusionné, puis q7c (et Q7l) tourne sur l'arbre fusionné.

- **N1 20261213696150** (@206b83a428) :
  - `netz_verteilung_an()` = corps de 200500 **à l'octet**, clé `netz:verteilung_1204`.
  - La clé de la règle unique passe sous `netz_eine_verteilung_an()`, neuve : search_path vide, service_role seulement.
  - `netz_motor_traeger` : une seule ligne change (l'appel de garde).
  - Q7l `netz_verteilung_an` repasse au vert. **Conforme.**
- **N1 20261213696200** (A6) :
  - `netz_motor_empfaenger` = 001100 plus le seul bloc A6, sous `netz:eskalation_katalog_1213`, et l'échelle d'hier si personne.
  - `smart_relais_meine_profile` = 432290 plus le seul bloc A6 ; mêmes droits qu'en 432290 (aucun pour authenticated, comme hier).
  - `netz_verteilung_konten` et `netz_eskalation_katalog_an` : neuves, service_role seulement, search_path vide. **Conforme.**
- **N1 20261213696300** :
  - `eigene_meldungs_kanaele` = 670100 plus la garde S-KOMM-10 rendue (compte désactivé et `komm:konto_inaktiv_zu` → aucun canal), et search_path vidé (déjà fait par ma 720000 sur l'arbre fusionné ; les deux concordent).
  - L'inverse de 670100 rend le corps de 423130 (garde comprise), décision Z1 : un inverse ne pose jamais un corps plus ancien que le précédent. Aucun effacement. **Conforme.**
  - Note de fusion : N1 modifie sur sa branche le fichier d'inverse de HF2 (`rollback/20261213670100_…`). À garder tel quel à la fusion.
- **Bancs N1** à @206b83a428 avec mes migrations : n1-reseau-1213 (24 fichiers) 111/111 en UTC et en Berlin.
  - Le seul rouge est `vertretung-pglite` : sa liste ne connaît pas encore mes 9 fichiers 650000–720400 (l'écart affiché est exactement ces 9 noms). La fusion unit les listes.
- **F5b 20261213730800** (@a0e4da709f) : `team_unterweisung_offen_buero()`.
  - SECURITY DEFINER, search_path vide, garde `auth.uid()` plus `hat_recht('schreiben.plan')` (master, chefin, einsatzleiter), sinon 42501.
  - Rend seulement `mitarbeiter_id` et un nombre de confirmations ouvertes : aucun texte, nom de groupe ni confirmation individuelle. Ni paie ni santé.
  - Inverse : drop de la seule fonction neuve. **Conforme.**
  - 710000 @09a4071913 est la version déjà auditée (Q7e) : la garde reçoit search_path vide par 720300 ; `app_state_zwilling_vorhersage_wochen` n'est pas SECURITY DEFINER.
- **N3, garde transversale ①** (@b4fc1b66c6, banc de HF2) :
  - L'exception `DROLE_GLEICH_ERLAUBT` ne couvre que 4 noms. Dans chacun des 4 corps (660000, 660700, 660900, 661000), la **seule** comparaison `.drole =/in` est la garde de l'appelant (`p.id = auth.uid()`, ou `ich := auth.uid()` puis `p.id = ich`). Les autres `p.drole` sont des lectures.
  - Le témoin casse si une comparaison perd son `id = appelant`. **Étroite.**
  - Durcissement possible (non bloquant) : le témoin cherche `id = appelant` dans les 300 caractères avant, ce qui laisserait passer un alias réutilisé dans une sous-requête voisine. Mieux : exiger qu'aucun `select`/`from` ne les sépare.
- **t2 ligne 61** (1c8ec15506…f5ab03cf2d) et **N3 ligne 24** (65c1f92c42) : client seul, aucun fichier `supabase/`, aucun appel serveur ni stockage ajouté. Rien côté sécurité.
- **Banc** : `ZWEIGE` couvre aussi 74xxxx (HF2 740100 annoncée) — 739e44c790.
- **Arbre fusionné** (toutes les branches + 730300, 730700, 730800, N1 @206b83a428) : q7c 17/18. Seul rouge restant, attendu : `zwilling_echtzeit_melden` (HF1 730500, search_path encore `public, pg_temp`).

## Q7o — HF3 730400, t3 730600 ; conflit de sortes F2b × HF3 (tranché par Z1)

- **HF3 20261213730400 `q6_weitere_uebernehmen`** (@0c7c8d58bc) :
  - Comparaison par script avec les derniers textes :
    - `rechnen` = 640800 plus 2 lignes ;
    - `uebernehmen` et `angewendet` = 640700 plus les branches des trois sortes neuves ;
    - `annehmen` = 730300, une ligne élargie.
  - Garde inchangée : `zwilling_regler_garde` plus Leitung. Le droit du plan n'est exigé que pour les sortes qui écrivent dans le plan ; les autres n'écrivent que la décision et le Verlauf.
  - `zwilling_q6_ablauf_stand` : empreinte md5 des Zuordnungen et de la date des Fenster, sans nom ni motif d'absence. Avec `zwilling_q6_weitere_rechnen`, service_role seulement, search_path vide.
  - Inverse : textes d'hier, contrainte NOT VALID, rien n'est effacé.
  - Bancs `zwillingRegler/__tests__` avec mes migrations : 58 fichiers, 600/600 en UTC et en Berlin. **Sécurité conforme.**
- **Conflit trouvé — la contrainte `zwilling_szenario_art_check`** : chaque migration la remplace par sa propre liste.
  - F2b 700000 retire `plan_baustelle` et `ereignis` (HF3 640700 et 640800, posées avant elle). Une pose avec de telles lignes déjà présentes échouerait.
  - Puis 730400 retire `plan` (F2b) : cette sorte ne peut plus être enregistrée.
  - De plus, `ausfall_personal`, `ablauf_ausfall` et `fahrgemeinschaft` ont deux modèles : la greffe f2b:10 de F2b et les branches de HF3. Celles de HF3 passent avant.
  - **Tranché par Z1** : HF3 fait foi pour les trois sortes en doublon. HF3 corrige 700000 sur place (non fusionnée, non posée : contrainte en union, greffe f2b:10 sans les trois sortes), et 730400 prend l'union, `plan` compris. Je réaudite à la poussée.
- **t3 20261213730600 `q3_netz_wirkung`** (@05685aedf0 + 2328ebb9c3) :
  - `zwilling_q3_konzept_an` : service_role seulement.
  - `zwilling_q3_netz_wirkung` : clé, puis le droit exact de `tagesbericht_netz_vorschlaege_lesen` (SECURITY DEFINER, 42501). Elle rend seulement compte, heures, nom de Baustelle et date des propositions que l'appelant voit déjà ; ni paie, ni santé, aucune écriture.
  - 2328ebb9c3 retire seulement le bloc « posé avant ».
  - Inverse : drop des deux fonctions neuves. Banc de t3 avec mes migrations : 5/5 en UTC et en Berlin. **Conforme.**
- **Banc (69502c7702)** :
  - q7c vérifie que la contrainte finale garde chaque sorte ajoutée dans la journée. Sur l'arbre fusionné, il signale exactement `plan`.
  - La clé `zwilling:q3_konzept_1213` est allumée dans la matrice, pour qu'un Mitarbeiter soit refusé par le droit, pas par la clé.
- **Arbre fusionné** (toutes les branches + 730300, 730400, 730600, 730700, 730800, N1 @206b83a428) : q7c 17/19 en UTC et en Berlin. Deux rouges attendus : `zwilling_echtzeit_melden` (HF1 730500, search_path) et la sorte `plan` (HF3, correction tranchée). Ma branche : q7c 19/19.

## Q7p — t2 20261213731200 `q2_frist_rejeu` (@cb5d0b97f0)

- `zwilling_frist_rejeu` : SECURITY DEFINER, search_path vide, authenticated.
  - `zwilling_regler_garde` passe **avant** la clé `zwilling:q2_konzept_1213` : un Mitarbeiter reçoit 42501, pas 55000.
  - Liste blanche des triples art / élément / unité ; valeurs entières, bornées à 365 jours ou 8760 heures.
- `zwilling_frist_rejeu_zaehlen` : aucun droit client, lecture seule.
  - Lit `zwilling_fakten` (faits `geschuetzt` exclus) et `nachtrag_verlauf`.
  - Rend seulement `anzahl`, `spaet` et `quote` : aucun nom, id ni montant.
- Remarque (non bloquante) : « entscheidung_2t » compte aussi les faits `lohn_abrechnung_ungesehen` dans un total sur 28 jours, sans personne ni montant. C'est acceptable, et noté pour que le choix soit visible.
- Inverse : drop des deux fonctions neuves. Client : lignes modifiées seulement.
- q7c sur l'arbre fusionné avec 731200 : aucun rouge neuf, toujours 17/19 en UTC et en Berlin (HF1 search_path ; sorte `plan`). **Conforme.**

## Q7q — HF1 730500 corrigée, HF1 736100, t7 731000 ; tables sans classe (F2b 700000, HF1 736100)

- **HF1 20261213730500** (@5913c07b92, z1/hf1-searchpath-1213, correction de Z1) : une seule ligne change, `search_path = ''`, corps inchangé. Le rouge q7c ① disparaît sur l'arbre fusionné. **Conforme.**
- **HF1 20261213736100 `zwilling_profilziel_soll`** (@594453de7d) :
  - Table neuve : RLS, aucun droit direct (pas de policy).
  - Lecture par `zwilling_regler_garde`. Écriture réservée à la Leitung (`zwilling_regler_leitung`, sinon 42501), valeurs bornées, trace dans `zwilling_regler_verlauf`. « Retour à la valeur de départ » = `aktiv = false`, jamais un effacement.
  - Inverse : drop des deux fonctions, la table et ses lignes restent. Bancs HF1 (hf1-zeile13 + hf1-zeile11) avec mes migrations : 19/19 en UTC et en Berlin.
  - **Manque : la classe** (`tabellen_klassen`). Sans elle, `werksreset()` refuse pour tout profil (23514 « nicht klassierte Tabellen ») et `t38r16-klassen-in-der-migration` ③ est rouge. Constaté sur l'arbre fusionné.
- **F2b 20261213700000 — même manque**, que je n'avais pas vu en Q7k : `zwilling_prognose_woche` n'a pas de classe. HF3 corrige 700000 sur place (arbitrage Z1) : à ajouter dans la même correction.
- **Banc renforcé** : q7c vérifie que chaque table neuve des branches dit sa classe. Sur l'arbre fusionné, il signale exactement ces deux tables.
- **t7 20261213731000 `q2_mein_zwilling_profil`** (@ec20346698) :
  - `zwilling_mein_zwilling_profil_lesen` : gardes d'hier d'abord (`tagesbericht_mein_zwilling_lesen` : 42501 ou 55000), puis `zwilling_zustand_garde`, puis la clé. Elle rend des profils (Vertretung), jamais une personne ; aucune étape paie ou argent.
  - « Übernehmen » reste jugé par Funktion (aucun droit neuf).
  - Le miroir des Aufträge (`zwilling_mz_auftraege_spiegeln`, service_role seulement) n'écrit dans la file ni texte libre ni nom : id = md5 tronqué, titre fixe « Auftrag an <Funktion> ».
  - Inverse : ferme les faits miroir (`offen = false`, aucun effacement) et drop les trois fonctions. Banc de t7 avec mes migrations : 6/6 en UTC et en Berlin. **Conforme.**
- **Arbre fusionné** (toutes les branches, avec 730500 @5913c07b92, 731000, 731200, 736100) : q7c 18/20 en UTC et en Berlin. Deux rouges attendus : les deux tables sans classe (HF3 pour 700000, HF1 pour 736100) et la sorte `plan` (HF3). Ma branche : q7c 20/20 en UTC et en Berlin.

## Q7r — HF1 736100 classée (@789e434a13), N4 203 suite (client)

- **HF1 20261213736100** (@789e434a13) : ajout de la seule ligne `tabellen_klassen` (`zwilling_profilziel_soll` → `system`, décision Z1), bloc conditionnel sur le modèle de 500610, `on conflict do nothing`. 730500 = 5913c07b92 fusionnée (search_path vide). **Conforme.**
- **N4 203 suite** (@48fb7ee436) : client seul. La seule lecture neuve passe par le dépôt existant (`lehrenRepository.liste`), seulement clé `zwilling:ort_im_rang_1213` allumée. Rien côté sécurité.
- **Arbre fusionné** (avec 736100 @789e434a13), q7c et t38r16 :
  - en UTC et en Berlin, plus que les rouges qui attendent HF3 : `zwilling_prognose_woche` sans classe (700000, `betrieb` décidé par Z1) et la sorte `plan` (contrainte en union) ;
  - `zwilling_profilziel_soll` n'est plus signalée.

## Q7s — HF3 : 700000 corrigée sur place et 730400 en union (@18656cdaeb) ; lignes client HF1 155, MESURE 49/44-bis/32-bis, t3 730600 (3e commit)

- **F2b 20261213700000, corrigée par HF3** (merge b9a169bca1, puis 18656cdaeb ; arbitrage Z1) :
  - La contrainte `zwilling_szenario_art_check` = l'union des sortes de la journée (`plan_baustelle` et `ereignis` compris : une pose avec des lignes existantes ne casse plus).
  - Les greffes f2b:10 et f2b:11 ne traitent plus que `plan`.
  - `zwilling_prognose_woche` reçoit sa classe `betrieb` (bloc conditionnel, `on conflict do nothing`).
- **HF3 20261213730400** : l'union plus `neue_baustelle`. Son inverse revient à l'union de 700000 en NOT VALID, sans effacement.
- **Bancs adaptés de F2b** (`f2b-leitstand-1213-pglite`, 3 tests) : ils suivent la décision. Les trois sortes passent par Q6 (clé éteinte : 55000), et des assertions neuves épinglent l'ordre des branches de `rechnen` (Q6 avant f2b:10). Ce n'est pas un affaiblissement : le comportement a été déplacé par arbitrage.
- **Arbre fusionné** (toutes les branches avec les dernières corrections, 700000 et 730400 @18656cdaeb, 730500 @5913c07b92, 736100 @789e434a13) : q7c et t38r16 **24/24 en UTC et en Berlin**. Plus aucun rouge.
- **Lignes client vérifiées** (aucun fichier `supabase/`) :
  - HF1 155 (@22bb0a23ff) : le module de paie n'est que lu ; le fait ne porte que le code d'anomalie, les rôles et un hash ; la règle `lohn_pruefung` est protégée au serveur (050000).
  - MESURE 49, 44-bis et 32-bis. MESURE a refusionné HF1 (fdaf832ef8) : sa copie de 730500 est maintenant la version à search_path vide, identique à 9eee633f37.
  - t3 730600, 3e commit (c55fbaa6d9) : `auth.uid() is null → 42501` en tête, plus strict.

## Q7t — règle générale : chaque fonction re-posée part du DERNIER corps (demande Z1)

**Banc neuf** `q7t-reposes-dernier-corps-pglite` (12 s) :
- Le catalogue est relevé migration par migration sur toutes celles du 13.12, dans l'ordre officiel. Une re-pose par texte comme par greffe dynamique (`execute … pg_get_functiondef`) est vue.
- Pour chaque changement d'une fonction, les lignes **ajoutées** par le changement précédent doivent se retrouver dans le corps **final**. Une perte réparée plus loin ne compte pas.
- Les exceptions sont relues une à une et motivées dans le banc (`RELUES`).
- Témoin : sans 730700 dans l'arbre fusionné, le banc rend rouge `zwilling_ereignis_melden | 730000 : perd « perform public.n3_ereignis_start(v_id) »`, puis vert une fois 730700 remise.

**Balayage de la pose 2** (arbre fusionné, toutes les branches et toutes les corrections du jour) : 7 changements où une ligne de la re-pose précédente disparaît.

Re-poses parties d'un corps **ancien**, toutes **déjà réparées** :
- `zwilling_szenario_annehmen` · 640700 perd le PT409 de 627100 → réparé par 730300.
- `zwilling_ereignis_melden` · 730000 perd `n3_ereignis_start` de 661000 → réparé par 730700.
- `netz_verteilung_an` et `netz_motor_traeger` · 696000 avait pris la garde T16 → 696150 la rend. Le banc voit ce retour comme une « perte » des lignes de 696000 : il est voulu.

Réécritures **voulues** (relues, en exception) :
- `netz_motor_stufe` · t4 122000 : la ligne de la seule main est réécrite (`zwilling_alle_sinne_tx()`, clé lue une fois par instruction).
- `zwilling_ereignis_profile` · 110500 : la garde santé s'élargit à `ausfall`, et lnb n'est plus destinataire d'une Krankmeldung (moins de données de santé, pas plus).
- `zwilling_szenario_annehmen` · 730300 : la trace de 640700 est remplacée par celle de 627100, qui la contient.

**Aucune autre re-pose ne repart d'un corps ancien.** Le banc est vert sur ma branche et sur l'arbre fusionné, en UTC et en Berlin.

**Cas signalé par FUSION (N4 730000 × `zwilling_fakten_melden` × 121300) : non reproduit.**
- Dans toutes les branches z1/*, `zwilling_fakten_melden` n'est définie que par 050000 et 730000 (git grep) ; 121300 ne la touche ni par texte ni par greffe (vérifié au catalogue).
- 730000 = corps de 050000 plus la seule ligne « material ».
- La règle « profil principal » de 121300 vit dans `zwilling_verteil_profile` / `zwilling_fakten_lesen` (côté lecture), que 730000 ne redéfinit pas.
- Si HF1 740300 ajoute la règle à l'écriture, c'est un ajout, pas la réparation d'une perte : à auditer comme tel à sa poussée.

## Q7u — HF2 20261213740100 `zwilling_q1_glocke_anker` (@31c49e923c) ; corrections de bancs HF3 (2f3d83f01e)

- **740100** : données seulement, 37 rattachements « glocke » dans `zwilling_anker`.
  - Chacun n'est inséré que si sa ligne du catalogue existe ; `on conflict do nothing`, aucune ligne existante touchée.
  - Aucune fonction, aucun droit, aucune table : `zwilling_anker` reste fermée à tout appel direct.
  - Les 37 types sont tous hors paie, absences, santé, Kraftstoff et cloches à la personne seule (liste relue un à un ; écartés par HF2 et notés dans la migration).
  - Inverse : `select 1`, rien n'est effacé (les rattachements restent, inertes clé `zwilling:q1_konzept_1213` éteinte).
  - Le banc de garde de HF2 compte exactement 140 plus 37, et un témoin prouve qu'une 38e ligne le rend rouge. **Conforme.**
- **Arbre fusionné** avec 740100 : q7c, q7t et t38r16 **25/25 en UTC et en Berlin**.
- **HF3 2f3d83f01e** (les 6 rouges venus du merge de F2B) : aucun affaiblissement.
  - concept-reste : vrai défaut corrigé dans le code (style F2B posé seulement sous `leitstandAn()`, feuille d'hier à l'octet clé éteinte), assertion intacte.
  - hotfix-regler-voll ③ : toujours exacte (catalogue de 26 épinglé, chaque ligne comptée).
  - q6-simulator ① : listes exactes, ordre d'hier gardé, aucune sorte Q6.
  - q6-weitere : suit l'arbitrage.
  - Aucun fichier `supabase/` touché.

## Q7v — N1 20261213696400 `n1_alle_sinne_einmal` (@b369d13b2b) ; bancs N1 ; HF3 b148930b13

- **696400** : `zwilling_alle_sinne_an()` garde sa signature, ses droits (service_role seul) et son search_path vide. La lecture de la clé `zwilling:alle_sinne_1213` est mise en cache pour l'instruction (variable locale à la transaction ; tampon = instant de l'instruction plus les compteurs d'écriture de `app_config`). C'est une **clé de fonction, pas une garde de droits** : le cache ne relâche aucun contrôle de l'appelant. La variable n'est pas forgeable par un client (`set_config` n'est pas une RPC exposée), et une bascule de la clé dans la transaction change le tampon. Inverse : corps de 120000. **Conforme.**
- **Bancs N1** (39a4b0e48a, 5d40573b20, b369d13b2b) : ajouts aux listes de migrations, justifiés par l'ordre des redéfinitions. Le seul changement d'assertion : dans netz-motor (②), l'égalité du monde SANS à l'octet est gardée pour **toutes** les fonctions sauf `netz_verteilung_an()`, épinglée à part au corps exact de 200500 ; ne peuvent rester que des fonctions créées par les migrations écartées, et cela aussi est vérifié. Étroit et motivé : pas d'affaiblissement.
- **HF3 b148930b13** (un seul simulateur) : aucun fichier `supabase/`. Le test « ce qui part au serveur : aucun nom » est gardé (sur « plan ») ; les trois sortes de Q6 n'envoient plus rien au serveur F2B (plus strict).
- **Arbre fusionné** avec 696400 : q7c, q7t et t38r16 **25/25 en UTC et en Berlin**.

## Q7w — N4 730000 corrigée en place (@28b545d0c4, z1/n4-730000-hauptprofil-1213) ; HF3 8f652f8c49

- **730000** (HF1, au-dessus de N4 39f406be68) : une ligne. Dans `zwilling_fakten_melden`, `meine := public.zwilling_verteil_profile(ich)` remplace `zwilling_konto_profile(ich)`.
  - Clé `fix:nur_hauptprofil_1213` éteinte : `zwilling_verteil_profile` rend `zwilling_konto_profile`, à l'identique (121300, l. 110-113).
  - Allumée : le seul profil principal. Un compte à plusieurs profils ne peut donc plus signaler des faits protégés qu'au nom de son profil principal : **plus étroit**.
  - Droits et garde inchangés. Le banc de N4 épingle la ligne et refuse tout reste de `zwilling_konto_profile(`.
- **Ce que FUSION avait vu, précisé** : ce n'est pas une ligne perdue de 121300 (Q7t avait raison), c'est la **garde transversale de HF2** (`hotfix-profil-1213-transversal-pglite`, ①) qui interdit une distribution par tous les profils d'un compte. Constaté sur l'arbre fusionné :
  - avec 730000 de N4 (39f406be68), le banc signale `730000 · zwilling_fakten_melden` ;
  - avec 28b545d0c4, ce signalement disparaît.
- **Les autres signalements de ce banc sur l'arbre fusionné** sont tous couverts par des exceptions posées sur d'autres branches, que la fusion unira :
  - `smart_relais_meine_profile` → liste de N1 (696200) ;
  - les 4 portes N3 → `N3_APPELANT` de N3 (b4fc1b66c6, relu en Q7n).
  - Le fichier de banc de FUSION n'a encore ni l'une ni l'autre : à unir à la fusion.
- **Arbre fusionné** avec 28b545d0c4 : q7c, q7t et t38r16 **25/25 en UTC et en Berlin**. **Conforme.**
- **HF3 8f652f8c49** : aucun fichier `supabase/`, aucun appel serveur ni stockage ajouté. Les assertions retirées visent le rejeu local supprimé (décision Z1). Rien côté sécurité.

## Q7w-2 — 750000 : search_path vide pour le reste du 13.12 ; exception DROLES_ERLAUBT de N1 ; HF2 740200

- **Balayage de toute la journée** (254 fonctions touchées par une migration du 13.12, plus seulement les branches de q7c) : 11 fonctions SECURITY DEFINER restaient en `public, pg_temp`.
  - Elles viennent des lots du matin : 110700, 200500, 210000, 500100–500400 et 600200.
  - Aucune n'est reposée après 750000 dans l'arbre fusionné.
  - Aucune ne nomme une table ou une fonction de `public` sans la qualifier : le réglage vide ne change pas leur résolution.
  - `dokument_sperrregel()` est exécutable par authenticated sans garde visible, mais ne rend qu'une valeur de réglage. Pas d'écart.
- **20261213750000_q7w_search_path_rest** : `alter function … set search_path = ''` sur ces 11 fonctions, chacune seulement si elle existe (`to_regprocedure`). Corps, droits et tables ne sont pas touchés.
  - Inverse : rend `public, pg_temp`. Il n'efface rien.
  - Banc `q7w-search-path-rest-pglite` :
    - ① réglage vide sur chaque fonction présente ;
    - ② aucune fonction SECURITY DEFINER touchée par une migration du 13.12 ne garde un search_path non vide ;
    - ③ l'inverse rend `public, pg_temp` sans changer ni corps ni droits, puis la migration est réappliquée.
  - Les 49 bancs PGlite qui exercent ces fonctions, plus vertretung (registre complété) et tout le dossier q7, ont été joués avec 750000 en UTC et en Berlin (résultat ci-dessous).
- **Angle mort de q7t** : le banc compare les reposes **entre** migrations du 13.12. La première modification du jour d'une fonction n'est pas comparée à son histoire d'avant le 13.12.
  - J'ai fait ce contrôle à part, sur le texte du dernier fichier d'avant le 13.12 : 18 signalements, tous des réécritures voulues. Exemple : `app_state_datei_waisen_berechnen` (500300) bâtit sur perf_timeouts, similarité 0,852.
  - Aucune base périmée.
- **Exception `DROLES_ERLAUBT` de N1 (b369d13b2b, `smart_relais_meine_profile`, 696200)** : **étroite et justifiée.**
  - Clé coupée, la branche est égale à 432290 octet pour octet (432810 ne fait qu'appeler la fonction).
  - Elle ne lit que la ligne de l'appelant (`p.id = auth.uid()`). Rien n'est distribué de nouveau.
  - Retirer cette lecture clé coupée casserait le comportement d'hier. Recommandation : garder l'exception.
- **HF2 740200 (97b47be4f7, `zwilling_q1_soll_garde`)** : le fond est conforme, mais il y a **un droit trop large**.
  - `zwilling_soll_setzen` part du dernier corps (060000, seule définition à cette signature). La seule différence est le bloc sous `zwilling_q1_konzept_an()`.
  - L'inverse est égal à 060000 au caractère près ; search_path vide ; garde en tête ; pas de table neuve.
  - Banc de HF2 vert avec mes migrations, en UTC et en Berlin.
  - **À corriger par HF2** (fichier 74xxxx, hors de ma plage) : `zwilling_q1_konzept_an()` est accordée à authenticated. q7c est rouge : ① « authenticated sans garde visible », ② « ma1/ma2/leer : ok ».
    - La convention du jour (26 migrations, par exemple `zwilling_verteilung_an`) est `revoke … from public, anon, authenticated ; grant … to service_role`.
    - Demande envoyée à HF2 ; je repasserai q7c sur son sha.
- **Résultat des bancs avec 750000** (49 bancs + vertretung + dossier q7 ; 59 fichiers, 511 tests) :
  - **Deux épingles du réglage « public, pg_temp » relues** : elles lisent le catalogue **après le rejeu de toutes les migrations**, et 750000 y est désormais.
    - `perf-timeouts` ⓪ : `app_state_datei_waisen_berechnen` attend désormais `search_path=""` ; les deux autres fonctions restent inchangées.
    - `waechter-tick-schnell` ④ : `dokument_sperrregel` attend le réglage vide **avant** le premier rejeu de 500200.
    - C'est **plus strict**, pas affaibli : le reste de chaque test (md5, droits, inverse, rejeu) est intact.
    - `sicherung-schlank` n'est **pas** touché : son épingle lit après un rejeu de 500100 et reste juste.
  - Après ces deux lectures, tout est vert en UTC et en Berlin, **sauf `w4-reihenfolge-31-32`**, rouge **déjà sans 750000** (vérifié sur HEAD) :
    - son rejeu partiel joue 600400 sans `client_fehler_zaehler` (42P01) ;
    - c'est hors de ma plage, signalé à Z1.
- **Renumérotée (Z1)** : 720500 → **20261213750000**, inverse renommé de même. La règle veut un horodatage postérieur à toutes les migrations existantes (730000…740200, 731400).
  - `alter function … set search_path` ne remplace aucun corps : chaque fonction garde son dernier corps de l'arbre fusionné.
  - Registre vertretung, banc q7w et les deux épingles relues suivent le nouveau nom.

## Q7x — N3 731400 (z1/n3-circuits-1213 @0daa9b9efd, `n3_krank_ausfall`) : UNE FALSIFICATION À FERMER

- **Conforme** :
  - `n3_abwesenheit_ausfall()` (déclencheur) : SECURITY DEFINER, search_path vide, EXECUTE retiré à tous.
  - `n3_kurz_hash` : service_role seul.
  - Clé AUS (`n3_ereignis_start_an()` = `n3:q2_reste_1213`) : la fonction rend à la première ligne, sans rien lire.
  - Le fait ne porte ni type, ni motif, ni nom, ni maId : une référence hachée, une date, « Ausfall · fehlt von–bis ».
  - `melder` n'est rendu par aucune lecture (`zwilling_fakten_lesen` ne le sort pas ; pas de select direct).
  - La garde 42501 de `zwilling_ereignis_melden` sur « krankmeldung » n'est pas redéfinie.
  - Inverse : refusé sous la clé, puis corps vide ; n'efface rien.
  - Aucune table de paie ; AbwesenheitenView et lohn* non touchés.
  - Banc de N3 14/14 ; q7c, q7t et q7w verts avec mes migrations, en UTC et en Berlin. vertretung rouge = artefact de registre.
- **Écart (intégrité, sonde PGlite sur le monde q7)**.
  - Le déclencheur identifie la personne par `coalesce(mitarbeiterId, maId)`, **ou** par le nom. La garde d'écriture des Mitarbeiter (`app_state_ma_pruefen`, porte `app_state_eigen_schreiben`) ne juge que `maId` et le nom.
  - Sonde : ma1 écrit **sa propre** Krankmeldung (`maId` = le sien, nom = le sien) avec en plus `mitarbeiterId` = celui de ma2.
    - L'écriture est acceptée (`{"version": 1}`).
    - **3 faits Ausfall** naissent sur les Schichten de ma2, et la chaîne `abwesenheit_ersatz` part.
  - Variantes refusées par la garde (42501, aucun fait) : nom d'autrui ; `maId` d'autrui. L'entrée honnête de ma1 (sans Schicht) : aucun fait.
  - Aucune donnée ne sort, mais **un Mitarbeiter peut déclarer absent un collègue** auprès de la chaîne de remplacement.
  - **À corriger par N3** (fichier 73xxxx, hors de ma plage). L'identité doit être celle que la garde juge :
    - écarter l'entrée dont `maId` et `mitarbeiterId` sont tous deux présents et différents ;
    - prendre le nom seulement quand aucun identifiant n'est présent (comme `app_state_ma_antraege_sicht`).
  - Témoin à ajouter au banc de N3 : la variante ci-dessus, écrite par un compte Mitarbeiter, ne doit produire aucun fait.
- **Note mineure** : une Krankmeldung émet dès « eingereicht », un Urlaub seulement à l'accord.
  - Un fait né avant tout accord trahit donc « krank » à qui saurait qu'aucun accord n'a eu lieu.
  - Les lecteurs des faits (einsatzleiter…) ne lisent pas `state:antraege` (0 ligne à la sonde) : risque faible, à garder en tête.

## Q7y — t7 lignes 144 + 188 (z1/rouge-t7-1213 @0f9a68cd2d) : conforme

- **731000** (migration et inverse) : identiques à l'octet aux fichiers relus en Q7q (md5 8b459b83 / 691b7b8a). Le verdict tient :
  - lecture definer, search_path vide, gardes tagesbericht_konto puis zwilling_zustand_garde, clé AUS → 55000 ;
  - miroir sans texte libre ni nom, aucun droit pour authenticated ;
  - inverse sans effacement.
- **Écran** (d71d0b69b6, 976ad839ed, 31f8ff193c, 4cabb6a81e) :
  - une seule méthode de dépôt (`rpc("zwilling_mein_zwilling_profil_lesen")`, bloquée en démo) ;
  - `meinZwillingProfil.js` n'affiche que des noms de **profil** ; aucun stockage navigateur ;
  - App.jsx, lohn*, AbwesenheitenView et KATALOG ne sont pas touchés.
- **Bancs** :
  - d95a065ef1 : ajout trié au registre vertretung.
  - ce5b40f632 : contrat RPC, ajout.
  - **e5f01e4730** : la garde K2 de `rechte-ma ⑤` est bornée à la fenêtre de son lot (≤ 20261212235959), sur décision Z1 (voie b).
    - Un témoin montre qu'une migration fictive dans la fenêtre la rend rouge.
    - Les migrations « mein_zwilling » du 13.12 restent couvertes par q7c (Q7q). Ce n'est pas un affaiblissement de la couverture.

## Q7z — 670100 corrigée (@140e8825ee) ; pourquoi q7t ne l'avait pas vue ; Q7t-2 ; F5b 740200 ; Q10 Übungswelt

- **670100 @140e8825ee** (`eigene_meldungs_kanaele`) : **conforme**.
  - Le corps part de 423130 : la garde S-KOMM-10 `where not (komm_schalter_an('komm:konto_inaktiv_zu') and not komm_konto_aktiv())` est rendue.
  - L'inverse est égal à 423130 ; rien n'est effacé.
  - Le nouveau corps est celui de N1 696300 à la seule ligne `search_path` près : `public, pg_temp` ici, `''` dans 696300, qui suit.
  - Banc transversal de HF2 ②, q7t et q7c verts sur la branche avec mes migrations, en UTC et en Berlin. Seul rouge de q7c : 740200 de HF2, déjà signalé.
- **Pourquoi q7t ne l'a pas vue — deux angles morts, de moi** :
  1. q7t comparait les re-poses **entre** migrations du 13.12. La **première** re-pose du jour d'une fonction n'était jugée contre aucun corps d'avant le 13.12. C'est l'angle mort noté en Q7w-2, et 670100 y tombait exactement.
  2. Mon contrôle à part de cet angle (Q7w-2, « 18 signalements, aucune base périmée ») cherchait les définitions d'avant le 13.12 **dans le texte**, sensible à la casse. 423130 écrit `CREATE OR REPLACE FUNCTION` en majuscules, et le dernier corps vu était donc 20261029180800. Le constat « aucune base périmée » était faux pour cette fonction.
  - Sur l'arbre fusionné, N1 696300 réparait la perte plus loin. q7t ne compte pas une perte réparée plus loin, et le banc restait vert. Sur la branche de 670100, la perte était réelle.
- **Q7t-2** (banc `q7t-reposes-dernier-corps-pglite`) : les **deux derniers corps d'avant le 13.12** de chaque fonction entrent dans son histoire, relevés **au catalogue** (empreinte après chaque migration, corps entier quand elle change ; ni texte ni casse).
  - Témoin : sur l'arbre fusionné sans 696300, Q7t-2 signale `eigene_meldungs_kanaele() | 670100 : perd 1 ligne de 20261111423130 — « where not (public.komm_schalter_an(… »`. L'ancien q7t ne le voyait pas.
  - Nouveau signalement relu : `app_state_datei_waisen_berechnen | 500300`. N5 réécrit les 3 lignes de 20261130030000 sous le pré-filtre `v_muster`, chacune annotée. Ajouté à RELUES avec son motif.
  - **Toute la pose 2 couverte**. L'arbre fusionné est mis à jour avec 670100@140e8825ee, N3 731400@0daa9b9efd, HF2 740200@97b47be4f7, F5b 740200@08ce3de9e6 et 750000. Résultat : q7t **vert** en UTC et en Berlin (environ 58 s).
  - q7c sur cet arbre : seul rouge, `zwilling_q1_konzept_an` (HF2, en attente). q7b, dont la portée est la seule branche t6, voit les lectures du Verbandbuch et les portes 55000 de MESURE, motivées dans q7c : artefact de portée.
- **Suite de 670100 — l'inverse de N1 696300** : il rend « le corps de 670100 mot pour mot », c'est-à-dire l'**ancien**, sans la garde S-KOMM-10.
  - Avec 670100 corrigée, jouer cet inverse retirerait la garde : un compte désactivé retrouverait ses canaux.
  - **À corriger par N1** : l'inverse de 696300 doit rendre le corps de 670100@140e8825ee (garde comprise).
- **F5b 740200 @08ce3de9e6** (`zwilling_band_eine_hand`) : **conforme sur le fond, numéro en collision**.
  - Le contrôle `zwilling_anker_art_check` est l'union de 030000 et 110000, plus `band`. Aucune ligne touchée ; une ligne neuve `on conflict do nothing`, avec la garde `herkunft ≠ inhaberin`.
  - `zwilling_eine_hand_lesen` = corps de 120000 (seule définition) + la clé `band`. Même garde (`zwilling_eine_hand_garde`), mêmes droits, search_path vide.
  - L'inverse rend 120000 et n'efface rien. Les fichiers client (LnPostfach, bande) ne touchent ni lohn* ni App.jsx.
  - **Collision** : `20261213740200` est déjà pris par HF2 (`zwilling_q1_soll_garde`). Supabase tient une ligne par version (horodatage) : deux fichiers au même numéro ne se posent pas tous les deux. L'un des deux doit changer de numéro (décision Z1).
- **Q10 Übungswelt @0d0a618641** : **conforme**, client seul (aucun fichier `supabase/`, ni App.jsx, ni lohn*).
  - Le modus « training » passe au simulateur et au serveur (`zwilling_szenario_speichern` accepte `p_modus` = training).
  - Les derniers corps d'`annehmen` (730300, 730400) refusent une Übung côté serveur (0A000). Le refus du client n'est pas la seule barrière.
  - `sessionStorage` (`josan_tutorial`) ne porte que l'ordre de mission du tutoriel. Aucune donnée personnelle.

## Q7x-2 — N3 731400 corrigée (@457ef23f5c, au-dessus de 2fc9f730ec) : falsification fermée, conforme

- **Le correctif** :
  - une entrée dont `maId` et `mitarbeiterId` sont présents et différents est écartée ;
  - l'identifiant passe avant le nom, et le nom ne sert que sans aucun identifiant ;
  - écrite par un compte `mitarbeiter`, une absence ne compte qu'à **son** `profiles.mitarbeiter_id`.
- **Sonde rejouée** (PGlite, compte Mitarbeiter ma1 par `app_state_eigen_schreiben`, Schichten de ma2 au plan) :
  - B (`mitarbeiterId` d'autrui, la falsification de Q7x) : accepté par la garde, **0 fait** (3 avant le correctif).
  - E (sans `maId`, `mitarbeiterId` d'autrui, nom à soi), la variante que N3 a fermée en plus : 0 fait.
  - A, C et F (nom ou `maId` d'autrui) : refusés par la garde.
  - D (honnête, sans Schicht) : 0 fait.
  - **G** (ma2, sa propre Krankmeldung) : **3 faits** — le chemin légitime marche.
- **Élargissement des statuts** (`beantragt`, `in_pruefung`, `pruefung`, `rueckfrage`) : **sûr**.
  - Ce sont des états d'avant décision, comme `eingereicht`, déjà compté. `abgelehnt` et `storniert` restent hors du compte.
  - La dédoublonnage par personne et par période ignore le statut : passer d'un statut à l'autre ne crée aucun second fait.
  - Un Mitarbeiter ne peut pas poser ces statuts lui-même (la garde refuse `in_pruefung`, sonde H) : seul le bureau les écrit.
  - Aucun lecteur nouveau. Le fait reste sans motif.
- **Bancs** sur 457ef23f5c avec mes migrations : banc de N3 (témoin ⑦ compris), q7c et q7w verts en UTC et en Berlin.
  - Q7t-2 y signale `eigene_meldungs_kanaele | 670100`. La branche de N3 porte l'ancienne 670100, sans 696300 : c'est le défaut de 670100 corrigé en 140e8825ee, pas N3. Il disparaît sur l'arbre fusionné.
- **Pour FUSION** : la fusion d75bacf660 porte encore l'ancienne 731400 (03f7dbe59f, signalé par C). Elle doit prendre 457ef23f5c.

## Q7aa — passe sur efadf5b75b (z1/fusion-fixes-1213) : 740200 corrigée ; 731400 encore ancienne ; inverse de 696300 confirmé

- **740200 @89ef32f351** (Z1) : `zwilling_q1_konzept_an()` est retirée à authenticated et accordée à service_role seul. **Conforme.** Le banc de HF2 est adapté (l. 76).
- **efadf5b75b + 750000**, en UTC et en Berlin :
  - verts : q7c, Q7t-2, q7w, `q1-soll-garde` ;
  - 2 rouges dans `n1-kanaele-konto-inaktiv` (N1 696300) : « corps de 670100 + la garde » et « l'inverse = le corps de 670100 ».
  - C'est la conséquence attendue de 670100 @140e8825ee (= 9d6d037099), qui porte déjà la garde. Ces rouges confirment Q7z : **l'inverse de 696300 rend l'ancien corps, sans S-KOMM-10**. N1 doit adapter l'inverse et son banc.
- **731400 sur efadf5b75b = 0daa9b9efd**, l'ancien corps **avec la falsification**. Il faut prendre 457ef23f5c (Q7x-2).

## Q7ab — HF3 d83c43827d (731200) et cae6d93731 (730400) ; F5b 740400 ; Q10 700bc5827b ; arbre fusionné à jour

- **HF3 cae6d93731** (730400 corrigée sur place) : `zwilling_q6_ablauf_stand` passe de `sql` à `plpgsql`. **Conforme.**
  - Même requête, même search_path vide, service_role seul.
  - Le corps n'est plus lu à la pose : celle-ci ne dépend plus de l'ordre des tables Tagesbericht.
- **HF3 d83c43827d** (731200 corrigée sur place) : dans `zwilling_frist_rejeu` et `_zaehlen`, « fuhrpark » devient deux règles, `fahrzeug_tuev_laeuft_ab#2` et `fuehrerschein_laeuft_ab#2`. **Conforme.**
  - Gardes, droits, search_path vide et lecture seule sont inchangés.
  - Le banc est **plus strict** : « fuhrpark » doit désormais être refusé (22023), et la somme des deux règles redonne les chiffres d'hier.
- **Branche de HF3** (tête d83c43827d) avec mes migrations : `q2-frist-rejeu`, `q6-union-sortes`, `q6-weitere`, q7c, Q7t-2 et q7w verts en UTC et en Berlin. vertretung est rouge seulement parce que son registre ne contient pas 750000 (artefact).
- **F5b 740400** (tête de z1/f5b-module-1213) : contenu identique à l'octet à 740200@08ce3de9e6, déjà conforme (Q7z). Plus aucun 740200 sur la branche de F5b. **La collision est levée.**
- **Q10 700bc5827b** (Übungswelt rebâtie sur 72c9ca29b9) : **conforme**, client seul.
  - `uebernehmen` et `angewendet` sont refusés en plus (0A000), sans appel serveur. Le serveur refuse de toute façon une Übung.
- **Arbre fusionné à jour** avec 670100@140e8825ee, 731400@457ef23f5c, 740200@89ef32f351, 740400 (F5b), 730400 et 731200@d83c43827d et 750000 : q7c, Q7t-2 et q7w **24/24 en UTC et en Berlin**.
- **Encore ouvert** : l'inverse de N1 696300, qui rend l'ancien corps de 670100 sans S-KOMM-10. Le banc N1 est rouge sur efadf5b75b (Q7aa). N1 est inactif : à confier par Z1.

## Q7ac — correctifs de l'incident prod 16:58 (z1/pose-candidate-1213) : 30cba4f30a et 7753802f0f, client seul — conformes

- **30cba4f30a** (`sinnBauen`, assistenten.js) : `useSinnMelden` et `sinnAbgleichen` n'appellent plus le bâtisseur sur une source `null`/`undefined`, et rattrapent son exception (avertissement console).
  - **Aucun constat perdu quand la source est valide** : le bâtisseur est appelé à l'identique.
  - Seuls `null` et `undefined` sont écartés. `0`, `""` et `false` passent encore.
  - Les 7 appelants passent `null` pour « pas encore chargé ». Les 7 bâtisseurs rendaient déjà `null` sur une source absente : fahrgemeinschaft, plausibilität, material, notation, projektierung, statistik, unterkunft. Le résultat est donc identique, sans réconciliation dans les deux cas.
  - Seules les deux lambdas qui levaient sur `null` (`m.inventar`, `a.liste`) ne sont plus appelées. C'est la cause de l'écran en erreur.
  - Une exception sur source valide donnait l'écran en erreur, donc aucun constat non plus. Elle donne désormais aucun constat, avec un avertissement.
- **7753802f0f** (`DeinStand.jsx`) : `sm.fahrzeug` absent (Ausfallschicht bezahlt) ne lève plus. Quand `fahrzeug` existe, la sortie est identique.
- **Paie** : seuls `assistenten.js`, `DeinStand.jsx` et deux bancs neufs sont touchés. Ni lohn*, ni AbwesenheitenView, ni App.jsx, ni `supabase/`.
- **Bancs** (tête 7753802f0f) : les deux bancs neufs et les voisins qui lisent assistenten et DeinStand, 13 fichiers, **691/691 en UTC et en Berlin**.

## Q7ad — generalprobe n5 (rouge de PORTE-4 sur d75bacf660), rejouée sur la tête de FUSION 6ad0172098

- **(c) fonctions SECURITY DEFINER exécutables par un client « sans contrôle »**. Sur d75bacf660, **3** fonctions :
  1. `zwilling_q1_konzept_an()` (HF2 20261213740200) : **vrai trou**. Accordée à authenticated, sans contrôle ; elle ne rend que l'état d'une clé. **Corrigé** par Z1 (89ef32f351, service_role seul) : elle n'apparaît plus sur la tête de FUSION.
  2. et 3. `zwilling_f2b_anwenden()` et `zwilling_f2b_zurueck()` (F2b 20261213700000) : **le banc retarde**.
     - Leur première instruction est `perform public.netz_frist_mindest_gf()` (20261208021000). Elle passe service_role et un compte chefin actif (`auth.uid()`), et lève sinon.
     - Le motif `kontrolle` du banc ne reconnaît pas ce nom, et la garde n'est pas en `*_garde`.
     - Exécuté par q7c (Q7k) sur la tête de FUSION, 18 comptes : chefin passe ou reçoit 55000, les 17 autres reçoivent 42501. **Pas de trou.**
  - **Aucune de ces fonctions n'est liée à une clé interdite.** Les clés interdites sont le point (d), distinct.
- **(d) clés interdites nommées** : **ni l'une ni l'autre n'est allumée ni dépendance nouvelle.**
  - `20261213620200 (N1) : netz:testmodus_1201`. `netz_motor_schalter` lit les trois clés du moteur comme le corps du 01.12 (20261201001000), avec un cache par instruction en plus. Elle est **service_role seul** et n'écrit aucune clé. La lecture est d'hier, pas nouvelle.
  - `20261213731400 (N3) : rechte:gesundheit_lesen_katalog_1122`. Ce n'est **qu'un commentaire** (« n'est ni lue ni allumée »). Le banc cherche dans le texte brut.
- **(b) inverses** :
  - `20261213650300 (t6) : cron.unschedule(unknown) does not exist`. **De moi** : l'inverse testait `cron.job` mais pas `cron.unschedule`. La doublure de banc a `cron.job` et `cron.schedule` seuls.
    - **Corrigé en place** (inverse jamais joué) : `to_regprocedure('cron.unschedule(text)')` est désormais exigé, comme la pose le fait pour `cron.schedule`. Sinon, avis seulement. Il n'efface toujours rien.
  - Ce rouge masquait le suivant. Une fois levé, **`netz_verteilung_an()` ne retrouve pas son corps d'avant** :
    - l'inverse de N1 **696000** la laisse sur le corps de 696000, qui lit `zwilling:eine_verteilung_1213` ;
    - le corps de prod (20261204200500) lit `netz:verteilung_1204`.
    - Après un retour complet, T16 suivrait la mauvaise clé. Pas de droit ouvert (service_role seul), mais **un retour infidèle**.
    - **À corriger** (N1 archivé → FUSION, en place, inverse jamais joué) : l'inverse de 696000 doit re-poser le corps de 200500 pour `netz_verteilung_an()`, avec les mêmes revoke et grant.
- **Inverse de 696300** (Q7z) : **pas encore corrigé** sur 6ad0172098. Il n'a pas la garde S-KOMM-10, et le banc N1 `reseau-n1-kanaele-konto-inaktiv` y est rouge (2).
- **Le reste sur 6ad0172098** (+ mon inverse corrigé) : q7c, Q7t-2 et q7w **24/24 en UTC et en Berlin**. Banc `q7b-kette-woche-mahnen` vert dans les deux fuseaux.
- **Prescriptions** (décision Z1 pour les bancs d'autrui) :
  - (c) F2b : ajouter `netz_frist_mindest_gf\(` au motif `kontrolle` de generalprobe. C'est une garde réelle, exécutée par q7c (la même ligne est dans `_q7-migaudit.js` depuis Q7k). Ce n'est pas un affaiblissement : le nom désigne une garde vérifiée.
  - (d) 731400 : N3 ou FUSION reformule le commentaire sans nommer la clé (rien d'autre ne change).
  - (d) 620200 : exception motivée dans generalprobe, sur le modèle de 110700 (« lue comme le 01.12, service_role seul, jamais allumée »), à décider par Z1.
  - (b) : FUSION corrige l'inverse de 696000 (netz_verteilung_an → corps de 200500) et celui de 696300 (corps de 670100 corrigée).

## Q7ae — passe finale sur la tête de FUSION d3a3e0af2f ; N2 ligne 150 (abb7fdf47e) ; F5b 740500 (77c775af5d)

- **d3a3e0af2f** (+ q7 de t6), en UTC et en Berlin :
  - verts : q7c, Q7t-2, q7w et **`reseau-n1-kanaele-konto-inaktiv`**. L'inverse de 696300 est **corrigé** (garde S-KOMM-10). 89ef32f351 est présent ; 20261213750000 est présent.
  - **generalprobe n5 reste rouge**, avec les mêmes points qu'en Q7ad. Les 4 prescriptions approuvées par Z1 **ne sont pas encore sur cette tête** :
    - (b) mon inverse 650300 corrigé (fecc963990) manque, et l'inverse de 696000 rend encore le corps de 696000 pour `netz_verteilung_an` ;
    - (c) le motif du banc pour `netz_frist_mindest_gf` ;
    - (d) le commentaire de 731400 et l'exception motivée de 620200.
  - **Aucun vrai trou** : le seul (`zwilling_q1_konzept_an`) est corrigé. **Verdict de pose : en attente** de la tête suivante de FUSION, avec les 4 prescriptions et generalprobe vert.
- **N2 abb7fdf47e** (ligne 150, `zwilling:bilanz_gemessen_1213`, client seul) : **CONFORME**.
  - **Lecture seule** : le plan (`wochenImFenster`, même lecture qu'avant) et `state:ist`, par le stockage du client. Le serveur rend à chaque profil ce qu'il lit déjà (projections r35) : rien de neuf n'est ouvert.
  - **Paie** : aucun calcul changé. `arbzgArbeitsMinuten` (lib/arbzg.js, pas un fichier de paie) est seulement appelé. Une Ist qui ne vit que dans la Lohnabrechnung est **comptée « nur über die Lohnabrechnung messbar »** et pas lue au-delà de sa présence. Ni lohn*, ni AbwesenheitenView, ni App.jsx, ni `supabase/`.
  - **Sortie** : par cas (le texte du fait, déjà montré par la Bilanz), heures **agrégées sur le trupp** de la Schicht, nombres et raisons. **Aucun nom**, aucun identifiant de personne.
  - **Profils** : la carte reste dans `BilanzWoche` (même audience qu'hier).
  - **AUS** : la seule ligne ajoutée à `BilanzStunden` rend tôt sous la clé ; sinon la carte d'hier. Pas de hook avant ce retour : l'ordre des hooks est sûr.
  - **stundenKetteLaden.js** : seul le mot `export` est ajouté.
  - Bancs : 11 fichiers, **390/390 en UTC et en Berlin**.
- **F5b 740500 @77c775af5d** : **CONFORME**.
  - Une ligne `zwilling_anker` (`band`, `ln_fehlt` → ba5bb34441), sous la garde `herkunft ≠ inhaberin`, en `on conflict do nothing`. Elle repose sur le contrôle `art` élargi par 740400.
  - Aucune fonction ni droit touché. L'inverse (`select 1;`) n'efface rien, et la ligne est neutralisée par la clé AUS et l'inverse de 740400.

## Q7af — étape 2 de FUSION, 2888d602fc (pose 1 + les 4 prescriptions) : VERT

- Présents :
  - 89ef32f351 (`zwilling_q1_konzept_an` en service_role seul) ;
  - mon inverse 650300 (identique à fecc963990) ;
  - l'inverse de 696000, qui re-pose `netz_verteilung_an()` sur `netz:verteilung_1204` (200500) ;
  - le commentaire de 731400 sans la clé ;
  - 20261213750000.
- generalprobe (c) : `netz_frist_mindest_gf\(` est ajouté au motif `kontrolle`.
- generalprobe (d) : l'exception de 620200 est **étroite**. Elle exige la lecture du 01.12, service_role seul et aucune écriture de `app_config`, avec **deux témoins** : ouverte à authenticated → refusée ; écrivant la clé → refusée. Ce n'est pas un affaiblissement.
- **generalprobe n5, reseau-n1-kanaele-konto-inaktiv, q7c, Q7t-2, q7w : 5 fichiers, 44/44 en UTC et en Berlin.**
  - (b) vert : chaque fonction retrouve son corps d'avant après les inverses, `netz_verteilung_an` comprise.
  - (c) vert : aucune fonction SECURITY DEFINER exécutable par un client sans contrôle.
  - (d) vert : aucune clé interdite hors des deux exceptions motivées.
- **Verdict de sécurité sur 2888d602fc : CONFORME, aucun trou ouvert.** Les étapes suivantes (HF3, INV, N2, F5b) seront rejouées en delta.

## Q7ag — w4-reihenfolge-31-32 « même catalogue » rouge (attribué par FUSION à 750000) : corrigé dans le banc, sans affaiblir

- **Cause** : le monde B du banc rejoue les W4-3.2 après tout le reste, sauf les migrations de `NACH_32`, qui passent après elles comme en Production. 750000 (ALTER … `search_path = ''`) n'était pas dans `NACH_32`.
  - Dans B, elle passait donc **avant** les W4-3.2.
  - Leur rejeu remettait `public, pg_temp` sur `tankbeleg_einreichen` et `app_state_datei_waisen_berechnen`.
  - C'est le même cas que 650000 et 200500, que FUSION a déjà ajoutées.
- **Correctif** : `NACH_32.push("20261213750000")`, une ligne au milieu de la liste, pour ne pas croiser les lignes ajoutées par FUSION après 500300.
  - Dans B, 750000 passe désormais après les W4-3.2, **comme en Production** (elle est la dernière migration).
  - Le banc compare toujours tout le catalogue entre A et B : la garde n'est pas touchée, et le réglage vide reste exigé.
- **Constaté** sur la tête de FUSION c6e8ce7736 : sans la ligne, « même catalogue » rouge (reproduit) ; avec elle, **3/3 en UTC et en Berlin**.
- Sur ma branche seule, ce banc reste rouge pour la raison d'avant (600400 ; FUSION l'a réglée par sa propre ligne 600400). Il n'est vert qu'avec la ligne de FUSION.

## Q7ah — V394 (z1/v394-verlauf-1213 : 48482a6821, 7fe8ba7ded, e1afaf9ca6 ; clé zwilling:verlauf_ehrlich_1213) : UNE PRESCRIPTION

- **App.jsx** (`src/legacy/App.jsx` ; `src/App.jsx` n'existe pas) :
  - **22520 lignes avant et après** : aucune ligne ajoutée ni retirée.
  - Mais ce sont **5 lignes modifiées, pas 1** : l'import kraftstoff, `fuelPrognoseEhrlich(fuelPrognose(…))`, l'indice « Noch keine berechnete Woche », la puce « Anomalie » (`anomalieBasisReicht`) et l'indice Material (`vs.verlauf`).
  - Chacune est **nécessaire** : la logique de ces trois écrans vit dans App.jsx, et c'est le seul point d'appel.
  - Clé coupée, `fuelPrognoseEhrlich` rend l'objet tel quel, `anomalieBasisReicht` rend `true`, et `vs.verlauf` est absent : rendu d'hier.
- **Paie** : aucun fichier de paie (ni lohn*, ni AbwesenheitenView, ni `supabase/`). Kraftstoff, Material, Projekte, Wirtschaft et Netz : prévisions seulement, aucun calcul de paie.
- **Interface** : aucun `<select>`, aucun `<input type="date">`, aucun `px` ni `#000` ajouté (le seul `marginTop:8` est celui d'hier, gardé sur la branche AUS). Textes en allemand. La fiche `docs/schalter/zwilling-verlauf-ehrlich-1213.md` est présente.
- **Derrière la clé** : chaque nouveauté est gardée par `verlaufEhrlichAn()` / `schalterAn(...)`. `bestandslage` : la boucle d'hier est intacte clé coupée (`add` pour chaque article). `rejeuErgebnis` et l'`ergebnis` envoyé ne changent pas.
- **Bancs** (6 bancs V394 + 44 voisins), en UTC et en Berlin : 399/404.
  - `q1-kapitel-1-1213` (#12) et `f2b-leitstand-1213` (index des fiches) sont **rouges aussi sur la base** (48482a6821~1) : pas V394.
    - V394 ajoute seulement `zwilling:verlauf_ehrlich_1213` à l'index de f2b, qui manque déjà `bilanz_gemessen` et `plan_wirkung` : registre à tenir à la fusion.
  - **`schritt-steuerung-1204-aus` : 3 rouges dus à V394** (vert sur la base). Clé coupée, le rendu serveur de NetzSteuerung (cas `offenSchutz`) diffère d'hier **seulement par les identifiants `useId`** (`_R_17d_` → `_R_17l_`, `_R_27d_` → `_R_27l_`). Le balisage est identique une fois ces ids normalisés.
    - Cause : la case `{verlauf && !gesperrt ? <VerlaufAbdeckung …/> : null}`, même nulle, prend une place d'enfant **avant** NetzSchutzEinstufung et NetzSchutzListe dans `<div id={listeId}>`. Elle décale leur chemin d'arbre, donc leurs `useId`.
- **PRESCRIPTION** (au titulaire de V394) : placer cette case en **dernier enfant** de `<div id={listeId}>` dans `NetzSteuerung.jsx`, comme le fait déjà la règle r3 (P2) « dernier enfant — rien d'autre ne bouge ». Le banc AUS redevient alors vert, à l'octet, **sans le toucher**.
  - NetzRegelTest : ses bancs AUS (`zwilling-rejeu-global-1204-aus`…) sont verts. Rien à faire, ou la même règle par prudence.
- **Verdict** : CONFORME sur l'App.jsx (nombre de lignes), la paie, l'interface et la clé, **sauf** la prescription NetzSteuerung (AUS « à l'octet »). Après la correction, rejouer `schritt-steuerung-1204-aus` en UTC et en Berlin.

## Q7ai — delta de FUSION 2888d602fc → eed1d773d2 : CONFORME ; une revue (behinderungKandidaten) ; trois fichiers q7 alignés

- **Migrations du delta** :
  - **661000** (INV, en place, non posée) : `n3_ereignis_starts_lesen` est **resserrée**. Clé `netz:qv_vorschlaege_1203` AN, l'Einsatzleitung ne voit que les départs des Abläufe de ses fonctions (règle de `tagesbericht_netz_vorschlaege_lesen`) ; la Leitung voit tout. Clé AUS : comme hier. La clé n'est pas interdite.
  - **Inverses de 661000 et 730000** : une garde md5 refuse d'écraser un corps redéfini plus tard (730700). L'inverse de 730000 est **fidèle** (corps de 661000 avec `n3_ereignis_start`). Rien d'effacé.
- **eed1d773d2 + mes q7**, en UTC et en Berlin : generalprobe n5, `reseau-n1-kanaele-konto-inaktiv`, `w4-reihenfolge-31-32`, q7c, Q7t-2 et q7w, **47/47**.
- **Bancs des deux migrations touchées** (9 fichiers) : 109/110. Seul rouge : `hotfix-profil-1213-transversal` ①, « fichier client NEUF qui lit `droles` » → `src/modules/projekte/behinderungKandidaten.js` (4de4f307fe, passe ÉCRANS N2).
  - **Revue** : `bautagebuchDarf` lit `drole + droles` du compte pour **prédire côté client** si le serveur ouvrira `bautagebuch_liste` (`baustellen.write` sur l'union des profils, la règle même du serveur). Le but est de ne pas appeler pour un 403.
  - Elle ne distribue rien. Le serveur reste juge, et une prédiction fausse ne peut que cacher, jamais ouvrir. **Étroite et justifiée** : à entrer dans l'instantané du banc de HF2, avec ce motif (décision Z1).
- **Fichiers q7 alignés sur la refonte de FUSION** :
  - `_q7-migaudit.js` et `q7b-migrationen` sont repris de FUSION : `SANTE_MOTIVEE` y devient la liste unique de Q7b et Q7c, et q7b reçoit la clé de MESURE.
  - `q7c-branches` importe cette liste. Les 5 entrées sont identiques à la liste locale retirée.
  - Ma branche : dossier q7 **95/95** en UTC et en Berlin. Sur eed1d773d2 avec ces fichiers : q7b et q7c **33/33**.
  - FUSION peut désormais prendre mes trois fichiers tels quels (sur-ensemble de sa version).

## Q7aj — V394 : prescription faite (9244e8294d) ; exception behinderungKandidaten accordée (Z1)

- **9244e8294d** : la case `VerlaufAbdeckung` passe en **dernier enfant** de `<div id={listeId}>` (vérifié dans le diff : retirée après l'indice, posée juste avant `</div>`). Rien d'autre ne change. App.jsx : toujours 22520 lignes.
- Bancs sur 9244e8294d : `schritt-steuerung-1204-aus` (banc **intact**), les 6 bancs V394 et les voisins NetzSteuerung/NetzRegelTest, 20 fichiers, **123/123 en UTC et en Berlin**.
- **V394 : CONFORME.** À revérifier quand FUSION l'aura versée (passe de delta).
- `behinderungKandidaten.js` : exception accordée par Z1, inscrite par FUSION dans l'instantané de `hotfix-profil-1213-transversal`, avec ce rapport (Q7ai) comme motif.

## Q7ak — PASSE FINALE DE LA POSE 2 sur la tête de FUSION de93525e50 : CONFORME

- **Présents et vérifiés** sur de93525e50 :
  - 89ef32f351 (`zwilling_q1_konzept_an` en service_role seul) et 20261213750000 ;
  - mes inverses 650300 et 696000 (prescriptions Q7ad) et l'inverse 696300 (garde S-KOMM-10) ;
  - 731400 @457ef23f5c (falsification fermée) et V394 9244e8294d (App.jsx : 22520 lignes ; 5 lignes déclarées dans `docs/tagesbericht/V394-APP-PATCH.md`, celles de Q7ah) ;
  - l'exception `behinderungKandidaten.js` inscrite dans `hotfix-profil-1213-transversal` avec le motif de Q7ai ;
  - mes 5 fichiers q7 identiques à l'octet (`_q7-migaudit`, q7b, q7c, Q7t-2, q7w).
- **Bancs** : tout le dossier q7, generalprobe n5, `reseau-n1-kanaele-konto-inaktiv`, `w4-reihenfolge-31-32`, `hotfix-profil-1213-transversal`, `schritt-steuerung-1204-aus`, vertretung, perf-timeouts, `waechter-tick-schnell`, `12-krank-ausfall`, les 6 bancs V394 et `modul-verhalten-f5b-app`.
  - **27 fichiers, 266/266 en UTC et 266/266 en Europe/Berlin.**
- **Verdict de sécurité de la pose 2 (de93525e50) : CONFORME. Aucun trou ouvert, aucune garde affaiblie, aucun inverse qui efface ou qui rend un corps infidèle.**
- Suite : la pose 3 (z1/pose3-1213 : nouvelle migration L7 pour `q2_frist_rejeu`, R214, puis E8 et A5), à auditer à réception du sha.

## Q7al — POSE 3 sur la tête de FUSION 1b1282759e (avance rapide depuis ff39579eb3) : CONFORME

- **ff39579eb3 (pose 2 figée)** : de93525e50 plus un banc. `zwilling_echtzeit_lesen` (730500) est identique à Q7q : `for select to authenticated`, broadcast, topic `zwilling`, `auth.uid()` non nul, aucune policy d'écriture, émetteur `{}` retiré aux clients. Confirmé à Z1.
- **L7 — 20261213760000_l7_frist_rejeu** : **conforme**.
  - 731200 est identique à l'octet à de93525e50 (posée avec la pose 2, non réécrite).
  - La migration neuve re-pose les deux fonctions de 731200 depuis leur **dernier corps** (éléments `#2` de HF3 compris ; Q7t-2 vert). SECURITY DEFINER, search_path vide, mêmes REVOKE et GRANT.
  - `vorschuss_2t` (clé neuve `zwilling:grenzen_l7_1213`) passe par la porte de lecture de MESURE (`zwilling_messung_kv`). Elle exige garde du Regler, Q2, messung AN et **Träger de chefin ou de lohn**.
  - Champs lus : `typ`, `status`, `createdAt`, `entschiedenAm`, `updatedAt`, `deletedAt`. **Jamais le montant ni la personne** : trois nombres en sortie, aucune donnée de paie individuelle.
  - L'inverse rend les corps de 731200 et n'efface rien.
- **A5 — 20261213775000_zwilling_stufe5** : **conforme**.
  - 2 tables neuves avec RLS, tout retiré aux clients (accès par RPC seulement), classées `system` dans `tabellen_klassen`.
  - Fonctions de lecture en service_role seul. `zwilling_stufe5_setzen` et `zwilling_autonomie_setzen` passent par `zwilling_regler_garde()`, Geschäftsführung seule (42501 sinon), clé `zwilling:stufe5_1213`.
  - **La paie est exclue de Stufe 5** : `modul <> 'lohn'`, `domaene <> 'geld'`, et les ancres lohn et Abwesenheit plafonnées à 1 ou 2.
  - `zwilling_autonomie_grenze` et `zwilling_autonomie_setzen` partent de leur dernier corps (Q7t-2 vert).
  - `ETAT-CIBLE` (107ff5e248) : clé `null` en prod et en staging (AUS).
- **Bancs d'horloge** (d07af83ca1, 1b1282759e) : horloge figée (`clock.install`, `setSystemTime`), jour de Berlin, horizon du monde daté (J+20 → J+7).
  - Dans parcours-076, une assertion reçoit l'**année de début** d'une semaine à cheval (« 28.12-03.01.27 ») : bornes exactes, **pas d'affaiblissement**.
  - 4c31f6b667 : un témoin de plus (integration-ue-spalte), plus strict.
- **q7c étendu** : `ZWEIGE` couvre 76xxxx et 77xxxx (jamais 72xxxx FIX ni 75xxxx t6), et les clés `zwilling:grenzen_l7_1213` et `zwilling:stufe5_1213` sont allumées. 760000 et 775000 sont donc exécutées sur les 18 comptes.
- **Bancs** sur 1b1282759e (+ q7c étendu) : dossier q7, generalprobe n5, n1-kanaele, w4-reihenfolge, vertretung, et tous les bancs modifiés ou liés à L7 et A5. **30 fichiers, 250/250 en UTC et en Berlin.**

## Q7am — delta Nachtrag-Modell (1b1282759e → e67134a2f5) : CONFORME côté sécurité ; une remarque de forme

- **Delta** : le merge dcda72b4dd (Nachtrag-Modell), fa0fbad628 (chaîne LAUF 4 + fichenIndex) et e67134a2f5 (mon q7c @b8b8332c4d).
  - **Client seul** : aucun fichier `supabase/`, ni lohn*, ni AbwesenheitenView, ni App.jsx, ni KATALOG. Aucun banc modifié hors de mon q7c.
  - Aucun appel serveur, stockage navigateur ou lecture de `droles` ajouté.
  - Tout est sous la clé `projekte:nachtrag_premium_1213` (`nachtragPremiumAn`, fiche `docs/schalter/projekte-nachtrag-premium-1213.md`). Clé coupée, les styles d'hier sont gardés (les `4px solid` et `paddingLeft: 8` sont déplacés tels quels dans la branche AUS).
- **Bancs** sur e67134a2f5 : q7c (mon fichier, 76/77xxxx), Q7t-2 et generalprobe n5, **32/32 en UTC et en Berlin**. Le catalogue serveur est inchangé depuis 1b1282759e (Q7al).
- **Remarque de forme** (pas de sécurité ; règle d'interface de Z1) : `tracker.css` ajoute **19 `1px`**. Ce sont des filets de bordure et le motif standard « lecteur d'écran seul » (`width:1px;height:1px;clip`). À trancher par Z1 : jetons de ligne (`var(--linie…)` en épaisseur), ou exception admise pour les filets et le motif sr-only.
- **Tranché par Z1 (14.12)** : la règle de la propriétaire est « pas de px sauf 1px ». Les 19 filets `1px` et le motif sr-only de `tracker.css` sont **conformes**, rien à changer. Delta Nachtrag-Modell : **CONFORME sans réserve**.

## Q7an — DOK 20261214100000_projekt_dokumentation (dok/projektdoku-1214 @7896557828, base 311fd3d800) : CONFORME sur le fond ; UN écart (ETAT-CIBLE)

- **Table** `projekt_dokumentation` : RLS, tout retiré à public, anon et authenticated, aucune policy : **RPC seulement**. Classe `betrieb` dans `tabellen_klassen`. Additif.
- **Fonctions** : toutes SECURITY DEFINER avec search_path vide.
  - Les aides (`_waechter`, `_an`, `_json`, `_pruefen`) sont retirées aux clients.
  - Les 3 RPC (`lesen`, `speichern`, `unterschreiben`) sont accordées à authenticated, toutes derrière `projekt_doku_pruefen` : `auth.uid()`, clé `projekte:dokumentation_1214`, `hat_recht('projekte.select')`. Pour écrire et signer, en plus : `schreiben.projekte`, `schreiben.nachtrag`, `schreiben.plan` ou `baustellen.write`. Il n'y a pas de RPC « erzeugen » à part : la première `speichern` crée.
- **Sonde 18 comptes** (q7Welt, clé AN) :
  - lire et enregistrer : master, chefin, teamleiter, einsatzleiter, statistiker, projektmanager ;
  - lire seulement : lohn, lnb, qm ;
  - **42501 pour les 9 autres**, dont ma1, ma2 et le compte sans profil ;
  - accès direct à la table : 42501 pour tous.
- **Figé après signature, sans contournement** (déclencheur `projekt_doku_waechter`, BEFORE UPDATE OR DELETE). Sonde : une fois signé, la RPC refuse la réécriture (55006). Même le **superutilisateur** reçoit :
  - `UPDATE inhalt` → 55006 ;
  - `UPDATE unterschriften = '[]'` → 55006 ;
  - `UPDATE zustand = 'gespeichert'` → 55006 ;
  - `DELETE` → 42501.
  - Les signatures ne font que s'ajouter (préfixe inchangé). Une version `unterschrieben` ne peut que passer à `ersetzt`, et une version `ersetzt` est immuable.
  - Une correction crée une **nouvelle fassung** (`vorgaenger`) et l'ancienne reste.
- **Une seule version vivante** par (projet, Baustelle, KW) : index unique partiel `where zustand <> 'ersetzt'`, plus un verrou `pg_advisory_xact_lock` et le CAS `p_id` (PT409). C'est la Baustelle, pas le Los, qui fait la clé, selon la fiche.
- **Signatures jamais fabriquées par le serveur** : l'image PNG (data-URL contrôlée, 200 à 400000 caractères), le nom et la fonction viennent du client. Le serveur n'ajoute que l'heure et `von = auth.uid()`. Une zone ne se signe qu'une fois (PT409).
- **Paie** : aucune table ni clé de paie lue. Le compte lohn ne fait que lire des documentations de projet.
- **Inverse** : il ne fait que retirer les 3 RPC à authenticated. Aucune table, ligne, signature, garde ni classe n'est effacée.
- **Bancs** (7896557828) : `projektdoku-1214-pglite`, vertretung et generalprobe n5, 44/44 en UTC et en Berlin.
- **ÉCART** : `t12-etat-cible-pglite` est **rouge** (« ETAT-CIBLE.json couvre exactement chaque garde lue par une migration ») : il manque `read_from|projekte:dokumentation_1214`.
  - **Prescription** (titulaire DOK) : ajouter l'entrée à `docs/schalter/ETAT-CIBLE.json` sur le modèle de 107ff5e248 (`prod: null`, `staging: null`, `valeur_ein: "an"`, fiche `docs/schalter/projekte-dokumentation-1214.md`, migration 20261214100000). Puis rejouer T12 en UTC et en Berlin.
- **Durcissement facultatif** (pas un écart) : un `TRUNCATE` par service_role contournerait le déclencheur par ligne. Un déclencheur `before truncate … for each statement` qui lève fermerait aussi cette porte de serveur.

## Q7ao — FUSION 1c91c885fe : 20261214110000_stufe5_cle_une_fois — migration CONFORME ; UN écart de banc (generalprobe)

- **① `zwilling_stufe5_tx()`** : SECURITY DEFINER, search_path vide. Retirée à public, anon et authenticated, exécutable par service_role seul. C'est le motif de `zwilling_regler_tx` (620100) **ligne pour ligne**, sans le compteur de lectures : le tampon est statement_timestamp plus les écritures d'app_config de la transaction. Elle appelle `zwilling_stufe5_an()` inchangée et ne lit rien d'autre.
- **② `zwilling_autonomie_grenze`** : `diff` contre le **dernier** corps (775000, lignes 165 à 178) : **une seule ligne** change (`stufe5_an()` devient `stufe5_tx()`). Mêmes REVOKE et GRANT (service_role). Le CASE donne toujours 1 pour lohn et 2 pour les règles de paie et d'absence **avant** l'appel au cache.
- **Inverse** : `diff` contre 775000 : **identique à l'octet**, puis `drop function if exists` de ①, qui est neuve. Aucune donnée ni table touchée.
- **Clé coupée** : même réponse (le cache renvoie ce que donne `stufe5_an()`). Aucune clé interdite. Paie : seul le littéral `'lohn'` déjà présent dans 775000.
- **Cache forgé** (remarque, pas un écart) : n'importe quel rôle peut poser le GUC `josan.zwilling_stufe5`, mais seulement **dans la même instruction**. Ce n'est pas faisable par PostgREST, où une RPC est une instruction et où `set_config` n'est pas exposée. Et même ainsi :
  - le seul appelant client, `zwilling_autonomie_setzen`, n'utilise la grenze que pour refuser `p_stufe > grenze` avec `p_stufe ≤ 4` : un « t » forgé (5 au lieu de 4) ne permet rien de plus ;
  - le niveau 5 passe toujours par `stufe5_an()` non mise en cache.
  - Même exposition que 620100.
- **Bancs sur 1c91c885fe** (UTC et Berlin) : stufe5-1213, n1 eine-hand-einmal, T12, m02 (reconstruction et relevé), vertretung, q7t et w4 sont verts.
- **ÉCART : `pose-generalprobe-pglite` est rouge dans les deux fuseaux, la suite ne se construit pas.** Le monde A (la prod d'avant le 13.12) écarte `NEU` = les fichiers `20261213*` non posés, mais rejoue `20261214110000`. Celui-ci appelle `zwilling_stufe5_schwelle` de 775000, qui est absente, d'où l'erreur `function public.zwilling_stufe5_schwelle(text) does not exist`.
  - DOK 100000 passait parce qu'il ne dépend de rien du 13.12.
  - **Prescription (FUSION)**, essayée en local et **11/11 verts en UTC et en Berlin** :
    - `NEU = alle.filter((f) => (f.startsWith("20261213") || f.startsWith("20261214")) && !SCHON…)` ;
    - même chose pour `NEU_B`.
  - Le pas d'inverse (b) contrôle alors aussi 110000 et son inverse.
- **q7c** : `ZWEIGE` reste limité au 13.12, c'est voulu. Les poses du 14.12 sont couvertes par q7t (dernier corps) et par la generalprobe une fois corrigée.

## Q7ap — DOKFIX z1/dok-fix-1214 @512d848162 (base f9bebd570f) : les 3 corrections CONFORMES ; ⑦ n'est PAS affaibli ; un écart m02 (déjà là, je l'avais manqué au Q7an)

- **(1) ETAT-CIBLE** : l'entrée `read_from|projekte:dokumentation_1214` (prod et staging null, valeur_ein `an`, fiche et migration justes) suit le modèle de 107ff5e248. **T12 est vert** en UTC et en Berlin.
- **(2) Garde BEFORE TRUNCATE** :
  - `projekt_doku_kein_truncate()` : plpgsql SECURITY DEFINER, search_path vide, lève 42501, retirée à public, anon et authenticated ;
  - trigger `before truncate … for each statement` ;
  - le banc ④ vérifie TRUNCATE → 42501 et les lignes gardées ; le banc ⑦ vérifie que le type de trigger porte TRUNCATE (32) et BEFORE (2) ;
  - un `TRUNCATE … CASCADE` venu d'une table voisine déclenche aussi la garde.
  - **Inverse** : il retire le trigger puis la fonction, rien d'autre (les lignes restent, ⑧). Au re-aller la garde revient (⑧).
  - La migration est **corrigée en place**. C'est admissible **seulement parce que 20261214100000 n'est posée nulle part** (le commit le dit, je ne peux pas le vérifier sans accès). Si elle avait été posée, il faudrait un fichier neuf.
- **(3) Assertion ⑦ : pas un affaiblissement.**
  - L'ancienne règle « aucun "truncate" » devient deux choses :
    - « aucun "truncate table" » sur le texte brut ;
    - « aucun "truncate" » une fois retirés les commentaires `--`, `before truncate`, le nom de la garde et `(truncate verboten)`.
  - Toute instruction TRUNCATE réelle (`truncate x`, `truncate only x`, `truncate table x`) reste attrapée. Les seuls morceaux enlevés sont des formes qui ne peuvent pas être une instruction TRUNCATE. L'obfuscation (`execute 'trunc'||'ate'`) passait déjà avant.
  - En plus, la garde est vérifiée **par comportement** (42501, lignes intactes, trigger présent, type et moment), ce qui est plus fort qu'avant.
  - Petit trou théorique : `--` à l'intérieur d'une chaîne cacherait le reste de la ligne. Le durcissement facultatif serait de ne retirer que les commentaires en début de ligne (`/^\s*--[^\n]*/gm`).
- **Durées « Std. »** : `stundenText` de `tagesbericht/logic.js` (formateur d'affichage, pas de paie), seulement sur l'écran et le PDF DOK, derrière la clé. Ni App.jsx, ni lohn, ni clé interdite touchés.
- **Bancs sur 512d848162** (UTC et Berlin) : DOK pglite, plan, schirm, T12, generalprobe, vertretung, q7t et m02-relevé sont verts.
- **ÉCART (présent dès la base f9bebd570f, donc aussi au Q7an où je n'avais pas lancé m02)** : `m02-manifest-rekonstruktion` est **rouge** avec 55 écarts non rangés, tous de `projekt_dokumentation` / `projekt_doku_*` :
  - 11 constraint, 19 spalte, 1 tabelle, 3 index, 2 trigger, 8 funktion, 8 koerper, 3 recht.
  - **Prescription** : ranger ces 55 entrées sous `"20261214100000"` dans `supabase/baseline/manifest-abweichungen.json`, comme FUSION l'a fait pour 110000 (1c91c885fe). Puis rejouer m02 en UTC et en Berlin. À la fusion avec FUSION, garder les deux clés 20261214100000 et 20261214110000.
