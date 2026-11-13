# RAPPORT m2/p-verw-c-1111 — M2.p-verw-c (poste n°48, axe C = collisions)

Profils Verwaltung / Lagerist / Fuhrpark · base 2a8b95bc09 (train 30) · local seulement.
Détail écran par écran : `docs/PROFILS-1111/verw-c.md`.

## Fait
- Harnais local : `scripts/profils-1111/verw-c-harnais.mjs` (copie de gf-c-harnais : vrai build, monde de banc, Chromium, écritures comptées, frein de réponse). 3 rôles connectés, 0 appel hors 127.0.0.1.
- 8 écrans × 6 familles de collision passés (lecture du code de toutes les portes d'écriture + bancs sur les vraies portes + 1 sonde navigateur).
- 9 fautes neuves prouvées par un banc rouge et routées. 2 fautes retrouvées déjà connues (P064-02, P044-2) : citées, pas rouvertes.
- Aucun fichier de l'app modifié.

## Fautes

| N° | Sujet | Fichier:ligne | Mesure avant | Routée à (id du message) | Verdict |
|---|---|---|---|---|---|
| PR-verw-c-01 | material : fiche d'article périmée écrase le stock | material/repository.js:783, :805 | bestand 10 au lieu de 25 | M1.c-material (…041453Z…0bvp) | attend |
| PR-verw-c-02 | material : Ausgabe par lot renvoyée | material/baustellenQr.js:91-108 | 2 mouvements, 4 dehors pour 2 | M1.c-material (…041457Z…ap23) | attend |
| PR-verw-c-03 | dateien : suppression croisée avec déplacement | dateien/repository.js:470, :482-483, :583 | 1 fantôme, photo dans 2 Kästen | M1.r30b (…041501Z…0vm1) | attend |
| PR-verw-c-04 | dateien : restauration en collision | dateien/repository.js:583, :588-590 | erreur pour un geste réussi | M1.r30b (…041505Z…mez3) | attend |
| PR-verw-c-05 | unterkunft : loyer encaissé deux fois | unterkunft/repository.js:1750-1756 | Ist 1800 pour Soll 900 | M1.r28 (…041509Z…035y) | attend |
| PR-verw-c-06 | unterkunft : maison supprimée, Zuordnung orpheline | unterkunft/repository.js:182, :190, :221 | maison 0, Zuordnung 1 | M1.r28 (…041513Z…jpk6) | attend |
| PR-verw-c-07 | verwaltung : Schein neuf, Personalakte en double | verwaltung/repository.js:823-825, :844, :848, :854 | registre 1, Akte 2 | M1.r29a (…041621Z…zy28) | attend |
| PR-verw-c-08 | fuhrpark : fiche véhicule périmée annule TÜV et statut | fuhrpark/repository.js:252-268 (+ :660) | TÜV de l'autre effacé | M1.c-flotte (…041625Z…a8jf) ; doublon signalé (…084059Z…o362) | **= P069-09** (corrigée sur a/rev-fuhrpark-1111 @523f17aa0, pas encore au train) |
| PR-verw-c-10 | fahrgemeinschaft : véhicule validé sur la liste de l'écran | fahrgemeinschaft/repository.js:789, :80-86 | « Bestätigt » avec un véhicule en Werkstatt | M1.c-flotte (…084055Z…9pgw) | attend |
| PR-verw-c-09 | storage : rejeu hors ligne contourne l'unicité | lib/storage.js:2369-2386 | 2 FG « Bestätigt » pour 1 personne | A.l-storage (…041629Z…py25) ; info M1.c-flotte (…041633Z…ygse) | attend |

Chaque faute est aussi envoyée à M2.chef-profils-b (même corps). Prio haute partout sauf 04 et 10 (normale).
Corrigées (VERDICT reçu) : 0. Prouvées corrigées (banc devenu vert) : 0.

## Bancs (codes nus, tête de la branche)
- `npx vitest run src/__tests__/profils-1111/verw-c-` → exit 1 voulu : 9 fichiers, 11 tests, 10 rouges (+ 1 témoin vert dans 10).
  - verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js — 1 rouge
  - verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js — 1 rouge
  - verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js — 1 rouge
  - verw-c-04-foto-wiederherstellen-kollision.rouge.test.js — 1 rouge
  - verw-c-05-miete-zweimal-kassiert.rouge.test.js — 1 rouge
  - verw-c-06-07-kollision-zweite-taste.rouge.test.js — 2 rouges
  - verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js — 1 rouge
  - verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js — 1 rouge
  - verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js — 1 rouge, 1 témoin vert (passage 2)
- `TZ=UTC node scripts/profils-1111/verw-c-08-fahrzeug-fiche.rouge.mjs` → exit 1 voulu (témoin double clic : 1 véhicule ; faute : TÜV final vide). Relevé : `docs/PROFILS-1111/mesures/verw-c-08-fahrzeug-fiche.json`.

## Décisions prises seul (PROTOCOLE §5)
- PR-verw-c-09 va à A.l-storage : la fusion est dans `src/lib/storage.js` ; la règle contournée est dans fahrgemeinschaft (copie INFO à M1.c-flotte).
- Lit / chambre attribués deux fois : pas une faute. Le module dit lui-même « alerte, jamais blocage » (règle 15) ; par analogie avec les décisions acquises, on ne réduit pas ce qu'un profil peut faire.
- Trois pistes non retenues faute de banc déterministe ou parce qu'elles sont bornées (Rückgabe en double refusée à la décision, véhicule validé sur liste périmée, photo déposée deux fois à la main) : notées dans verw-c.md, pas de n°.

## Anti-doublon (règle du chef, 04:12Z)
- PR-verw-c-09 (seul envoi vers un fichier partagé, storage.js) : cherchée dans `suivi --moi M2 --n 200` → aucune fiche sur ce sujet (P020-F5 et PR-off-c-01 sont d'autres sujets).
- PR-gf-c-01 à 13 : aucune ne touche les fichiers de mes fautes 01 à 08 → fautes neuves (même motif, autres fichiers). PR-gf-c-14 à 16 : non ouvertes.
- PAS FAIT : comparaison avec les branches de revue `a/rev-*` et de correction non fondues. À faire au passage 2.

## Passage 2 (un seul, fait) — verdict des 5 candidats
1. Rückgabe du Mitarbeiter depuis deux appareils (material/repository.js:1826-1847) — **écarté** : la 2ᵉ Rückgabe est refusée à la décision, le stock reste juste ; aucune perte, aucune double attribution.
2. Fahrgemeinschaft validée sur la liste de véhicules de l'écran — **prouvé : PR-verw-c-10** (banc rouge, routé M1.c-flotte + double au chef).
3. Extension de PR-verw-c-09 à fuhrpark.zuordnen et kraftstoff.annehmen — **= PR-verw-c-09** : même cause, même fichier (storage.js:2369-2386) ; la porte « nachPruefung » proposée les couvre en y ajoutant leurs règles. Pas de n° neuf (règle anti-doublon : même fichier).
4. KundenStammdaten.jsx:118 (blob entier) — **écarté** : l'écriture est conditionnelle sur la version (CAS) ; une collision réelle abandonne avec un toast, rien n'est perdu. La piste « version rafraîchie sans le blob » n'a pas de banc déterministe.
5. PR-verw-c-01 et deux onglets au navigateur — **non joué** : la faute est déjà prouvée sur les vraies portes (vitest) ; la jauge d'usage du compte est en alerte (ordre du chef : économie, pas de 3ᵉ passage).

## Comparaison avec les revues a/rev-* et a/corr-verwaltung-1111
Diffs relus contre la base 2a8b95bc0 (fonctions de mes fautes) et messages de commit de toutes les a/rev-* :
- PR-verw-c-08 = **P069-09** (a/rev-fuhrpark-1111 @523f17aa0). Message court à M1.c-flotte. Fait neuf : la correction dépend de `vorher` envoyé par l'écran ; Ereignis ✎ (:660) n'est pas couvert.
- PR-verw-c-01, 02 (material) : aucune branche a/rev-material ; rien de trouvé ailleurs → restent neuves.
- PR-verw-c-03, 04 (dateien) : a/rev-dateien et a/rev-papierkorb ne touchent pas fotoLoeschen / fotoWiederherstellen → neuves.
- PR-verw-c-05, 06 (unterkunft) : a/rev-unterkunft ne touche ni erfassen ni loeschen → neuves.
- PR-verw-c-07 (verwaltung) : a/corr-verwaltung touche la PSA (P044-2, déjà connue), pas dokumentSpeichern → neuve.
- PR-verw-c-09 (storage) : a/rev-lib (P020-F5, lecture hors ligne) ne touche pas la fusion → neuve.

## « Pas encore joué » (verw-c.md §9)
Non joué au passage 2 (jauge d'usage). Reste : PR-verw-c-01 au navigateur, deux onglets au navigateur, DokumentAnsicht.jsx et outboxIdb.js (éteint).


## Rejeu au TRAIN 30 (prod @b8f4157fed) — fait par le chef M2.chef-profils-b, 11.11 ~09:40Z
Fenêtre archivée (quota de sessions du compte M2) ; rejeu fait par le chef sur cette branche après `git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC.
- 9 fichiers de bancs vitest `src/__tests__/profils-1111/verw-c-*.rouge.test.js` (10 fautes PR-verw-c-01…10) : **9/9 encore ROUGES** (code 1 chacun ; 0 erreur d'import : ce sont les vraies assertions ; le témoin de 10 reste vert).
- Sonde navigateur verw-c-08 non rejouée (la même faute est rouge en vitest).
- Verdict : **aucune des 10 fautes n'est corrigée par le train 30** (aucun VERDICT reçu). Toujours ouvertes chez leurs propriétaires.

## POINT D'ARRÊT
Train 30 rejoué (9/9 fichiers vitest rouges). Attend le train suivant (31).

Passage 2 fini, attend le train suivant. À chaque INFO « TRAIN n en prod » : `git merge` (jamais rebase), rejouer les 9 bancs + la sonde 08, repasser les écrans touchés.

## Rejeu au TRAIN 31 (candidate @40295b7045) (prod @d39850566f) — par le chef M2.chef-profils, 11:39Z
Fenêtre archivée ; `git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC. Rouges : 9, verts : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` : code 1, rouge ; Tests 1 failed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` : code 1, rouge ; Tests 2 failed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au TRAIN 31 en prod (@d39850566f) — par le chef M2.chef-profils, 11:45Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 9, verts : 0, bancs cassés : 1.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : [33m[INEFFECTIVE_DYNAMIC_IMPORT] [0msrc/lib/verlauf.js is dynamically imported by src/lib/storage.js, src/modules/diagnose/errorLog.js, src/modules/dokumentat ; 

## Rejeu au TRAIN 31 en prod — sondes navigateur rejouées (TMPDIR court : le 1er passage cassait Chromium) (@e7cd763130) — par le chef M2.chef-profils, 12:04Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 10, verts : 0, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":null,"tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:47Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 10, verts : 0, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":null,"tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au EXPRESS 31e en prod (@391e5d4592) — par le chef M2.chef-profils, 13:58Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 10, verts : 0, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":null,"tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au EXPRESS 31f en prod (@3ec56f5625) — par le chef M2.chef-profils, 14:13Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 8, verts : 2, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":null,"tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au TRAIN 32a en prod (@3ec56f5625) — par le chef M2.chef-profils, 14:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 8, verts : 2, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":null,"tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:36Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 7, verts : 3, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:07Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 7, verts : 3, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@50b269f5a7) — par le chef M2.chef-profils, 15:40Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 7, verts : 3, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@dcf2597a06) — par le chef M2.chef-profils, 16:21Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 7, verts : 3, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@ce9a01c266) — par le chef M2.chef-profils, 18:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 7, verts : 3, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au TRAIN 32b EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:58Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 7, verts : 3, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 7, verts : 3, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@5e8e53fdf1) — par le chef M2.chef-profils, 19:58Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 7, verts : 3, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"✓ Fahrzeug gespeichert","hors_127":0}

## Rejeu au EXPRESS 32h EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@9a67ffc849) — par le chef M2.chef-profils, 21:06Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 7, verts : 3, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@9a67ffc849) — par le chef M2.chef-profils, 21:10Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 7, verts : 3, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au EXPRESS 32i EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:34Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 7, verts : 3, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@cb69b5f7e8) — par le chef M2.chef-profils, 22:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 7, verts : 3, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@34e8932e3e) — par le chef M2.chef-profils, 22:48Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 7, verts : 3, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:10Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 7, verts : 3, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 23:58Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 7, verts : 3, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:14Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 7, bancs cassés : 0.
- `verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-04-foto-wiederherstellen-kollision.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-05-miete-zweimal-kassiert.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-06-07-kollision-zweite-taste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-c-08-fahrzeug-fiche.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-verw-c-08","ecran":"Fuhrpark › Fahrzeugliste","double_clic_vehicules":1,"tuev_final":"2028-12-01","tuev_attendu":"2028-12-01","toast_A":"","hors_127":0}
