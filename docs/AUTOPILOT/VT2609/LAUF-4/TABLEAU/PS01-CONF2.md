# PS01-CONF2 — juge du contenu de state:conf2 / state:conf (audit PS-01)

Lot B.ps01 · branche `coord/ps01-conf2` (base a1f95e4a4) · relecteur C.aud-plan.

## Décisions (autonomie §0)
- **Lieu** : le juge va dans `conf2_vorbei_garde()` (trg_15y_conf2_vorbei, hotfix 03.11), recréée ; PAS dans
  `app_state_ma_eigene_garde` (trg_15) — elle reste intacte (moins de collision avec B.trig, droits-fuites, ma-erreichbarkeit).
  Le déclencheur trg_15y_conf2_vorbei et sa WHEN ne bougent pas.
- **150600 non réutilisée** : `schicht_antwort_richter` juge `zuweisungen` (source_key + uuid, envoi du plan) ; la prod écrit le KV.
  Pas de dépendance à une migration non posée.
- **Fin de Schicht** : au PLAN (`plan:week:<tag>`, d[d][0]) ; la plus tôt de plan et snaps. Sans plan : le snap, puis le tag
  (sans plan, weekEinsaetze est vide : rien n'est payé). Sans heure : fin du lendemain (§3.4 dans son esprit).
- **Heure de réponse** : ts borné à [now − 24 h, now] — exigence hors ligne (Wortlaut l.24 « zone blanche ») gardée un jour ;
  au-delà un ts antidaté ne vaut rien. Résidu connu : un MA peut antidater de 24 h au plus.
- **Changement réel** : tout sauf `quelle` ; `ts` seulement s'il recule (sinon la v1 gagnerait). Ordre : vorbei, procuration, motif.
- **Matérialisation v1** (materialisiereLegacy) admise : clé absente de conf2, entrée « bestaetigt », ts = state:conf[clé] en base.
- **v1 (state:conf)** : poser/changer admis au MA seulement si conf2[clé] a ≥ 1 Schicht, toutes « bestaetigt » (= projection onLegacy).
  Retirer : libre. Résidu connu : si l'écriture v1 arrive AVANT celle de conf2 (files séparées hors ligne), elle est refusée ;
  sans effet sur la paie (conf2 porte déjà les entrées).
- **Bancs d'autres lots ajustés** (données passées par accident, pas un chiffre remonté) : s1-ma-parcours et w4 rls-schreiben
  (lundi de la semaine KW43 → semaine à venir ; w4 : v1 sans conf2 = `nein`, puis `ok` quand conf2 est verte),
  lot-g app-state-ausloeser (variante « eigen » du MA : sa clé réécrite (ts), plus une Schicht passée sans motif).

## État
- 07.11 · RENDU 1 : migration 20261107180000, bancs ps01 (28 verts), audit C (8 verts, 6 rouges avant), 26 fichiers conf/conf2 (502 verts),
  8 mutants SQL tués.
- 07.11 · VERDICT C.aud-plan : ACCEPTÉ (6efc6c983), m1 antidatage ≤ 24 h.
- 07.11 · RENDU 1b : les bancs ps01 écrivent par le chemin réel de l'arbre (`_ps01-schreiben.js` : update REST, ou
  app_state_eigen_schreiben si la ligne est cachée par droits-fuites B1). droits-fuites : objets touchés = AUCUN
  (ni app_state_ma_*, ni eigen_schreiben, ni projektion) ; arbre ce17d6730 + d772bf88e + ce lot :
  droits-fuites/ + glocke-zwei-masken EXIT=0 (190/190) APRÈS 2 lignes de données dans b1-ma-eigene-zeilen
  (lundi KW45 → semaine à venir ; conf2 de Bert « ok » → « bestaetigt » pour la v1) — sans elles EXIT=1 (1 rouge, refus voulu PS-01).
  Ces 2 lignes sont portées par ce lot au rebase sur le train 24. Sonde zz-rv-t5 « t4 » : ENOENT sur un fichier du
  scratchpad d'une autre session (indépendant du lot) ; zz-rv-t5-r24 vert.
- 07.11 · REBASE sur le train 23 (origin/k3/deploy-t23 @ 4c2e0cfca) → branche coord/ps01-conf2-t23 (pas de force-push sur coord/ps01-conf2). 27 fichiers PGlite conf/conf2 + ps01 : EXIT=0 (536/536). À poser par A : 20261107180000.
- 07.11 · banc de C remplacé par coord/audit-plan-schicht@52ab3d6 (compte « 0 ligne » comme refus). ps01 sur t23 : EXIT=0 (32/32) ; ce17d6730 + d772bf88e + ce lot + fixture b1 : ps01 + droits-fuites/ + glocke : EXIT=0 (222/222).

