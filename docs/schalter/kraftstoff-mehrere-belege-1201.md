# kraftstoff:mehrere_belege_1201 — mehrere Tankbelege je Anfrage (Teilbelege)

01.12.2026, M9, HOTFIX « kraftstoff-mehrere-belege ». Migrations `20261201005000_kraftstoff_mehrere_belege.sql` puis
`20261201005010_kraftstoff_mehrere_belege_schnell.sql` (revue M3 : trigger redéfini) ; inverses dans `supabase/rollback/`
(55000 tant que la clé est « an » ; d'abord 005010, puis 005000).

- **Clé** : `app_config.read_from["kraftstoff:mehrere_belege_1201"]`, valeur EIN = `"an"`. Absente = AUS (état livré).
  Lue par le client (`src/modules/kraftstoff/mehrereBelege.js`, `mehrereBelegeAn`, par `schalterAn`) ET par le serveur
  (`kraftstoff_mehrere_belege_an()`, garde canonique T12).
- **AUS** : aucun Teilbeleg NEUF (client ; serveur 55000). Écran et magasin d'aujourd'hui à l'octet. Les Belege à Teile
  déjà posés restent décidables (Prüfung / Ablehnung / Teilannahme / clôture) : jamais gelés.
- **AN** : sur une Tankanfrage freigegeben (UNE transaction, UN Beleg), le Mitarbeiter dépose un ticket par plein tant
  que l'Anfrage n'est pas « abgeschlossen » ; chaque ticket = un objet de `beleg.teile[]`, prüft, abgelehnt ou corrigé
  seul par le Kraftstoff-Manager (droit d'écrire « Kraftstoff »), tant que le Beleg est « eingereicht » (après « Prüfung
  wieder öffnen » aussi). Dépassement : jamais bloqué, `ueberzogen: true` et « übersteigt den freigegebenen Betrag ».
  Clôture : automatique (plus rien n'attend et Σ geprüft ≥ freigegeben) ou « Beleg abschließen » — la Prüfung existante,
  dans la MÊME écriture que la dernière décision. Ablehnung du Beleg entier, Teilannahme 1128 (Teil par Teil) et
  ersetzen / entfernen stellvertretend restent possibles. Mode tables (`v2:write_to = tables`) : aucune porte des Teile.
- **Argent (revue M3)** : `belegBetrag` = Σ de ce qui compte (Teil eingereicht : sa saisie ; geprüft : `betragGeprueft` ;
  abgelehnt : 0), invariant serveur. L'écart min(belegBetrag − libéré, 0) est rebooké à CHAQUE geste (dépôt, Teil,
  Prüfung, refus) : compte, Rückforderung et Lohnabzug = ceux d'un Beleg unique de même somme sous AUS, à tout moment.
- **Coût** : sans `"teile"` dans l'état (ancien comme neuf), le trigger sort sans rien parser.
- **Données (pour Lexoffice, un voucher par Teil geprüft)** : `state:fuelreq` → `belege[i].teile[j]` ; miroir
  `public.kraftstoff_kv_eintraege` (teil `belege`) : `daten->'teile'->j->>'id'|'status'|'betragGeprueft'|'geprueftAm'`,
  `daten->'teile'->j->'dateien'` ; trace : `entscheidungen[]` sur le Teil, `ersetzteTeile`, `ablehnungen[*].teile`.
- **Retour** : remettre la clé AUS ; les Belege à Teile déjà posés restent lisibles et décidables.
