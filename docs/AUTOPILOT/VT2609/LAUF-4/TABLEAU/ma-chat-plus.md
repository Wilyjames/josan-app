# ma-chat-plus — B.ma2 (voie hotfix, Mitarbeiter-App, côté MA seulement)

Base : prod `coord/hotfix-accueil` @ 09734a96e (B, 07.11 : la prod a bougé depuis 6683a75aa).
Plage de migrations (A) : 20261108220000-221999. Team DISPO : en pause, non touché.

| tête | fonction | migration | banc pglite (mutant) | état |
|---|---|---|---|---|
| t-1 | statut personnel dans le chat (emoji fixe et/ou 60 signes, « nur heute ») | 20261108220000_ma_chat_status | src/__tests__/ma-chat-plus/status-pglite.test.js (STATUS_MUTANT=1 → ④ rouge) | RENDU |
| t-2 | Umfragen dans les fils (groupe de Baustelle, privé, Abteilung) | 20261108220100_ma_chat_umfragen | src/__tests__/ma-chat-plus/umfragen-pglite.test.js (UMFRAGE_MUTANT=anlegen/abstimmen/lesen → ④ rouge) | RENDU |
| t-1b | statut sans emoji de santé (🤒 retiré, remarque 1 C.aud-droits) ; m-ST1, m-ST2 (C.rel-dt) | 20261108220150_ma_chat_status_ohne_gesundheit | status-pglite ⑦ et ⑨ | RENDU (avec t-2) |
| t-3 | Sprachnachrichten (enregistrement et lecture) | 20261108220200_ma_chat_sprachnachrichten | src/__tests__/ma-chat-plus/sprache-pglite.test.js (SPRACHE_MUTANT=ablegen/lesen → ④ rouge) | RENDU |
| t-4 | Termin / RSVP dans les fils (lot A dl9l) | 20261108220300_ma_chat_termine | src/__tests__/ma-chat-plus/termine-pglite.test.js (TERMIN_MUTANT=anlegen/zusagen/lesen → ④ rouge) | RENDU (branche coord/ma-chat-termin) |

