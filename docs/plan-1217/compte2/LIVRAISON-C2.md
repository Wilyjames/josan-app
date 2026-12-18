# LIVRAISON-C2 — remise du travail du compte 2 à la COORDINATION 1

Écrit le 18.12.2026 vers 22:25 UTC par la fenêtre C2-LIVRAISON (lot interne I12, COORDINATION 2).
But : que la COORDINATION 1 puisse poser en production le travail du compte 2 **sans relire elle-même les PRÊTs**.
Ce document ne contient que des faits relevés sur `origin` ; une ligne = un fait, avec sa source.

Sources :
- « PRETS l.N » = ligne N de `docs/plan-1217/compte2/PRETS.md` sur `origin/reprise/plan-1217` : l.1–105 lues @ `91dbda9085`,
  l.106–121 lues @ `8c2228affb` (mise à jour de 22:45 UTC ; les lignes 1–105 sont restées identiques) ;
- « REPONSES hh:mm » = ligne de `docs/plan-1217/compte2/REPONSES.md` @ `8c2228affb` ;
- « sha » = commit sur `origin`, relevé par `git rev-parse` après `git fetch` le 18.12 vers 22:15 UTC ;
- base de comparaison : `origin/reprise/pose-1217-l` @ `975579de5c` (KLASSEN-NACHTRAG 1218, migration 20261218531000).

Contrôle : `node scripts/c2-livraison/pruefen.mjs --check` vérifie que chaque sha citée ici existe sur origin, que chaque
`branche @ sha` est un ancêtre de la branche, et que chaque clé citée a sa fiche `docs/schalter/`. Banc :
`scripts/c2-livraison/__tests__/pruefen.test.js`.

Règles respectées : aucun fichier de paie ouvert ; zones interdites en lecture seule ; aucune ligne de code dans cette branche
(documents + un script de contrôle docs-only).

---

## (a) Branches

Légende : **PRETS** = dernière sha inscrite dans PRETS.md ; **origin** = `git rev-parse origin/<branche>` ; **dans integ** =
`git merge-base --is-ancestor <sha PRETS> origin/reprise/c2-integration-1219` (tête `df5d11d34e` à 22:15 ; lignes ajoutées à 22:45 : tête `336412efdb`).

### (a1) Écarts entre PRETS.md et origin (4 trouvés à 22:15, tous « en avance », aucun divergent ; 1 résolu à 22:45 → 3 restent)

| branche | PRETS | origin | ce qu'il y a en plus | source |
|---|---|---|---|---|
| reprise/c2-equipes-1219 | `345e14b598` | `6e9c1e99b9` | 1 commit : banc profil-lohn renommé profil-buchhaltung (garde paie) — annoncé mais sha non inscrite | PRETS l.14, l.48 |
| reprise/c2-inverse-1219 | `d7fd94929d` | `616c4e2638` | 1 commit : import mitStrategie posé sur une ligne existante de V2Vergleich.jsx — annoncé, sha non inscrite | PRETS l.12, l.48 |
| reprise/c2-relecture-1219 | `59c59b496a` | `9e4af07e67` | RÉSOLU à 22:45 : PRÊT 2 `25eaa964ea` (PRETS l.106) puis PRÊT 3 `9e4af07e67` = correctif keine-paie (PRETS l.113) | PRETS l.98, l.106, l.113 |
| reprise/c2-integration-1219 | `593303e9fd` | `336412efdb` | vague 2 + pose `975579de5c`, relecture 2, audit-18-20, liste-karte, langue, paie-garde — **pas de PRÊT 3** ; ne contient PAS encore le correctif `9e4af07e67` | PRETS l.72, l.112 ; sha |

### (a2) Branches vérifiées (dernière sha de PRETS.md = origin sauf (a1))

