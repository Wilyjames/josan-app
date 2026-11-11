# RAPPORT — a/rev-mateam-1111 (M1.t-mateam : maTeamB1, maTeamB2 — Team point 3, vocal côté Mitarbeiter)

Reprise de la Revue 30 (autre compte, rapport complet : `docs/REVUE-1111/rev-mateam.md`, tête reprise fb1ba0aaf5).
Ce fichier ajoute ce qui a été fait par M1.t-mateam le 11.11.

## 1. Fait (commits sur a/rev-mateam-1111)
| # | Commit | Quoi |
|---|---|---|
| 0 | 52c897589 | merge de origin/coord/train-ecrans-5 ; a/mod-mateam-1111 @1c82a91eab déjà contenue ; RENDU wagon à A |
| 1 | c240e9363 | eslint maTeamB1/B2 à 0 : 12 × `__dirname` → `import.meta.dirname` dans 8 bancs (TeamVollbild : remplacé au n°3) |
| 2 | 1719d6b5e | merge de a/lot-m-ma-schnell-1111 @e970f0207c (VERDICT A.file : sortie au train 33, conflit TeamMaB1.jsx) — conflit résolu (deux imports gardés) |
| 3 | 0dd0fcfc3 | F22b : le hook `useTeamVollbild` sort dans `useTeamVollbild.js`, TeamVollbild.jsx n'exporte que le bouton — SANS `eslint-disable` |
| 4 | 4c7c3681c5 | PR-ma-c-02 (M2, MAJEUR) : Chat Disposition — champ vidé et « Gesendet » seulement après un verdict favorable ; refus → texte gardé ; verrou anti-double envoi (`dispoSenden`) |
| 5 | 7617bc20aa | Vidéo V-08 (MAJEUR) Gesendet → feuille de détail dans Team (`GesendetBlatt`) ; V-07 pastille Für dich = compte de l'écran (`fuerDichPastille`) ; V-03 seed `faeden` ; V-01 déjà corrigé par lot-m (`bauAktiv`) |
| 6 | de7d593ab | **TEAM POINT 3** : le vocal côté Mitarbeiter dans le fil de Team (TeamFil) |
| 7 | (merge) | merge de origin/coord/train-ecrans-5 @fddbebab1 (express 30b) |
| 8 | 349273123 | PR-ma-c-07 (M2, MAJEUR) : groupe / Alle et SAKRA — la suite tapée pendant l'envoi reste (`brouillonNachSenden`) |
| 9 | 4c74b32e09 | PR-ma-l-06 (M2, lenteur) : deux lectures de Für dich en vol → une requête (`teamLeser`) ; le 2e lecteur était déjà coupé |
| 10 | b7ec0aa088 | PR-ma-c-06 (M2, MAJEUR) : brouillon par fil en sessionStorage (`teamEntwurf.js`) — TeamFil, DispoFaden, groupe/Alle, SAKRA |
| 12 | 09c1eb4f4 | revue (collisions) : canal SAKRA — deux Entrée rapides = deux messages → verrou synchrone (`sendeSperre.js`) ; clé d'idempotence côté ln routée à M1.r26 |
| 13 | 29d14a3c0 | revue (CSS) : GesendetBlatt — icône invisible hors de .mx-team (vide de 96 px en 390) retirée ; sonde `werkzeug/gesendet-blatt.cjs` |

