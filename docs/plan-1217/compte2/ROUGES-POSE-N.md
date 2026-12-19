# ROUGES POSE N — côté compte 2 (fenêtre C2-ROUGES-POSE-N, lot I36 ; F54)

Preuves : pose-1218-n-essai @d740a110be + reprise/c2-rouges-pose-n-1219 @1b0bcb74f4 (fusion sans conflit) ; pour (b)(c)(e)(f) en plus
reprise/c2-rouges-base-1219 (commits cités, ou fusion entière dans un arbre jetable). Bancs seuls, --maxWorkers=1, UTC et Europe/Berlin,
`grep -E 'failed|skipped|:: *$'` vide. keine-paie (v2) 328/328 ; hf-ios garde-statique 3/3 ; build factice : 160 assets, 0 hôte réel.

| Banc | Cause | Correctif (branche @ sha) | À prendre par B |
|---|---|---|---|
| v2/anschluss/maxalter-band-1219 | épingle QuellenBand.jsx à 84 lignes non vides (base d'avant PERF-LAUF R7) ; pose m : 100 ; le patch c2 n'en ajoute aucune | épingle = 100 (même règle « aucune ligne ajoutée », même limite = la base) ; contient c2-montages b64f7bc5ef (I22) — reprise/c2-rouges-pose-n-1219 @ 73c87d6e8e | oui (à la place de c2-montages b64f7bc5ef seul) |
| v2/anschluss/sicht-1218 ④ (+ vergleich-r11 ③) | v2/vergleich/echt.js importait anschluss/echt.js hors LAUF_LESER | DÉJÀ LÀ : c2-rouges-base ab13ac3856 + ab2b40aafe (non refait ; mon doublon 267d11c030 retiré par 49f4fda782) | oui, par c2-rouges-base |
| chiffres-einsatz-1215 ⑤ | useC2Quellen.js : l'import F16 sur une NOUVELLE ligne en bas → 144 lignes au split, base 68cdb3a561 : 143 | import posé sur la dernière ligne existante (« } import … »), même évaluation, même sortie ; retrait exact de F16 dans le banc ajusté — reprise/c2-rouges-base-1219 @ ad4ec5687a (sur 7d5b2b27c1 + 99c5fc88e2) ; 20/20 sur pose n | oui, par c2-rouges-base |
| m2-t12/t12-etat-cible-pglite | ETAT-CIBLE.json sans read_from « zwilling:chat_ereignis_1219 » (lu par 20261219503600, V2 F16) | entrée ajoutée (null = AUS, fiche zwilling-chat-ereignis-1219.md) — reprise/c2-rouges-pose-n-1219 @ 1e0ce3c49a | oui |
| v2/zeit/zeit.test | hôte useC2Quellen → v2 non nommé | DÉJÀ LÀ : c2-rouges-base 99c5fc88e2 (hôte = ansicht/kanal/chatHost.js) + 8ee063b7cc. ATTENTION : c2-recette-an 8ac46e10ac nomme l'ancienne cible (kanal/chatEreignis.js) : à la fusion, garder la ligne de rouges-base | oui, par c2-rouges-base |
| v2/anschluss/lot6-konvergenz-1218 ④ | useC2Quellen.js importait v2/kanal en direct (planspiel quartiere : déjà admis par le compte 1 dans d740a110be) | DÉJÀ LÀ : c2-rouges-base 99c5fc88e2 (relais v2/ansicht/kanal/chatHost.js) | oui, par c2-rouges-base |
| v2/pilot/pilot-173-174 | ① les 21 fiches concept-v2-* du compte 1 (pose m/n) n'étaient pas des clés de pilot/plan.js (rouges-base ef0ec17eb0 + f7855771c0 ne range que les clés c2) ; ③ v2_pilot_anhalten est maintenant dans signalPlan.js (besoins-c2) | 21 clés rangées par phase (ligne Profil), bloc à part : plan.js fusionne SANS conflit avec rouges-base ; ③ vérifie la présence et la forme ; saut : 10 clés Pilot — @ 293dc7cde2 + 1b0bcb74f4 | oui ; à la fusion de rouges-base, pilot-173-174.test.js l.76 : garder « von: 10 » |
| v2/ansicht/warum/warum-fahrten-1218 ③ (F54) | la ligne d'import de V2Krise.jsx porte aussi nachweisDazu (C2-RESSOURCES), ArbeitsstandMarke (C2-AUDIT-04-05), et la porte v2SichtbarFuerIch (C2-MONTAGES F33) | méthode 1058-c : retrait des 3 compléments c2 en paires exactes, tolérance inchangée ; contre-épreuves : espace hors complément (l.64) → rouge, espace dans un complément c2 (l.13) → rouge — @ 8642a057a3 | oui |

BESOIN COMPTE 1 : ligne « **Profil** : » (allemand) dans docs/schalter/concept-v2-parallel-1218.md et concept-v2-vertraege-echt-1218.md (fenêtre V2) :
absente même sur pose-1218-m @e1543740a3 ; c'est le dernier rouge de pilot-173-174 ① (17/17 dès que les deux lignes sont là, vérifié dans un arbre jetable).

## Suite — rouges vus sur pose n @2dabda9b7e + c2-integration @3fe2e0148c + c2-rouges-base + c2-rouges-pose-n (arbre jetable, conflits selon POSE-N-DELTA-C2)

Preuve finale (UTC et Europe/Berlin, chaque banc seul, --maxWorkers=1, grep vide) : t12 6/6 · lot6 10/10 · maxalter-band 4/4 · montages-c2 8/8 · ma-optionen 11/11 ·
tafel 15/15 · warum-fahrten 23/23 · architektur-16-1-2 97/97 · signal-eintraege 19/19 · vergleich-r11 10/10 · zeit 33/33 · rueckkehr 15/15 · keine-paie 348/348 ·
hf-ios 3/3 · sicht-1218 17/17 (AVEC les 2 patchs du compte 1 ci-dessous). Build factice : 161 assets, 0 hôte réel.

| Banc | Cause | Correctif (branche @ sha) | À prendre par B |
|---|---|---|---|
| architektur-16-1-2 ⑤ | F30 ressourcen/rueckkehr.js (dans la pose n) importait personal/lesen/planLesen.js → arête ressourcen → personal hors §1b | copie de `personSchluessel` sur la même ligne, égalité prouvée (≈410 cas) ; contre-épreuve : copie altérée → rouge — c2-rouges-pose-n @ dddd250cef (commit isolé, cherry-pickable sur l'intégration) | oui |
| signal-eintraege-1219 (2) | besoins-c2 (compte 1) a recopié les 4 types dans signalPlan.js ; le banc disait « pas encore » | le banc vérifie la recopie : une fois, sous concept:v2_signal_eintraege_1219, même nom/canal/délai/moment/fin/pas/1er destinataire, destinataires ⊆ les nôtres ; contre-épreuve : délai changé → rouge — c2-rouges-pose-n @ 882827996b | oui |
| montages-c2-1219 ④ | rouge AUSSI sur c2-rouges-base seule (V2LageVoll : 3 lignes C2-ZUGANG + 2 montages > 4) ; pose n : lignes V2-MZ, QUELLEN, TERRAIN, P-B, warum sur les hôtes ; QuellenBand 106 lignes (R7) contre 89 | 1058-c : `_montagesFremd.js` = 28 paires exactes [ligne d'aujourd'hui, ligne de base] + 1 morceau exact ; QuellenBand comparé à la pose m d25b2dccd9 quand R7 est là ; même règle, limite 4 ; contre-épreuves : espace dans une ligne QUELLEN → rouge, 5e ligne → rouge — c2-rouges-base @ 8a9c38a39d | oui, par c2-rouges-base |
| ma-optionen-1219 ④ | rouge AUSSI sur c2-rouges-base (C2-AUDIT-RESTE, 2 lignes) ; pose n : QUELLEN standOder (+1 LIGNE : 131/130), RECETTE-AN (2 lignes) ; MaHeute/App changés depuis la pose l par le compte 1 | 6 paires exactes (null = ligne d'un autre lot retirée) ; MaHeute/App : aucune mention de ma-optionen et le lot 30e53ca546 ne les touche pas ; contre-épreuves → rouge — c2-rouges-base @ aaa9e835d5 | oui, par c2-rouges-base |
| warum-fahrten-1218 ③ (F54 suite) | avec l'intégration, V2Krise porte aussi C2-FRISTEN-FRAGIL (import + enveloppe du retour) | 2 paires exactes de plus — c2-rouges-pose-n @ 85864e4dd9 | oui |
| tafel-1219 | — | DÉJÀ LÀ : c2-rouges-base 8ee063b7cc (vert ici 15/15) | par c2-rouges-base |
| sicht-1218 ④ | 2 lecteurs de anschluss/echt.js hors anschluss : ansicht/zwilling/reel.js (c2 F28, lit le calcul brut l.a/l.g/l.welt et filtre lui-même) et ansicht/zwilling/echt.js (compte 1, DOSSIER 3482bb771c, `montagVon`) | aucun correctif c2 seul n'est possible sans toucher anschluss (zone interdite) : reel.js n'a pas d'appelant dans LAUF_LESER (ReelModi ← V2Zwilling), le rendre « pur » déplace le rouge. Patchs prêts : `patchs-rouges-pose-n/01-sicht-reel-anschluss.patch` (reel.js → anschluss/reelEcht.js, inscrit dans LAUF_LESER et AUSGAENGE ; reel.js devient un relais `export *` ; zwilling-reel lit les deux sources) et `02-sicht-zwilling-echt-montagVon.patch` (une ligne, montagVon recopié à l'identique). Avec les deux : sicht 17/17, zwilling-reel 24/24, zwilling-graphe 17/17, wochen-montag 7/7, zwilling-echt 16/16, keine-paie 348/348 | BESOIN COMPTE 1 (V2-RACCORD pour 01, DOSSIER pour 02) ; s'appliquent sur pose n + intégration |

BESOIN COMPTE 1 (à jour) :
1. sicht-1218 : appliquer les patchs 01 (V2-RACCORD, anschluss) et 02 (DOSSIER, zwilling/echt.js).
2. pilot-173-174 ① : ligne « **Profil** : » dans concept-v2-parallel-1218.md et concept-v2-vertraege-echt-1218.md (seul rouge restant, 16/17).
3. chiffres-einsatz-1215 ⑤ : `src/styles.js` diffère de la base 68cdb3a561 (compte 1, hors c2).
4. lot6-konvergenz : planspiel1215/lesen/quartiere.js → v2/kern (PLANSPIEL-2 E5) — déjà admis dans la pose n @d740a110be.