| branche | sha retenue | contient | dans integ | remplacée par | source |
|---|---|---|---|---|---|
| reprise/c2-zeit-1219 | `9e51937e3d` | — | oui | — | PRETS l.7 |
| reprise/c2-krise-1219 | `72fe69ad81` | — (docs : fiches ecran-krise-1217 et krise-voll-1218 complétées) | oui | — | PRETS l.8 |
| reprise/c2-lernen-1219 | `5923740ce6` | — | oui | — | PRETS l.9 |
| reprise/c2-chiffres-1219 | `5324b98867` | — | oui | — (remplace `e7b537b7e0`) | PRETS l.10, l.16 |
| reprise/c2-nutzen-1219 | `ef229142d8` | — | oui | — | PRETS l.11 |
| reprise/c2-inverse-1219 | `616c4e2638` | — | oui | maquette (version corrigée des écrans) | PRETS l.12, l.41, l.48 |
| reprise/c2-modell-1219 | `f9482874d2` | — | oui | — | PRETS l.13 |
| reprise/c2-equipes-1219 | `6e9c1e99b9` | — | oui | — | PRETS l.14, l.48 |
| reprise/c2-faisable-1219 | `253a396eee` | — | oui | — | PRETS l.15 |
| reprise/c2-archi-1219 | `6027cc5578` | — | oui | — | PRETS l.17 |
| reprise/c2-ressources-1219 | `bbe5c5d568` | 4a `5ffb41f08c` | oui | maquette (nachweis corrigé) | PRETS l.22, l.41 |
| reprise/c2-niveau4-1219 | `cf24e9244f` | — | oui | — | PRETS l.19 |
| reprise/c2-rueckweg-1219 | `d7a1390b49` | — | oui | — | PRETS l.20 |
| reprise/c2-equipe-1219 | `2a8daad3a8` | — | oui | — | PRETS l.24 |
| reprise/c2-pilot-1219 | `74f401a856` | — | oui | pilot-profil → maquette | PRETS l.25, l.52 |
| reprise/c2-citations-1219 | `8eea699907` | — | oui | — | PRETS l.26 |
| reprise/c2-reprise4-1219 | `1b36ab2f71` | — | oui | — | PRETS l.27 |
| reprise/c2-referenzen-1219 | `b694b144bd` | — | oui | — | PRETS l.30 |
| reprise/c2-signale-1219 | `49d89015b7` | — | oui | — | PRETS l.31 |
| reprise/c2-modes-1219 | `7566af0c65` | — | oui | — | PRETS l.32 |
| reprise/c2-ecran-tafel-1219 | `4cb488c0ca` | c2-chiffres | oui | maquette | PRETS l.33, l.53 |
| reprise/c2-ecran-nutzen-1219 | `24083313f5` | c2-nutzen, c2-niveau4, c2-pilot | oui | maquette | PRETS l.34, l.53 |
| reprise/c2-einstellen-a-1219 | `ca8427420b` | — | **non** (exclue) | lot EINSTELLUNG du compte 1 | PRETS l.35, l.72 ; REPONSES 21:25 |
| reprise/c2-einstellen-b-1219 | `1fe7773c69` | — | **non** (exclue) | lot EINSTELLUNG du compte 1 | PRETS l.36, l.72 ; REPONSES 21:25 |
| reprise/c2-ecran-choix-1219 | `4e8e9dddf3` | c2-faisable, c2-inverse | oui | maquette | PRETS l.38, l.63 |
| reprise/c2-signale-cycle-1219 | `63d843c1ca` | — | oui | — | PRETS l.39 |
| reprise/c2-verstehen-1219 | `14185a0fbb` | — | oui | — | PRETS l.40 |
| reprise/c2-vergleich-1219 | `a2d5626186` | — | oui | pilot-profil → maquette | PRETS l.42, l.52 |
| reprise/c2-perf-1219 | `b233e7a9f3` | — | **non** | solveur-schnell (contient perf) | PRETS l.28, l.42, l.67 |
| reprise/c2-ecran-zeit-1219 | `1453d20683` | c2-zeit | oui | maquette (remplace `1f844cfc3c`) | PRETS l.43, l.45, l.63 |
| reprise/c2-registre-1219 | `3934b4ad63` | — | oui | — | PRETS l.46 |
| reprise/c2-solveur-1219 | `fb0329a48d` | c2-perf `b233e7a9f3` | **non** | — | PRETS l.47, l.57 |
| reprise/c2-events-factures-1219 | `43224592b9` | — | oui | — | PRETS l.50 |
| reprise/c2-arbitrages-1219 | `95ceab5b66` | — | oui | — | PRETS l.51 |
| reprise/c2-pilot-profil-1219 | `6ac0003512` | c2-pilot `74f401a856`, c2-vergleich `a2d5626186` | oui | **maquette** `099f06f1ed` puis `bd9505b61d` | PRETS l.52, l.64, l.70 |
| reprise/c2-maquette-1219 | `bd9505b61d` | c2-inverse, c2-ressources, c2-pilot, ecran-tafel, ecran-nutzen, ecran-zeit, ecran-choix, pilot-profil, stammqualitaet, ma-optionen | oui | — | PRETS l.63, l.64, l.70 |
| reprise/c2-maxalter-1219 | `f48b35ae09` | — | oui | — | PRETS l.56 |
| reprise/c2-rechte-1219 | `34045e5f0e` | — | oui | — | PRETS l.58 |
| reprise/c2-ma-optionen-1219 | `30e53ca546` | — | oui | maquette | PRETS l.59, l.70 |
| reprise/c2-stammqualitaet-1219 | `8a11ec2b68` | — | oui | maquette | PRETS l.60, l.70 |
| reprise/c2-chat-ereignis-1219 | `cc0e8ad3db` | — | **oui (rouge keine-paie, voir (b))** | **à NE PAS fusionner seule : prendre c2-relecture-1219 @ `9e4af07e67`** (contient chat-ereignis + correctif) | PRETS l.65, l.101, l.113 |
| reprise/c2-solveur-schnell-1219 | `059a6eb9b8` | c2-perf `b233e7a9f3` | **non** | — | PRETS l.67 |
| reprise/c2-audit-06-1219 | `206b3d17ef` | c2-maquette `1f6d900660` | oui | — (remplace `be9e018d42`) | PRETS l.69, l.73 |
| reprise/c2-audit-11-1219 | `86a73951d3` | — | oui | — | PRETS l.75 |
| reprise/c2-audit-00-01-1219 | `c4f18454a4` | — | oui | — | PRETS l.76 |
| reprise/c2-audit-07-1219 | `a4b2a8a97d` | c2-faisable | oui | — | PRETS l.78 |
| reprise/c2-audit-14-15-1219 | `7f773f1b30` | — | oui | — | PRETS l.79 |
| reprise/c2-zugang-1219 | `d5ad28b54b` | c2-maquette | oui | — | PRETS l.80 |
| reprise/c2-audit-08-1219 | `494af229ab` | — | oui | — | PRETS l.82 |
| reprise/c2-getestet-1219 | `2bd66f277b` | c2-integration (ancienne tête) | **non** (docs seulement) | — | PRETS l.83 |
| reprise/c2-audit-13-1219 | `5563575f1d` | c2-ecran-zeit | oui | — | PRETS l.85 |
| reprise/c2-audit-04-05-1219 | `abadfc75f1` | — | oui | — (remplace `eb93563eca`, retenu) | PRETS l.86, l.88 |
| reprise/c2-audit-02-03-1219 | `877d6372e5` | — | oui | — | PRETS l.90 |
| reprise/c2-relecture-ecrans-1219 | `a26280c9bc` | `b4a242e36c` (base c2-maquette) | oui | — | PRETS l.92, l.95 |
| reprise/c2-langsam-1219 | `ed9d8ce895` | — | oui | — | PRETS l.93 |
| reprise/c2-fichen-1219 | `dcd036ade5` | c2-integration `9f927aafe1` | oui | — | PRETS l.97 |
| reprise/c2-relecture-1219 | `9e4af07e67` | c2-modell, ressources, faisable, inverse, events-factures, chiffres, verstehen, lernen, equipe, **chat-ereignis + correctif keine-paie** | non (`25eaa964ea` oui) | **remplace c2-chat-ereignis** | PRETS l.98, l.106, l.113 |
| reprise/c2-168-appelant-1219 | `9b3f90e410` | — | **non** | — | PRETS l.100 |
| reprise/c2-ressource-retour-1219 | `cc7122dbab` | **reprise/audit-16-1218 `84d2f0eae9` (compte 1)** | **non** | — | PRETS l.102 ; sha |
| reprise/c2-zwilling-reel-1219 | `ba42524cac` | **reprise/p-audit-09-10-1218 `67287c9a67` (compte 1)** | **non** | — | PRETS l.103 ; sha |
| reprise/c2-population-1219 | `5dc7987ade` | c2-maquette `bd9505b61d` | **non** | — | PRETS l.104 |
| reprise/c2-audit-18-20-1219 | `54ec806598` | — | oui | — | PRETS l.107 |
| reprise/c2-liste-karte-1219 | `c1932b05d8` | — | oui | — | PRETS l.109 |
| reprise/c2-langue-1219 | `6697356a37` | c2-integration (ancienne), c2-maquette, c2-chat-ereignis | oui | — | PRETS l.110 |
| reprise/c2-paie-garde-1219 | `855d623a5d` | c2-integration (ancienne), c2-maquette, c2-chat-ereignis | oui | — | PRETS l.111 |
| reprise/c2-audit-reste-1219 | `6fc8265c8a` | c2-maquette, c2-chat-ereignis | **non** | — | PRETS l.114 |
| reprise/c2-montages-1219 | `0b08af51ce` | c2-maquette, c2-chat-ereignis ; patchs BESOINS 00, 08, 11, 12 déjà appliqués | **non** | — | PRETS l.116, l.119 |
| reprise/c2-fristen-fragil-1219 | `b10036fcbb` | c2-maquette, c2-chat-ereignis | **non** | — | PRETS l.117 |
| reprise/c2-besoins-1219 | `6416bc0060` | — (docs : 18 patchs + BESOINS.md) | **non** | — (remplace `43bfe069b8`) | PRETS l.119 |
| reprise/c2-inverse-reel-1219 | `221143c4ed` | c2-maquette, c2-chat-ereignis | **non** | — | PRETS l.120 |
| reprise/c2-integration-1219 | `336412efdb` | 54 des 70 branches ci-dessus + pose `975579de5c` ; PAS `9e4af07e67` | — | — | PRETS l.48, l.72, l.112 ; sha |

### (a3) Branches c2 sur origin SANS PRÊT vérifié (hors remise : ne pas fusionner sur la foi de ce document)

| branche | tête | état | source |
|---|---|---|---|
| reprise/c2-tel-premium-1217 | `ef08af7b43` | ancienne note du 17.12 (docs, captures) ; hors V2 | sha |
| fenêtres encore ouvertes à 22:40 (AUDIT-10-4, PILOT-BRANCHE, BESTAETIGUNG, KONTINUITAET, RELECTURE-C1-POSE-L/M, ZWILLING-GRAPHE, ROUGES-BASE, AUDIT-12, ZIEL-HAUS, LANGUE-PATCHES, ABWAEGUNG-RANG) | — | pas de PRÊT : à prendre dans PRETS.md après 22:40 | PRETS l.108, l.112, l.115, l.118, l.121 |

---|---|---|---|
| reprise/c2-besoins-1219 | `43bfe069b8` | 13 patchs (voir (e)) ; PRÊT non écrit dans PRETS.md | sha ; PRETS l.68 (lot pris) |
| reprise/c2-audit-18-20-1219 | `54ec806598` | lot F34 en cours ; aucun PRÊT | sha ; PRETS l.89 |
| reprise/c2-liste-karte-1219 | `c1932b05d8` | lot F32 en cours ; aucun PRÊT | sha ; PRETS l.84 |
| reprise/c2-tel-premium-1217 | `ef08af7b43` | ancienne note du 17.12 (docs, captures) ; hors V2 | sha |

---

## (b) Ordre de fusion recommandé

Contrôle sans écriture : `git merge-tree --write-tree` contre la pose `975579de5c` et contre `c2-integration` `df5d11d34e`.

### (b1) Bloc principal — par c2-integration (une fusion au lieu de 50)

1. `c2-integration-1219` @ `336412efdb` contient `c2-chat-ereignis` `cc0e8ad3db` (keine-paie ROUGE : `v2/kanal/chatEreignis.js:17` importe `zwillingZustand/assistenten.js` → data/backendFlag.js → lib/lohnEntscheide1111.js) et PAS son correctif. Elle n'est verte qu'avec `c2-relecture-1219` @ `9e4af07e67`. Source : PRETS l.101, l.111, l.113 ; merge-base.
2. Donc : fusionner `c2-integration` @ `336412efdb` **puis, dans la même pose, `c2-relecture` @ `9e4af07e67`** (ALERTE PAIE LEVÉE, keine-paie 222/222). Conflits relecture × integ : NACH de vertretung-pglite, fichenIndex.json, schalterManifest.json (scripts). Ne jamais fusionner c2-chat-ereignis seule. Source : PRETS l.113 ; merge-tree.
3. Conflit attendu de c2-integration avec la pose `975579de5c` (avant 22:40 ; la tête `336412efdb` contient déjà la pose) : 1 seul, `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js` (liste NACH) → garder les deux, triés : `…"20261218531000_v2_klassen_nachtrag.sql", "20261219503600_v2_chat_ereignis.sql"`. Source : merge-tree.
4. Après fusion : régénérer `fichenIndex.json` (`node scripts/zwilling-fichen-index.mjs`), `schalterManifest.json` (`node scripts/messung-schalter-manifest.mjs`) et le REGISTRE (`node scripts/v2-registre/registre.mjs`). Source : PRETS l.21, l.83, l.97.
5. Remplacements à respecter si tu fusionnes branche par branche au lieu de c2-integration : `c2-maquette` `bd9505b61d` À LA PLACE de c2-pilot-profil, c2-stammqualitaet, c2-ma-optionen seules (PRETS l.64, l.70) ; la version d'écran de `c2-ecran-choix`/maquette pour V2Vergleich (c2-inverse seule fait rougir ecrans-echt-1218, PRETS l.38) ; `c2-relecture` après c2-modell, ressources, faisable, inverse, events-factures (PRETS l.98).

