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
