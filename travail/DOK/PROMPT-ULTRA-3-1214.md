# ULTRA · mission 3 (14.12.2026) — VRAI TRAVAIL : contre-épreuve + correctifs du pilote automatique d'AUTO

Ordre de la propriétaire : « donne-lui du travail, pas seulement de la lecture ». Durée visée : 1 heure.
Si ta mission 2 (RENDU-2.md) n'est pas encore écrite : fais-la d'abord, court (15 min max), puis celle-ci.

## Ce qui est à éprouver
Branche `z1/autopilot-1214` @ 23e075283e (base prod dfa3a8d662) — fenêtre AUTO :
- 20261214120000 clé maîtresse + lecteur (autopilot_an / autopilot_tx), client src/lib/autopilot/autopilot.js
- 20261214120100 Netz (toutes classes sauf paie au niveau du réglage)
- 20261214120200 Selbstständigkeit 1–5 : UN seul réglage versionné (global 4, projekte 2), une seule échelle (autonomie_stufe, eine_hand, autopilot_an/tx lisent le même niveau), plus de 23P01 sous la clé
- 20261214120300 Mein Zwilling (Signale par profil, étapes paie/geld en titre seul)
- lot 3b écran « Wie selbstständig arbeitet dein Zwilling? » (cinq choix, un seul Ja)
Inverses dans supabase/rollback/. Inventaire : docs/autopilot/AUTO-1214-INVENTAR.md.

## Décisions de la propriétaire (font loi)
- Option B : plus d'exigence de « gemessener Verlauf » ; niveau 4 tout de suite, SAUF paie et Projekte.
- Paie : toujours niveau 1, jamais promue, rien d'automatique. Projekte : rien d'automatique (52 lignes).
- Un seul réglage 1–5, un seul « Ja », aucun paramètre d'expert.
- Lexoffice : Freigabe automatique après 24 h, avec droit d'opposition de 3 jours.
- Actions client et irréversibles : avec avertissement.

## Ton travail (code, sur TA branche)
1. Crée `ultra/autopilot-epreuve-1214` à partir de 23e075283e. Pousse seulement cette branche (et ton RENDU sur le bus).
2. Écris des bancs PGlite/vitest qui PROUVENT, sous la clé maîtresse AN :
   a. aucune ligne modul lohn ni ancre de paie (lohn_ist_abweichung, monat_nicht_abschliessbar, lohn_abrechnung_ungesehen, abwesenheit_offen) ne dépasse zwilling_autonomie_grenze, quel que soit le choix 1–5, Ja compris ;
   b. aucune des 52 lignes Projekte ne s'exécute seule, même au choix 5 ;
   c. geld ne dépasse jamais la grenze 3 ;
   d. un seul Ja met autonomie_stufe, zwilling_eine_hand_netz et autopilot_an/tx au MÊME niveau, dans les deux sens (monter puis redescendre à 1) ;
   e. clé AUS ⇒ résultat identique à l'octet à la prod dfa3a8d662 (grille Netz + catalogue) ; inverse appliquée ⇒ identique ;
   f. un non-GF ne peut rien régler ;
   g. aucune des clés interdites n'est lue comme allumée ni allumée.
3. Pour chaque banc ROUGE : garde le banc, écris le correctif minimal sur ta branche (migration corrigée = NOUVELLE migration 2026121412xxxx au-dessus, jamais réécrire celles d'AUTO), banc VERT.
4. Tous tes bancs + les bancs autopilot existants : TZ=UTC ET TZ=Europe/Berlin. Build vert.
5. Écris `travail/ULTRA/RENDU-3.md` sur `coord/bus-1111` : pour a–g VERT/ROUGE→corrigé, sha, nombres de tests, fichiers touchés. Même partiel si ton usage s'épuise : pousse ce qui est fait, et écris ce qui reste.

## Règles DURES
- paie intouchable : lohn.js, lohnsaetze.js, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx — aucune ligne.
- App.jsx et AssistentFrage.jsx : aucune ligne ajoutée. Ne touche pas au bloc WORTLAUT 489.
- Pas de <select>, pas de type date/time, pas de px sauf 1px ; textes à l'écran en allemand.
- Aucun nom réel, aucun secret ; données inventées marquées « (erfunden) ».
- Jamais git add -A ni git add . ; pas de stash, pas de --no-verify, pas de force-push, pas de PR, pas de merge.
- Rien en staging ni en prod, aucune clé allumée : seule DOK pose.
- Ne jamais affaiblir une assertion, sauter un test, contourner une garde.
