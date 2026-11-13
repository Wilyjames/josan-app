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

## 6. RECENTRAGE TERRAIN (ordre de Proprietaire, 21:40Z) — gestes de communication joués de bout en bout
Banc PGlite local (`docs/BA09-KOMM-1111/gesten.mjs`, `g10.mjs`), vrais profils (Mitarbeiter Dorian, Geschäftsführung), 390 px d'abord.
Base : prod ba579f7185 (express 32j) fusionnée.

| Geste | 390 | Étapes / preuve | Cause, suite |
|---|---|---|---|
| G1 écrire au chat de chantier (MA) | MARCHE | Team › Karlsruhe Gbf › texte › Senden → `chat:konv:b_…` ×1, relu après rechargement | — |
| G2 photo au chat (MA) | MARCHE | caméra → pièce affichée → Senden → `file:…` + `app_state_datei_kopf` | — |
| G3 message vocal (MA) | MARCHE | 🎤 → « Sprachnachricht senden » → `ma_chat_sprache_ablegen` 200 (micro simulé par Chromium) | — |
| G4 1:1 avec un collègue (MA) | MARCHE | ✉ Fabian → `chat:konv:d_…dorian-hellmann__fabian-nack` | **R1 corrigé** : 403 `team_reaktionen_lesen` en console à l'ouverture d'un 1:1 vide, puis toutes les 30 s (`chat/useReaktionen.js`) |
| G5 hors ligne puis reconnexion (MA) | MARCHE | message envoyé hors ligne → 1 seul exemplaire après reconnexion | — |
| G6 la Dispo lit le fil de chantier et répond (GF) | MARCHE | réponse rangée, cloche « Neue Nachricht: Karlsruhe Gbf » chez le MA | — |
| G7a publier au Schwarzes Brett (GF) | MARCHE | `state:anschlaege`, cloche « Neuer Aushang » chez le MA | — |
| G7b le MA lit et signe l'Aushang | MARCHE (PARTIEL) | Heute › Aushänge zu bestätigen › Lesen → **liste Team** (pas l'avis) → Schwarzes Brett → « Gelesen & verstanden » → `state:anschlag_lesungen` | FAUTE G7b à M1 (ma-design/MaHeuteTor.jsx:80) |
| G7c la Dispo voit qui a lu | **BLOQUÉ → corrigé** | « 0/5 gelesen » alors que la signature était lue par la GF ; après correction « 1/5 gelesen » (navigateur) | `anschlaege/hooks.js` : destinataires lus dans un `ref` posé après le rendu. WAGON EXPRESS `m1/ba-09-brett-zaehler-1111` @89533e8890 |
| G9 cloche Team du MA | MARCHE | « Neue Nachricht: Karlsruhe Gbf · P-Rolle-Chefin: … · Öffnen » | push téléphone verrouillé : pas jouable au banc (service worker bloqué) ; circuit push déjà couvert par E5 |
| G10a la Dispo écrit une Mitteilung au MA | MARCHE | Team › Neuer Chat › Dorian Hellmann › Senden → `state:msgs` | — |
| G10b le MA la reçoit, la lit | MARCHE | liste Team ×1, fil Disposition ×1, `rm: true` écrit | — |
| G10c la Dispo voit l'accusé de lecture | PARTIEL | la bulle ne montre que l'heure | FAUTE G10c à A.hotfix-team-rubriken (dispoteam/komm/MaFaden.jsx:63), patch une ligne |
| F2 (203) Teamleiter et fil Disposition du MA | tranché par M1 | règle + Mitteilungen-Zentrale derrière `komm:tl_ohne_dispo_faden` AUS (`docs/schalter/komm-tl-ohne-dispo-faden.md`) | branchements KommTeam.jsx:604 et App.jsx:13661 routés avec patch |

