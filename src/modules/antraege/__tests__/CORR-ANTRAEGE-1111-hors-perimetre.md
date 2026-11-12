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

## P015-F1 — décision promise que la porte refuse (suite hors périmètre)
- `src/legacy/App.jsx:13167` (darfEntscheiden) — obtenu : boutons « → in Prüfung / Genehmigen / Ablehnen » offerts au
  Teamleiter sur Gespräch/Sonstiges → attendu : pas de bouton. Correction : remplacer
  `((t!=="krank"&&t!=="urlaub")||darfSchreiben(...))` par `((t==="tausch"||t==="vorschuss")||darfSchreiben(...))`.
- `src/legacy/App.jsx:13409` — l'appel `abwesenheitTor.entscheiden` n'est pas protégé : un refus doit se DIRE
  (`try{…}catch(e){toast(tt(e.message),"err");return;}` sur la même ligne).
- Pour le propriétaire : le Teamleiter doit-il décider les Gespräche/Sonstiges (S30 contre l'ordre du 24.10) ? Aucun droit
  n'a été changé ici.

## H1 — pointage sans heure de début (serveur)
- `supabase/migrations/20261107132500_notation_ma_vorschlag_server_barem.sql:175` — la fonction serveur écarte
  `zu_frueh` et `andere_schicht`, pas `unbekannt`. Le client ne propose plus rien pour « unbekannt », donc rien ne
  part ; pour fermer aussi la porte serveur : migration NEUVE qui redéfinit la fonction depuis sa dernière définition
  avec `in ('zu_frueh', 'andere_schicht', 'unbekannt')`. Non écrite ici (aucun numéro réservé).

## P015-F6 — décision listée
Le champ dit maintenant « Tausch & Vorschuss suchen ». Chercher aussi dans Urlaub/Krank/Gespräch demanderait de
passer la liste de l'écran du dessus (App.jsx:5832, prop neuve) avec sa règle de visibilité par profil.

## P095-Q2 — Urlaub saisi par téléphone dans le passé (REFUSÉE ici : le geste vit dans App.jsx)
- `src/legacy/App.jsx:13281` (`telErfassen`, bouton « ☎ Erfassen » l.13527) — obtenu : un Urlaub de janvier 2025 saisi
  au bureau passe sans question → attendu : la même confirmation que le formulaire du Mitarbeiter (App.jsx:21946),
  sans bloquer la saisie après coup.
  Correction (dans `telErfassen`, sur la ligne de ses contrôles de date, avant l'écriture) :
  `if(typ==="urlaub"&&urlaubImVergangenen(von,isoDay(new Date()))&&!await frage({titel:tt("Urlaub in der Vergangenheit?"),text:tt(URLAUB_VERGANGEN_TEXT),okLabel:tt("Trotzdem erfassen"),abbrechenLabel:tt("Zurück")}))return;`
  (`urlaubImVergangenen` et `URLAUB_VERGANGEN_TEXT` : `src/modules/abwesenheit/arbeitStattUrlaub.js`, déjà importés
  par App.jsx pour la l.21946). Rien dans `src/modules/antraege/` ne porte ce geste.

## P095-Q1 — ce qui reste
Les anciens Tausch/Vorschuss de `state:antraege` sont maintenant LUS et montrés (lecture seule). Les décider ou les
reprendre dans `state:sonstige_antraege` serait une migration de données : décision du propriétaire.

## 075-2 — Krankmeldung masquée (typ « abwesend »), suite hors périmètre
- `src/legacy/App.jsx:13146` (`ANTRAG_META` sans `abwesend`, repli sur `urlaub`) — obtenu : « 🏖 Urlaub / Abwesenheit » →
  attendu : « Abwesenheit » neutre. Correction du parcours 075 : ajouter `abwesend:{label:"Abwesenheit",ic:"🚫",c:C.slate}`.
- `src/legacy/App.jsx:13599` : rien à changer pour le décideur — `antragZiel("abwesend").entscheiden` rend maintenant
  ceux qui décident Urlaub ET Krank (Geschäftsführung · Administrator), sans trahir le motif.
- Vu en passant, non corrigé (aucun écran vivant ne l'appelle avec ce type) : `typInfo("abwesend")`
  (`src/modules/antraege/logic.js:262`) retombe sur « Schicht-Tausch ».

## P065-G4 — motif long qui sort de la carte
- `src/styles.js:2805` (`.kf-item-g` sans coupure) : `overflow-wrap:anywhere` sur la même ligne (rapport 065).