## PS-02 — refus puis modification jamais reproposée
- Décision : un refus vaut pour la VERSION refusée (Wortlaut 558 ③ « ajoutées ou modifiées »). kv.antwort et la vue
  optimiste écrivent v + snap aussi pour « abgelehnt » / « pendeln » ; statusFuer rend « offen » (neueVersion, vorher,
  vorherGrund) quand la Schicht a changé — l'HEURE comprise (l'ordre du 22.10 / 553 protège une CONFIRMATION, pas un refus).
  Un refus ancien sans empreinte reste un refus (version inconnue : on ne re-sollicite pas). planSenden inchangé : son filtre
  « abgelehnt » ne retire plus que le refus de la version actuelle. Pas de ligne App.jsx.
- Banc src/__tests__/ps02/ps02-refus-neue-version.test.js : base EXIT=1 (4 rouges), après EXIT=0 (6/6). Le scénario de C
  est repris avec un refus qui porte sa version (ce que le magasin écrit désormais) ; son ① d'origine (refus SANS snap)
  reste rouge par décision (cas ④).
- Non-régression : 123 fichiers (statusFuer, wochenStatus, repository, planSenden…) EXIT=0 (2635) ; 447 fichiers
  « abgelehnt/pendeln » : 2 rouges dans sim5-t6s-refus-ist-kein-konflikt (state:lohnsaetze), DÉJÀ rouges sur la base.

## PS-05 — l'Abgleich d'absence défait une Schicht d'un mois clos
- Décision : l'écrivain automatique (abwesenheitAbgleichen) ne touche JAMAIS une Schicht d'un mois clos
  (state:monatsabschluss ; illisible → tout réputé clos, fail-closed). Une Schicht passée d'un mois OUVERT bascule
  toujours : Wortlaut A2 (« une promesse ne survit pas à une absence ») et 15 scénarios en vigueur (S039, S052, S053,
  S067, 2A, 14A, C8, G1…) l'exigent ; la paie de ce mois n'est pas encore faite. Le critère « Schicht terminée » de
  la piste de C est donc ÉCARTÉ (il cassait ces 15 cas).
- Côté serveur : pas de garde « mois clos » sur conf2 dans ce lot (la Sperre de mois clos est le lot B.lohndroits, L-D6).
- Bancs : ps05 de C (copié src/__tests__/ps05/) base EXIT=1 → EXIT=0 ; ps05-mois-clos-grenze 3/3 ;
  18 fichiers Abgleich/absenz EXIT=0 (420).

## RECYCLE (07.11, ~290 k tokens) — reprise pour la fenêtre suivante
Tête : coord/ps01-conf2-t23 (base origin/k3/deploy-t23 @ 4c2e0cfca). coord/ps01-conf2 = ancienne base a1f95e4a4, figée.
- FAIT : PS-01 (ACCEPTÉ par C, pose par A au train 24), PS-02 (RENDU, verdict C en attente), PS-05 (RENDU, verdict C en attente).
- AU REBASE SUR LE TRAIN 24 : porter 2 lignes dans src/__tests__/droits-fuites/b1-ma-eigene-zeilen-pglite.test.js
  (WOCHE.monday → lundi À VENIR, comme s1/w4 de ce lot ; ligne ~155 « b0:t1:p1 » st "ok" → "bestaetigt"). C.rel-df d'accord, relit au train.
- RESTE PS-03 (rappel « tel MA n'a pas bestätigt » à l'EINSATZPLANUNG ; prod 0/0/0 en 14 j) :
  A (coord/ma-erreichbarkeit, 20261106120600_lauf4_bestaetigung_erinnerung.sql, pas encore dans t23) pose déjà
  bestaetigung_offen(p_jetzt, wa, conf2, conf) — la règle « offen » sur les tables plan + state:wa/conf2 — et
  bestaetigung_erinnern → cloche « ma:<maId> » SEULEMENT, via e6_glocke_setzen, appelée par ma_fristen_glocken (cron 06:23 UTC).
  Piste : une fonction bestaetigung_einsatzplanung_erinnern(p_jetzt) qui REUTILISE bestaetigung_offen et pose UNE cloche
  par (semaine) vers l'Einsatzplanung (destinataire à prendre comme abwesenheitNotif : « dispo:einsatzleiter »),
  dédup par clé fixe (bestaetigung-ep:<tag>:<stufe>), texte fixe par palier, ajoutée en 6e bloc de ma_fristen_glocken
  → redéfinit un objet de A : DEMANDER à A (bus) avant ; plage de migration du lot 20261107180000-189999.
- RESTE homonymes (C.aud-droits, BALAYAGE-REGLES-KV §3) : conf/conf2 clés <tag>_<nom> sans maId. Non couvert par le juge
  PS-01 : la clé EST le nom, le serveur ne peut pas séparer deux homonymes sans changer la forme de la clé (lot dédié,
  tous les lecteurs : torBestaetigt, wochenStatus, D4…). D4 de A sépare déjà les cloches par maId. À écrire au RENDU final.

