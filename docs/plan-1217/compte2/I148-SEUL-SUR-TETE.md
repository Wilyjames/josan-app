# I148 — C2-SEUL-RAFRAICHIR-TETE (compte 2, 19.12.2026)

Tête d'essai mesurée : `reprise/pose-1218-n-essai` @ **99059646f0** (cherry-pick et bancs), revue sur **286ad596a3 / d3a0217aac**
après son avance (le patch-id de chaque branche est relu sur d3a0217aac). Aligné sur `A-POSER-TETE.md` (I145c, bus 465c07e7ba).
Bancs : fichier seul, `--maxWorkers=1`, TZ=UTC puis Europe/Berlin ; grep `failed|skipped|:: *$` vide sur chaque journal vert.
Aucun fichier de paie ouvert. Aucune migration. Aucun fichier épinglé touché. Aucune résolution à la main en zone interdite.

## Branches poussées par I148

| branche | sha | origine | verdict | bancs UTC / Berlin |
|---|---|---|---|---|
| reprise/c2-seul-403-relance-n2-1219b-tete | 735326ab77 | 5c6445887d | **RAFRAÎCHIE** — conflit scripts/c2-403/scan.mjs : signature `scannen` de la tête (branche/gegen) + `erschoepft` et la relance 54001 du lot | c2-403-erschoepft 3/3, c2-403-scan 11/11, lektion-libelle 3/3, gedaechtnis/voreinstellung 12/12, keine-paie 455/455 — idem Berlin |
| reprise/c2-seul-warum-liste-karte-1219-tete | d0101de91a | ae0b1acbc7 | **RAFRAÎCHIE** — seul le commit liste-karte (ae0b1acbc7) ; le commit ZUGANG 83371b0b44 est retiré (COMPLÉMENT 3 : ZUGANG reste sans clé, feuille de la tête à l'octet) | liste-karte 9/9, liste-karte-chromium 4/4, warum-dossier-aus-1218 4/4 ; avec la référence aus-octet de e43327a4f1 : aus-octet-global 8/8 — idem Berlin |
| reprise/c2-seul-aus-octet-global-1219-tete | e43327a4f1 | 9af55c7c9a | **RAFRAÎCHIE** — 9af55c7c9a + référence `aus-octet-global-1219.json` réécrite PAR LE BANC (AUS_OCTET_SCHREIBEN=1) sur la tête NUE 99059646f0. Avant : 5/8 rouge sur la tête nue (156 empreintes, référence de 8d00abc3d1) | 8/8 — 8/8. **Sur d3a0217aac : 5/8 (36 empreintes Lage)** : la référence suit la tête, elle se réécrit à la pose (même commande) |
| reprise/c2-seul-zeit-hotes-1219-tete | 9a4aa7a92e | b9a65e5d69 | poussée (union des hôtes dans zeit.test.js) ; **SANS OBJET d'après A-POSER-TETE** (zeit.test 33/33 sur la tête nue 286ad596a3) | zeit 33/33, mz-a53-e9 6/6, keine-paie 455/455 — idem Berlin |
| reprise/c2-int-solveur-reprise-1219-tete2 | f6c803fcf1 | 587b637081 | **RAFRAÎCHIE** (ajout P-14) sur 286ad596a3, après a28a7b3fdb ; `git apply --check` net | docs seuls |

## Les autres branches du lot

| branche | sha d'origine | verdict |
|---|---|---|
| c2-zugang-cle-n-1219 | c269a4e2a3 | **ABANDONNÉE** — ZUGANG déjà sans clé dans la tête, exigé par C1 (warum-dossier-aus 4/4 et zugang-c1-aus 4/4 sur la tête nue, UTC + Berlin). Aucune -tete. |
| c2-seul-keine-paie-jsx-1219 | d5fd5ad957 | **RETIRÉE** (COORDINATION 2) — remplacée par c2-seul-keine-paie-jsx-492 @ 7077bda172. Constat sur 99059646f0 : V2Pilot déjà coupé par A61 (kern/appTor.js) ; le banc voyait `V2Ausfuehrung.jsx → lib/rechte.js ⇒ lib/lohnKontoProfile.js` (import cité, cible non ouverte). |
| c2-seul-pilot-fiches-1219 | 65008aeed5 | **RETIRÉE** (I149 la rebase sur #220). Essai local non poussé : plan.js en union, REGISTRE-LIVRAISON (zone interdite) laissé à la tête, fiches C1 = tête ; pilot-173-174 2 rouges → 1 (8 fiches posées depuis sans clé du plan). |
| c2-seul-epingles-1219 | 63cd7c2ead | **RETENUE** — conflit dans le banc montages-c2-1219.test.jsx : la tête a sa propre méthode (_montagesFremd.js, 6d92b75b84, « ne pas élargir à la main »). Le seul rouge restant sur la tête : V2Dossier `<V2Stil /><ZugangC1Stil />` (00dde100b8, I137) absent de _montagesFremd → au générateur de _montagesFremd (I107/I137). |
| c2-seul-audit-10-4-1219b | 102cf1cfe6 | **DÉJÀ DEDANS** — base 4cf7d4cb31 dans la tête ; fichenIndex et schalterManifest `--pruefen` 0 sur la tête. |
| c2-seul-einmal-1219 | d4a4da78dc | **REMPLACÉE** par c2-int-einmal-pur (I129). |
| c2-seul-ma-optionen-maxalter-1219 | ac14b73ca9 | **RETENUE** (PRETS l.374). |
| c2-seul-choixwelt-repli-1219 | 518f694e9f | **DÉJÀ DEDANS** sur d3a0217aac (git cherry vide). |
| c2-seul-population-porte-1219 | cc102efa60 | **DÉJÀ DEDANS** sur d3a0217aac. |
| c2-seul-pglite-berlin-1219 | 490972f2b7 | **PASSE TEL QUEL** sur d3a0217aac : bascules-berlin-pglite 8/8 — 8/8. |
| c2-seul-allumage-simulation-1219 | 7cb3ac831f | **PASSE TEL QUEL** (99059646f0) : simulation-n.chromium 2/2 — 2/2 ; docs/scripts, ne se pose pas (A-POSER B). |
| c2-seul-appelants-a-1219b | e30ef5b986 | **PASSE TEL QUEL** (cherry-pick net) ; dans A-POSER A4. |
| c2-seul-nach-vollstaendig-1219 | 7d164d1d18 | **PASSE TEL QUEL** (cherry-pick net) ; dans A-POSER A5. |
| c2-seul-ziel-haus-1219 | 51f661bda0 | cherry-pick net ; **REMPLACÉE** par c2-int-banc-croise-b-1219-tete (A-POSER A9). |
| c2-seul-rahmen-audit08-1219 | 438332cb79 | **SANS OBJET** (A-POSER B : 10/10 sur la tête nue). |
| c2-seul-preuves-n-1219, c2-seul-rouges-pose-n-1219b | b8e7897129, dfab360023 | docs : cherry-pick net, ne se posent pas. |
| c2-seul-paie-porte-1219, c2-seul-recette-an-1219 | 842f15494e, b1a5d44730 | hors lot : bâties sur d6e8e83f61 (92 commits) → I149 (A-POSER B). |
| c2-index-besoins-1219b | 15c7f53e84 | hors lot : docs/outil d'index, autre lignée. |
| 18 autres c2-seul-* (a06-6, a54-appelants, audit-10-4-1219, banc-rang, defauts, fiches-reste, garde-cycles, lookbehind-banc, nutzen-bilanz, r33, rang, rang-delai, reinheit-paie, reinheit-paie-1219b, signal-eintraege, zeitband, zugang-c1-1219b, zyklus-couche, zyklus-traeger) | — | **DÉJÀ DEDANS** (ancêtres de la tête ou patch-id). |

## BESOIN COMPTE 1
1. `V2Ausfuehrung.jsx → lib/rechte.js ⇒ lib/lohnKontoProfile.js` sur 99059646f0 (vu par le banc keine-paie-jsx d'I135 ; c2-seul-keine-paie-jsx-492 dit 0 sortie sur 492ef8c0d9 : à confirmer sur la tête).
2. Sur la tête nue : c2-zugang-1219-chromium 15/19 (4 délais `locator.waitFor` : Lage Tafel, Nachweis, Pilot, Nutzen).
3. aus-octet-global : la référence se réécrit à chaque pose (`AUS_OCTET_SCHREIBEN=1` sur la tête nue), sinon le banc rougit dès que les écrans de la tête changent.

## I148b (tête d'essai 229fb3c467)

### (A) V2Ausfuehrung.jsx → lib/rechte.js → lohnKontoProfile
- Sur **99059646f0** (relevé statique des imports, aucun fichier paie lu) : `V2Ausfuehrung.jsx → src/lib/rechte.js → src/lib/lohnKontoProfile.js`,
  plus 19 chemins par `lib/vernetzung/ausfuehren.js → … → src/lib/woche.js / src/lib/lohn.js / src/modules/lohn/…`.
- Sur **229fb3c467** : **0 chemin**. A61 f7ce901c0b (« EntscheidungAnlegen et V2Ausfuehrung par la porte kern/appTor.js — 0 paie ») :
  V2Ausfuehrung.jsx:19 `import { appSupabase, appTorTeil, appHatRecht } from "../../kern/appTor.js";` ; plus aucun import de lib/rechte.js ni de lib/vernetzung.
  Le dépôt se fait dans l'autre sens : rechte.js:32 `import { appTorSetzen } from "../modules/v2/kern/appTor.js"; appTorSetzen({ hatRecht });`.
  rechte.js:15 importe encore `kontoProfile, istLohnRecht` de `./lohnKontoProfile.js` (cité, non ouvert) : c'est le côté app, hors V2.
- keine-paie-jsx-1219 (version de la tête) : T8 « rechte.js → lohnKontoProfile » est dans COUPES → cas `it`, **vert**, « entraîne 0 écran » ;
  V2Ausfuehrung.jsx vert. 81 + 5 expected fail, UTC = Berlin ; keine-paie 467/467 UTC = Berlin.
- Montant ou motif à l'écran par cette chaîne : **non** pour les imports statiques (0 chemin) ; imports dynamiques : la porte ne livre que `hatRecht` (booléen).
- Remède : **aucun à faire**. La forme dépôt-dans-porte (comme T4) est déjà posée par A61.

### (B) epingles : ZugangC1Stil (V2Dossier) dans la liste du banc
- L'épingle est prouvée à l'octet : `<ZugangC1Stil />` rend null avec la clé AUS (zugang-c1-aus-1219 4/4, UTC = Berlin).
- **NON FAIT, banc pas vert.** Sur 229fb3c467, 4b0bf31525 n'est PAS un ancêtre. Le banc compare donc à `BASIS = 9f927aafe1`, parent direct de
  C2-MONTAGES 7c62bc90a8 : c'est la bonne base. Contre elle, les paires de `_montagesFremd.js` (écrites contre 4b0bf31525) ne suffisent pas :
  - QuellenBand.jsx : **106 lignes contre 89** (A61 C a retiré les imports dynamiques) → la règle « même nombre de lignes » ne se règle pas par des paires de lignes ;
  - lignes d'autres lots sans paire : V2Dossier 2 (ZugangC1Stil compris), V2Vergleich 5, V2Krise 3, V2LageVoll 15 ; et 2 paires de la tête qui ne tombent plus.
  - Ajouter la seule ligne ZugangC1Stil fait seulement passer l'échec à V2Vergleich.
- Pour mettre ce banc au vert, il faut régénérer `_montagesFremd.js` contre 9f927aafe1, avec des blocs FREMD_STUECKE multi-lignes pour QuellenBand. Le fichier dit
  « ne pas élargir à la main » et n'a pas de générateur : c'est un lot à part (générateur + liste), propriétaire I107. Aucune branche poussée.
