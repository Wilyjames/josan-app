# RAPPORT — M2.p-dispo-l (n°45 enrichi, axe L = lenteur mesurée, profil Einsatzleitung / Dispo)

Branche `m2/p-dispo-l-1111`, partie de `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30).
Compte joué : `p-rolle-einsatzleiter@bank.test` (rôle `einsatzleiter`), TZ=UTC, build de PROD local, monde de banc PGlite,
0 requête étrangère. Je TROUVE et PROUVE ; je ne corrige pas l'app.

## Fait
- Outils (rejouables tels quels à chaque train) : `scripts/profils-1111/dispo-l-lib.mjs` (banc : build de prod, `welt.mjs`,
  `pgrest.mjs` derrière un vrai serveur HTTP local — le cache HTTP reste réel —, reste du monde coupé au DNS ; option
  `--gonfle` = 86 MA + 104 semaines, taille réelle inconnue), `dispo-l-ecrans.mjs` (démarrage, connexion, 35 entrées du menu
  froid/chaud, rechargement), `dispo-l-wochenplan.mjs` (ouverture, semaines, vues, frappe par caractère, Schicht, planifier,
  publier), `dispo-l-serveur.mjs` (SQL capté, EXPLAIN sans parcours séquentiel, RPC rejouées, N+1), `dispo-l-tableau.mjs`.
- Chiffres « avant » : 3 tailles (1440×900, 820×1180, 390×844 CPU ×4) × 5 passages, écrans + Wochenplan + serveur.
  Tableau : `docs/PROFILS-1111/dispo-l.md` ; relevés : `docs/PROFILS-1111/mesures/dispo-l-*.json` (≈ 0,4 Mo).
- Seuils posés (Wortlaut l.8328 « Performance rapide : … ne doit pas sembler lente ») : écran local ≤ 200 ms au bureau,
  ≤ 500 ms au téléphone CPU ×4 ; frappe → image ≤ 100 ms ; tâche longue ≤ 200 ms ; toute requête en double ou vague
  évitable = faute.

## Fautes
| n° | gravité | quoi | destinataire | état |
|---|---|---|---|---|
| PR-dispo-l-01 | mineur | Wochenplan : `plan:praesenz:<tag>` lu 2× en série à chaque battement (ouverture, semaine, toutes les 30 s) — planung.js:1102-1103 + 1117-1118, App.jsx:7063-7064 | A.l-f19 (src/data/repositories/planung.js) | routée, msg 20261111T091227Z-M2_p-dispo-l-A_l-f19-6b5j |
| PR-dispo-l-02 | MAJEUR | lecture groupée en DEUX vagues (lignes vides puis part) pour les clés « eigen » de la Dispo, même à la 2e ouverture — supabase.js:281-288, eigenVorab.js:31 | A.l-supakv | routée, msg 20261111T091245Z-M2_p-dispo-l-A_l-supakv-t4zj |

Déjà signalées ailleurs, encore là sur la candidate (pas de nouveau n°) :
- = PR-gf-l-02 (palier fixe ≈ 300 ms des écrans paresseux) : chez la Dispo, 1re ouverture de Koordination, Datencenter,
  Notation, Material-QR, Abwesenheiten, Meine Aufgaben, Unterkunft, Fahrgemeinschaften, Fuhrpark, QM, Protokoll ≈ 304–355 ms
  (bureau) contre 10–50 ms à chaud.
- = PR-verw-l-03 (geteilt-spaet 1 300 Ko chargé à la connexion) : vu aussi pour la Dispo (connexion : +1 381 Ko bruts / 406 gz).
- Démarrage : 7 656 Ko bruts / 2 096 Ko gz de JS+CSS avant le formulaire (geteilt 3 413 Ko, stil 1 765 Ko, App 1 406 Ko) —
  lenteur globale déjà au poste de A.l-perf (M2.p-ma-l) ; pas routée une 2e fois.

Relevé, non routé (cause pas isolée ou sous le seuil) :
- `state:monatsabschluss` lu 2× (GET + eigen_lesen, deux fois) à l'ouverture du Wochenplan ; lecteur
  bestaetigung/repository.js:930 (abwesenheitAbgleichen), appelant double non isolé.
- Wochenplan, « ouvrir une Schicht » : 636 / 684 ms au bureau, tâche longue 204 / 262 ms, ≈ 1 480 composants rendus — au-dessus
  du seuil, composant fautif non isolé (à reprendre au prochain train avec les noms de fibres).
- Frappe dans les champs du Wochenplan : ≈ 100 composants rendus par frappe (pire 428) ; image 9 / 26 ms bureau,
  31 / 104 ms téléphone — sous le seuil en médiane.
- Artefact du banc, PAS une faute : `rpc/dokumente_koepfe_stand_seit` rend 8 Mo à chaque connexion parce que les documents
  inventés de `welt.mjs` portent `positionen` (la tête ne retire que `tabellen`) ; idem pour tous les rôles.
- Serveur : toutes les lectures REST de la Dispo prennent un index (pkey, app_state_key_prefix_idx, plan_wochen_monday_idx) ;
  aucun `select *` ; RPC la plus lente `plan_wochen_lesen` ≈ 200 / 272 ms sur PGlite (25 semaines, valeur relative).

## Les 3 pires lenteurs (avant, médiane / pire)
1. Connexion au téléphone (390, CPU ×4) : menu 1 565 / 1 680 ms, calme 3 644 / 3 951 ms, 31 requêtes, 8,4 Mo (dont 8 Mo d'artefact
   du banc), tâches longues somme 2 174 ms.
2. Disposition au téléphone, 1re ouverture : 943 / 953 ms, 4 requêtes, tâche longue 161 / 177 ms.
3. Wochenplan, ouverture froide : 795 / 840 ms bureau (9 requêtes, tâche longue 177 / 206 ms) ; 748 / 922 ms téléphone.
Jeu gonflé (86 MA, 104 semaines, taille réelle inconnue), 1440×900, 3 connexions (écrans interrompus par l'ordre d'arrêt,
relevé `dispo-l-ecrans-avant-train30-gonfle-1440x900.json` PARTIEL) : connexion → menu 1 192 / 1 250 ms, calme 2 930 / 2 954 ms,
**98 requêtes** (31 au petit monde), 9,98 Mo. PISTE n°1 du prochain train : +67 requêtes à la connexion avec le nombre de
semaines → lecture par semaine probable (N+1) ; cause non isolée, donc pas routée.

## Bancs (liste + codes nus)
- `npx vitest run src/__tests__/profils-1111/dispo-l-02-part-deux-vagues.rouge.test.js` → 1 (1 rouge voulu, 1 témoin vert)
- `TZ=UTC node scripts/profils-1111/dispo-l-01-praesenz.rouge.mjs --dist <build>` → 1 (rouge voulu)

## POINT D'ARRÊT
« avant » fait (3 tailles × 5 passages), fautes prouvées routées (PR-dispo-l-01, -02), arrêt sur ordre du chef (§8 économie).
Au prochain train : `git merge` de la tête, `TZ=UTC node scripts/profils-1111/dispo-l-ecrans.mjs --passages 3 --etiquette apres-train-NN`
(+ `dispo-l-wochenplan.mjs`, `dispo-l-serveur.mjs`, `--gonfle` pour le jeu gonflé), `node scripts/profils-1111/dispo-l-tableau.mjs`,
rejouer les deux bancs .rouge ; puis isoler « ouvrir une Schicht » et le double lecteur de Monatsabschluss.