## 2. Team point 3 — le vocal côté Mitarbeiter
- Constat (RAPPORT-claude-komm-12-b §4.3) : « envoi seulement côté Dispo ; le Mitarbeiter ne peut qu'écouter ». Sur la tête, dans le fil de Team de tous les jours (TeamFil), le Mitarbeiter ne pouvait NI enregistrer NI écouter : la bulle montrait le texte de repli « 🎤 Sprachnachricht (0:42) » ; l'outil n'existait que dans ChatFil (« Alle Funktionen »).
- TRANCHÉ (PROTOCOLE §5) : brancher dans TeamFil les pièces EXISTANTES du chat (ChatSprache.jsx : `SpracheAufnahme`, `SpracheBlase` ; `sprache/vertrag.js` : les bornes) et le serveur DÉJÀ EN PROD (20261108220200 `ma_chat_sprache_ablegen/_lesen/_archivieren`, porte du fil `chat:konv:<id>` ; 20261108220400 : 90 jours). Raison : aucune règle recopiée, aucune migration, aucune borne neuve dans src/lib ; capacité ajoutée (rien de réduit) → pas d'interrupteur AUS.
- Fichiers : `teamSprache.js` (son puis bulle ; même id au rejeu → pas de second son ; refus Nur-Ansicht / archivé / 42501 / 54000 avec leur phrase), `SpracheInhalt.jsx` (lecteur ; échu après 90 j ; retiré → « Gelöscht »), `TeamFil.jsx` (micro dans la saisie quand le champ est vide, à la place de l'envoi ; pendant la prise la saisie s'efface), `team-sprache.css` (jetons MA, sans px brut ; à part pour que team-b1.css garde sa borne < 80 règles).
- Hors poste, noté : DispoFaden (state:msgs) n'a pas de canal serveur pour le son (il faudrait un lecteur côté Dispo dans App.jsx + un stockage) → pas fait ; le vocal MA ↔ Dispo passe par les fils de chat.
- Le lecteur côté Dispo des vocaux posés par un Mitarbeiter dans un fil de Baustelle est celui de ChatFil/MaChatSchichten (inchangé).

