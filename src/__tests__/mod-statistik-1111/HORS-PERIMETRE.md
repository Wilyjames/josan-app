# mod-statistik (11.11.2026) — fautes vues HORS périmètre (décrites, non corrigées)

Périmètre du lot : `src/modules/statistik/` sauf `sammler.js`. Tout ce qui suit appartient à une autre fenêtre.
Numéros de ligne : tête de `a/mod-statistik-1111`.

## H1 · moyen · `src/modules/statistik/sammler.js:40` (`tag()`), effet dans `logic.js` `positionenDerPeriode`
- **Cas** : `kostenAusEreignissen({ ereignisse: [{ id: "e1", typ: "panne", kosten: 100 }] })` → position `datum: null`.
  Une position SANS date compte dans CHAQUE période (`if (!kp || !kp.datum || inPeriode(…)) out.push(kp)`).
- **Obtenu** : septembre 100 €, octobre 100 €, Jahr 100 € — Σ des mois = 12 × l'année.
- **Attendu** : une seule période. Même chemin pour un Material sans `ts`, une Schulung sans `datum`/`createdAt`,
  une Rückzahlung sans `erledigtAm`/`createdAt`.
- **Correction proposée (sammler, lot J)** : chaque collecteur donne une date à sa position (date de saisie de la
  source, à défaut le jour de création de l'enregistrement) ; `tag()` ne rend jamais `null` pour une position chiffrée.
- **Décision à prendre** : que faire d'une position vraiment sans date ? (Aujourd'hui : toutes les périodes. De
  nombreux bancs posent des positions sans `datum` et attendent qu'elles comptent : je n'ai pas changé la règle.)

## H2 · moyen · `src/modules/statistik/sammler.js:287-302`
- **Cas** : UNE Anfrage carburant, DEUX Belege libérés sur deux Baustellen (Beleg 1 → A, 60 € ; Beleg 2 → B, 40 €).
- **Obtenu** : `baustelleVonAnfrage.set(tx.anfrageId, name)` est écrasé à chaque Beleg ; `zieleVonAnfrage` ne se
  remplit que si UN Beleg nomme ≥ 2 cibles (ST-01). Toute l'Anfrage (Vorschuss + Belegdifferenz + Rückzahlung)
  tombe sur la dernière Baustelle parcourue, 0 € sur l'autre.
- **Attendu** : chaque Beleg sur sa Baustelle (60 / 40).
- **Correction** : accumuler les cibles par Anfrage sur TOUS ses Belege (`zieleVonAnfrage.set(id, union)`), puis
  répartir au prorata des montants des Belege.

## H3 · faible · `src/modules/statistik/sammler.js:295` et `:619`
- `:295` `belege.find((x) => x.id === belegId)` ignore `geloescht` : la Zuordnung libérée d'un Beleg SUPPRIMÉ
  désigne encore la Baustelle de l'Anfrage. Correction : `&& !x.geloescht`.
- `:619` l'id `unterkunft:belegung:<b.id|maId|name>:<monat>` ne porte pas l'id de la maison : deux Belegungen
  anciennes SANS `id` de la même personne le même mois (deux maisons, ou deux séjours) partagent l'id — une
  décision de Zuordnung (`decisions[kp.id]`) frappe alors les deux. Correction : ajouter l'id de l'Unterkunft et
  `von` dans l'id quand `b.id` manque. (Les Belegungen créées par la porte actuelle portent `id: rid()`.)

## H4 · faible · `src/lib/roles.js:83`
- La description du profil Statistiker dit « … Kostenmodell · Defizit-Analyse » ; le menu (App.jsx:3450) et
  l'écran disent « Wirtschaft ». **Ligne à remplacer** : `Defizit-Analyse` → `Wirtschaft` dans cette chaîne.
  (L'indice de l'écran Rentabilität, lui, est corrigé dans ce lot : « im Reiter „Wirtschaft“ prüfen ».)

## H5 · faible · `src/lib/befehle.metier.js:343`
- `entscheidungUmsetzen` appelle `entscheidungRepository.statusSetzen(id, status, akteur, notiz)` SANS
  `clientRequestId`. Ce lot ferme le double tap nu côté porte (même statut, sans note → rien) ; un rejeu AVEC note
  écrit encore deux pas. **Correction** : passer une clé de geste (`clientRequestId`) depuis le Cockpit
  (`wirkungRufe` existe déjà dans `WirtschaftCockpit.jsx`) jusqu'à `statusSetzen(…, { clientRequestId })`.

## H6 · info · `src/modules/statistik/befunde.js` — cloche vers un rôle qui n'ouvre pas la vue
- `melde({ an: "dispo:" + besitzerRolle, …, ziel: { view: "defizit" } })` : la cloche d'un Befund part vers le
  porteur (lnb, material, teamleiter…) avec le montant du chantier et un lien vers la vue « defizit », que ces rôles
  n'ont pas forcément. Fichier dans mon périmètre, mais c'est une question de DROITS : décrite, non changée
  (décision : la cloche doit-elle porter le montant ? vers quelle vue ?).
