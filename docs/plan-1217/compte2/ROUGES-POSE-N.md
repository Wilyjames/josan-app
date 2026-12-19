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
