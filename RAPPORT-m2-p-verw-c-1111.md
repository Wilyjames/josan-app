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
| PR-verw-c-08 | fuhrpark : fiche véhicule périmée annule TÜV et statut | fuhrpark/repository.js:252-268 (+ :660) | TÜV de l'autre effacé | M1.c-flotte (…041625Z…a8jf) | attend |
| PR-verw-c-09 | storage : rejeu hors ligne contourne l'unicité | lib/storage.js:2369-2386 | 2 FG « Bestätigt » pour 1 personne | A.l-storage (…041629Z…py25) ; info M1.c-flotte (…041633Z…ygse) | attend |

Chaque faute est aussi envoyée à M2.chef-profils-b (même corps). Prio haute partout sauf 04 (normale).
Corrigées (VERDICT reçu) : 0. Prouvées corrigées (banc devenu vert) : 0.

## Bancs (codes nus, tête de la branche)
- `npx vitest run src/__tests__/profils-1111/verw-c-` → exit 1 voulu : 8 fichiers, 9 tests, 9 rouges.
  - verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js — 1 rouge
  - verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js — 1 rouge
  - verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js — 1 rouge
  - verw-c-04-foto-wiederherstellen-kollision.rouge.test.js — 1 rouge
  - verw-c-05-miete-zweimal-kassiert.rouge.test.js — 1 rouge
  - verw-c-06-07-kollision-zweite-taste.rouge.test.js — 2 rouges
  - verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js — 1 rouge
  - verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js — 1 rouge
- `TZ=UTC node scripts/profils-1111/verw-c-08-fahrzeug-fiche.rouge.mjs` → exit 1 voulu (témoin double clic : 1 véhicule ; faute : TÜV final vide). Relevé : `docs/PROFILS-1111/mesures/verw-c-08-fahrzeug-fiche.json`.

## Décisions prises seul (PROTOCOLE §5)
- PR-verw-c-09 va à A.l-storage : la fusion est dans `src/lib/storage.js` ; la règle contournée est dans fahrgemeinschaft (copie INFO à M1.c-flotte).
- Lit / chambre attribués deux fois : pas une faute. Le module dit lui-même « alerte, jamais blocage » (règle 15) ; par analogie avec les décisions acquises, on ne réduit pas ce qu'un profil peut faire.
- Trois pistes non retenues faute de banc déterministe ou parce qu'elles sont bornées (Rückgabe en double refusée à la décision, véhicule validé sur liste périmée, photo déposée deux fois à la main) : notées dans verw-c.md, pas de n°.

## Anti-doublon (règle du chef, 04:12Z)
- PR-verw-c-09 (seul envoi vers un fichier partagé, storage.js) : cherchée dans `suivi --moi M2 --n 200` → aucune fiche sur ce sujet (P020-F5 et PR-off-c-01 sont d'autres sujets).
- PR-gf-c-01 à 13 : aucune ne touche les fichiers de mes fautes 01 à 08 → fautes neuves (même motif, autres fichiers). PR-gf-c-14 à 16 : non ouvertes.
- PAS FAIT : comparaison avec les branches de revue `a/rev-*` et de correction non fondues. À faire au passage 2.

## Passage 2 (un seul, pas de 3e) — candidats non prouvés
1. Rückgabe du Mitarbeiter envoyée depuis deux appareils (material/repository.js:1826-1847).
2. Fahrgemeinschaft validée sur la liste de véhicules de l'écran (fahrgemeinschaft/repository.js:789).
3. Extension de PR-verw-c-09 à fuhrpark.zuordnen et kraftstoff.annehmen.
4. KundenStammdaten.jsx:118 (blob entier depuis l'état de l'écran).
5. PR-verw-c-01 dans le navigateur ; deux onglets au navigateur.

## POINT D'ARRÊT
Passage 1 fini, attend le train suivant. À la prochaine tête : `git merge` (jamais rebase), rejouer les 8 bancs + la sonde, repasser les écrans touchés, puis le « pas encore joué » de verw-c.md §9.
