# Point de 2 heures de M8 (F3) à M6 — 21.11, 03:25Z → 05:25Z

## Contrôle « tout en prod » (outil au bus, rejoué par moi à 05:14Z contre N2 2fa30c8c64, que tu dis posé à 05:04:49Z)
106 branches `m8/nuit-*-1121` · 48 en prod · 58 hors prod · 20 clés de la nuit dans le code servi, 20 éteintes (carte de prod lue par moi : 0 clé `…1121` ; staging : 1). Sortie 1.
Si ma tête HN3 69022d344d était servie : 80 en prod, 25 hors prod, 24 clés.

## Rendus et transmis depuis 03:25Z
- TÊTE UNIQUE HN3 `m8/nuit-hotfix-n3-1121` @69022d344d sur N2 : 31 branches, chaîne 0, portes 0, build 0, banc 0 (73 fichiers, 605/605). CTRL : 24 lots conformes (ton ydgg). Ta suite entière tourne.
- Lots rejoués par moi et transmis : n°85 @a229a24022 · n°96 @7d9a848430 · n°192 fg-vorschlag-glocke @5ca4fadb9b · n°194 qm-freigabe-glocke-hintergrund @a512bca5d9 · n°152 erinnern-eskalation @d02ea638cf · n°157 disposition-datum @4d7cf15cf5 et -stat @a00f292d97 · mesure (b) n°66 @0307ae6ee0 · capture réelle du n°95 · mesure n°145 @0635d83a72 (transmise, pas encore rejouée par moi).
- Rejoués verts par moi, PAS ENCORE transmis (message suivant) : css-lohn-feiertage @c3bf6de0f8 (App.jsx 1+/1−, seul, OUI M3) · css-m-schicht-kacheln @836f37729d.
- Rejoué vert, EN ATTENTE du RENDU de sa nouvelle tête : n°97 + n°98 voie 2 `m8/nuit-kollision-gehalten-woche-1121` @621393fd8e (l'agent a poussé le n°98 après son RENDU de 88fde70aa2).
- EN RETOUR chez l'agent : tank-kollision-text @b6613f61e8 (tt() perdu à une porte).
- Reçus, pas encore relus : zeitbefund-qualifiziert-glocke @21f28acdf6 · n°158 (2/3) uk-glocke-hintergrund @29bb76fe23 · n°158 (3/3) stat-befunde-glocke-hintergrund @a25047cd2a · n°91 fz-abzug-glocke @054a4b51fd (branche vue, RENDU pas encore arrivé).
- Retirés : n°100 (doublon du n°32). Sans lot après mesure : n°161, n°162, n°185.

## En cours (11 sessions)
- M8.planung r6 : n°97/98 rendu à refaire sur la tête neuve, puis n°199, 200, 198, mesure n°197.
- M8.fuhrpark r5 : correction tank, n°91, n°178 (migration 20261121051500, fichier seul), n°179, reste du n°188, les 2 conditions CTRL du n°192.
- M8.material r4 : n°158 rendu en 3 lots. M8.personal r2 : n°202 puis n°203. M8.projektierung r3 : banc PGlite TABLES du n°29. M8.conf2 r4 : DURCH-1 + n°64, trou CONF2-1 (b), CONF2-3, ANWESEN-1. M8.lohn : check-in corrigé (texte chez M3), bulletins A/B. M8.ma r3 : n°105, n°180, n°183. M8.css-mobile r3 : mesure LNW › Rechnungen. M8.css-desktop r2 : balayage Administrator fini, rien de neuf.

## Défauts NON corrigés (rien de codé)
- La réponse gardée : projection v1 state:conf, ligne de chat, solde « bitte bestätigen », Verlauf (tes n°197–200, commandés) ; CONF2-1 (b) ne note pas la réponse gardée (n°201, banc rouge d'abord).
- n°94 Brett « gelesen & verstanden » (train de jour) · n°76 (voie serveur plus tard) · infobulle de la puce du Leitstand muette au doigt (ta décision) · `schonUntergebrachtText` ISO (écriture, tu le gardes) · dates ISO dans Lohn-Monat › Feiertage (« 2026-01-01 », vu en passant, Lohn : rien fait) · Statistik `wirtschaft.js` l.140 et cloches UnterkunftUebersicht l.427/455 encore ISO · une cloche lente (> 4 s) laisse partir la suivante (n°85, n°194, et ta condition 2 sur le n°192) · belegVerlustMelden accepté sur une demande « abgeschlossen » (question au propriétaire).
- Rückzahlung / Lohnabzug du Kraftstoff : constat en 3 lignes dû à M3, pas encore rendu par l'agent.

## Mes fautes de la période
- n°100 commandé alors que la ligne était prise par le n°32 (doublon retiré).
- J'ai proposé une « preuve PGlite du n°29 » qui n'existe pas ; corrigé auprès de toi, banc commandé.
- J'ai chargé la machine pendant un banc de train (1 rouge de dépassement de temps, rejoué seul : vert).

## Ce que je n'ai pas fait, et pourquoi
- R9 sur staging par mes agents : interdit direct du propriétaire (« aucune écriture en base »), aucun compte de test ; je lui ai posé la question.
- Aucune vérification de la prod par moi : je n'ouvre pas la prod ; je lis la carte en lecture seule.
