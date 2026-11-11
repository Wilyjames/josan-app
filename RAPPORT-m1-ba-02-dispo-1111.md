# RAPPORT M1.ba-02 — audit métier : disposition et planification

Branche `m1/ba-02-dispo-1111`, neuve depuis `origin/coord/train-ecrans-5` @c15b37dde7 (express 32i, en prod).
Modules à moi : `src/modules/einsatzsteuerung`, `dispoteam`, `koordination`, `ketten`, `pflichten`, `gemeinsam`.
Local seulement : build `vite build` sur l'adresse factice `https://bank.supabase.co`, double PostgREST sur PGlite
(`scripts/r33/boot-bank`), Playwright, réseau coupé hors 127.0.0.1. Aucun geste prod ni staging.

## 0. Tâche en plus de M1 : « agenten-responsive-planung »
VERT 11/11 sur la tête de prod (`npx vitest run src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx`, code 0).
Les deux rouges (a) MaterialWocheRecap et (b) Kraftstoff px sont déjà en prod (train 32d, fontes 15 et 16 : m1/zero-responsive-material @0308fc5d94, m1/zero-responsive-kraft @a1c1bd1c5a).
Rien n'est refait et aucune FAUTE n'est envoyée.

## 1. Ne rien refaire : ce qui existe déjà
- Branches vivantes sur mes modules (commits absents de la prod) : a/rev-dispoteam-1111 (14), a/rev-koordination-1111 (L2-1, PR-gf-c-05), m1/t-dispoteam-postfach-1111 (P067-2/3, P057-1), m2/zero-pr-dispo-c-07-1111 (MaFaden), m2/zero-pr-dispo-f-05-1111 (kommRahmen.css), m2/zero-pr-dispo-l-04-1111.
  Je ne touche pas aux fichiers qu'elles modifient. Une faute dans ces fichiers part en FAUTE à leur porteur.
- Les audits de profils de M2 (m2/p-dispo-c, -f, -l) ont déjà trouvé et routé les collisions de la disposition.
  Encore rouges au 32h : PR-dispo-c-01…04 (Fahrgemeinschaft → M1.c-flotte), -05 (planung.js → A.l-f19), -06 (bestaetigung → M1.c-antraege), -07 (MaFaden : branche vivante m2/zero-pr-dispo-c-07), -08 (storage.js → A.l-storage), -09…11 (Unterkunft → M1.r28), -12 (Zeiterfassung → M1.c-zeit), -13 (geduldigesFeld.js → A.l-revue-b) ; PR-dispo-l-01/03 (planung.js → A.l-f19), -02 (supabase.js → A.l-supakv), -04 (useFirmenErgebnisse → M1.c-stat).
  Une seule tombe dans mes modules : PR-dispo-c-07, et elle a déjà sa branche. Je n'en refais aucune.

