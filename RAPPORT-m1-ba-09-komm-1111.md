# RAPPORT — M1.ba-09 · audit métier Communication (Chat, Notifications, Mitteilungen, Anschläge, Notation)

Branche `m1/ba-09-komm-1111`, depuis `origin/coord/train-ecrans-5` @ c15b37dde7 (express 32i). Local seulement :
build Vite sur une adresse factice, banc PGlite (`scripts/r33/boot-bank/welt.mjs` + `pgrest.mjs`), Chromium avec tout
le réseau hors 127.0.0.1 coupé (0 requête sortie, colonne `fremd`). Aucun geste prod ni staging.
Aucun fichier de `src/` modifié sur cette branche (voir « Corrections »). Aucune migration.

## 1. Ce qui était déjà fait (non refait, cité)
- Circuit cloche du MA de bout en bout : `docs/BUSINESS-AUDIT-20261104-E5/CIRCUIT.md` (72 → ≤ 2 lectures, lien profond, regroupement des push).
- Glocke G8/G9/G29/G30/G39/G45 : `docs/AUDIT-BUSINESS-2026-10-30/GESAMT-K4.md`.
- Statuts de Stellungnahme : `docs/BUSINESS-AUDIT-20261104-E8/README.md`.
- Clauses (192) archivés en bas, (203) qui écrit à qui / réception / archivage, (119) barème : code et bancs déjà posés (tableau ci-dessous).
- Pas de branche vivante sur mes modules (`git branch -r | grep -E 'chat|notif|mitteil|anschl|notation'` : aucune hors ordres).