## 3. Défauts trouvés / corrigés (avec leur banc)
| Faute | Où | État | Banc (rouge avant → vert après) |
|---|---|---|---|
| F22b TeamVollbild.jsx:41 | maTeamB1 | CORRIGÉE sans eslint-disable | `__tests__/f22b-vollbild-ohne-disable.test.js` (3/3 rouges) |
| F22b chatsZeilen.js:16/109, nachrichtText.js:24 | maTeamB1 | déjà corrigées sur la branche | eslint 0 |
| PR-ma-c-02 DispoFaden.jsx:50-52 | maTeamB1 | CORRIGÉE | `__tests__/pr-ma-c-02-dispo-urteil.test.js` (5/5 rouges) |
| V-01 TeamMaB1.jsx:115 | maTeamB1 | corrigée par lot-m (fusionné) | `__tests__/lot-m-alle-funktionen-bau.test.jsx` |
| V-07 TeamMaB1.jsx:215 | maTeamB1 | CORRIGÉE | `__tests__/v07-v08-gesendet-und-zahl.test.jsx` |
| V-08 TeamMaB1.jsx:147 | maTeamB1 | CORRIGÉE (voie 1, rien dans App.jsx) | idem |
| V-03 seed | maTeamB1 (part seed) | CORRIGÉE ; part dépôt démo → M1.t-chat (bus 20261111T091424Z) | `__tests__/v03-seed-faeden.test.js` (3/4 rouges) |
| Team point 3 | maTeamB1 | FAIT | `__tests__/team-punkt3-sprache.test.jsx` + sonde `werkzeug/sprache-team.cjs` |
| PR-ma-c-07 MaTeamUnterSchirm.jsx:78/:113 | maTeamB2 | CORRIGÉE | `maTeamB2/__tests__/pr-ma-c-07-tippen-waehrend-senden.test.js` (1/2 rouge) |
| PR-ma-l-06 useTeamFuerDich.js:49 + useTeamMaChats.js:72 | maTeamB1 | CORRIGÉE (le 2e lecteur l'était déjà) | `__tests__/pr-ma-l-06-fuer-dich-einmal.test.js` (2/4 rouges) |
| PR-ma-c-06 DispoFaden.jsx:31, MaTeamUnterSchirm.jsx:44, TeamFil | maTeamB1/B2 | CORRIGÉE (brouillon) ; « rouvrir le dernier fil » NON fait (le brouillon suffit, la navigation reste celle d'avant) | `__tests__/pr-ma-c-06-entwurf-reiterwechsel.test.js` (1/3 rouge) + sonde `werkzeug/entwurf-reiter.cjs` |

Le banc `.rouge` de M2 (PR-ma-c-02, branche m2/p-ma-c-1111) lit le texte « await setMsgs( » : il reste rouge sur la forme ; le verdict est lu dans `dispoSenden` (dit à M2 dans l'ack).

## 3 bis. Revue en profondeur (faite sans faute routée)
- Collisions, double envoi : TeamFil (clé `sendeSchluessel` gardée), groupe (id `entwurf` gardé : idempotent), Disposition (verrou `dispoSenden`), vocal (verrou de SpracheAufnahme + id gardé) : sûrs ; SAKRA : CORRIGÉ (n°12).
- Hors ligne rejoué : DispoFaden — l'écriture part en file et la promesse se résout (storage.js, file d'attente) → « Gespeichert … sobald wieder Netz da ist » reste juste après PR-ma-c-02 ; un refus ferme garde le texte.
- Temps réel : brouillon par fil indépendant des messages qui arrivent (PR-ma-c-06) ; la suite tapée pendant l'envoi reste (PR-ma-c-07).
- Lenteur : une lecture de Für dich par ouverture (PR-ma-l-06) ; les bulles gardées de lot-m le restent avec le brouillon (setter stable, bancs lot-m-*-frappe verts).
- CSS 3 tailles : saisie vocale (sprache-team.cjs) et feuille Gesendet (gesendet-blatt.cjs) à 390 / 820 / 1440 : aucun débordement ; les 15 fils de la liste Team (Baustellen, Abteilung, Disposition, groupes, Sakra-Kanal, Schwarzes Brett) ouverts un par un aux 3 tailles : aucune barre horizontale, écran et saisie dans la largeur, Zurück → liste (werkzeug/alle-faeden-breiten.cjs → 0).

## 4. Chiffres
- Sonde vocal (390 / 820 / 1440) : micro 48 × 48 ; débordement de la saisie 0 aux trois tailles ; barre de prise sur une rangée.
- eslint maTeamB1 + maTeamB2 : 13 erreurs → 0.

## 5. Migrations
Aucune.

## 6. Bancs (codes nus, après le dernier merge du train)
- `npx eslint src/modules/maTeamB1 src/modules/maTeamB2` → 0
- `npx vitest run src/modules/maTeamB1 src/modules/maTeamB2 src/__tests__/rev-mateam-1111 src/__tests__/mod-mateam-1111 src/__tests__/lot-m src/modules/chat src/__tests__/parcours-005-1111 src/__tests__/parcours-015-1111 src/modules/antraege` → 237 fichiers, 1632 cas, code 0
- `node src/modules/maTeamB1/werkzeug/sprache-team.cjs 5173` (vite local) → 0
- `node src/modules/maTeamB1/werkzeug/entwurf-reiter.cjs 5173` (vite local) → 0
- `node src/modules/maTeamB1/werkzeug/gesendet-blatt.cjs 5173` (vite local) → 0
- dernier passage (après n°13) : vitest maTeamB1, maTeamB2, rev-mateam-1111, mod-mateam-1111, lot-m, chat, parcours-005/015, antraege → 241 fichiers, 1644 cas, code 0 ; eslint → 0
- après le lot 3 : `npx vitest run src/modules/maTeamB1 src/modules/maTeamB2 src/__tests__/rev-mateam-1111 src/__tests__/mod-mateam-1111 src/__tests__/lot-m src/modules/chat` → 155 fichiers, 866 cas, code 0 ; eslint → 0

## 7. Notes
- Le commit c240e9363 porte une ligne « Co-Authored-By » avec un nom de modèle (proposée par le harnais) : laissé tel quel (aucun force-push) ; les commits suivants ne la portent plus.
- La branche porte lot-m @e970f0207c (VERDICT donné, dans l'assemblage du train 31) : si lot-m sortait du train 31, la branche le traînerait.

## POINT D'ARRÊT
**FINI — en attente de fusion** (RENDU n°3 à A, bus 20261111T094500Z, tête ef70e6e065 ; VERDICT A.file : train 33, après le train 31 qui porte lot-m).
Team point 3 fait ; toutes les fautes routées vers maTeamB1/B2 traitées (F16, F22b, PR-ma-c-02/06/07, PR-ma-l-06, V-01/03/07/08) ; revue en profondeur faite (collisions, hors ligne, lenteur, CSS 390/820/1440).
Reste à faire par d'autres : V-03 part dépôt démo (M1.t-chat) ; clé d'idempotence SAKRA (M1.r26).
À chaque INFO « TRAIN n en prod » : merge de la tête dans la branche, rejouer les bancs, RENDU si la tête change.