Bancs ajoutés (rouge avant, vert après) : `chat/__tests__/ba09-reaktionen-leerer-faden.test.jsx`,
`anschlaege/__tests__/ba09-g7c-zaehler-erster-render.test.jsx`, `mitteilungen/__tests__/ba09-f2-tl-ohne-dispo-faden.test.js`.
Modules chat, notifications, mitteilungen, anschlaege, notation, maTeamB1, dispoteam : 352 fichiers / 2711 tests, code 0.
Suite complète : `src/__tests__/lauf4/heritage.test.js` ⑤ rouge (bancs `n<NNN>` sans ligne d'héritage) ; mon diff ne touche aucun `n<NNN>`, donc ce rouge est antérieur à mes changements.
Note : le premier commit de la branche (30e85b31a8) porte encore une ligne « Claude-Session » (avant le correctif de A, 20:58Z) ; je ne réécris pas l'historique, faute de force-push.

## 7. Mêmes gestes en 820 et 1440 px
Tous identiques à 390 : G1–G7c, G9, G10a/b MARCHE (G7c « 1/5 gelesen » avec le correctif), G10c PARTIEL (même cause).
À 1440, le texte est deux fois dans le DOM (aperçu de la liste + fil, côte à côte), une seule fois en base. Aucune erreur console, aucune requête en échec.

## 8. ÉLARGISSEMENT M1 (22:40Z) — antraege + bestaetigung, et la liste de M1
| # | Faute | Verdict | Fait | Banc (rouge → vert) |
|---|---|---|---|---|
| 1 | A4 `antraege/logic.js` checkinWort : « pünktlich » pour un check-in « zu früh » (et « +600′ » pour un autre jour) | CORRIGÉE | « 75′ zu früh », « anderer Tag » | `antraege/__tests__/ba09-a4-a5.test.js` |
| 1 | A5 `antraege/timeline.js` : Antrag « entfallen » montré en attente | CORRIGÉE | étape « Entfallen » aktuell, la suite entfällt | idem |
| 2 | E1 Vorschuss : après reprise d'une coupe, la coupe corrigée refusée dans le même mois (« fällig erst im Lohn M+1 ») | CORRIGÉE derrière AUS | `abzugStornieren` : échéance = mois de la coupe reprise si `antraege:vorschuss_storno_gleicher_monat` = an (`antraege/schalter.js`, fiche `docs/schalter/antraege-vorschuss-storno-gleicher-monat.md`) | `antraege/__tests__/ba09-e1-storno-gleicher-monat.test.js` (AN et AUS) |
| 3 | bestaetigung : retour WhatsApp d'un MA renommé → 0 Schicht | DÉJÀ CORRIGÉE (F30, migration 20261111310000 posée au train 31 ; bancs rev-bestaetigung-1111 9/9 verts) | rien refait. Reste ouvert, par décision : renommé PAR LA VERWALTUNG, `state:warueck` est refusé (`verweigert`) faute de part « bestaetigung » → question de droit (élargir), à M1/Proprietaire | — |
| 4 | TRAIN-3 §5 `chat/repository.js:1308` abteilungPosteingang « sans droit » | PROUVÉ pour l'écriture (n442 ②bis) ; lecture par `abteilungIds` : aucun appel de production ; serveur : porte C15 E19 (20261031160500) livrée AUS, banc c15-e19 vert | banc garde « aucun écran ne passe abteilungIds » ; allumer e19 = décision A | `chat/__tests__/ba09-abteilung-posteingang-ohne-fremde-ids.test.js` (+ témoin) |
| 5 | 477-7.2 `ln/hooks.js:261` branche morte de notifySakra | CORRIGÉE (ln sans branche vivante de ba-03) | branche de refus retirée ; le refus ne sonne que par managementRepository (`ln-abgelehnt:<key>`) | `ln/__tests__/ba09-477-7-2-notify-sakra-ohne-tote-zweig.test.js` |
| 6 | F2 | livré AUS, renommé `komm:tl_ohne_dispo_faden` (un nom « chat: » se lisait comme une clé et déplaçait src/lib/echtzeitKarte.js) | rectificatif envoyé aux détenteurs | — |

Trouvé en passant : `src/lib/__tests__/wortlaut-477-notifikationen.test.js` ⑦ rouge AUSSI en prod — il attend qu'un id « aufgabe:1:lohn:status » ne se replie pas,
alors que P097-4 (tranché) replie le profil au milieu de l'id (`notifications/repository.js` faecherBasis). Banc dans src/lib → FAUTE à A.chef-lib.
Bancs du lot : antraege+kraftstoff+lohn 558 fichiers / 5292 tests code 0 ; chat+mitteilungen+antraege+anschlaege+w2-datenschicht+v10.loi 183/1615 code 0 ; ln 140 fichiers (1 rouge = ⑦ ci-dessus, préexistant).
Les rouges de la suite complète comparés à la prod (worktree) : heritage, wortlaut-477 ⑦, sceaux-morts, audit-knopf, sim5-t6u-16, liens = rouges aussi en prod ; w2-datenschicht et v10.loi étaient à moi (documents générés) → corrigés.

## 9. Point 3 tranché (M1 23:07Z) — la Verwaltung renomme, le retour en attente suit
Migration `20261112418520_ba09_umbenennen_warueck_verwaltung.sql` (plage ba-09), porte C15 `e23` **AUS** ; fiche `docs/schalter/bestaetigung-umbenennen-warueck-verwaltung.md`.
`mitarbeiter_umbenennen` pose l'empreinte md5 de la seule liste `state:warueck` qu'il écrit ; `app_state_teilrecht_garde` ne la laisse passer que porte EIN + empreinte égale + `schreiben.verwaltung`.
Banc `src/__tests__/ba09/ba09-umbenennen-warueck-verwaltung-pglite.test.js` : rouge sans (2 ×), vert avec (8/8) — AUS = F30 ; EIN = retour renommé ; PATCH direct et Einsatzleitung refusés. Revue demandée à A.mig.

## 10. Liste terrain M1 00:13Z — 390 px, service worker actif (`SW=1`, « 1 SW activated »)
Scripts : `docs/BA09-KOMM-1111/t1.mjs`, `t2.mjs`, `t3.mjs`, `t6.mjs` (banc PGlite local, `kopf.mjs`).

| Geste | Verdict | Vu | Remarque |
|---|---|---|---|
| 1 MA demande une Vorschuss → Lohn accepte → MA voit + cloche → retenue au bon mois | MARCHE | Team › Anträge & Belege › Vorschuss 150 € › Antrag senden → `state:sonstige_antraege` ; Lohn › Anträge entscheiden › ✓ Genehmigen › Genehmigen ; MA : cloche « Vorschuss-Antrag genehmigt », Für dich idem ; `abzugFaellig` 2026-11-15 (accordé le 12, ≤ 15 → paie de novembre, n°115) ; Lohn › Lohn (automatisch) › Abzüge : « ABZUG FÄLLIG (15.) 150,00 € 15.11.2026 » | au banc seulement : 1er envoi quand la clé n'existe pas encore → 403 console (INSERT par la table), repli `app_state_eigen_schreiben` 200 ; clé présente (cas prod) : 0 erreur (rejoué `VORHANDEN=1`) |
| 2 MA envoie un Sonstiger Antrag (Arbeitskleidung) → la bonne personne → réponse | MARCHE | `state:antraege` (`app_state_eigen_schreiben_eintrag`) ; la GF le voit (Anträge entscheiden), « Ja, genehmigen » ; MA : cloche « ✅ Sonstiger Antrag — genehmigt », Für dich idem | cosmétique : le corps de la notification répète le titre |
| 3 Mitteilung du Büro (Verwaltung) à toute l'équipe → MA la voit → lu/non-lu côté Büro | MARCHE | Kommunikation › Team › Alle Mitarbeiter › envoi → `team_alle_nachrichten` ; MA : ligne « Alle Mitarbeiter · 1 » (non lu), fil ouvert → `team_alle_gelesen` posé ; Büro : coche sur sa bulle | par construction (`kommServer.alleAnzeige`) : ✓ « zugestellt » tant que tous n'ont pas lu, ✓✓ quand tous ont lu ; pas de liste nominative pour « Alle Mitarbeiter » (elle existe pour « Ganzes Team », KOMM-12 ⑤). Banc : un seul compte MA |
| 4 Anschlag avec Lesebestätigung → MA confirme → compteur | déjà MARCHE (G7a/G7b/G7c, §6) | non rejoué | G7b PARTIEL routé (un toucher de trop) |
| 5 Chat MA → Dispo hors ligne → envoi à la reconnexion, une fois | déjà MARCHE (G5, §6) | non rejoué | — |
| 6 Plan changé → MA reçoit → confirme | MARCHE | Einsatzleitung › Wochenplan KW 47 › carte Dorian 07:00-15:00 → 08:00-16:00 (`plan_woche_schreiben_zeile`) ; MA : cloche « Uhrzeit geändert : Montag 16.11.26 07:00-15:00 → 08:00-16:00 (Karlsruhe Gbf) » ; Plan KW 47 : « 08:00 – 16:00 · Bestätigen » → `state:conf2` `{st: bestaetigt, v: "2026-11-16\|08:00-16:00\|Karlsruhe Gbf\|\|100 SI"}`, écran « Schicht bestätigt ✓ » | le canal WhatsApp lui-même (lien wa.me) n'est pas jouable au banc ; le texte et la cloche le sont |

Aucun geste BLOQUÉ : rien à router en BLOQUANT TERRAIN. 0 erreur console côté Dispo/Lohn/GF/Verwaltung sur ces gestes.

## POINT D'ARRÊT (fini, 12.11.2026 ~01:00Z)
Liste de M1 1→6 faite ; point 3 livré derrière e23 AUS — revue A.mig en attente, aucune demande reçue. Liste terrain 00:13Z : 1, 2, 3, 6 MARCHE ; 4 et 5 déjà MARCHE.
Ouvert chez d'autres : G7b → V-19 de M1.ba-01 (modules prêts, reste la ligne App.jsx BA01-APP-1 chez A.u-app1) ; G10c → A.hotfix-team-rubriken (MaFaden.jsx:63) ;
sceau mort ln kanalRepository.senden#kontrolle → A (gate-sweep). Interrupteurs AUS à basculer par A après preuve : e19, e23, komm:tl_ohne_dispo_faden, antraege:vorschuss_storno_gleicher_monat.
Non jouable au banc : collision de deux Dispo sur le même fil ; push téléphone verrouillé ; lien wa.me.