### (b1bis) Branches c2 livrées après 22:15 (toutes contiennent c2-chat-ereignis : vertes seulement avec c2-relecture `9e4af07e67`)

- `c2-montages-1219` @ `0b08af51ce` : après c2-integration + relecture ; **elle a déjà appliqué les patchs BESOINS 00, 08, 11, 12** (signalPlan.js +5 lignes, QuellenBand.jsx 2 lignes, anschluss/maxAlter.js) → ZONE V2-RACCORD touchée sur ordre F33, à valider par toi, sinon prends ces fichiers comme patch ; avec integ : fichenIndex.json seul (script). Source : PRETS l.116, l.119 ; merge-tree.
- `c2-audit-reste-1219` @ `6fc8265c8a` : avec integ : fichenIndex.json (script). Source : PRETS l.114 ; merge-tree.
- `c2-fristen-fragil-1219` @ `b10036fcbb` : avec integ : NACH + fichenIndex.json. Source : PRETS l.117 ; merge-tree.
- `c2-inverse-reel-1219` @ `221143c4ed` : DOUBLON à trancher avec c2-zwilling-reel (Strategie réelle sous Vergleich vs zwilling/echt.js strategieEcht) → banc confié à I19 ; avec integ : fichenIndex.json + schalterManifest.json. Source : PRETS l.120 ; merge-tree.
- `c2-besoins-1219` @ `6416bc0060` : patchs à appliquer APRÈS les branches, voir (e). Source : PRETS l.119.

### (b2) Branches à part — lot « vitesse » de la COORDINATION 1

6. `c2-perf-1219` @ `b233e7a9f3` : WIP sans banc ni fiche ; ne pas la fusionner seule. Source : PRETS l.28, l.42.
7. `c2-solveur-schnell-1219` @ `059a6eb9b8` (contient c2-perf) : à fusionner dans ton lot « vitesse » ; conflit attendu : fichenIndex.json (pose) + schalterManifest.json (avec integ) → régénérer par script. Source : PRETS l.67 ; merge-tree.
8. `c2-solveur-1219` @ `fb0329a48d` (contient c2-perf) : seulement avec ou après c2-perf/solveur-schnell (personal/motor.js et ziel/varianten.js modifiés par c2-perf). merge-tree solveur-schnell + solveur : propre ; avec pose : propre. Source : PRETS l.57 ; merge-tree.

### (b3) Branches qui contiennent une branche du compte 1

