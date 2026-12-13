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

Migration additive `supabase/migrations/20261213200000_q7_sicherheit.sql`. Inverse : `supabase/rollback/20261213200000_q7_sicherheit_inverse.sql`, qui n'efface aucune donnée. Preuve : banc `q7-korrekturen-pglite` (9 tests).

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

### T2 — N'importe quel compte du bureau pouvait émettre une Krankmeldung (sévérité moyenne, santé)

- **Cause.** `zwilling_ereignis_melden('krankmeldung', …)` n'exigeait que d'être du bureau (audit app-C-1213). Statistiker, projektmanager, kraftstoff, fuhrpark, material, lnb ou qm pouvaient donc pousser une alerte rouge, avec un titre libre (un nom, un motif médical), à la paie, à l'Einsatzleitung, à LN, à la Fahrgemeinschaft et à l'Unterkunft.
- **Correction.** Il faut désormais `schreiben.abwesenheit` ou `sonder.antrag_krank` (les droits qui écrivent une Krankmeldung aujourd'hui). Sinon : 42501 « Keine Berechtigung — eine Krankmeldung melden nur Profile, die Abwesenheiten erfassen ». Le reste du corps est inchangé, mot pour mot.
- **Prouvé.**
  - Les 8 profils porteurs émettent : master, chefin, teamleiter, einsatzleiter, unterkunft, fahrgemeinschaft, lohn, verwaltung.
  - Les 7 autres reçoivent 42501. MA et 0P restent refusés.
  - `arbeitsunfall` et `ln_abgelehnt` ne changent pas : tout le monde peut déclarer un accident, comme `arbeitsunfall_melden`. Aujourd'hui, le client n'émet que `ln_abgelehnt`.

### L'inverse

Il remet l'ancien corps de `zwilling_ereignis_melden` et retire la policy des seules tables notées. Les lignes de `q7_sperre_nachzug` et les données restent. Sur cet état d'avant, le banc montre les deux trous revenus (statistiker réémet une Krankmeldung, le compte désactivé relit ses lignes) : la preuve que les bancs mordent.

## 6. Ce qui reste, et pourquoi (non corrigé : décision ou hors de Q7)

1. **Destinataires de la Krankmeldung** : lnb reçoit l'alerte sans droit santé. Cette liste est une décision de la propriétaire (audit app-C) ; je n'y ai pas touché.
2. **Catalogues lisibles par un compte sans profil** (les 18 tables du § 3) : plusieurs se ferment sous la porte c15 `e22_14`, qui est AUS dans le dépôt. Je n'ai rien allumé. En prod, la porte `e42_40` armée refuse de toute façon ces comptes en REST.
3. **Lecture KV ouverte** : `app_state_lesbar` laisse lire au Mitarbeiter et au compte sans profil les clés générales (`state:ln`, `state:dokumente`, `state:ist`, `state:msgs`…). C'est le défaut écrit (« sonst offen »). Leur fermeture passe par des interrupteurs existants (`app_state_ma_schalter.lesen_scharf`, portes c15 `e16`…), à décider par A et la propriétaire. Pour 0P, la porte `e42_40` la ferme en prod (prouvé au § 3).
4. **`zwilling_fakten_melden`** : tout compte du bureau peut publier un fait avec un titulaire de son choix. Les faits de paie ou de santé restent visibles des seuls titulaires (lecture prouvée gardée), mais un tiers peut en créer. C'est à cadrer avec le catalogue (Q4 à Q6).
5. **Rouge préexistant, hors de Q7**, trouvé en relançant les bancs voisins : 14 tables Zwilling du 13.12 (`zwilling_anker`, `zwilling_fakten`, `zwilling_katalog`…) naissent **sans classe** dans `tabellen_klassen` (règle T38/R16). Rouges sur la tête de fusion b21fb12bc4 **sans** mes commits :
   - `t38r16-klassen-in-der-migration-pglite` ③ ;
   - `feld-merge-klassen-104000-pglite` ① ② ③ ;
   - `aus-06-08-anciens-constats` AUS-08, deux tests : le Werksreset tombe en 23514.

   À corriger par la tranche qui porte ces bancs ou par le lot Zwilling : une ligne de classe par table, dans une migration additive.
6. Comptes réels de prod : non vérifiés, et ils ne doivent pas l'être d'ici (aucun accès). Le manifeste de prod a été lu dans le dépôt seulement.

## 7. Bancs et compteurs

Bancs Q7 (`src/__tests__/q7-securite-1213/`), commande imposée, exclusions navigateur :

| banc | tests | UTC | Europe/Berlin |
|---|---|---|---|
| `q7-inventar-pglite` | 6 | 6 verts | 6 verts |
| `q7-tabellen-matrix-pglite` | 11 | 11 verts | 11 verts |
| `q7-rpc-pglite` | 4 | 4 verts | 4 verts |
| `q7-korrekturen-pglite` | 9 | 9 verts | 9 verts |
| **total** | **30** | **30/30** | **30/30** |

Bancs voisins relancés : les 97 qui citent `zwilling_ereignis_melden`, `konto_gueltig`, `e42_40`, `tabellen_klassen` ou la dernière migration, plus les 42 qui balaient les migrations ou les inverses. **139 fichiers, 1739 tests**, dans les deux fuseaux :

| fuseau | fichiers verts | fichiers rouges | tests verts | tests rouges |
|---|---|---|---|---|
| UTC | 136 | 3 | 1733 | 6 |
| Europe/Berlin | 136 | 3 | 1733 | 6 |

Les 6 rouges sont **préexistants** (point 6.5) : rouges à l'identique sur la tête de fusion b21fb12bc4 sans mes commits, et sans lien avec Q7. Deux rouges que ma migration avait d'abord provoqués sont corrigés :
- la classe manquante de `q7_sperre_nachzug`, ajoutée à la migration (règle T38/R16) ;
- le registre des migrations du banc `tagesbericht/vertretung`, où 20261213200000 est ajoutée comme les migrations Zwilling l'ont été.

## 8. Fichiers et commits

- `supabase/migrations/20261213200000_q7_sicherheit.sql` : T1 (lignes 31-79 : `q7_sperre_nachzug`, sa classe, `konto_gueltig_sperre_nachziehen`, l appel) ; T2 (ligne 82 et suivantes, la garde lignes 90-93).
- `supabase/rollback/20261213200000_q7_sicherheit_inverse.sql`
- `src/__tests__/q7-securite-1213/` : `_q7.js`, `_q7-fuellen.js`, `_q7-sonde.js`, `_q7-rpc.js` et les 4 bancs.
- `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js:196` : une migration ajoutée au registre.
- Commits sur `z1/rouge-t6-1213` : voir `git log` (préfixe « Q7 »).

Aucun fichier de paie, aucun App.jsx, aucune clé, aucun écran touchés.
