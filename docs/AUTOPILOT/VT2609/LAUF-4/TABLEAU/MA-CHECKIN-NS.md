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

**EN MAIN** · attendre le JETON de A, puis : deux têtes (g) et (c) sur 06dcb1acc, merge-tree contre 06dcb1acc, portes, RENDU à C.aud-droits.
