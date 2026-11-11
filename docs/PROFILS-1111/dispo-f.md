# PROFIL Einsatzleitung / Dispo — axe F (fonction + CSS 3 tailles) — M2.p-dispo-f

Candidate du train 30 : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09. Local seulement : build de prod
(`VITE_MA_SCHLANK=aus`, adresse factice), monde de banc PGlite (toutes les migrations + seed), compte
`p-rolle-einsatzleiter@bank.test`, PgRest double, Chromium, TZ=UTC, réseau coupé hors 127.0.0.1 (0 requête étrangère
sur toutes les sondes), 0 erreur console, 0 réponse HTTP ≥ 400 pendant les tournées.

## Écrans joués (menu de l'Einsatzleitung : 63 entrées, 35 écrans distincts + hubs + 37 sous-onglets)
Lage · Tutorial · Josan-Assistent · Koordination (Alle Aufgaben, Meine Aufgaben, « Aufgabe zuweisen ») · Cockpit ·
Controlling (Monat, Gesamt) · Disposition (Wochenplan, Wochen-Übersicht, Wochenbilanz, Baustellen-Postfach, Datencenter,
Notation & Stellungnahme) · Material, Material-QR · Kommunikation (Team, WhatsApp, Bestätigungen, Durchführung,
Anträge, Abwesenheiten) · Unterkunft (6 onglets), Fahrgemeinschaften (onglets) · Fuhrpark (9 écrans, lecture seule) ·
Verwaltung & System (Stammdaten, lecture) · Qualitätsmanagement · Protokoll & Archiv · Mein Konto.
Chaque écran mesuré à 390×844, 820×1180, 1440×900 (`scripts/profils-1111/dispo-f-css-rundgang.mjs --tief`) ;
relevé : `docs/PROFILS-1111/mesures/dispo-f-css-t30.json`.

## Chiffres CSS « avant » (candidate train 30)
| taille | écrans | débordement page | tableaux qui débordent | fixes sans safe-area | champs < 16 px | cibles < 44 px | contraste < 4,5:1 |
|---|---|---|---|---|---|---|---|
| 390×844 | 35 (+37 onglets) | 0 | 0 | 0 (`.mobbar` passe par `--sicher-*`) | 131 / 216 | 46 / 2372 (3 < 32 px) | 36 / 3563 textes |
| 820×1180 | 35 (+37) | 0 | 0 | 0 | 217 / 218 | 345 / 2318 (62 < 32 px) | 37 / 3719 |
| 1440×900 | 35 (+28) | 0 | 0 | 0 | 218 / 219 | 1716 / 2396 (souris : pas une faute) | 42 / 3753 |

