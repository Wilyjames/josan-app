# C8 · lot K4 — la relance du Tagesbericht au bureau (reprise/c8-k4-tb-buero-1217, depuis pose-1217-f 4ba4e0e177)

Chefin (17.12) : « seuls les profils du bureau donnent les Tagesberichte » ; chacun relancé pour SON rapport.

## Ce que le code permet (lu)
- Serveur : `tagesbericht_konto()` (20261124210000:284) refuse tout compte qui n'est pas `role = 'disposition'` (Leitung par
  `sonder.vollzugriff`) ; `tagesbericht_schreibt` (20261127110000:58) exclut la Geschäftsführung (Stand, rappels, équipe).
- Client : la page « Mein Tagesbericht » n'est ajoutée au menu que pour le profil PRINCIPAL d'un compte disposition
  (`tagesberichtMenue` / `istHauptprofil`, src/modules/tagesbericht/schalter.js:320, :334), jamais la Chefin (hotfix:anzeige_1214).
- La relance du serveur (`tagesbericht_auto_glocke_1128` → `notification_upsert`) est adressée `konto:<id>` : la personne seule.
- Rédacteurs : les 15 profils moins chefin = 14 ; **lohn** écrit aussi, mais reste hors catalogue et hors signaux (paie).
  → 13 profils : teamleiter, master, einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, kraftstoff, fuhrpark, verwaltung,
  material, lnb, projektmanager, qm.

## Mitarbeiter
Aucun code ni écran ne propose aujourd'hui le Tagesbericht ou sa relance à un Mitarbeiter : le serveur le refuse (42501), le
menu ne l'ajoute pas, la carte de l'app MA (maHeute/MeinZwillingPlatz.jsx) le dit déjà réservé au bureau. Les seules traces
étaient dans nos données : le catalogue (6 pas « mitarbeiter ») et le signal (K2, SONDER « mitarbeiter ») — corrigés ici.
Rien à couper derrière une clé.

## Changements
- `docs/ablaeufe-1216/dissection/d2-korrekturen.json` : les 7 gestes de « Tagesbericht schreiben » → profil teamleiter,
  peutAussi les 12 autres (droit relu, cité). Toute la chaîne régénérée par script : D2.json/D2.md (d2-zusammenfuehren,
  d2-md), ablaeufeV2_1216.gen.json + CATALOGUE-RASSEMBLE.md (rassembler), 20261216400000 (katalog-sql : 6 lignes).
  L'Ablauf reste entier (même id, mêmes numéros) : seul le pas 1 n'aurait pas suffi (l'Ablauf aurait été coupé).
- `signalPlan.js` : tagesbericht_erinnerung an = les 13, eigene (sa propre décision) ; 20261216300000 régénérée (profile).
- NOUVELLE **20261217201600_tagesbericht_erinnerung_buero** (+ inverse) : plan (profile, depuis '{}') et catalogue posé
  (6 lignes, depuis mitarbeiter sans auch), par égalité ; rejouable. Aucun effet sur l'envoi (cloches konto:).
- NACH de vertretung : + 201600.
- Bancs : neuf `tagesbericht-erinnerung-buero-1217-pglite` (état prod → K1 → K2 → K4) ; signalPlan ③ exception nommée
  EIGENER_BERICHT (destinataires = exactement porteur ∪ auch) ; jumeau-ma-app 252 → 246 (recompté) ; K1, K2, motor-ids : les
  6 lignes / la ligne de plan nommées avant 201600 ; chiffres-einsatz : version C23 du coordinateur reprise à la fusion de f911167e91 (C22 a rendu les fichiers à
  l'octet — rouge préexistant sur pose-1217-f).

## Lohn — lot K5 (décision du 17.12 : la Lohnbuchhaltung est un profil du bureau, relancée pour son Tagesbericht)
- Le serveur le relançait déjà (compte disposition, hors GF) : seules nos données l'écartaient.
- Signal tagesbericht_erinnerung : 14 profils (les 13 + lohn) ; 300000 régénérée ; lot K5 (reprise/c8-k5-tb-lohn-1217) : delta
  NOUVELLE 20261217201700_tagesbericht_erinnerung_vierzehn (13 → 14, rejouable, + inverse) ; 201600 inchangée (13).
- d2-korrekturen.json : lohn en « auch » des 7 gestes → gen.json ; le catalogue SQL (400000, 201600) l'écarte toujours
  (katalog-sql : règle paie), il n'y a donc pas de ligne de catalogue pour Lohn.
- Client : `signaleFuerProfil("lohn")` rendait toujours [] ; il rend maintenant les seuls signaux qui nomment Lohn
  (la relance de son Tagesbericht), jamais « * ». Bancs : exception nommée LOHN_ERLAUBT (signalPlan), anbindung.
- Aucun fichier de paie lu ni touché.
