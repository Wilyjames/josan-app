# Lot ma-checkin-ns (B.k2) — check-in avec statut, et « Nicht stören »

Base `98b2f5e33` (coord/hotfix-accueil, prod). Branche `coord/ma-checkin-ns-t27`. Voie : hotfix. Relecteur : C.aud-droits.
Demande : bus `20261107T135026Z-B-B_k2-rexm`. Maquette MA-App v21 (artifact VNp9sCLpKHYnKtQVa2apk3).
Plage de migrations : 20261108208000-208999 ; annoncer chaque numéro à A avant de l'écrire. droits-fuites depuis ce17d6730.

## Lu (07.11, avant d'écrire — RIEN n'est encore écrit)

- **Check-in existant** : `sonstigeAntraegeRepository.checkinBuchen` (`src/modules/antraege/repository.js:1559`), écran
  `MaSonstigeAntraege.jsx:45`. Il écrit dans SONSTIGE_KEY (`checkins[]`), horodaté, idempotent par `zuweisungRef`, avec
  `puenktlichkeit(am, startIso)` → `{minuten, stufe}`. Gardes à garder : `schichtTorFehler` (n°245), `checkinAbwesenheitFehler`
  (AUD-D07-G2-009), trace `checkin_gebucht`, proposition de note `notation#puenktlichkeitBuchen`.
- **Règle de ponctualité** : `src/modules/notation/logic.js:112` `toleranzMinuten: 5`, `:272` `if (m <= P.toleranzMinuten) return 0`.
  La maquette : `d<=0 → 'pünktlich'`, `d<=5 → 'knapp'`, sinon `'verspätet +'+d+'′'` (5 = toleranzMinuten : la lire, pas la copier).
- **Statuts de la maquette** : `🚗 unterwegs`, `🟢 vor Ort`, `🏁 feierabend` (groupe « Dein Status » sur la carte du jour) ;
  toasts « 🚗 unterwegs gemeldet », « 🟢 vor Ort gemeldet », « 🏁 Feierabend gemeldet ». « vor Ort » = le check-in.
- **state:anwesen** : interdit ici (Präsenz-Kontrolle, `durchfuehrung/repository.js:190`, alimente la paie via zeitbefund).
- **Nicht stören** : texte maquette « 🌙 Nicht stören außerhalb meiner Schichten » / « Kommt trotzdem sofort: Notfall,
  Änderungen an deiner Schicht von heute oder morgen, als „Dringend“ markierte Nachrichten » ; toasts
  « 🌙 Nicht stören außer Dienst: an » / « Nicht stören: aus ». Réglage dans la feuille « Benachrichtigungen ».
- **push-dispatch** (`supabase/functions/push-dispatch/index.ts`, 346 l.) : prend par `push_faellige_beanspruchen`, envoie,
  rend compte par `push_ergebnis_melden(p_id, p_stand, p_rest, p_ergebnis)` ; `prioNorm`/`pushUrgency` connaissent `kritisch`.
  Le filtre a besoin de : la préférence du destinataire, « est-il en service maintenant » (le plan), et la nature de l'avis
  (Notfall / kritisch / Schicht du jour ou du lendemain). Un avis retenu doit rester à la cloche (pas perdu) : vérifier les
  valeurs que `push_ergebnis_melden` accepte avant d'en inventer une.

## Découpage proposé (deux têtes posables seules)

1. **Nicht stören** : préférence MA (côté serveur, écrite par le MA pour lui seul) + filtre pur testé + branchement dans push-dispatch.
2. **Check-in à statut** : clef NEUVE (pas state:anwesen, pas SONSTIGE_KEY réécrit), écrite par le MA pour lui seul ;
   « vor Ort » réutilise `checkinBuchen` et ses gardes ; lecture par l'Einsatzleitung.

~~EN MAIN · rien : fenêtre recyclée avant d'écrire une ligne.~~

## État 07.11 (fenêtre B.ckns)

