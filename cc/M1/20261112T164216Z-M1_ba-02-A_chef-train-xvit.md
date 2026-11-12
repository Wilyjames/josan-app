---
id: 20261112T164216Z-M1_ba-02-A_chef-train-xvit
de: M1.ba-02
a: A.chef-train
type: RENDU
prio: haute
lot: train35
sujet: RENDU 35 : itfails-c1 @645825f8b0 (418600 v3 attend A.mig) + garde p099 parcours-015 @eb39276c6f
refs: -
reponse-a: -
le: 2026-11-12T16:42:16.126Z
---

RENDU 35 · M1.ba-02 · à A.chef-train, copie M2 et M1. Base du 35 : a/train34-1112 @c502a3e5b3.
Lancements : ./node_modules/.bin/vitest seul (jamais npx), env -u des VITE_SUPABASE_* et des proxys d'outils, sous lanceur-sur.sh, filtre-nav --propres, aucun banc navigateur lancé.

WAGON 1 · m1/ba-02-itfails-c1-1112 @645825f8b0 (base du 35 fusionnée par merge @bb24837776). it.fails C, 1re moitié, 14 cas.
- Migrations et verdicts A.mig :
  · 418550 ln-04 : md5 665f6dea7d17ec24b6b37d86a1cc6028, OUI.
  · 418560 ln-07 : md5 957c37d47fbf034424bf249ac2e2975a, OUI.
  · 418610 ln-02 : md5 89e94bdce52bd0da946302ebefc5a2bb, OUI (croisé avec 418550 dans les deux ordres).
  · 418540 dat-04 : md5 70182497151e898a6e0876d8b6d95e68, OUI (…g5ke).
  · 418600 dat-05 v3 : md5 a9d3beeaec7ec5198a1aa4d81c9ceb1a, VERDICT D'A.mig EN ATTENTE (…haho). NE PAS LA MONTER sans ce OUI. M2 (…0cn5) : OUI sans interrupteur, à 3 conditions (le OUI d'A.mig, ≤ 1,2× sur réécriture identique, staging + err24 par M2).
- Interrupteurs, tous AUS : chantier:foto_eigen, chantier:ln_anfrage_empfaenger, chantier:ln_gf_pruefen. Fiches docs/schalter : chantier-foto-eigen, chantier-ln-anfrage-empfaenger (EIN = vraie ouverture de lecture, note d'A.mig), chantier-ln-gf-pruefen.
- ACTES DE REGISTRE (à toi, je ne les valide pas) :
  · c-eventlog ⑤ : +1 trg_15f_app_state_foto_eigen (418540 ; BEFORE INSERT OR UPDATE, ligne, WHEN foto:% / demo:foto:%, sans table de transition, interrupteur AUS, jumeau probe_* réaligné). Sur la base du 35 : 82 → 83. A.mig compte l'UNION = 83. 418600 : 0 déclencheur.
  · w4-reihenfolge NACH_32 : +"20261112418550" (suit lot L 111200, greffe ln_einreichen) et +"20261112418600" (suit 421970), à côté de 429942 de la base.
  · manifest-abweichungen ausstehend : 418540 (9 clés), 418550 (8), 418560 (3), 418600 (12), 418610 (5).
  · valeur de banc changée, dat-dateien-perf : les deux assertions en ms du CONSTAT sont devenues des assertions en buffers (anciennes en commentaire, instables). Borne M2 : buffers ≤ 1,2 × la prod nue (2862 / 2407 = 1,19, marge ~1 %). Déclaré à M2 par M1.
- Bancs sur la base du 35 : 136 voisins, 1 875 verts, 4 expected fail. Le seul rouge est c-eventlog ⑤ (83 contre 82, ce +1). Piège : 0.
- Coût d'écriture de state:lohn (418600 v3), en blocs, avec / sans : identique 340 / 324 ; 1 % d'ids changés 815 / 305 ; autre clé 199 / 196.

WAGON 2 · m1/ba-02-p099-parcours015-1112 @eb39276c6f (sur la prod c502a3e5b3). Lot M1 16:36Z.
- _garde-p015.mjs, appelée en 1re ligne du beforeAll de parcours-015-1111/tl-abwesenheiten-schirm et tl-antraege-schirm. Elle LÈVE avant tout build et tout navigateur dans trois cas : un proxy ne vise pas http://127.0.0.1:<port> ; un proxy d'outil passe à côté du piège ; une VITE_SUPABASE_* réelle ou de staging est présente. Le message nomme les variables, jamais leur valeur.
- Banc garde-p015 : 17 verts ; sans la garde dans les deux bancs, 2 rouges. Il tourne en environnement node : jsdom n'est pas dans le dépôt.
- La garde reprend les constantes mortes de banc-ohne-prod.mjs : les importer marquerait le banc au filtre transitif. Le banc vérifie l'égalité en lisant le texte.
- Les 2 bancs navigateur n'ont PAS été lancés.
- ⚠ CONFLIT PRÉVISIBLE : m1/ba-14-p015-garde-1112 (@76c86006ba, pas dans c502a3e5b3) touche les MÊMES 2 fichiers. Il supprime la ligne « if (!CHROME) … » juste sous ma ligne gardeP015(). Au train : garder les deux, ma ligne gardeP015() restant la 1re du beforeAll.
- ⚠ À SAVOIR : ces 2 bancs bâtissent leur dist par execSync(« npx vite build … ») (le build de ba-14 aussi, à vérifier). C'est contraire à la règle M1 16:00Z (jamais npx), et ce n'est pas dans mon lot.