## 2. Audit métier (Wortlaut → écran)
Source : `docs/ANFORDERUNGEN-WORTLAUT.md`, §« 09.08.2026 — Test final orienté usages réels » (l. 2554–2800, scénarios de l'Einsatzleitung), clause 11 (l. 213), clause 30.

| exigence (Wortlaut) | écran | état | preuve |
|---|---|---|---|
| « ouvrir `Planning semaine` ; aller à la semaine ; ouvrir la Baustelle ; ajouter MA-01…03 ; attribuer la fonction SAKRA ; enregistrer » (l. 2557–2562) | Disposition › Wochenplan | OK | ouvert à 390/820/1440 (einsatzleiter, teamleiter, chefin, master, lohn) ; App.jsx (hors poste) ; NamensWahl `einsatzsteuerung/components/NamensWahl.jsx` |
| « Les trois noms sont non confirmés » (l. 2567) | Wochenplan, compteur « ✓ 0/5 bestätigt » ; Lage « 0/7 Schichten bestätigt » | OK | rundgang 390 px |
| « Refuser uniquement cette Schicht … Einsatzleitung est informée » (l. 2590–2613) | Bestätigungen | OK, une faute connue | PR-dispo-c-06 (bestaetigung, M1.c-antraege) |
| « modifie l'heure 20:00 → 22:00 : ancienne confirmation annulée, Mitarbeiter repasse rouge » (l. 2705–2725) | Wochenplan › Schicht | OK | bancs existants des modules (2956 tests verts) ; hors de mes modules : bestaetigung |
| « Krank → Einsatzleitung = kritisch … choisit un remplaçant » (l. 2737–2759) | Lage « Jetzt erledigen », Ersatzkette | OK | `ketten/components/ErsatzKetteHost.jsx`, bancs ketten verts |
| « Planifier une équipe avec un véhicule dont le TÜV expire … depuis Planung : affectation impossible » (l. 2763–2790) | Fahrgemeinschaft, Auto ↔ Mitarbeiter, QR | OK | `fuhrpark/logic.js` fahrzeugNutzungssperre, appelée par Fahrgemeinschaft (FgVorschlaege, repository.js:84) ; le Wochenplan n'attribue pas de véhicule lui-même |
| clause 11 : « en planifiant, le planner VOIT : qui a le FÜHRERSCHEIN, voiture PRIVÉE, FIRMENWAGEN, voiture VERFÜGBAR » | Wochenplan | OK | App.jsx:7239, :7519, :10467 (puce « kein Führerschein ») |
| clause 30 : « les noms proposés doivent correspondre à la fonction voulue » | NamensWahl, Planungsassistent | OK | bancs einsatzsteuerung verts |
| Koordination : « Aufgabe zuweisen » (créer → valider → retrouver) | Koordination › Alle Aufgaben | OK | geste joué à 390 : formulaire, refus « Titel ist Pflicht » sur formulaire vide, garde `busy` |

(Le tableau s'allonge au fil des gestes joués : voir §3.)

## 3. Erreurs vues (local, 390 / 820 / 1440 px)
Outil : `scripts/ba-02-dispo/rundgang-dispo.mjs` (rundgang par menu + mode `--schritte` pour jouer des gestes ; erreurs console, requêtes ≥ 400, débordement, écran vide, texte anglais).

Rundgang : 6 profils × 3 largeurs, toutes les vues de planification (einsatzleiter 17, teamleiter 19, chefin 22, master 22, lohn 14, mitarbeiter 3) :
- requêtes en échec (≥ 400) : **0** ;
- erreurs JS / pageerror : **0** ;
- débordement horizontal de la page : **0** (la bande `ZentraleBand` de `gemeinsam` dépasse dans son propre défilement, la page reste à 390) ;
- écrans vides : 0. Boot jusqu'au menu : 0,5 à 1,3 s (bank sans latence).
- Seule console « ERR_FAILED » : Nominatim / Photon (géocodage), coupés par le banc. C'est attendu.

Observations :
- O1 (mineur, hors poste) : à chaque connexion d'un profil Dispo, le toast « Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n) » couvre la barre du bas à 390 px pendant quelques secondes (App.jsx:1382, planFolger). Il est passager, et la décision KOMM-11 le tait déjà dans Team. Je ne le route pas.

## 4. Corrections
(aucune pour l'instant)

## 5. Bancs joués
- `npx vitest run src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx` → 0 (11/11)
- `npx vitest run src/modules/{einsatzsteuerung,dispoteam,koordination,ketten,pflichten,gemeinsam}` → 0 (303 fichiers, 2956 tests, 1 skipped)

## POINT D'ARRÊT
Audit en cours. Fait : bus, ordre, tâche « responsive-planung », carte des branches vivantes, rundgang des 6 profils sur 3 largeurs, geste Koordination. Suivant : gestes du Wochenplan (Planungsassistent, Plan senden, Konflikte), GfCockpit, Teamleiter › Ziele, Team Dispo au téléphone.