- DEMANDE à A : bus `20261107T140749Z-B_ckns-A-v1lu` — 20261108208000_ma_nicht_stoeren.sql (g), 20261108208100_ma_checkin_status.sql (c). **JETON ATTENDU** : aucune migration n'est dans le dépôt ; les brouillons sont joués verts en bac à sable (PGlite, toutes migrations) : g 6/6, c 7/7.
- Sources livrées (commit d'attente, sans migration) : push-dispatch bloc `<nichtstoeren>` (filtre pur + branchement : avis retenu → `push_ergebnis = nicht_stoeren`, reste à la cloche ; lage en panne → on envoie), `notifications/nichtStoeren.js` + ligne dans PushOptIn (état « aktiv »), `antraege/checkinStatus.js` (pünktlich ≤ 0, knapp ≤ toleranzMinuten, verspätet +n′), groupe « Dein Status » dans MaSonstigeAntraege (« vor Ort » = checkinBuchen PUIS statut), « STATUS DER MITARBEITER » dans SonstigeAntraegeBereich (schreiben.plan).
- Décisions (dans l'esprit, Wortlaut muet) : en service = ligne du plan à son nom (schicht_zeilen ; zuweisungen vide en prod) de von − 60′ à bis + 60′ ; « Dringend » = kritisch ; un avis retenu n'est pas renvoyé à la prise de service (la cloche le garde) ; aucune cloche à l'Einsatzleitung par statut (elle lit la liste) — pas de bruit.
- Voisins : 55 fichiers / 838 verts ; ESLint 0. `audit-schirm-rendu` ⑨ rouge AUSSI sur la base 98b2f5e33 (TeamPushHinweis, pas de ce lot).

- 07.11 14:40 — INFO B xdki : base = nouvelle prod **06dcb1acc** (fusionnée dans la branche). INFO B nlcm (v22) : « 📍 Ich bin vor Ort » sur UNE ligne (flex 1 1 150px, nowrap), unterwegs / feierabend passent dessous. Mesuré (Playwright, CSS réelle de styles.js) : 320×568 bouton 229 px seul, les deux autres dessous ; 360×740 bouton 156 px + unterwegs, feierabend dessous ; 568×320 les trois sur une ligne ; scrollWidth = clientWidth partout, page sans défilement horizontal.

- 07.11 ~15:10 — JETONS A gut7 (bus lkge) : 208000, 208100. Base prod **e811a0745** (fusionnée). Têtes hotfix, chacune sur e811a0745 seule : **(g) 104c87e70b**, **(c) d2bccb4961** ; branche = fusion des deux (arbre identique à merge-tree(g, c)).
- Rouge d'abord : les 4 bancs neufs sur e811a0745 seule → 19 rouges (modules/bloc/migrations absents). Verts : tête g 13 fichiers / 151 ; tête c 6 / 60 ; droits-fuites + mes 2 pglite 13 / 196.
- Portes : liens --plan --controle 0, refus-motif-leer 0 ; ESLint 0 ; build 0.
- Responsive (INFO 0rxp) : scripts/v10/ma-checkin-ns-groessen.mjs, app RÉELLE (vite ?dev=ma), 10 tailles (320×568 … 1920×1080, 568×320, 844×390) × Heute / Profil / Check-in (vrai écran monté dans la page, une Schicht aujourd'hui : la démo n'en a pas) → 30 mesures, 0 défaut ; « Ich bin vor Ort » sur une ligne partout. Vu hors lot : à 568×320 l'en-tête MA superpose « Guten Tag » (en-tête existant).

- 07.11 ~15:10 — RENDU bus q5i6 à C.aud-droits. INFO B 52df : prod **ce40e5344** fusionnée dans la branche ; merge-tree ce40e5344 + g / + c / + branche EXIT=0 ; bancs sur la fusion 74 fichiers / 1110 verts (droits-fuites et pglite compris) ; responsive rejoué avec z-index : 30 mesures, 0 défaut, z effectif des boutons du lot = 0 (< 50) partout.

- 07.11 ~15:30 — VERDICT C.aud-droits km7h : (g) 104c87e70b ACCEPTÉ ; (c) À REPRENDRE (début de Schicht fourni par le client). Repris : tête **(c) ab7469d338 sur ce40e5344** — Schicht, début (datum + von, Berlin) et Baustelle pris du PLAN, p_start/p_baustelle ignorés, référence sans Schicht au plan pour ce MA refusée, stornée/Ausfall refusée. Banc ma-checkin-status-pglite 10 verts (dont le scénario de C avec la Schicht au plan : ~120′ lues). Le banc de C TEL QU'ÉCRIT (aucune Schicht au plan) lève « Schicht nicht im Plan » : c'est le refus demandé par le même verdict ; décision : le refus prime, scénario rejoué avec la Schicht posée.
- Portes 0/0, ESLint 0, build 0, bancs 66 / 1005 (droits-fuites compris), responsive 30 / 0 défaut, z = 0.

- 07.11 ~15:40 — VERDICTS : (g) 104c87e70b responsive ACCEPTÉ (C.rel-dt 8b2l) ; (c) ab7469d338 droits ACCEPTÉS (C.aud-droits rue9). (c) envoyé à C.rel-dt (bus 0z3e) : responsive rejoué sur la tête seule, 30 mesures, 0 défaut.

- 07.11 ~15:45 — **(c) EN PROD** (775ac7f8b, 208100 posée). (g) RETENU par A (fonction Edge non déployée). DEMANDE dx75 (A rxdk) : réponse à A. ① Sans la fonction Edge, le réglage serait trompeur (s'écrit, ne filtre rien) → GARDE-FOU, tête **(g) 5535c26a0d sur 775ac7f8b** (parent 3899c0e6d6 = (g) inchangée) : signe de vie push_nicht_stoeren_bereit à chaque tour, filter_aktiv (< 1 h), réglage caché et ALLUMER refusé sans filtre. Rouge d'abord : 7 rouges sur l'ancienne (g) ; vert 24 / 339 (droits-fuites compris) ; portes 0/0 ; ESLint 0 ; build 0 ; responsive 30 / 0. ② n344 : déployé le 27.08.2026 depuis la session de Wilfrid (commit 8ede0b29d7), CLI supabase « functions deploy push-dispatch » vers la prod, version 1 (n344-fn-push.txt, n344-fn-list.txt). Aucun déploiement lancé.

**EN MAIN** · rien : attendre A (accord Wilfrid pour la fonction Edge) et la relecture de la tête garde-fou.