## Lignes d'état
- 07.11 t-1 : migration + RPC (setzen / meiner / lesen, porte du fil), écran « Mein Status » en tête du chat MA, puce à côté du nom ; banc 9/9, mutant rouge ; responsive 14 tailles 0 rouge (scripts/css-mobil/ma-chat-plus-responsive-t1.json).
- 07.11 t-2 : migration + RPC (anlegen / abstimmen / schliessen / lesen, porte du fil, 20 par 24 h), carte dans la bulle, formulaire « Neue Umfrage » (📎 › 📊 Umfrage), message `umfrageId` ; banc 9/9, trois mutants rouges ; responsive 14 tailles 0 rouge (…-t2.json).
- 07.11 t-1 ACCEPTÉ (C.rel-dt cxhl, C.aud-droits 8nvr). t-1b : 🤒 et « Krank » retirés (CHECK + setzen) ; m-ST1 puce qui passe à la ligne ; m-ST2 rangée des boutons hors de la colonne du FAB.
- 07.11 t-3 : son en table bornée (1 Mo, 0,3–120 s, en-tête contrôlé, 30 et 15 Mo par 24 h), RPC ablegen / lesen / archivieren (porte du fil, aucun oracle), 🎤 dans la rangée d'envoi, lecteur dans la bulle, retrait = son vidé ; banc 9/9, deux mutants rouges ; responsive 14 tailles 0 rouge (…-t3.json).
- 07.11 fusion de la prod a19e46998 (260f477f7), sans conflit ; bancs rejoués 2048/2048. Wilfrid (via B) : 🤒 « Krank » reste retiré, la migration 220150 est définitive.
- 07.11 t-3 : C.aud-droits ACCEPTÉ (nvdc) ; C.rel-dt REJET MJ-S1 (chfb) → le libellé « Anhängen » est caché dans la rangée (aria-label gardé) ; vrai tap au 🎤 14 tailles × clair/sombre : 84 rouges avant, 0 après (scripts/css-mobil/ma-chat-plus-tap-t3*.json). SQL non touché.
- 07.11 ANKER-APP-A-POSER régénéré sur la tête (règle A jtss) : data-anker littéraux 3 158 → 3 182, K16 185 → 187 (ancres des trois têtes) ; leser-anker-poser 21/21, ⑬ vert.
- 07.11 fusion de la prod d853e899c1 : conflit MaChatSchichten.jsx (pastilles Material v22) → MitgliedPastille ET StatusPuce gardées ; ANKER régénéré (3 168 → 3 184) ; vitest 593/593, ESLint touchés 0, total 200 = base, liens, refus, responsive 0, vrai tap 0/28.
- 08.11 t-4 : Termin (nom, jour, heure, lieu) + Zusage, carte au calendrier (maquette Team, partie MA), annulation par l'auteur ; 42501 aussi pour un id inconnu (pas d'oracle) ; banc 10/10, trois mutants rouges ; responsive 14 tailles et vrai tap 0 rouge. wache1 rouge sur cette tête = les 8 tables Team de la prod, vert avec 221000 (lot wache1).
- 08.11 t-4 : prod 680bd30511 fusionnée (92ce3b02b, ANKER seul en conflit, régénéré) ; sonde du vrai tap corrigée (🎤 amené au centre ; elle croyait visible un 🎤 sous la barre d'onglets fixe à 1280×800) : 0/28 ; responsive 0 rouge.
- 08.11 t-4 ACCEPTÉ par C.rel-dt (2owy). m-T1 : « quand · où » passe à var(--tinte), 13,61 en clair et 11,65 en sombre ; sonde de contraste (scripts/css-mobil/ma-chat-plus-kontrast.mjs) : 16 mesures, 0 sous 4,5.
- 08.11 t-4 MJ-T2 (C.rel-dt rjyy/ycwf, défaut de la prod ≤ 09734a96e) : la fin du fil ne défile plus la page (endRef.scrollIntoView) ; la liste défile en elle-même, puis la page juste assez pour que la saisie tienne entre l'en-tête collant et la barre fixe (useTabbarHoehe.js, fadenEndeZeigen). Sonde scripts/css-mobil/ma-chat-plus-rangee.mjs, à l'ouverture et sans centrer : 0/28 ; contre-preuve 88a4a3ed5a : 94 rouges (1280×800 : rangée 745–791 sous la barre 729). Responsive 0, vrai tap 0/28, ESLint touchés 0, total 200 = base, ANKER régénéré.
- 08.11 t-4 MJ-T3 (C.rel-dt scsy/hujy) : ➤ n'est plus posé sous le bouton flottant Josan : le bas utile tient compte de josan-knopf s'il chevauche la saisie (untenBelegt), repli --ma-josan-platz quand elle ne tient pas au-dessus (568×320). Banc rangée : + Josan, + vrai tap ➤, + scène de C.rel-dt (dev=ma, Fabian, dernier fil) : 0/56 ; contre-preuve 37f95c22b0 : 38 rouges. MJ-V3 (Termine en nurLesen) inclus ; prod d74040e7a fusionnée. Responsive (refait avec le vrai balisage) 0, vrai tap 🎤 0/28.
- 08.11 vocaux 90 jours (Wilfrid option a, 20261108220400, archivage seulement) : lesen refuse les notes de plus de 90 jours (même 42501), ablaufen (service seul) marque abgelaufen_am, rien ne s'efface ; la bulle dit « Sprachnachricht abgelaufen ». Banc sprache-ablauf-pglite 5/5, mutant rouge ; UI 3/3.
- 08.11 ÉTAT FINAL du lot (B.ma2), écrit sur une branche de documentation seule (coord/ma-chat-plus-tableau) pour ne toucher aucune tête relue :
  - posé / accepté : t-1 statut (220000, 220150 sans 🤒), t-2 sondages (220100), t-3 vocaux (220200), viewAs MJ-V1/V2 + K4-PLUS (589a4bc02b, en prod d74040e7a), t-4 Termin (220300), MJ-T2/MJ-T3 rangée d'envoi, MJ-V3 Termine, vocaux 90 jours (220400, archivage seul), forme chat:konv (250300, en staging), MJ-S2 contraste (coord/ma-chat-vocaux-s2 58c97240ed, ACCEPTÉ dpzc).
  - en attente de verdict : MJ-V4 réactions viewAs (coord/ma-chat-viewas-v4 2d57b1fe15, sur d74040e7a0 ; fuite en prod).
  - coord/ma-chat-termin : GELÉE par B (contient claude/ma-design), hors train.
  - piste, non retenue (décision de B : 250300 accepté et posé, pas de relecture) : mutant « zz:chat:konv: » du banc 250300.
  - signalé, hors lot : charte4b .mx-wchart dans src/styles/ma-app.js (palette de A1).