Lecture : aucun débordement horizontal, aucun tableau hors cadre (au téléphone les tableaux deviennent des cartes),
aucun élément fixe collé en bas sans zone sûre. Les fautes sont : champs < 16 px au téléphone, contraste du texte
d'aide des dates vides, et deux cibles trop étroites à la tablette tactile.
Faux positifs écartés : sous-titres `.mod-bereich-unter` / `.zentrale-glied-u` (1 px ou `display:none`, texte pour
lecteur d'écran) ; cases à cocher mesurées seules alors que leur `label` fait la cible.

## Fautes
| n° | gravité | écran et geste | obtenu → attendu | cause | destinataire | banc | état |
|---|---|---|---|---|---|---|---|
| PR-dispo-f-01 | MAJEUR | téléphone, tout champ (recherche de 42 écrans, Ist-Zeiten de la Durchführung, cellules Stammdaten / Baustellen-Adressen, zones de texte) | police 13–15 px → iOS zoome au focus ; attendu ≥ 16 px | `src/styles.js:4388-4389` (`.inp` seul ; `.inp.cell/.sm/.mini` l.151-156, `.inp.ta` l.1126, `.fsearch-bar input` l.541 le battent) | = **PR-tl-f-01** (A.u-styles) | `src/__tests__/profils-1111/dispo-f-felder-16px-telefon.rouge.test.js` | doublon, non renvoyé |
| PR-dispo-f-02 | mineur | Kommunikation › Bestätigungen › « 💬 Rückmeldung erfassen » d'une personne planifiée dans deux fonctions du même Kasten | deux lignes identiques « Sa 14:00-22:00 · BÜ Wiesloch », chacune avec ✓ ✕ : l'Einsatzleiter ne sait pas laquelle il confirme (clauses 167/169 : il saisit la réponse WhatsApp Schicht par Schicht) → la ligne nomme la fonction | `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:50` `schichtLabel` sans `e.funktion` (servi aussi l.789, 820, 847) | M1.c-antraege | `scripts/profils-1111/dispo-f-schirm-rouge.mjs` ① | routée |
| PR-dispo-f-03 | mineur | tout champ de date vide « Datum wählen » (Postfach, Datencenter, Unterkunft, Koordination, Stammdaten, Mein Konto) | #9aa0a8 sur blanc 2,64:1 → ≥ 4,5:1 | `src/styles.js:5060` | = **PR-tl-f-02** (A.u-styles, l.5060 cité) | dispo-f-schirm-rouge ② | doublon, non renvoyé |
| PR-dispo-f-04 | mineur | tablette tactile 820×1180 : étoile « Favorit » du fil d'Ariane (35 écrans), « ✎ » des tableaux Fuhrpark (Auto ↔ Mitarbeiter, Führerscheine) | 28×44 et 10×44 px → ≥ 44 px de large | `src/styles.js:18865` (règle au téléphone seulement), `:4390` (`.linkbtn` 32 px de haut, largeur libre) | A.u-styles (fait neuf, en réponse à PR-tl-f-03) | `src/__tests__/profils-1111/dispo-f-ziele-44px-tablet.rouge.test.js` | routée |
| PR-dispo-f-05 | mineur | Kommunikation › Team › Chats, aperçu du dernier message | #667781 sur #f6f4ee 4,22:1 (13,5 px) → ≥ 4,5:1 | `src/modules/dispoteam/komm/kommRahmen.css:496` (`--km-leise`) | M2.hotfix-team-css (avenant 1 : Team est à lui) | dispo-f-schirm-rouge ③ | signalée |

## Déjà connu, reconfirmé sur la candidate (pas de nouveau n°)
- **P047-F1 (= P027-6) ENCORE LÀ** : Team › Chats › « Schwarzes Brett » ouvre Team › Anfragen (« Wähle eine Anfrage aus. »),
  aucun Aushang ni « Veröffentlichen » (0 élément) — tenu par M1.t-dispoteam.
- P025-F1 / P035-3 encore là : en-tête Anträge « Einsatzleiter-Zugriff: … Vorschüsse und Gespräche bearbeitet die Chefin. »
- P025-F2 encore là : bande « Hier ist nichts zu entscheiden; in deiner Lage wartet etwas. » sur Controlling, Koordination, Notation, QM.
- P023-F4 encore là : Baustellen-Postfach « Leistungsnachweis, Rechnung, Tankbeleg oder Foto … » avec seul « 📷 Foto ».

## Ce que la Dispo ne doit PAS voir (G40, roles.js:279 ; décision 34) — `dispo-f-sicht.mjs`, relevé `mesures/dispo-f-sicht-t30.json`
- Adresses directes /lohn, /lohnauto, /finanzen, /rechte, /admin, /gfcockpit, /ziele, /verlauf, /papierkorb, /fuel, /ln,
  /kosten, /wirtschaft, /rechnungen, /personalakte → toutes retombent sur /lage, 0 montant affiché. Conforme.
- Aucun salaire, Stundenlohn ni Lohnsumme en euros sur aucun écran ni onglet : Controlling dit « LOHNSUMME — im Lohn »
  et « Verdienst und Lohnsumme berechnet nur der Lohn ». Conforme.
- Montants vus : Fuhrpark › Ereignisse « Kosten gesamt: N € », Fahrten je Fahrzeug « N € », Unterkunft « Tankgeld …
  N €/l », Stammdaten « Kraftstoffpreis €/l » : coûts de véhicule et de carburant, pas de paie → couverts par la
  DECISION P023-D1 (montants Kraftstoff masqués derrière un interrupteur AUS) : pas une faute neuve ; à prouver AUS/AN
  quand elle sera dans un train.
- Planungsassistent › Feinjustierung : le mot « Stundensatz » (poids de la proposition, aucun montant) — conforme à la
  clause 157 (« les personnes les moins chères dans la fonction »).
- Anträge : « 💶 Vorschuss · <Name> » listé sans montant dans « Ältere Tausch- und Vorschuss-Anträge » : pas de montant
  → pas de faute au sens de G40 / décision 34 (constat seulement).

## Gestes de fonction joués sans faute
- Bestätigungen : « 💬 Rückmeldung erfassen » → « ✓ Ganze Woche bestätigt » : toast « Erfasst — gilt sofort … 2 Schichten
  übernommen », compteur 1/5, `state:conf2` porte `quelle: whatsapp`, `stellvertretend: true`, `erfasst_von` (clauses 167/169).
  Constat : le geste est accepté pour une personne dont le plan n'est PAS encore envoyé (« 📤 Erst den Plan senden ») ;
  la clause 169 laisse l'Einsatzplaner écraser toute décision : non classé faute.
- Fuhrpark (9 écrans) en lecture seule : bandeau « Nur-Lese-Zugriff », « ✎ » désactivé (vérifié : clic refusé).
- Koordination › « ＋ Aufgabe zuweisen » : formulaire (Abteilung *, Priorität, Deadline, Titel *, Beschreibung, Mitwirkende, Verantwortlich, Anhang).
- Anträge › « ☎ Abwesenheit erfassen » : garde « Mitarbeiter und Datum wählen », forme des dates et chevauchement (App.jsx:13281-13296).
- Wochenplan : écran complet (Planungsqualität, Entfernungs-Matrix, Planungsassistent, Zwilling, « Plan an alle senden (4) »).

- Anträge › « ☎ Abwesenheit erfassen » (bureau) : vide → « Mitarbeiter und Datum wählen » ; sans date → idem ; bis < von →
  « Bis-Datum liegt vor Von-Datum. » ; Krankmeldung sur une Schicht future planifiée (vendredi, nuit) avec note emoji + 300 car. →
  « ⚠ 1 geplante Schicht(en) betroffen » + « Erfasst — gilt sofort … », `state:antraege` statut genehmigt ; Wochenplan
  « Planungsqualität · 1 × Krank » ; Cockpit « <Name> ist am Freitag krankgemeldet — aber eingeplant » (flux Krank →
  Einsatzleitung → Ersatz, Wortlaut 2757) ; même saisie une 2e fois → « 12.11.26 — bereits erfasst — ein Tag zählt nie zweimal ».
- Koordination › « ＋ Aufgabe zuweisen » (téléphone 390) : vide / titre d'espaces → « Titel ist Pflicht » ; titre emoji +
  400 caractères et description de 5000 → « ✓ Aufgabe zugewiesen », ligne sans débordement (302 px dans 390) ; double tap sur
  « Zuweisen » → une seule Aufgabe (un seul POST, 1 ligne) ; 16 Abteilungen offertes.
- Durchführung › Präsenz-Kontrolle, « Ist von » : « 25:00 », « abc », « 07:61 », « 😀 », vide → « Zeiten im Format HH:MM »,
  valeur d'avant rendue (07:05), `state:ist` garde 07:05–19:02 (même constat que le parcours 092). Constat : la version de
  `state:ist` monte (36 → 39) pendant ces refus sans changer la valeur — à regarder par l'axe C (M2.p-dispo-c), pas une faute F.
- Rechargement d'un écran profond (/todosall, /plan/…) → /lage : décision du 05.11 (020 F1, décision n° 31), pas une faute.

## Couverture déjà faite par les parcours (non rejouée, anti-répétition)
Wochenplan (021, 031 : Schichten anlegen, Uhrzeit, Plan senden, deux onglets, hors ligne), LN (022), Kraftstoff (023),
Material (024), Anträge/Abwesenheit (025, 035), Pflichten (026), Team/Chat (027 ; Team tenu par M2.hotfix-team-css),
Lohn/Statistik/Doku (028), Fuhrpark/Unterkunft/Fahrgemeinschaft/Projekte/Stammdaten (029, 039), recherche/navigation/
hors ligne (030, 040).

## Reste (au prochain train)
Delta du train : rejouer les 3 bancs rouges, la tournée CSS et la tournée de visibilité ; prouver P023-D1 AUS puis AN dès
qu'elle est dans un train (montants Kraftstoff au Wochenplan, App.jsx:11094, et au Fuhrpark).