9. `c2-ressource-retour-1219` @ `cc7122dbab` contient `reprise/audit-16-1218` @ `84d2f0eae9` (anschluss/audit16.js + fiche, identiques à l'octet) → fusionner après/avec audit-16-1218 ; avec la pose : propre ; avec integ : fichenIndex.json seul (script). Source : PRETS l.102 ; merge-base ; merge-tree.
10. `c2-zwilling-reel-1219` @ `ba42524cac` contient `reprise/p-audit-09-10-1218` @ `67287c9a67` (lesenPur.js, migration 20261218510000, ansicht/zwilling) → fusionner p-audit-09-10 avant ou avec. Conflits avec integ : `ReglerSeite.jsx` (une seule ligne d'imports l.~520 : garder l'union des deux côtés), `design.klassen-existieren.test.js` (une ligne `lesen(...)` : union), `vertretung-pglite.test.js` (NACH : `…510000…, …531000…, …503600…` triés), fichenIndex.json + schalterManifest.json (script). Source : PRETS l.103 ; merge-tree.

### (b4) Autres branches hors intégration

11. `c2-168-appelant-1219` @ `9b3f90e410` : avec pose propre ; avec integ : fichenIndex.json seul (script). Source : PRETS l.100 ; merge-tree.
12. `c2-population-1219` @ `5dc7987ade` (contient c2-maquette) : avec pose propre ; avec integ : fichenIndex.json + schalterManifest.json (script). Source : PRETS l.104 ; merge-tree.
13. `c2-getestet-1219` @ `2bd66f277b` : document seulement (GETESTET-C2.md) ; utile après la pose pour régénérer REGISTRE-LIVRAISON `--prod`. Source : PRETS l.83.

### (b5) Retenues / exclues

14. `c2-chat-ereignis-1219` @ `cc0e8ad3db` : **à NE PAS fusionner seule, prendre c2-relecture-1219 @ `9e4af07e67`** (keine-paie 222/222) ; décision migration au Chef (voir (f)). Source : PRETS l.65, l.101, l.113 ; REPONSES 22:15.
15. `c2-einstellen-a/b-1219` : exclues de l'intégration, reprises par ton lot EINSTELLUNG. Source : PRETS l.35, l.36, l.72 ; REPONSES 21:25.

---

## (c) Clés à allumer

Toutes livrées AUS, fiche « Empfehlung: an » (sauf C1). « Montée » = un fichier qui lit la clé est atteint depuis `src/main.jsx`
(graphe d'imports, branche indiquée, `pilot/plan.js` exclu car il ne fait que lister les clés). « Sans lecteur » = allumer ne change
rien tant que le compte 1 n'a pas branché le moteur.

### (c1) 44 clés nouvelles du compte 2 (39 avant 22:15, + 5 livrées après ; maxalter créée par c2-montages)

| # | clé | fiche (branche @ sha) | prérequis | valeurs par défaut · source | Profil (fiche) | état |
|---|---|---|---|---|---|---|
| 1 | concept:v2_zeit_genau_1219 | c2-zeit @ `9e51937e3d` | — | Berlin, fenêtre 60 Min., paliers 60 Min./24 Std., maturité = Fälligkeit · PRETS l.7 | jedes Profil mit Ansicht „plan“ | montée (zeit/genau.js) |
| 2 | concept:v2_chiffres_1219 | c2-chiffres @ `5324b98867` | — | frisch ≤ 5 Min., veraltet ≥ 60 Min., dénominateur nul « nicht gemessen » · PRETS l.10 | kein Bildschirm (Rechtefilter sicht.js) | montée (via Tafel) |
| 3 | concept:v2_messen_1219 | c2-nutzen @ `ef229142d8` | — | faux « prêts » Soll 0, P90 ≥ 10 cas, médiane ≥ 3 · PRETS l.11 | chefin + master | montée (via Nutzen) |
| 4 | concept:v2_inverse_1219 | c2-inverse @ `616c4e2638` | concept:v2_ecran_vergleich_1217 | horizon 30 j, chantier 4 sem., Einstellung J+42…, Reserve vor Kosten · PRETS l.12 | chefin + master (Vergleich) | montée |
| 5 | concept:v2_modell_ebenen_1219 | c2-modell @ `f9482874d2` | — | états PRUEFUNGEN, validité 24:00 Berlin, seuils l0/regeln.js · PRETS l.13 | kein Bildschirm | sans lecteur → ansicht/warum (C1) |
| 6 | concept:v2_arbeit_1219 | c2-equipes @ `6e9c1e99b9` | — | 15 profils du concept, aucun seuil · PRETS l.14 | kein Bildschirm, 15 Büro-Profile | sans lecteur → monter v2/arbeit (PRETS l.75) |
| 7 | concept:v2_faisable_1219 | c2-faisable @ `253a396eee` | — | 660 min, borne 200 000, RANGFOLGE 8.2, ≤ 6 options · PRETS l.15 | kein Bildschirm | sans lecteur (montage 7.5 Lage/Dossier) |
| 8 | concept:v2_ressourcen_1219 | c2-ressources @ `bbe5c5d568` | concept:v2_ecran_krise_1217 (hôte V2Krise) ; réel : concept:v2_echte_daten_1217 | PUFFER_MIN 0, NACHLAUF_MIN 60 · PRETS l.18, l.22 | Krise-Profile (Disposition) | montée (nachweisHost) |
| 9 | concept:v2_niveau4_1219 | c2-niveau4 @ `cf24e9244f` | — | relance 24 Std., Stufe ≥ 4, Projekte Stufe 2 · PRETS l.19 | kein Bildschirm | montée (autonomie/niveau4.js) |
| 10 | concept:v2_equipe_1219 | c2-equipe @ `2a8daad3a8` | — | 660 Min., borne 200 000, renfort 1/fonction · PRETS l.24 | kein Bildschirm | sans lecteur (moteur) |
| 11 | concept:v2_pilot_1219 | c2-pilot @ `74f401a856` | — | einsatzleiter/fuhrpark/chefin, 7 jours dès lundi Berlin, 5 motifs d'arrêt · PRETS l.25 | GF + master, lecture | montée (ReglerSeite) |
| 12 | concept:v2_signal_eintraege_1219 | c2-signale @ `49d89015b7` | patch 01 dans signalPlan.js | 4 entrées (destinataires/canal/frist) · PRETS l.31 | kein Bildschirm | sans lecteur → patch 01 (e) |
| 13 | concept:v2_ecran_tafel_1219 | c2-ecran-tafel @ `4cb488c0ca` | concept:v2_chiffres_1219, concept:v2_ecran_lage_1217 (hôte V2LageKopf) | aktuell ≤ 5 Min., veraltet ≥ 60 Min. · PRETS l.33 | Büro-Profile der Lage V2 | montée (V2LageKopf) |
| 14 | concept:v2_ecran_nutzen_1219 | c2-ecran-nutzen @ `24083313f5` | concept:v2_pilot_1219, concept:v2_messen_1219, concept:v2_niveau4_1219 | chefin, master · PRETS l.34 | chefin + master | montée (V2Pilot) |
| 15 | concept:v2_ecran_choix_1219 | c2-ecran-choix @ `4e8e9dddf3` | concept:v2_ecran_vergleich_1217, concept:v2_faisable_1219, concept:v2_inverse_1219 | Reserve vor Kosten, ±11 Std. · PRETS l.38 | wie Vergleich | montée (V2Vergleich) |
| 16 | concept:v2_signal_zyklus_1219 | c2-signale-cycle @ `63d843c1ca` | concept:v2_signal_zustaende_1218 (allumée 21:59:42Z, REPONSES 22:01) | exécuté = attestiert, vérifié = ergebnis_geprueft · PRETS l.39 | Profil im Dossier | sans lecteur → anschluss/marken.js (e) |
| 17 | concept:v2_verstehen_1219 | c2-verstehen @ `14185a0fbb` | — | cause « belegt » si geprueft + attesté · PRETS l.40 | kein Bildschirm | sans lecteur |
| 18 | concept:v2_vergleich_1219 | c2-vergleich @ `a2d5626186` | — | motif seulement si certain ; sinon « nicht gemessen » · PRETS l.42 | chefin, master, einsatzleiter | sans lecteur → vergleichEcht à appeler |
| 19 | concept:v2_ecran_zeit_1219 | c2-ecran-zeit @ `1453d20683` | concept:v2_zeit_genau_1219, concept:v2_ecran_wochenplan_1217 | « Jetzt » 60 min, HORIZONTE, Rückblick 7 Tage · PRETS l.45 | Bürokonto mit Wochenplan V2 | montée (V2WochenplanBand) |
| 20 | concept:v2_events_factures_1219 | c2-events-factures @ `43224592b9` | — | aucune frist (Projekte manuell) · PRETS l.50 | Geld-Profile / Auftrag-Profile | sans lecteur → hôte anschluss (e) |
| 21 | concept:v2_pilot_profil_1219 | c2-pilot-profil @ `6ac0003512` (via maquette) | concept:v2_pilot_1219 | pilotVorschlag einsatzleiter, fuhrpark, chefin, master · PRETS l.52 | GF + master | montée (V2Pilot) |
| 22 | concept:v2_ma_optionen_1219 | c2-ma-optionen @ `30e53ca546` | concept:v2_ecran_terrain_1217 | — (gestes existants) · PRETS l.59 | Mitarbeiter (Heute) | montée (V2TerrainMa) |
| 23 | concept:v2_stammqualitaet_1219 | c2-stammqualitaet @ `8a11ec2b68` | c2-montages (montage F14 + signal, = patchs 08, 14) | aucun seuil ; signal verwaltung + einsatzleiter, digest, 5 Wt · PRETS l.60, l.116 | Büro | montée sur c2-montages (V2LageKopf + signalPlan) |
| 24 | zwilling:chat_ereignis_1219 | c2-chat-ereignis @ `cc0e8ad3db` | migration 20261219503600 posée ; zwilling:ein_zustand_1213 ; zwilling:q2_konzept_1213 ; c2-relecture @ `9e4af07e67` fusionnée (keine-paie vert) | einsatzleiter + projektmanager, délai 4 Std., frist jour Berlin · PRETS l.65 | Einsatzleiter, Projektmanager | montée (useC2Quellen) — RETENUE |
| 25 | concept:v2_perf_1219 | c2-solveur-schnell @ `059a6eb9b8` | lot « vitesse » fusionné | aucune valeur · PRETS l.67 | alle V2-Profile | montée sur sa branche (personal) |
| 26 | concept:v2_wahrheit06_1219 | c2-audit-06 @ `206b3d17ef` | concept:v2_ecran_tafel_1219, concept:v2_chiffres_1219 | aucun seuil · PRETS l.69, l.73 | wie V2Tafel | montée (V2Tafel) |
| 27 | concept:v2_audit11_1219 | c2-audit-11 @ `86a73951d3` | — | 600 min = 10 Std./jour (ArbZG §3) · PRETS l.75 | kein Bildschirm | sans lecteur → echt.js/gesamtEcht.js (e) |
| 28 | concept:v2_versprechen_1219 | c2-audit-00-01 @ `c4f18454a4` | — | réponse absente « nicht gelesen » · PRETS l.76 | kein Bildschirm | sans lecteur → lage/modell.js (e) |
| 29 | concept:v2_antwort_1219 | c2-audit-07 @ `a4b2a8a97d` | — | 6 personnes au plus par calcul · PRETS l.78 | kein Bildschirm | sans lecteur |
| 30 | concept:v2_audit_14_15_1219 | c2-audit-14-15 @ `7f773f1b30` | — | — · PRETS l.79 | kein Bildschirm | sans lecteur → anschluss/assistent.js (e) |
| 31 | concept:v2_ziel_rahmen_1219 | c2-audit-08 @ `494af229ab` | — | réserve 1 (concept 8.1) · PRETS l.82 | Beträge chefin + master | sans lecteur (aucun importeur) |
| 32 | concept:v2_zeit_audit13_1219 | c2-audit-13 @ `5563575f1d` | concept:v2_zeit_genau_1219 | horizons = HORIZONTE · PRETS l.85 | Ansicht „plan“ | sans lecteur → EchtWochenplan (e) |
| 33 | concept:v2_audit_04_05_1219 | c2-audit-04-05 @ `abadfc75f1` | hôtes V2 allumés | kopie / auto selon écran · PRETS l.88 | wie die Hosts | montée (arbeitsstand.js) |
| 34 | concept:v2_bildschirme_1219 | c2-audit-02-03 @ `877d6372e5` | — | verspätet = échéance < jour Berlin · PRETS l.90 | kein Bildschirm | sans lecteur → mz/lage/Vergleich (e) |
| 35 | concept:v2_neuberechnen_1219 | c2-168-appelant @ `9b3f90e410` | **APRÈS branchement** echt.js | repos 660 min (ArbZG §5) · PRETS l.100 | Büro-Profile mit Dossier | sans lecteur → echt.js (e) |
| 36 | concept:v2_ressource_rueckkehr_1219 | c2-ressource-retour @ `cc7122dbab` | audit-16-1218 fusionnée | véhicule 0 min, matériel 1440 min, personne 0 min · PRETS l.102 | Disposition, Fuhrpark, Material | sans lecteur → echt.js (e) |
| 37 | concept:v2_zwilling_reel_1219 | c2-zwilling-reel @ `ba42524cac` | concept:v2_ecran_modi_1218, concept:v2_echte_daten_1217 ; échéances : concept:v2_zwilling_echt_1218 | horizon 24 Std., « bald » 48 Std. · PRETS l.103 | Büro mit „plan“ | montée sur sa branche (V2Zwilling) |
| 38 | concept:v2_population_1219 | c2-population @ `5dc7987ade` | concept:v2_pilot_profil_1219 | einsatzleiter, fuhrpark, chefin, master ; lundi → dimanche · PRETS l.104 | 15 Büro-Profile, kein neues Recht | sans lecteur → hôtes v2BildschirmFuer (e) |
| 39 | concept:v2_maxalter_1219 | c2-montages @ `0b08af51ce` (fiche créée ; aussi dans le patch 12) | c2-montages ou patch 12 | table F6 : 30 Min. / 24 Std. / 7 Tage · PRETS l.56, l.116 | Büro mit Planrecht (Quellen-Streifen) | montée sur c2-montages (anschluss/maxAlter.js) |
| 40 | concept:v2_audit_18_20_1219 | c2-audit-18-20 @ `54ec806598` | — | prix/nuit = entrée simulation, absent « nicht gemessen » · PRETS l.107 | chefin, master, einsatzleiter | sans lecteur (lecteurs réels prix/nuit et bilan) |
| 41 | concept:v2_liste_karte_1219 | c2-liste-karte @ `c1932b05d8` | concept:v2_ecran_lage_1217, concept:v2_ecran_lage_voll_1218 | vue Liste à l'ouverture, ordre blockiert→fragil→bereit · PRETS l.109 | chefin + master | montée (ansicht/karte) |
| 42 | concept:v2_audit_reste_1219 | c2-audit-reste @ `6fc8265c8a` | concept:v2_audit_04_05_1219 | — · PRETS l.114 | wer den Vergleich sieht | montée (auditreste) |
| 43 | concept:v2_fristen_fragil_1219 | c2-fristen-fragil @ `b10036fcbb` | hôte Krise (concept:v2_ecran_krise_1217) | 30 + 75 min, offre expire 18:00, repos 660 min · PRETS l.117 | Krise-Profile (Szenarien) | montée (ansicht/fristen) |
| 44 | concept:v2_inverse_reel_1219 | c2-inverse-reel @ `221143c4ed` | concept:v2_echte_daten_1217, concept:v2_inverse_1219 | 7 nuits, nuit 18–06, BETRAEGE_STANDARD, horizon 30/90 · PRETS l.120 | Vergleich-Profile ; Beträge GF | montée (ansicht/inverse) — doublon à trancher (b1bis) |

### (c2) Fiches posées pour des clés qui existent déjà (aucune clé nouvelle)

| clé | fiche (branche @ sha) | ce qui change | source |
|---|---|---|---|
| concept:v2_zeit_1216 | c2-rueckweg @ `d7a1390b49` | fiche seulement (Empfehlung: an), moteur aktiviert inchangé | PRETS l.20 |
| concept:v2_l0_1216 | c2-rueckweg @ `d7a1390b49` | idem | PRETS l.20 |
| concept:v2_autonomie_1216 | c2-rueckweg @ `d7a1390b49` | idem | PRETS l.20 |
| concept:v2_gedaechtnis_1216 | c2-lernen @ `5923740ce6` | fiche + gedaechtnis/voreinstellung.js (paires min 4, seuil 0,5, 12 sem.) | PRETS l.9, l.20 |
| concept:v2_ecran_krise_1217, concept:v2_krise_voll_1218 | c2-krise @ `72fe69ad81` | fiches complétées (Frist Mo 22:00, Freigabe 470 €, Rückfall P0) | PRETS l.8 |
| concept:v2_modell_1218 | (pose) | utilisée par c2-solveur (préférences, inventar, anfahrt) ; avertissement gardé | PRETS l.47, l.57 |

### (c3) Clés du compte 1 portées par des branches c2 (à allumer selon TES fiches)

| clé | fiche d'origine | portée par | source |
|---|---|---|---|
| concept:v2_audit16_1218 | reprise/audit-16-1218 @ `84d2f0eae9` | c2-ressource-retour | PRETS l.102 |
| concept:v2_audit_zwilling_1218, concept:v2_ecran_modi_1218, concept:v2_ecran_steuerung_1218, concept:v2_ecran_szenarien_1218, concept:v2_zwilling_echt_1218, concept:v2_zwilling_suite_1218 | reprise/p-audit-09-10-1218 @ `67287c9a67` | c2-zwilling-reel | PRETS l.103 |

### (c4) Ordre d'allumage (prérequis d'abord)

1. Prérequis du compte 1 (déjà livrés, à vérifier allumés) : concept:v2_ecran_lage_1217, concept:v2_ecran_vergleich_1217, concept:v2_ecran_wochenplan_1217, concept:v2_ecran_terrain_1217, concept:v2_ecran_krise_1217, concept:v2_echte_daten_1217, concept:v2_signal_zustaende_1218 (allumée, REPONSES 22:01).
2. Moteurs sans dépendance : concept:v2_zeit_genau_1219, concept:v2_chiffres_1219, concept:v2_messen_1219, concept:v2_niveau4_1219, concept:v2_pilot_1219, concept:v2_faisable_1219, concept:v2_inverse_1219, concept:v2_ressourcen_1219.
3. Écrans qui en dépendent : concept:v2_ecran_tafel_1219 → concept:v2_wahrheit06_1219 ; concept:v2_ecran_zeit_1219 ; concept:v2_ecran_choix_1219 ; concept:v2_ecran_nutzen_1219 ; concept:v2_pilot_profil_1219 ; concept:v2_ma_optionen_1219 ; concept:v2_audit_04_05_1219.
4. Cycle des signaux : concept:v2_signal_zyklus_1219 (après concept:v2_signal_zustaende_1218).
5. Branches à part, après leur fusion : concept:v2_perf_1219 (vitesse) ; concept:v2_zwilling_reel_1219 (après les clés 1218 de p-audit-09-10).
5bis. Livrées après 22:15 : concept:v2_liste_karte_1219 (après concept:v2_ecran_lage_voll_1218) ; concept:v2_audit_reste_1219 ; concept:v2_fristen_fragil_1219 ; concept:v2_maxalter_1219 et concept:v2_stammqualitaet_1219 (après c2-montages) ; concept:v2_inverse_reel_1219 (après la décision sur le doublon) ; concept:v2_audit_18_20_1219 (sans lecteur).
6. concept:v2_modell_ebenen_1219, concept:v2_verstehen_1219, concept:v2_equipe_1219, concept:v2_arbeit_1219, concept:v2_antwort_1219, concept:v2_ziel_rahmen_1219, concept:v2_vergleich_1219 : sans effet aujourd'hui (aucun lecteur atteint) ; inoffensives, à allumer avec leur montage.
7. **Dernière** : zwilling:chat_ereignis_1219, seulement après (i) correctif keine-paie (c2-relecture `9e4af07e67`), (ii) décision du Chef sur la migration, (iii) migration 20261219503600 posée, (iv) zwilling:ein_zustand_1213 et zwilling:q2_konzept_1213 allumées. Source : PRETS l.65, l.101.

### (c5) Clés à n'allumer qu'APRÈS un branchement par le compte 1

| clé | branchement nécessaire (fichier zone C1) | source |
|---|---|---|
| concept:v2_signal_eintraege_1219 | signalPlan.js : patch 01 (+ 00, 02) | PRETS l.31 |
| concept:v2_signal_zyklus_1219 | anschluss/marken.js + signale.js : markenAusSpuren avant signaleBilden | PRETS l.39 |
| concept:v2_events_factures_1219 | hôte v2/anschluss via geldAuftragLesen ; patchs 05, 06 | PRETS l.50 |
| concept:v2_stammqualitaet_1219 | FAIT par c2-montages (sinon patchs 08 + 14/14b + 16) | PRETS l.60, l.116 |
| concept:v2_neuberechnen_1219 | anschluss/echt.js : neuBewertungMerken(wert) | PRETS l.100 |
| concept:v2_ressource_rueckkehr_1219 | anschluss/echt.js : rueckkehrErkennen + mitRueckkehr | PRETS l.102 |
| concept:v2_population_1219 | hôtes V2 : v2BildschirmFuer au lieu de v2SichtbarFuer | PRETS l.104 |
| concept:v2_audit11_1219 | anschluss/echt.js + gesamtEcht.js | PRETS l.75 |
| concept:v2_versprechen_1219 | ansicht/lage/modell.js:22-25 ; premier écran ; Vergleich/gewinn ; ansicht/ergebnis | PRETS l.76 |
| concept:v2_audit_14_15_1219 | anschluss/assistent.js ; ansicht/ergebnis | PRETS l.79 |
| concept:v2_zeit_audit13_1219 | EchtWochenplan ; QuellenBand gesamtFrisch | PRETS l.85 |
| concept:v2_bildschirme_1219 | ansicht/mz, ansicht/lage, V2Vergleich, PrognoseIstKarte | PRETS l.90 |
| concept:v2_maxalter_1219 | FAIT par c2-montages (sinon patchs 12 + 13) | PRETS l.56, l.116 |

---

## (d) Migrations

| migration | branche @ sha | ce qu'elle fait | inverse | place dans NACH | source |
|---|---|---|---|---|---|
| 20261219503600_v2_chat_ereignis.sql | c2-chat-ereignis @ `cc0e8ad3db` (aussi dans c2-fichen, c2-integration) | nouvelle `zwilling_chat_ereignis_an()` (service_role) ; `zwilling_ereignis_profile` et `zwilling_ereignis_titel` redéfinies = corps 20261213170000 + 1 clause `chat_problem` ; `zwilling_ereignis_melden` et `zwilling_zustand_garde` NON redéfinies ; aucune table (garde wache1 non concernée) | `supabase/rollback/20261219503600_v2_chat_ereignis_inverse.sql` : remet les 2 corps de 20261213170000, laisse la fonction-clé inerte, n'efface aucun fait | dernière de la liste : après `20261218531000_v2_klassen_nachtrag.sql` (même ligne, triée) ; sur la branche elle est après 460000 (base ancienne) → conflit à résoudre à la fusion | PRETS l.65 ; sha ; merge-tree |

Vérifications : sur les 66 branches `reprise/c2-*` d'origin, les seuls fichiers ajoutés/modifiés sous `supabase/migrations` et
`supabase/rollback` sont 20261219503600 (3 branches) et **20261218510000_v2_buero_offen** (+ inverse), qui est la migration du
compte 1 portée par c2-zwilling-reel depuis p-audit-09-10-1218 (PRETS l.103). Donc **1 migration du compte 2**, aucune autre.
Recontrôle à 22:45 UTC sur les 76 branches `reprise/c2-*` : 20261219503600 est dans 10 branches (toutes héritent de c2-chat-ereignis) ;
20261218510000 aussi dans c2-zwilling-graphe-1219 (fenêtre ouverte, sans PRÊT) ; 20261218490000 → 20261218540100 (7 migrations)
seulement dans `reprise/c2-besoins-c1-1218` @ `065e192383`, qui est TA branche (base pose m). Aucune autre migration dans la plage
du compte 2 (20261219500000–599999).

---

## (e) BESOIN COMPTE 1 — consolidés, par fichier cible

Patchs : branche `reprise/c2-besoins-1219` @ `6416bc0060` (PRETS l.119), dossier `docs/plan-1217/compte2/besoins/` : **18 patchs**
(00–13, 14, 14b, 15, 16) + `BESOINS.md` qui donne l'ordre (00 avant 01/03–09 ; 12 avant 13 ; 14 OU 14b) et la raison de chaque
besoin sans patch. (La version `43bfe069b8` de 22:04, 13 patchs, est remplacée.)
Contrôle `git apply --cached` (index temporaire, aucun fichier touché), refait à 22:45 UTC : sur c2-integration `336412efdb`,
**00–13, 14b, 15, 16 s'appliquent en cumul** ; sur la pose seule `975579de5c`, 02, 12, 13, 14b échouent (ils exigent une branche c2).

État côté compte 1 (REPONSES 22:26, 22:38) :
- DÉJÀ APPLIQUÉS par ta fenêtre DOSSIER sur `reprise/c2-besoins-c1-1218` @ `065e192383` (base pose m) : B1 = patch 10 (registre.mjs l.193),
  B2 = patch 03 (v2_pilot_anhalten), B3 = patch 04 (v2_vergleich_abweichung, GF au 3e palier), B4 v2_freigabe_neu_pruefen, B5 ressource_zurueck.
  → ne pas rejouer 03, 04, 10. À l'INTEGRATION compte 2 : `pilot-173-174.test.js` l.160 à inverser (REPONSES 22:26).
- DÉJÀ APPLIQUÉS par `c2-montages` @ `0b08af51ce` : 00, 08, 11, 12 → si tu prends c2-montages, ne les rejoue pas (PRETS l.119).
- REFUSÉ à 22:26 : l'import V2_SIGNAL_EINTRAEGE et 2 profils bureau sur un pas. **Le patch 01 répond aux deux** : entrées recopiées
  EN LIGNE (pas d'import) et `v2_falsch_bereit` / `v2_nachweis_neu_pruefen` vont au seul `einsatzleiter` (porteur du pas, règle ③).
- REFUSÉ à 22:26 tant que l'alerte paie durait : patch 07 chat_problem → **alerte levée** par c2-relecture `9e4af07e67` (PRETS l.113).
- REFUSÉS / non pris, définitivement côté compte 1 : DossierWarum.jsx (Lot C), AssistentFrage.jsx (épinglé), vertretungQuelle.js (paie),
  rechnung_offen/auftrag_geaendert/stammdaten (optionnels), styles.js/manualChunks (vitesse), tailles 2.5→2.75rem sans clé.

### src/modules/signale1216/signalPlan.js (zone V2-RACCORD)

| ligne | quoi | branche d'origine | patch | source |
|---|---|---|---|---|
| SIGNALE ~l.324 | 4 entrées vague 1 (lektion_revision, v2_falsch_bereit, v2_nachweis_neu_pruefen, team_posten_ohne_loesung) sous concept:v2_signal_eintraege_1219 — recopiées, pas importées | c2-signale, c2-lernen, c2-nutzen, c2-ressources, c2-equipe | **oui : 01** (+ banc 00 sur signalPlan-1216.test.js, + 02 sur signal-eintraege-1219.test.js) | PRETS l.9, l.11, l.18, l.24, l.31 |
| ~l.233 | v2_pilot_anhalten (chefin, sofort, frist 4 Std.) — DÉJÀ posé par C1 (B2) | c2-pilot | **oui : 03** | PRETS l.25 ; REPONSES 22:26 |
| ~l.141 | v2_vergleich_abweichung (einsatzleiter, digest, frist wt 1 ; GF au 3e palier) — DÉJÀ posé par C1 (B3) | c2-vergleich | **oui : 04** | PRETS l.42 ; REPONSES 22:26 |
| ~l.211 | rechnung_offen → projektmanager, statistiker, sans frist | c2-events-factures | **oui : 05** | PRETS l.50 |
| ~l.223 | auftrag_geaendert → einsatzleiter, projektmanager, lnb, sans frist | c2-events-factures | **oui : 06** | PRETS l.50 |
| ~l.167 | chat_problem (ereignis, frist 4 Std., einsatzleiter + projektmanager, vorher regel:problem_gemeldet) | c2-chat-ereignis | **oui : 07** | PRETS l.65 |
| ~l.246 | stammdaten_unvollstaendig (Verwaltung + Disposition, 7 Tage), optionnel | c2-stammqualitaet | **oui : 08** | PRETS l.60 |
| ~l.301 | Quelle veraltet → propriétaire de la source, optionnel | c2-maxalter | **oui : 09** | PRETS l.56 |
| — | ressource_zurueck (einsatzleiter, fuhrpark, digest, frist wt 1) — DÉJÀ posé par C1 (B5) | c2-ressource-retour | non (fait par C1) | PRETS l.102 ; REPONSES 22:26 |
| — | v2_freigabe_neu_pruefen (chefin + einsatzleiter, sofort) — DÉJÀ posé par C1 (B4) | c2-168-appelant | non (fait par C1) | PRETS l.100 ; REPONSES 22:26 |
| — | type « Frist läuft ab » (Disposition + GF, délai = Restzeit), suggestion | c2-fristen-fragil | non | PRETS l.117 |
| — | texte Zusage/Absage avec la relance existante | c2-audit-07 | non | PRETS l.78 |

### scripts/v2-registre/registre.mjs (zone V2-RECETTE) et fichiers générés

| ligne | quoi | branche | patch | source |
|---|---|---|---|---|
| l.193 | reconnaître les suffixes `_121\d` et garder la clé la plus ancienne (sinon zeit perd « aktiviert ») — DÉJÀ posé par C1 (B1) | c2-equipe, c2-registre | **oui : 10** | PRETS l.24, l.46 ; REPONSES 22:26 |
| pilot/plan.js SCHLUESSEL (fichier c2) | ajouter concept:v2_liste_karte_1219 (phase pilot, LEITUNG) | c2-liste-karte | non | PRETS l.109 |
| RECETTE.md (V2-RECETTE) | régénérer après fusion ; recette-bericht date simulée + valeur par cas ; réserves staging R25, R30, R33, R35 | c2-audit-18-20 | non | PRETS l.107 |
| — | régénérer REGISTRE-LIVRAISON (`--prod <pose>`, `--tests <série>`) après fusion : sections 3.2…15.3 passent getestet | c2-getestet (+ 11 PRÊTs) | non (commande) | PRETS l.7, l.12, l.14, l.15, l.20, l.26, l.27, l.30, l.40, l.83, l.97 |
| — | régénérer fichenIndex.json et schalterManifest.json par script | toutes | non (commande) | PRETS l.21 |

### src/modules/v2/ansicht/schalter.js (C2 / hôtes)

| ligne | quoi | branche | patch | source |
|---|---|---|---|---|
| après l.23 | fonction voisine v2SichtbarFuer(clé, profil) lue par les hôtes de la phase pilote | c2-pilot-profil | **oui : 11** | PRETS l.52 |
| — | hôtes : v2BildschirmFuer(clé, { profil, konto, baustellen, teams }) à la place de v2SichtbarFuer | c2-population | non (transmis à F33) | PRETS l.104 |

### src/modules/v2/anschluss/** (zone V2-RACCORD)

| fichier:ligne | quoi | branche | patch | source |
|---|---|---|---|---|
| QuellenBand.jsx | quellenZeit({maxAlter}) sous concept:v2_maxalter_1219 (clé + fiche créées par le patch) | c2-maxalter | **oui : 12** | PRETS l.56, l.81 |
| QuellenBand.jsx | total gesamtFrisch | c2-audit-13 | non | PRETS l.85 |
| appStand.js:26 | horodater aussi une relecture réussie sans changement | c2-maxalter | **oui : 13** (après 12) | PRETS l.56, l.119 |
| quellenZeit.js | option STANDARD_FRISCHE (60 Min. n'est PAS un maxAlter) ; détecteur de contradiction (13.3) | c2-chiffres, c2-audit-13 | non | PRETS l.10, l.56, l.85 |
| echt.js | clé modell AN → mandat.praeferenz = {} avant zielSuche | c2-solveur | non | PRETS l.47, l.57 |
| echt.js | lecteurs welt.modell.inventar / fahrzeiten / anfahrten, e.inventar (aucune source aujourd'hui) | c2-solveur | non | PRETS l.57 |
| echt.js (lauf, après `CACHE.length = Math.min(CACHE.length, 4);`) | neuBewertungMerken(wert) + import | c2-168-appelant | non | PRETS l.100 |
| echt.js | rueckkehrErkennen + mitRueckkehr | c2-ressource-retour | non | PRETS l.102 |
| echt.js + gesamtEcht.js | 4 listes sur lecture réelle avec kapazitaetAusPlagen + ersteRisikoFrist | c2-audit-11 | non | PRETS l.75 |
| zusatz.js:15,26,34 | porter fuhrpark.fuehrerscheine | c2-stammqualitaet, c2-montages | **oui : 16** | PRETS l.60, l.116, l.119 |
| signale.js:18,40,47 (+ marken.js) | marques par markenAusSpuren avant signaleBilden ; marques abgeleitet par la porte existante | c2-signale-cycle | **oui : 15** | PRETS l.39, l.119 |
| (lecteurs) | lecteurs réels prix/nuit et bilan (18.5/18.6) | c2-audit-18-20 | non | PRETS l.107 |
| sicht.js + assistant | lectures déléguées par zugriff (vue perdue à l'échéance), sans AssistentFrage.jsx | c2-audit-11 | non | PRETS l.75 |
| assistent.js:88 | mitRahmen, folgewochen réel, 5 types 15.3 | c2-audit-14-15 | non | PRETS l.79 |
| rechnen.js | Worker pour « Plan prüfen » groß (< 300 ms) — lot vitesse | c2-solveur-schnell, c2-archi | non | PRETS l.17, l.67 |
| (hôte) | montage events-factures via geldAuftragLesen | c2-events-factures | non | PRETS l.50 |
| (lecteurs) | lecteurs d'instants 18.6 ; lecteur des faits datés (EchtWochenplan : zeitSchnitt, naechsteWoche, voreinstellung) ; EchtKrise | c2-nutzen, c2-ecran-nutzen, c2-ecran-zeit, c2-audit-13, c2-ressources | non | PRETS l.11, l.22, l.34, l.45, l.85 |

### src/modules/v2/ansicht/** gardés (mz, warum, selbst, ergebnis, lage, terrain)

| fichier:ligne | quoi | branche | patch | source |
|---|---|---|---|---|
| ansicht/ergebnis | brancher gedaechtnis/voreinstellung.js ; verbessertOderVerlagert ; ArbeitsstandMarke | c2-lernen, c2-audit-14-15, c2-audit-00-01, c2-audit-04-05 | non | PRETS l.9, l.76, l.79, l.88 |
| ansicht/warum (DossierWarum / modell) | appeler dossier/warumSchema.js (facultatif) ; écran « au clic » 6.7 (distinkt67 prêt) | c2-modell, c2-audit-06 | non | PRETS l.13, l.69 |
| ansicht/warum/DossierWarum.jsx:18 | style paddingLeft 0 → classe | c2-zugang | non | PRETS l.80 |
| ansicht/warum/modell.js:91 | fallLink sans échéance ni retour | c2-audit-04-05 | non | PRETS l.88 |
| ansicht/mz/modell.js:193-196 | rueckkehr : vrais protocole et fin (au lieu de vide / 24 Uhr) | c2-audit-11 | non | PRETS l.75 |
| ansicht/mz | dreiListen ; ArbeitsstandMarke | c2-audit-02-03, c2-audit-04-05 | non | PRETS l.88, l.90 |
| ansicht/selbst/stil.js:10 | boutons 2.25rem → 2.75rem | c2-zugang | non | PRETS l.80 |
| ansicht/lage/modell.js:22-25 | zu_bestaetigen rangé sous « fragil » → 4 groupes via dienstStand | c2-audit-00-01 | non | PRETS l.76 |
| ansicht/lage/modell.js:84, 95-110 + V2LageVoll | storniert / wirksamAb / ohne_bestaetigung_gearbeitet (2.2d-f) ; guillemets « » → „ “ (LANGUE) | c2-audit-02-03 | non | PRETS l.90 |
| ansicht/terrain (V2TerrainMa.jsx) | ArbeitsstandMarke ; fusion des 2 lignes de v2TerrainHeld avec tes branches terrain | c2-audit-04-05, c2-ma-optionen | non | PRETS l.59, l.88 |
| V2LageKopf.jsx:17,58 (C2, non gardé) | monter V2StammQualitaet — FAIT par c2-montages | c2-stammqualitaet | **oui : 14 / 14b** | PRETS l.60, l.116, l.119 |
| ansicht/lage, ergebnis, mz, warum, anschluss, épinglés, signalPlan, migrations 13.2/13.4, textes aktiviert | 43 points consolidés dans `docs/plan-1217/audit/AUDIT-RESTE-C2.md` §D (branche c2-audit-reste) | c2-audit-reste | non | PRETS l.114 |
| hôte V2 bureau | monter v2/arbeit + pilotSicht ; écran Abläufe (ablaeufeNachDossier) ; premier écran fuenfFragen ; Vergleich/gewinn belegteEntlastung ; V2Vergleich vergleichBericht ; PrognoseIstKarte prognoseGegenIst | c2-audit-11, c2-audit-00-01, c2-audit-02-03 | non | PRETS l.75, l.76, l.90 |
| hôte pilote | filtre de population (Einsatzleitung/Fuhrpark voient la phase Lesen) | c2-pilot | non | PRETS l.25 |
| ansicht/ergebnis (lot 9) | monter ausfuehrung/nachweis.js | c2-niveau4, c2-audit-14-15 | non | PRETS l.79 |

### Moteurs aktiviert (zeit, autonomie, ausfuehrung) — changement de résultat = décision C1

| fichier:ligne | quoi | branche | patch | source |
|---|---|---|---|---|
| v2/zeit/zahlen.js:155 | fristStand : date absente du texte rouge | c2-audit-06 | non | PRETS l.69 |
| v2/zeit/lage.js:72 | « gemeinsame Besetzung noch offen » sans contrôle commun (ERREUR latente) | c2-audit-02-03 | non | PRETS l.90 |
| v2/zeit/vertraege.js:19 vs dossier/beziehung.js:17 | deux vocabulaires de relation (ERREUR 5.3) | c2-audit-04-05 | non | PRETS l.88 |
| v2/zeit/vertraege.js | retirer l'ancien neuBewerten quand concept:v2_neuberechnen_1219 est AN pour de bon | c2-168-appelant | non | PRETS l.100 |
| v2/resilienz/fragilitaet.js (engagementMinuten) | compte le véhicule comme un poste (24 Std. au lieu de 16) — à corriger par le lot du moteur resilienz | c2-fristen-fragil | non | PRETS l.117 |
| v2/ziel/varianten.js (zielSuche) | repos par défaut 0 min contre 11 Std. au calcul direct (21/400 refusées) ; correction voisine ziel/hausregeln.js, appelants = I17 | c2-fristen-fragil | non | PRETS l.117 |
| v2/autonomie/zulaessigkeit.js:38-40 + porte zwilling_selbst_stufe_mit | ERREUR E-14.5 : Projekte suit « für alle Bereiche » au lieu de départ 2 + accord explicite | c2-audit-14-15 | non | PRETS l.79 |
| v2/ausfuehrung/ausfuehren.js:72, tore.js:104/129, autonomie/zulaessigkeit.js:49 | LANGUE (« Tür », « Geste ») | c2-audit-14-15 | non | PRETS l.79 |

### Autres fichiers

| fichier:ligne | quoi | branche | patch | source |
|---|---|---|---|---|
| AssistentFrage.jsx (épinglé) / voisin | kontextBehalten (refusé : épinglé, voie C22 seulement) | c2-audit-14-15 | non | PRETS l.79 ; REPONSES 22:26 |
| planZwilling.js (épinglé), App.jsx, tore.js, zulaessigkeit.js, lage/modell.js | 30 fautes de langue côté compte 1 (« h » → « Std. », guillemets) : rapport `docs/v2-1216/rapports/C2-LANGUE-1219.md` ; patchs en cours (I18) | c2-langue | non | PRETS l.110, l.121 |
| src/modules/v2/__tests__/keine-paie.test.js | option : élargir aux .jsx v2 (331 chaînes d'écran par modules partagés) | c2-paie-garde | non | PRETS l.111 |
| kraftstoff/geldAutopilot1214.js:50 | phrase 72 h (chemin mort) | c2-audit-04-05 | non | PRETS l.88 |
| projekte/components/LvWaechter.jsx | non relié au dossier d'incident (Projekte : manuel) | c2-audit-04-05 | non | PRETS l.88 |
| zwillingRegler/premium/leitstandStil.js:102 | filtre semaines 2.5rem → 2.75rem au doigt ; banc de largeur bande premium | c2-langsam, c2-audit-04-05 | non | PRETS l.88, l.93 |
| src/styles.js ; vite.config.js manualChunks | découpe par module (~730 Ko gzip ; geteilt-*.js ~2,5 Mo) — lot vitesse | c2-langsam | non | PRETS l.93 |
| v2/szenario/gesamt.js | 7.3 Bureau : ressourcen/buero.js a besoin du Vertretungsplan via tagesbericht/vertretungQuelle.js (**paie, non ouvert**) | c2-audit-07 | non | PRETS l.78 |
| v2/kern/vertrag.js | 7.6 priorité contractuelle dans Bedarf (R-A) | c2-audit-07 | non | PRETS l.78 |
| v2/ressourcen/kalender.js:11 (branche c2-ressources) | commentaire cite une fiche inexistante | c2-audit-07 | non | PRETS l.78 |
| slotBelegung (B2) | nachlauf | c2-ressource-retour | non | PRETS l.102 |
| base : zwilling_fakten | date d'effet et de déclaration (13.2) ; prévisions V2 non enregistrées (13.4) — migration du compte 1 | c2-audit-13 | non | PRETS l.85 |
| docs/schalter/*_1213–_1218 | 246 fiches du compte 1 avec manques (liste : `node scripts/c2-fichen/pruefen.mjs --konto1`) | c2-fichen | non | PRETS l.97 |

**Total** : 72 lignes de BESOIN (tableaux de (e)), dont **15 avec patch prêt** (01, 03–16 ; 01 couvre 4 signaux ; 00 et 02 sont
ses bancs ; 14 OU 14b) et 57 sans patch. Comptage fait par `pruefen.mjs` (colonne « patch »).
---

## (f) Décisions du Chef

| # | décision | proposition du compte 2 | source |
|---|---|---|---|
| F1 | Prix de référence : renfort par Schicht, location véhicule/jour, nuitée (sinon coût « nicht gemessen ») | prix fournis par le Chef ; jamais de paie | PRETS l.51 ; ARBITRAGES-19-1.md (c2-arbitrages @ `95ceab5b66`) A5/A6 |
| F2 | Champ « confirmé » de l'Auftrag (projekte/**, non lu) ; déclaration ferme reste manuelle | lecture seule du statut, sinon « Basis Plan » | PRETS l.51 ; A1 |
| F3 | Valider « indivisible par défaut » (+ liste des prestations fractionnables) | indivisible par défaut, `teilbar` par liste de la Disposition | PRETS l.51 ; A2 |
| F4 | Profils autorisés à une exception sur vacation confirmée | Disposition + GF | PRETS l.51 ; A3 |
| F5 | `erstesBild` par profil validé par les pilotes | table par profil, branchée par F10 | PRETS l.51 ; A10 |
| F6 | Allumer la table maxAlter (F6) | patch 12 | PRETS l.51, l.56 ; A7 |
| F7 | pilotLuecken / REGLER_SICHT : einsatzleiter et fuhrpark hors population Leitung (`src/lib/fixProfileSicht1216.js`) = décision de droits, non faite | les laisser voir la phase Lesen du pilote | PRETS l.25, l.52 |
| F8 | Migration chat_ereignis 20261219503600 : redéfinit `zwilling_ereignis_profile` (adressage service_role, pas une porte lue par un client), corps identique + 1 clause | à la décision de la COORDINATION 1 / du Chef ; le correctif keine-paie est livré (c2-relecture `9e4af07e67`) | PRETS l.65, l.101, l.113 ; REPONSES 22:15 |
| F10 | Doublon « Strategie réelle » : sous Vergleich (c2-inverse-reel) ou dans le Zwilling (c2-zwilling-reel / P-F28) | comparaison par banc confiée à I19 ; une seule des deux à allumer | PRETS l.120 |
| F11 | Valider l'écriture en zone V2-RACCORD faite par c2-montages sur ordre F33 (QuellenBand.jsx, maxAlter.js, signalPlan.js) | la prendre telle quelle ou comme patch | PRETS l.116 |
| F9 | Les 2 Baustellen du pilote (population « nicht gesetzt » = choix du Chef) | — | PRETS l.104 |

---

## (g) Rouges préexistants signalés (pas causés par le compte 2)

| rouge | cause | où | source |
|---|---|---|---|
| 6 bancs -1215 : chiffres-einsatz, einsatz-ruhig, gewohnheit-ruhig, hotfix-wochenplan, lager-zuordnen, uhrzeit-lesen | src/styles.js modifié par le commit `4d335bf1ec` du compte 1 (.ma-name-feld) ; les bancs comparent à une ancienne base → mettre à jour leur base/liste | ta pose seule @`21031e1076` | PRETS l.67, l.72 ; sha |
| warum-dossier-aus-1218 | empreinte dossier-quelle, fixture à régénérer par V2-MZ | ta pose | PRETS l.45 |
| design.klassen-existieren (classes v2e-eg-*) | antérieur, hors lot | ta pose | PRETS l.25 |
| vernetzung/stufe-v1 (ansicht/ueberwachung/register.js) | antérieur, hors lot | ta pose | PRETS l.25 |
| perf-0511 | `it.skip` présent (contrôle skipped) | ta pose | PRETS l.25 |
| `registre.mjs --check` | déjà rouge sur la base (zone V2-RECETTE) | ta pose | PRETS l.8 |
| wache1 (v2_signal_marken, zwilling_melde_puls sans classe) | corrigé par ta migration 20261218531000 (présente dans la pose `975579de5c`) | pose l en prod | REPONSES 22:15 ; sha |
| référence S01 KONZEPT-ZWILLING-1213 disparue (révision jamais fusionnée) | 113/114 références présentes | chap. 20 | PRETS l.30 |
| **à part — rouge du compte 2** : keine-paie sur c2-chat-ereignis / c2-fichen / c2-integration (et langue, paie-garde, audit-reste, montages, fristen-fragil, inverse-reel par héritage) | import transitif de la paie : chatEreignis.js → assistenten.js → data/backendFlag.js → lib/lohnEntscheide1111.js | **LEVÉ** par c2-relecture `9e4af07e67` (keine-paie 222/222), à fusionner avec c2-integration | PRETS l.101, l.111, l.113 |
| rouges hérités de c2-integration : lot6-konvergenz-1218 ④ (useC2Quellen.js importe v2/kanal hors v2), tafel-1219 ③ (V2LageKopf 4 lignes au lieu de 2), pilot-173-174 (6 fiches C2 manquantes ; l.160 à inverser), architektur-16-1-2, zeit/lot6, vergleich-r11, sicht-1218, registre-1217, chiffres-einsatz-1215 l.185-188 | bases de bancs à mettre à jour après fusion | lot I15 C2-ROUGES-BASE (ouvert 22:23, pas encore de PRÊT) | PRETS l.109, l.113, l.115, l.120 ; BESOINS.md ; REPONSES 22:26 |
