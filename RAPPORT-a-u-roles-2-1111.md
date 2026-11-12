# RAPPORT — A.u-roles — a/u-roles-2-1111 (remplace a/u-roles-1111 @dca57502d0, jamais fondue)

Base : origin/claude/coord-trains-27-28-pamhni @ 2a8b95bc09 (candidate du train 30).
Lignes (avant = après, aucun des trois fichiers touché) : App.jsx 22520 · styles.js 21440 · roles.js 1901.

## 1. R6 — rechte/rollen-inventar-wache.test.js:44

- Rejoué sur la base : `npx vitest run src/__tests__/rechte/rollen-inventar-wache.test.js` → 12 verts, 1 rouge :
  `src/modules/koordination/logic.js:1575 r !== "qm"` (NEUE Stelle).
- Cause : commit 9056cb1ef (10.11, « mod-koordination 10 », déjà dans le train) a écrit un 2ᵉ `r !== "qm"`
  dans `berichtAnlageNachgereichtNotifs`. L'inventaire ne connaît que le 1ᵉʳ (`…#r !== "qm"#1`, l.1547,
  einordnung `empfaenger`, « Bericht-Glocke ohne QM »). Ce n'est NI roles.js NI l'inventaire qui est en
  retard : c'est un nom de rôle neuf dans le code du module koordination.
- Bon côté de la correction : le module (M1.r31). On n'ajoute pas de ligne à la liste datée pour une
  redite (ce serait monter la borne du banc).