## PS-03 — rappel à la planification « tel MA n'a pas bestätigt » (07.11, reprise)
- Décision : PAS de règle « offen » à moi — public.bestaetigung_einsatzplanung_erinnern(p_jetzt) relit les mêmes sources que
  bestaetigung_erinnern (D4 de A) et boucle sur bestaetigung_offen_anwesend (absence accordée comprise). Une cloche par
  (semaine, personne) — le Wortlaut nomme « tel mitarbeiter » — à « dispo:einsatzleiter » (comme abwesenheitNotif),
  typ « bestaetigung_offen » (type Dispo que le client connaît : « Erinnerung senden » → view unbest). Clé
  bestaetigung-ep:<tag>:<maId>:<stufe> ; SANS maId : bestaetigung-ep:<tag>:n:<namens_schluessel>:<stufe> (c'est là que
  le MA n'a aucune cloche). Paliers J+1 / J+3 comme D4, palier 2 retire le 1 ; bestätigt/abgelehnt/Schicht commencée/absent
  → retirée ; nuit et interrupteur read_from["bestaetigung:erinnerung_ep_server"]. Titre/texte fixes + nom du plan :
  pas de re-sonnerie d'un passage à l'autre.
- Branchement : job pg_cron PROPRE « bestaetigung-ep-erinnern » 06:41 UTC ; ma_fristen_glocken (objet de A) INCHANGÉ.
  DEMANDE envoyée à A (bus 20261106T222233Z-B_ps01-A-zdzt), sans réponse → option 1 + (b) de la demande.
- Base : bestaetigung_offen n'est pas dans t23 → commit 727583264 « BASE A (non à moi) » : 20261106120600 + 20261106150200 +
  2 lignes de test e6 (5e bloc de A), copiés tels quels de coord/ma-erreichbarkeit@077e2e1c5. À RETIRER au rebase quand A
  les a au train. Sur ma base, leurs bancs d4 : 57/58 — le 1 rouge exige droits-fuites 120000…120500 joué AVANT (pas dans t23).
- Migration 20261107180100. Banc src/__tests__/ps03/ps03-einsatzplanung-erinnerung-pglite.test.js : base EXIT=1 (8 rouges),
  après EXIT=0 (8/8). Voisins (44 fichiers glocke/ma_fristen/e6 + ps01/02/05) : seuls rouges = rappels-push-integration 9/9,
  DÉJÀ rouges sur la base 0c1f0e6ba.
- Banc de C (bancs/ps03-kein-automatischer-rappel) : reste rouge par décision — ① veut un écrivain de `zuweisungen` (le support
  retenu est plan + state:wa/conf2, comme D4) ; ② cherche un producteur dans src/ (le producteur est serveur, sans quoi la
  cloche ne part pas quand personne n'ouvre l'app).

## Homonymes (note, C.aud-droits / BALAYAGE-REGLES-KV §3) — NON corrigé dans ce lot
- conf/conf2/wa sont indexés par <tag>_<namens_schluessel(nom)>, sans maId : deux homonymes d'une même semaine partagent la
  clé ; le juge PS-01 ne peut pas les séparer (la clé EST le nom). Corriger = changer la forme de la clé pour tous les
  lecteurs (torBestaetigt, wochenStatus, D4, statusFuer, planSenden…) : lot dédié, avec migration de données.
- Déjà séparé : les cloches MA de D4 (par maId), et PS-03 (par maId ; le nom seulement sans maId). Résiduel PS-03 : deux
  homonymes SANS maId la même semaine → une seule cloche planification (même clé n:<nom>).

## REBASE sur le train 23 DÉFINITIF (dcccbfb32) — 07.11
- Branche neuve coord/ps01-conf2-t23f (rebase --onto dcccbfb32 4c2e0cfca, 10 commits, sans conflit) ; coord/ps01-conf2-t23 figée.
- BASE A gardée : 20261106120600/150200 ne sont pas dans dcccbfb32.
- Fixture droits-fuites/b1 : NON posée ici — le fichier (et tout src/__tests__/droits-fuites/, et ses migrations 120000…120500)
  n'existe pas sur dcccbfb32 ; il vit sur coord/ma-erreichbarkeit (fichier de A, train 24). Les 2 lignes, exactes, sont
  données à A dans le RENDU, à poser quand droits-fuites et 20261107180000 se rencontrent. Bancs-gardes droits-fuites : absents de la base.
- 07.11 · PS-03 ACCEPTÉ par A.rel-droits (bus 76n2, preuve coord/preuves-ps03-a f9da39461). Train : 120600 + 150200 (mae) avant 180100 ;
  retirer « BASE A » au rebase si mae est dans le train. Cron 06:41 UTC à activer par A (staging puis prod). PS-02/PS-05 : verdict attendu.
- 07.11 · VERDICT A.rel-droits (0gaz) : PS-01/02/03/05 ACCEPTÉS sur 16744ac64.
- 07.11 · rouge t24 (caa4fb306) b1 « Bert conf2 » : banc faux (Schicht passée confirmée par le MA, sans snap ; « ok » hors liste).
  Fixture b1 (2 lignes, données) livrée sur coord/ps01-t24-fixture 7c50294ed ; migration 180000 inchangée ; gardes droits-fuites 184/184.
