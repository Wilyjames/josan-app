# Correctifs antraege (11.11.2026) — ce qui reste HORS de `src/modules/antraege/`

Les quatre corrections de la branche `a/corr-antraege-1111` marchent sans ces lignes
(paramètres facultatifs, ancienne règle par défaut). Elles ne donnent leur plein effet
sur les autres écrans que si leurs propriétaires passent le paramètre neuf.

## F15 — check-in d'un homme en congé (porte `checkinBuchen`)
- `src/modules/maHeute/checkin.js:17` — obtenu : la porte retrouve le nom par la cellule du plan
  (identifiant `maId`/`abMaId`) ; sur une semaine ANCIENNE dont la cellule ne porte que le nom,
  elle ne peut pas conclure et laisse passer → attendu : refus aussi.
  Correction : ajouter `mitarbeiterName: me.name` à l'appel
  `sa.checkinBuchen({ zuweisungRef: schicht.ref, mitarbeiterId: me.id, mitarbeiterName: me.name, … })`.

## X3 — Schicht de nuit de la veille (`checkinTagFehler(tag, heute, { von, bis })`)
Sans le 3e paramètre, ces écrans gardent « Check-in nur am Tag der Schicht » après minuit :
- `src/modules/maHeute/components/HeuteHeld.jsx:26` → `checkinTagFehler(schicht.dd, new Date(), schicht)`
- `src/modules/ma-design/MaHeute.jsx:99` → `checkinTagFehler(schicht.dd, new Date(), schicht)`
- `src/modules/chat/components/MaTeamHeld.jsx:76` → `checkinTagFehler(s.datum, new Date(), s)`
- `src/modules/maTeamB1/useTeamMaChats.js:85` → `checkinTagFehler(s.datum, new Date(), s)`
- `src/modules/chat/teamHeld.js:6` → `checkinTagFehler(s.datum, heute, s)`
(l'objet passé doit porter `von` et `bis` en « HH:MM » ; s'il ne les porte pas, rien ne change.)

## P005-01 — Arbeitstage sans les fériés (`antragSpanne(von, bis, feiertage)`)
- `src/legacy/App.jsx:22023` et `:22033` — obtenu : fériés FÉDÉRAUX retirés (défaut) → attendu : les
  fériés de la maison (Stammdaten › Zuschläge), ceux que le compte débite.
  Correction (ligne pour ligne) : `antragSpanne(von, bis, feiertageZeitraum(data.stammdaten, von, bis))`.
- `src/modules/chat/gesendetAnsicht.js:38` : l'appel à deux arguments suffit (défaut fédéral).

## P005-07 — décision listée
Le refus du second Vorschuss dit maintenant « warte auf die Entscheidung oder schreib der
Lohnbuchhaltung ». Un vrai geste « Betrag ändern » tant que le statut est « beantragt » reste une
décision du propriétaire (écartée ici : texte seul).
