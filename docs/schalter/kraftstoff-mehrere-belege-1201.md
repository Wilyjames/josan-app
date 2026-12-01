# kraftstoff:mehrere_belege_1201 — mehrere Tankbelege je Anfrage (Teilbelege)

01.12.2026, M9, HOTFIX « kraftstoff-mehrere-belege ». Migration `20261201005000_kraftstoff_mehrere_belege.sql`,
inverse `supabase/rollback/20261201005000_kraftstoff_mehrere_belege_inverse.sql` (55000 tant que la clé est « an »).

- **Clé** : `app_config.read_from["kraftstoff:mehrere_belege_1201"]`, valeur EIN = `"an"`. Absente = AUS (état livré).
  Lue par le client (`src/modules/kraftstoff/mehrereBelege.js`, `mehrereBelegeAn`, par `schalterAn`) ET par le serveur
  (`kraftstoff_mehrere_belege_an()`, garde canonique T12).
- **AUS** : aucun Teilbeleg n'est posé (client), toute écriture qui pose ou change `belege[*].teile` est refusée (55000).
  Écran et magasin d'aujourd'hui à l'octet.
- **AN** : sur une Tankanfrage freigegeben (UNE transaction, UN Beleg), le Mitarbeiter dépose un ticket par plein tant
  que l'Anfrage n'est pas « abgeschlossen » ; chaque ticket = un objet de `beleg.teile[]`, prüft ou abgelehnt seul par
  le Kraftstoff-Manager (droit d'écrire « Kraftstoff »). Dépassement : jamais bloqué, `ueberzogen: true` et « übersteigt
  den freigegebenen Betrag ». Aucun euro ne bouge avant la clôture : « Beleg abschließen » (ou automatique quand plus rien
  n'attend et Σ geprüft ≥ freigegeben) appelle la Prüfung existante avec `betragFinal = Σ geprüft`.
- **Argent** : `belegBetrag` = Σ `betragGeprueft` des Teile « geprueft » (invariant serveur) — le seul nombre lu par le
  compte et les Lohnabzüge ; formules inchangées.
- **Données (pour Lexoffice, un voucher par Teil geprüft)** : `state:fuelreq` → `belege[i].teile[j]` ; miroir
  `public.kraftstoff_kv_eintraege` (teil `belege`) : `daten->'teile'->j->>'id'|'status'|'betragGeprueft'|'geprueftAm'`,
  `daten->'teile'->j->'dateien'`.
- **Retour** : remettre la clé AUS ; les Belege à Teile déjà posés restent lisibles et se clôturent.