- `origin/a/rev-koordination-1111` @ 70719f19d1 : **CORRIGE R6**. Son dernier commit (« rev-koordination 7 »)
  remplace la l.1575 par les destinataires de `berichtGemeldetNotifs` (aucun rôle nommé). Preuve, jouée ici
  avec les deux fichiers de cette tête (logic.js, hooks.js) posés sur la base puis retirés :
  - rollen-inventar-wache : 13/13 verts ;
  - d3-ein-einziger-bericht-leser + mod-koordination-1111-10-anhang-glocke-ohne-qm : 41/41 verts
    (mêmes destinataires qu'avant, QM toujours sans cloche).
  Elle ne cause ni n'aggrave R6. Pas de FAUTE à envoyer à M1.r31.
- `git merge-tree --write-tree origin/coord/train-ecrans-5 origin/a/rev-koordination-1111` : propre
  (arbre 07532ed984, 0 conflit) ; la branche est à 24 devant / 3 derrière le train.
- Ce qu'il faut pour verdir le train : fondre a/rev-koordination-1111 @ 70719f19d1 (wagon de M1.r31).
  Rien à écrire dans roles.js, rien dans scripts/rechte/rollen-inventar-bestand.json.

## 2. Lot J — antraege.vorschuss_betrag_sehen / material.miete_geld

Lu : origin/a/lot-j-geld-sicht-1111 @ 9287a29b8c (RAPPORT, geldSicht.js, migrations 109000/109100, diff client).
- Le lot J ne touche PAS roles.js et n'en attend aucune ligne : les deux droits sont lus par
  `rechtOderStandard(<droit>, drole, <liste>)` ; les listes de repli vivent hors de roles.js
  (`MIETE_GELD_ROLLEN` dans material/miete.js, `VORSCHUSS_BETRAG_STANDARD` dans lib/geldSicht.js) ;
  geldSicht.js n'importe de roles.js que `DISPO_ALLOW` et `siehtLohnJePerson`, qui existent.
- Manque constaté HORS de mon fichier (→ A.q-dette / A.chef-lib, propriétaires de src/lib) :
  1. `src/lib/rechteKatalog.js` (SONDERRECHTE) ne porte ni `material.miete_geld` ni
     `antraege.vorschuss_betrag_sehen` : l'écran des droits ne peut pas les régler (le modèle
     `antraege.vorschuss_entscheiden` n'y est pas non plus : dette déjà existante, pas une régression).
  2. `src/lib/rechteModulKarte.js` KOPPLUNG_NIE_LISTE : deux droits d'argent, à ranger avec
     `lohn.betraege_lesen` / `antraege.vorschuss_entscheiden` (jamais donnés par un menu). À trancher
     par le propriétaire du fichier ; ajout pur, ne retire rien.
- Lignes roles.js de A.q-dette : aucune reçue (boîte vide à 04:55Z). Dès réception : écrites SUR une ligne
  existante (1901 inchangé), banc rouge→vert dans src/__tests__/u-roles-1111/.

## 3. Fautes ouvertes dont la correction est dans roles.js

Relu : les 100 rapports docs/PARCOURS-1111/NNN.md (origin/a/parcours-NNN-1111), RAPPORT-a-rev-lib-1111.md @1af4f418fd,
src/__tests__/rev-rechte-1111/HORS-PERIMETRE.md @ca7709ef22. Boîte bus : vide.

- **P040-05 — CORRIGÉE** (commit 8e112f7439). roles.js l.903, remplacée une pour une :
  avant `"Kein Profil hinterlegt — bitte bei der Disposition melden."`,
  après `"Kein Profil hinterlegt — bitte bei Administrator oder Geschäftsführung melden."`.
  Un texte ; aucun droit, aucune vue ne change. Banc src/__tests__/u-roles-1111/p040-05-kein-profil-text.test.js :
  2 failed | 3 passed avant, 5 passed après. Les 21 bancs qui lisent KEIN_PROFIL : 290 passed.
- Aucune autre faute ouverte ne se corrige dans roles.js. Celles qui CITENT roles.js sont des décisions du
  propriétaire, laissées telles quelles (aucun droit retiré ni donné sans lui) :
  - P029/P030 : `stammGruppeDarf` (roles.js:966) laisse l'Einsatzleitung écrire Parameter/Mitarbeiter alors que
    la l.279 dit « LECTURE ». Fermer = retirer un droit que le serveur accorde → décision + interrupteur + migration.
  - P015 question 1 : le Teamleiter décide-t-il Gespräche / « sonstige » (S30 du 06.09 contre l'ordre du 24.10).
  - P074 : le QM envoie la Tages-Nachricht Material (`nachrichten` = tous les profils, roles.js:1556) ; conforme à la matrice.
- Hors de mon fichier, signalé : FAUTE U-ROLES-L1 → A.chef-lib (bus 20261111T035326Z-A_u-roles-A_chef-lib-hlji) :
  rechteKatalog.js sans les deux droits du lot J ; sondes scripts/v10/oeil/r07-*.mjs et r11-mitarbeiter-prealable.mjs
  qui recopient l'ancien KEIN_PROFIL_TEXT.

## 4. Les trois fautes « droit » (ordre du chef, 03:57Z) — derrière interrupteur AUS

- **(a) P029/P030 `stammGruppeDarf` — LIVRÉE AUS.** roles.js l.966 remplacée une pour une (numstat 1/1) : interrupteur
  `read_from["stammdaten.schreiben_ohne_plan"] = "ein"` ; AUS = hier, profil par profil ; EIN = `plan` seul n'ouvre plus
  `stamm` / `mitarbeiter` (une seule ligne touchée par les droits standard : l'Einsatzleitung). Raison : roles.js l.279,
  mot de le propriétaire « doit pouvoir VOIR les stammdaten » — LECTURE. Aucun nom de rôle ajouté (rollen-inventar-wache : seule
  ligne rouge = R6). Fiche docs/schalter/stammdaten-schreiben-ohne-plan.md.
  Banc u-roles-1111/stamm-schreiben-ohne-plan-schalter.test.js : 6 failed avant, 6 passed après.
  RESTE hors de mon fichier : ① le câblage `setRollenSchalter(readFromKarte)` (roles.js ne peut pas importer
  backendFlag : cycle backendFlag → storage → verlauf → roles) ; ② la migration serveur (plage A, non écrite, numéro à
  demander) — sans elle EIN ne ferme que l'écran.
- **(b) P015 question 1 — TRANCHÉE par la décision n° 6** (« l'ordre du 24.10 prime ») : le Teamleiter ne décide pas
  Gespräche / « sonstige ». roles.js dit déjà cela (abwesenheit sans teamleiter, l.1543) et la porte refuse déjà ;
  la correction est P015-F1 : antraege/logic.js:949 et App.jsx:13167 / 13409 (cacher un bouton qui échoue). Rien dans roles.js.
- **(c) P074 Tages-Nachricht Material du QM** : le seul levier de roles.js serait d'ôter le QM du domaine `nachrichten`,
  ce qui le ferait taire partout (chat, Abteilungs-Postfach) — bien au-delà de la faute. La correction est celle du
  parcours : garde `kannMaterial` sur `MatTeamMsg`, App.jsx:15361 (A.u-app1), derrière interrupteur. Rien dans roles.js.
- Rouge étranger vu en passant, identique sur la base 2a8b95bc09 : src/__tests__/v10.be-recettes-310.test.js
  (« point 5 · master-4 », 1 failed | 44 passed) — pas roles.js.

## Banc de garde R6

src/__tests__/u-roles-1111/r6-koordination-ein-rollenname-je-entscheid.test.js : 1 failed | 2 passed sur la base
(voulu : deux `r !== "qm"`), 3 passed avec logic.js de 70719f19d1. Il reste ROUGE sur cette branche tant que
a/rev-koordination-1111 n'est pas fondue : fondre rev-koordination AVANT ou AVEC ce wagon.

## Bancs joués (codes nus)

- rechte/rollen-inventar-wache sur la base : 1 failed | 12 passed ; avec koordination de 70719f19d1 : 13 passed
- d3-ein-einziger-bericht-leser + mod-koordination-1111-10 avec 70719f19d1 : 41 passed
- u-roles-1111/ (2 fichiers) sur la tête : 1 failed | 7 passed (le rouge = garde R6, voulu)
- stamm-schreiben-ohne-plan-schalter : 6 failed avant, 6 passed après
- 50 bancs (stammGruppeDarf, lecteurs du source roles.js, rechte/) : 2 failed | 653 passed — R6 et v10.be-recettes-310, tous deux rouges sur la base
- 21 bancs KEIN_PROFIL + p040-05 : 290 passed ; eslint src/lib/roles.js src/__tests__/u-roles-1111 : 0

## Lignes

App.jsx 22520 · styles.js 21440 · roles.js 1901 — avant et après chaque commit (roles.js numstat 1/1 pour l.903, 1/1 pour l.966).

## 5. Suite du 11.11 (après relance de la fenêtre, 08:34Z)

- **Câblage U-ROLES-D1 — FAIT** (commit 9a4b6791fc, autorisé par A.chef-uniques). src/data/backendFlag.js l.20 remplacée
  1/1 (374 = 374) : `import { setRollenSchalter } from "../lib/roles.js"; setRollenSchalter(readFromKarte);`.
  Banc u-roles-1111/stamm-schalter-verdrahtung.test.js : 2 failed | 2 passed sans la ligne, 4 passed avec (à travers le
  vrai backendFlag : carte absente / « an » / « aus » = rien ne change ; « ein » = seules `einsatzleiter|stamm` et
  `einsatzleiter|mitarbeiter` passent à false ; valeur retirée = retour). 40 bancs qui lisent backendFlag : 650 passed.
  `npm run build` : 0. eslint : 0. Pas de cycle neuf (roles.js n'importe pas backendFlag).
  ATTENTION FUSION : le lot C (c623f49951, « lot G 1 ») touche backendFlag.js l.18 et l.262 ; ma l.20 ne s'y heurte pas
  (merge-tree d'essai : aucun conflit dans ce fichier).
- **F22b** (bus, A.q-f22b) : banc agenten-szenario-s31 l.29, import `DARF_RECHTE_AENDERN` jamais lu, retiré
  (93cd77da8b ; eslint 0 ; 17 passed). RESTE : src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js l.6
  (`/* global process */` → commentaire ordinaire) — À NE FAIRE QU'APRÈS la fonte de a/q-f22b-1111.
- **P015-F1** : src/modules/antraege/logic.js:949 est DÉJÀ corrigée sur 2a8b95bc09 (commit d3bc660756). Pas de FAUTE
  à M1.c-antraege. Restent App.jsx:13167 et 13409 (A.u-prep1, donné par le chef).
- **P074** : App.jsx:15361, garde `kannMaterial` derrière interrupteur AUS — donné par le chef à A.u-prep2. Rien dans roles.js.
- **PATCH 01 d'A.q-dette** (src/lib/rechteKatalog.js l.160 et l.176, fiches origin/a/q-dette-1111:PATCHS-ROLES/) :
  PAS attribué à moi (fichier d'A.chef-lib, tranché par A.chef-uniques). Train 32, jamais avant le lot J.
  A.q-dette confirme : roles.js 0 ligne pour le lot J. Ma FAUTE U-ROLES-L1 dit la même chose ; la sienne fait foi.
- **Rouge étranger** v10.be-recettes-310 « point 5 · master-4 » : INFO à A.chef-qualite
  (bus 20261111T083438Z-A_u-roles-A_chef-qualite-wxkn).

## 6. Migration serveur de l'interrupteur — ÉBAUCHE, NON ÉCRITE dans supabase/, NON JOUÉE

Numéro : demandé à A par A.chef-uniques (plage A 20261111400000–409999) ; ne rien écrire avant sa réponse.
But : quand `read_from["stammdaten.schreiben_ohne_plan"] = "ein"`, le serveur ne laisse plus le domaine `plan` SEUL
écrire les groupes `stamm` / `mitarbeiter` de `app:stammdaten`. AUS = aujourd'hui. Aucun DROP, aucun DELETE, aucune
ligne de `app_state_feldgruppe` modifiée (la table garde `plan` dans `bereiche` : c'est le juge qui l'ignore sous EIN).

```sql
-- ① le lecteur de l'interrupteur (modèle : public.schreib_zeile_an, 20261031161100)
create or replace function public.stammdaten_ohne_plan_an()
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((select c.value ->> 'stammdaten.schreiben_ohne_plan' = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.stammdaten_ohne_plan_an() from public, anon;
grant execute on function public.stammdaten_ohne_plan_an() to authenticated;

-- ② les domaines qui comptent pour un groupe : ceux de la table, moins `plan` sous EIN pour les deux groupes
create or replace function public.stammdaten_gruppe_bereiche(p_grundschluessel text, p_gruppe text)
returns text[] language sql stable security definer set search_path = public, pg_temp as $$
  select case when p_grundschluessel = 'app:stammdaten' and p_gruppe in ('stamm', 'mitarbeiter')
                   and public.stammdaten_ohne_plan_an()
              then array_remove(g.bereiche, 'plan') else g.bereiche end
    from public.app_state_feldgruppe g
   where g.grundschluessel = p_grundschluessel and g.gruppe = p_gruppe;
$$;
```
③ RESTE À FAIRE PAR LA RELÈVE avant d'écrire le fichier : trouver le JUGE qui lit `g.bereiche` aujourd'hui (pistes :
20261028020000_r32_feldprojektion_qualis.sql, 20261029181000_r35_email_nur_verwaltung.sql,
20261031146100_k1_baustellen_adresse_recht.sql — `grep -n "g\.bereiche" supabase/migrations/*.sql`, prendre la DERNIÈRE
définition) et le redéfinir dans la migration NEUVE (create or replace, corps repris mot pour mot, seule la lecture de
`g.bereiche` passe par `stammdaten_gruppe_bereiche`). Banc PGlite à écrire : AUS = mêmes refus/accords qu'avant pour
les 15 profils × 5 groupes ; EIN = seule l'Einsatzleitung perd `stamm` / `mitarbeiter` ; retour = valeur retirée.
Manifeste `ausstehend` à compléter. Staging d'abord ; pose et bascule = gestes de A.

## 7. Relève (11.11, ~09:00Z) — wagon u-roles n°3

- **F22b** (bus …x866) : `src/lib/__tests__/schreibrechte.test.js` l.10 remplacée 1/1 (import mort BETRIEBSREGELN_ROLLEN retiré).
  Banc u-roles-1111/f22b-schreibrechte-ohne-totes-import : 2 failed avant → 2 passed après ; schreibrechte 15 passed ; eslint 0.
  `w3-fichen-lesen-nur-mit-recht.test.js:66-67` teste lib/lohnsaetze.js (part C) → FAUTE à A.l-revue-c (bus …3kme). Message accusé.
- **Migration 20261111400200_stammdaten_schreiben_ohne_plan.sql** (écrite, NON posée) : ① `app_state_stammdaten_ohne_plan_an()` ;
  ② `app_state_feld_halt` = corps de 20261029181000 mot pour mot, seule la lecture de `g.bereiche` saute `plan` pour
  app:stammdaten / stamm|mitarbeiter sous EIN. Ni DROP ni DELETE, aucune ligne de table. Banc u-roles-1111/stamm-ohne-plan-server-pglite :
  suite rouge sans le fichier (beforeAll : « die Migration liegt im Verzeichnis »), 3 passed avec (AUS fehlt/aus/an = 20261029181000
  pour 16 rôles × toutes les clés ; EIN = serveur et client perdent les mêmes 2 paires : einsatzleiter|stamm, einsatzleiter|mitarbeiter ;
  valeur retirée = retour).
  Manifeste : `supabase/baseline/manifest-abweichungen.json` → `ausstehend["20261111400200"]` (3 ids) — tranché par analogie avec les
  lots A/B/F qui portent leur entrée (l'assembleur fait l'union) ; sans elle w2/m02-manifest-rekonstruktion est rouge (3 écarts) ; avec : 2 passed.
  Voisins PGlite : r35-feld-konjunktion, k1-uka/uka-adresse-recht, lauf4/wache-sonden-t26 : verts.
  Fiche mise à jour : **l'interrupteur ne se bascule pas avant la pose de 400200** (staging puis prod, geste de A).
- **Garde R6 ③** : a/rev-koordination-1111 a avancé (8a29e86ef « rev-koordination 8 », tête d3e00dd524) : par défaut la cloche
  d'annexe suit `berichte_lesen` comme en prod ; l'alignement sur la cloche du rapport (qui retire une cloche au QM) passe derrière
  l'interrupteur `koordination:anhang_glocke_wie_bericht` (§5). Ma garde ③ supposait l'alignement par défaut : elle passe maintenant
  `opt.wieBericht = true`. Aucune borne montée. Avec 70719f19d1 ET avec d3e00dd524 fusionnées (worktree jetable) : garde + inventaire 16 passed.

## Bancs joués (relève, codes nus)

- u-roles-1111/ (6 fichiers) sur la tête seule : 1 failed | 22 passed (le rouge = garde R6 ①, voulu sans rev-koordination)
- worktree tête + origin/a/rev-koordination-1111 (d3e00dd524) : u-roles-1111/ + rechte/ + schreibrechte + d3-ein-einziger-bericht-leser :
  après correction ③, 0 failed (avant : 1 failed | 233 passed, le ③) ; garde + inventaire : 16 passed (idem avec 70719f19d1)
- stamm-ohne-plan-server-pglite : suite rouge sans migration → 3 passed
- m02-manifest-rekonstruktion : 1 failed sans entrée ausstehend → 2 passed ; r35-feld-konjunktion + uka-adresse-recht + wache-sonden-t26 : verts
- eslint (roles.js, backendFlag.js, u-roles-1111, schreibrechte.test.js) : 0 ; `npm run build` : 0

## POINT D'ARRÊT (11.11, relève)

Branche a/u-roles-2-1111, tête : voir `git log` (wagon n°3 rendu au chef et à A). Lignes : App.jsx 22520 · styles.js 21440 · roles.js 1901.
Co-Authored-By depuis e729950dc0 : 0. merge-tree propre sur origin/coord/train-ecrans-5 et sur origin/a/rev-koordination-1111.
FONDRE AVEC a/rev-koordination-1111 (70719f19d1 ou sa tête : la garde est verte avec les deux).
NE PAS basculer `stammdaten.schreiben_ohne_plan` avant la pose de 20261111400200 (A).
EN ATTENTE : ① F22b w4-rechte-listen-gleich-katalog l.6, après la fonte de a/q-f22b-1111 ; ② merge de origin/coord/train-ecrans-5
à l'INFO « TRAIN 30 en prod » (jamais rebase) + trois wc -l ; ③ hors de mon fichier : w3-fichen (A.l-revue-c), rechteKatalog.js
PATCH 01 (A.chef-lib, train 32), App.jsx:13167/13409 (A.u-prep1), App.jsx:15361 (A.u-prep2).

<details><summary>Point d'arrêt précédent (08:45Z)</summary>

## POINT D'ARRÊT (11.11, 08:45Z — relève : une session neuve reprend ici)

Branche a/u-roles-2-1111 (a/u-roles-1111 @dca57502d0 abandonnée). Lignes : App.jsx 22520 · styles.js 21440 ·
roles.js 1901 · backendFlag.js 374. Aucun commit avec Co-Authored-By / nom de modèle.
FAIT ET POUSSÉ : P040-05 (roles.js l.903) · garde R6 · interrupteur stammdaten.schreiben_ohne_plan (roles.js l.966,
fiche, banc) · câblage backendFlag.js l.20 (banc) · F22b s31.
ROUGE VOULU sur la branche : u-roles-1111/r6-koordination-ein-rollenname-je-entscheid (1 failed) tant que
a/rev-koordination-1111 @70719f19d1 n'est pas fondue → fondre AVEC elle.
NON TRAITÉ / EN ATTENTE :
1. migration serveur de l'interrupteur (§6) : attend le numéro de A ; sans elle EIN ne ferme que l'écran ;
2. F22b : w4-rechte-listen-gleich-katalog l.6, après la fonte de a/q-f22b-1111 ;
3. merge de origin/coord/train-ecrans-5 après le deploy du train 30 (jamais rebase), puis re-vérifier les wc -l ;
4. hors de mon fichier, chez d'autres : App.jsx:13167/13409 (A.u-prep1), App.jsx:15361 (A.u-prep2), rechteKatalog.js
   PATCH 01 (A.chef-lib, train 32), sondes scripts/v10/oeil qui recopient l'ancien KEIN_PROFIL_TEXT, v10.be-recettes-310.
Bus : boîte A.u-roles vide, tous les messages reçus ont leur accusé.

</details>
