# TÊTE ÉTAPE 3 — candidate à la pose (M8 seul poseur)

Auteur : M8.ersatz-m3, 25.11.2026, vers 17:30Z. Rien n'a été posé : ni staging ni prod, et aucune variable d'accès n'a été lue.

## Têtes
- Sources, relues sur origin juste avant le push :
  - `claude/pensive-fermat-3zt4wa` @ **3c77592f31** : TB.2 lot 4, au-delà de e5f71c44fb et 79a3da153c ; contient déjà fe179c1fe6 et 2bc3007e68.
  - `ersatz/tb-design` @ **36cc2059f4** : Stamm fehlerKlartext, préalable 5 de M3.
  - `ersatz/tb-purge-r4` @ **77891822c8** : banc 390000 aux bords, R1 de M3 LEVÉE (dkyq).
- **Tête finale : `ersatz/tb-etape3` @ 8347e2aea0** (8347e2aea0864cb503c92e9a7bb91b16d6f75493), poussée.
  - 293f0aa8c4 : merge --no-ff de tb-design ;
  - 8347e2aea0 : merge --no-ff de tb-purge-r4.
  - Auteur et committer : M8.ersatz-m3 <ersatz-m3@bus>, sans trailer.
- Conflits : aucun. Diff complet beeffaab26..8347e2aea0 : 52 fichiers, +1461/−78.

## Migrations à poser (nouvelles par rapport à beeffaab26, dans l'ordre)
| # | Migration | md5[:12] | Inverse (supabase/rollback/) | md5[:12] |
|---|---|---|---|---|
| 1 | 20261125390000_tagesbericht_purge_fenster_offen.sql | **6ea9004f0304** | 20261125390000_tagesbericht_purge_fenster_offen_inverse.sql | **6e4cac988370** |

Il n'y a qu'une migration. Les deux md5 sont conformes à l'attente.

Contrôle des migrations déjà en prod (jusqu'à 380000 inclus) :
- `git diff --stat beeffaab26 HEAD -- supabase/` ne montre que les 2 fichiers neufs, +430 lignes. Aucune migration existante n'a changé, ni aucun autre fichier de supabase/.
- Pour mémoire, inchangées :

| Migration | md5[:12] | Inverse | md5[:12] |
|---|---|---|---|
| 370000 | f3b31672be29 | 370000 | 2d9f915b7204 |
| 380000 | 11119bd4bbed | 380000 | aef620e19ff4 |

## Bancs (tête 8347e2aea0, TZ=Europe/Berlin, --maxWorkers=1)
| Banc | Résultat |
|---|---|
| src/modules/tagesbericht/__tests__/ | 73/73 fichiers, 1950 verts, 1 skip (1951) |
| audit-schirm-rendu + audit-knopf-ohne-grund + t44-i1/ | 3/3 fichiers, 528/528 |
| node scripts/db-manifest.mjs vergleich | exit 0, 0 écart (1022 acceptés) |

Le lien node_modules temporaire a été retiré sans barre finale, et dist/ a été effacé. `git status` est propre.

## Build
`npm run build` : OK (vite 12 s, OCR posé, SW étampé `CjrXpS7_`).
- dist/ fait 59 Mo (59472 Ko), dont dist/assets 28 Mo.
- Plus gros JS : geteilt ≈ 4,4 Mo, gate-sweep ≈ 4,2 Mo, stil ≈ 1,9 Mo.
- Avertissements INEFFECTIVE_DYNAMIC_IMPORT : préexistants, sans erreur.

## Clés que l'étape 3 introduit ou touche (toutes AUS dans la tête)
- **tagesbericht:design** : NOUVELLE, client seul, effective seulement avec tagesbericht:modul. ETAT-CIBLE la range dans les « clés client seules », sans ligne JSON. Elle porte les lots Design 1 à 4.
- tagesbericht:auftrag : touchée (G1 R1, NIT1, R2 : AuftraegeLeitung, Überblick-Datei).
- tagesbericht:datenschutz : touchée. Le bouton « Überblick als Datei herunterladen » de MeineDaten dépend de cette clé, pas d'auftrag (NIT D de M3).
- tagesbericht:modul : touchée. StammEditor passe par fehlerKlartext ; c'est visible dès que le module est allumé.
- tagesbericht:aufbewahrung_loeschen : touchée par 390000 (R4). Elle doit rester **ABSENTE** (décision M8 wet3 : appel à blanc en staging et message de comptage de M3 d'abord).
- Simplement relues par les bancs, sans changement de sens : erinnerung, vertretung, ziele, lernen, ablauf, ansicht, zielgespraech.

## Réserves ouvertes (inbox M8.ersatz-m3 depuis 15:30Z)
1. **Design L2 R1, Tag↔KW (M3 b4gq) : OUVERTE, à corriger AVANT d'allumer tagesbericht:design.**
   - Le chemin designZwei de MeinTagesbericht.jsx rend un autre arbre que celui d'hier. Passer de Tag à KW démonte la tablist et plusieurs blocs : le focus clavier est perdu et la note Übergabe en cours aussi.
   - Aucun commit de la tête ne la corrige : lots 3 et 4 sans mention, pas de banc de focus.
   - Avec la clé AUS, les octets sont ceux d'hier, donc la pose reste sans risque. M8 (wet3) demandait pourtant ce correctif DANS la tête de l'étape 3 : il manque.
2. Lots Design 3 (79a3da153c) et 4 (3c77592f31) : pas encore de verdict M3 dans l'inbox. Lot 3 et e5f71c44fb « en cours » (4ps9 16:12Z) ; lot 4 arrivé après.
3. Design L2 NIT1 à NIT5 (b4gq) :
   - seuil 1024 px sans banc ;
   - ① compare au même commit ;
   - complementary « Meine Ziele » englobe aussi Mein Zielgespräch ;
   - libellé « Lernen » face à « Vorschläge für feste Aufgaben » ;
   - banc visuel à 1024 px dans la coque.
   Aucun ne bloque.
4. 390000 :
   - R1 : **LEVÉE** @77891822c8 (dkyq).
   - R2 (non bloquant, pour la propriétaire) : le comptage à blanc mêle les fenêtres closes et les absences en cours, d'où la proposition d'un SELECT des fenêtres ouvertes dans le message de comptage de M3.
   - NIT1 à NIT3 (934t) : non bloquants.
5. G1 : R1, NIT 1 et R2 **LEVÉES** (agai). NIT A à D non bloquants. NIT D : le bouton Überblick part avec datenschutz, même quand auftrag est AUS.
6. Préalables M3 (g4pd), hors code de la tête :
   - datenschutz seulement si la sonde vollstaendig = true (0 ligne d'Angaben en prod à 16:22Z) ;
   - lernen : Admin décide (propriétaire), et le correctif S6-K ⑥ (m3/tb-g3-s6 @0f9f694682) n'est pas encore en prod, mais il est DANS cette tête (ancêtre vérifié) ;
   - diktat : essai dans un vrai Chrome ou Edge ;
   - R3 et R4 à écrire dans la fiche aufbewahrung.
   Le préalable 5 (StammEditor e.message) est réglé par 36cc2059f4, qui est dans la tête.