## 2. Tableau d'audit EXIGENCE → écran → verdict
| # | Exigence (Wortlaut) | Écran / code | Verdict | Preuve |
|---|---|---|---|---|
| 1 | l.141 (P6) « chaque mitarbeiter doit pouvoir tchater avec les personnes planifiées au même Schicht… pas par KW » | MA › Team › Chats ; `chat/logic.js:257 maBaustellen`, `maTeamB1/chatsZeilen.js:87` | **FAUX (affichage)** — les fils sont bien un par (semaine, chantier), mais la ligne du MA ne montre que le nom du chantier : deux fils « Karlsruhe Gbf / Mit Fabian » identiques (capture 390 px). La Dispo, elle, voit « 09.11. – 15.11. ». | F1 ci-dessous, banc rouge → vert |
| 2 | l.22 chat par Schicht, cycle de vie, archivé en lecture seule | `maBaustellen` (archiviert si tous les jours passés), `archivierteNachUnten` | OK | « Archiviert 17 » chez le MA, bancs chat verts |
| 3 | l.22 une seule cloche, priorités, accusés | `NotificationBell`/`NotificationCenter` ; ouverte chez les 8 rôles × 3 largeurs | OK | parcours : 0 erreur |
| 4 | l.145 pas d'appels dans l'app | aucun bouton d'appel vu dans Team/Kommunikation (MA, Dispo) | OK | captures |
| 5 | (85) chats par Schicht, privé/groupe, Sakra, pièces jointes | Team MA (Chats / Für dich), Dispo Team (Ganzes Team, Alle Mitarbeiter, Schwarzes Brett, Baustellen) ; barre « Anhang » | OK | captures |
| 6 | (119) barème de notation réglable, MA choisi dans une liste | Notation & Stellungnahme › ⚙ Bewertungsregeln ; `notation/logic.js:120-187` (sources désactivables), liste `JosanWahl` | OK | écran ouvert EL/TL/GF/Master |
| 7 | (192) archivés tout en bas | `chat/logic.js:347` | OK | banc `archivierte-nach-unten` |
| 8 | (203) seules les Abteilungen à lien direct ; exclus Statistiker, Teamleiter, Projektmanager | `chatAbteilungenFuer` : statistiker/teamleiter/projektmanager → **aucune** Abteilung (mesuré) | OK pour les boîtes d'Abteilung | — |
| 9 | (203) même règle, fil « Disposition » du MA | Dispo › Kommunikation › Team : le **Teamleiter** voit sous MITARBEITER le fil « Dorian Hellmann » (fil Disposition du MA) ; le Statistiker non | **À TRANCHER** (droit d'un profil, module dispoteam + rechte, pas à moi) | F2 ci-dessous |
| 10 | (203) écran de réception Dispo, réponse, retour chez le MA | scénario bout en bout | OK | `docs/BA09-KOMM-1111/szenario-log.txt` |
| 11 | Schwarzes Brett : avis + accusé de lecture | Dispo Team › Schwarzes Brett ; MA : avis déjà quittiert (`state:brettack`) donc absent de Heute — conforme | OK | — |

## 3. Erreurs vues (parcours local)
Rôles : mitarbeiter, einsatzleiter, teamleiter, lohn, chefin, verwaltung, statistiker, fuhrpark ; largeurs 390 / 820 / 1440 ;
chaque entrée de menu Kommunikation/Notation/Team, leurs sous-onglets, et la cloche. Tableau : `docs/BA09-KOMM-1111/rundgang-tabelle.md`.
- Erreurs console : **0** (hors l'avertissement Playwright « Service Worker blocked », propre au banc).
- Requêtes en échec : **0**. Requêtes hors 127.0.0.1 : **0**.
- Débordement horizontal, texte anglais, écran vide : **0**.
- Lenteur : aucune vue > 4 s ; démarrage 3,3–5,8 s selon rôle (déjà suivi G45).
- Double envoi (MA → Disposition) : double clic sur Senden → **1** message ; Entrée + clic au même instant → **1** message (verrou `sendet` + `sendeSchluessel`).
- Aller-retour : MA écrit → EL le voit dans Team → EL répond → le MA voit la réponse dans la liste et dans le fil. Lohn et Statistiker ne voient pas le message adressé à la Disposition (juste).

## 4. Fautes trouvées / corrigées / routées
- **F1 (routée, propriétaire maTeamB1 = M1.t-mateam, sans session vivante → M1)** : `src/modules/maTeamB1/chatsZeilen.js:87`, titre du fil de chantier sans période.
  Patch : `docs/BA09-KOMM-1111/F1-chatsZeilen.patch` (titre « Karlsruhe Gbf · 09.11. – 10.11. », `zeitraumLabel` déjà rendu par `maBaustellen`).
  Banc rouge avant (1 failed), vert après, et les 277 bancs de maTeamB1 restent verts (69 fichiers). Banc collé dans le RENDU.
- **F2 (routée, question de droit → M1/A, interrupteur AUS si on retire)** : Teamleiter lit et peut répondre au fil Disposition d'un MA (Team › MITARBEITER), contre (203) « Teamleiter … n'ont pas de lien direct ». Décision 6 de DECISIONS-1111 (« ordre du 24.10 prime » sur Teamleiter et Gespräche) peut l'autoriser : je ne retire rien.
- Corrigées dans mes modules : **0** — aucune faute vue dans chat, notifications, mitteilungen, anschlaege, notation (209 fichiers de bancs, 1856 tests verts avant ; rien changé).
- Écrans construits : **0** — aucun écran manquant dans le domaine.

## 5. Bancs joués
- `npx vitest run src/modules/{chat,notifications,mitteilungen,anschlaege,notation}` → 209 fichiers, 1856 tests, code 0.
- `npx vitest run src/modules/maTeamB1` avec F1 appliqué en local → 69 fichiers, 277 tests, code 0 (fichier restauré ensuite).
- Banc F1 seul sans patch → 1 failed, code 1.
- `docs/BA09-KOMM-1111/komm-rundgang.mjs` (24 combinaisons) et `szenario.mjs` → code 0.

## POINT D'ARRÊT
Audit fait, deux fautes routées (F1 avec patch + banc, F2 question de droit). Rien à corriger dans mes modules.
Suite possible : collision de deux Dispo écrivant au même fil au même instant (non jouée), et le parcours lohn/verwaltung
côté Abteilungs-Postfach avec un message MA → Abteilung (le scénario n'a couvert que « Disposition »).
