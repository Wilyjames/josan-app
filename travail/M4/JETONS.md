# ORDRE D'APPLICATION DES LIGNES (ex-file des jetons) — tenu par CTRL, lu par ASM-40 et ASM-41-42
> 2026-11-14T11:01Z — ORGANISATION-PARALLELE § 4 (ordre du propriétaire) : plus de jeton. Chaque item dépose ses remplacements dans travail/M4/lignes/T4x/<item>.txt (fichier · n° de ligne · ancienne ligne exacte · nouvelle ligne ; jamais d'insertion). L'assembleuse applique toutes les lignes d'un fichier en UN commit, dans l'ordre ci-dessous. Même ligne touchée par deux items : combiner si évident, sinon renvoyer le second avec la ligne déjà modifiée. Un item absent au moment de l'application passe à la vague suivante, dans le même ordre.

## Train 40 (ASM-40)
- (GF-04 REVENU AU 41, règle des trains, M4 11:08Z)
- App.jsx : 1 PN-14 (M5 C3a) → 3 FZ-06 (M5 C6a) → 4 KS-09 (M5 C5) → 5 P3 P18 (M3 plan-b) → 6 P3 P22 (M3 plan-b) → 7 P3 P33 (M3 ma-b, 8 lignes) → 8 P1 P15 part App.jsx (M3 rech) ; + P3 P28 (M4 RAPPELS, 1 l. App.jsx:15296, ajouté par CTRL 2026-11-14T10:40Z, règle premier PRÊT) → 9 P3 P21 (M3, 2 l. : 607 + 1, déposé T40/P3-P21.txt, vérifié CTRL) → 10 kraftstoff-adressen (M4 a2-droits, App.jsx l.227 + l.289, imports rechte.js en double ; décision M4 10:59Z) — P1 P12 et P1 P16 : déjà en prod/gel selon M3, pas de tour
- backup.js : 1 UK-01 (M5 C8) → 2 P3 P18 part backup.js (M3 plan-b, state:wa_ohne dans BACKUP_KEYS)
- styles.js : 1 P3 P36 (M4 A11Y-TUTO, l.14305, vérifié CTRL)
- (hors jeton) allumage 38 n°7 : la cause est src/modules/ma-profil/profilStil.js l.139 (couloir AUTH = nav37), pas styles.js ; ligne prête dans T40/ALLUMAGE-7-schaden-390.txt — train à trancher par M4 (règle : correctif tout de suite)

## Train 41 (ASM-41-42)
- App.jsx + roles.js : 1 J1 (M4 A11Y-TUTO, 9 lignes) → 1b GF-04 (M5 C1a, App.jsx + roles.js, source m3/gf-profil-38-l6-1113-wip @97460a1211 ; revenu au 41) → 2 C6 (M4 a2-droits) + F5 (M4) → 3 C8+C9 (M4) → 4 H5 (M4 PERF) → 5 G5 (M4 SOCLE) → 6 5C-R1 Speicher (M4 VERLAUF) → 7 5C-R2 Monat (M5 C2a) → 8 F1 (M5 C1a) → 9 items M3 « jeton seul » : P68 (rech, après P20) → P45 (plan-a) → P54 (plan-a) → P67 (ma-a) → P53 (M5 C6b, ex-gf38 ; rééquilibrage 09:59Z) ; P73 et P88 déjà en prod (pas de tour) → 10 items M5 restants → 11 E5 (M4 SOCLE, le plus gros, en dernier)
- backup.js : 1 F9 (M4 VERLAUF) → 2 P1 P36 / B5 (M3 paiea39, l.320, vérifié CTRL) → 3 E5 part backup.js (M4 SOCLE, dernier)
- roles.js : GF-04 (avec son App.jsx), puis P3 P47 (avec son App.jsx)
- styles.js : P88 déjà en prod (pas de tour) ; P3 P87 (M4 A11Y-TUTO, l.7 + l.21439 vide, vérifié CTRL ; TABLET+QUALITAET gardent le dernier mot ; r35 intact) ; P3 P69 (M4 RAPPELS, l.1055, vérifié CTRL) ; P3 P37, P3 P39, P3 P55 (avec leur App.jsx) ; autres items CSS de A11Y-TUTO à la suite

## Règle générale (M4, 14.11 09:55Z) — appliquée seule par CTRL
Dans un train : premier PRÊT, premier servi (branche verte sur le gel + liste des lignes). Contraintes fixes : 41 → J1 en premier, GF-04 juste après (App.jsx + roles.js), E5 en dernier sur App.jsx et backup.js ; 5C-R1 avant 5C-R2 avant F2 ; P68 après P20 ; tout item dont un autre dépend passe avant lui. Plusieurs fichiers à jeton dans un même item : tous les jetons ensemble, ou on attend. roles.js au 41 : autorisé, même règle.

## Train 41 — entrées ajoutées par CTRL (2026-11-14T09:56Z), rang = premier PRÊT dans le cadre ci-dessus
- App.jsx : P3 P64 (M3 ma-b, 6 l.) ; P3 P44, P3 P46, P3 P48 (M3 plan-b) ; P1 P37, P1 P39 réduit (M3 lu ; 2026-11-14T10:29Z : P1 P41, P42, P45 ANNULÉS chez lu → M3 ma-a = P3 P56, P55, P60)
- App.jsx + styles.js (ensemble) : P3 P37, P3 P39 (M3 plan-b) ; P3 P55 (M3 ma-a, ex-P1 P42 lu)
- App.jsx : P3 P56, P3 P60 (M3 ma-a, ex-P1 P41/P45 lu)
- App.jsx + roles.js (ensemble) : P3 P47 (M3 plan-b)

## Train 42 (ASM-41-42)
- P029-3 : RESTE au 41 (dans E5, bancs SOCLE G7/E5 + P029-3) — PAS en tête du 42 (règle des trains, CTRL 11:56Z).
- App.jsx 42 (lignes déposées, toutes vérifiées contre e0744362ca) : F3 (l.2601 combinée avec P45 du 41) → P1 P49 → P1 P54 (l.290, 608, 11197, 11198, 14128) → GF-25 ; puis B10 → B13 → I4 → I1 quand déposés (absent = vague suivante).
- styles.js 42 : GF-15 (l.17961, 17979) → GF-27 (l.4588) → GF-28 → ST-21 → ST-22 (l.4390). Aucune ligne commune.
- HeuteKarten.jsx (P3 P104) : pas l'assembleuse — A11Y-TUTO (écrivain unique, J4) l'applique sur m4/t42-a11y-1114.
- App.jsx : B10 → B13 → I4 puis I1 (M4) ; items M3/M5 selon leurs demandes
- roles.js : A11 puis A12 (M4)

## Lignes partagées hors jeton (ordre fixé)
- src/lib/befehle.metier.js : R5-26 (M3 C-QM) d'abord, puis PN-07 (M5 C3b) se repose dessus.
- src/modules/ma/MaPlan.jsx (chemin corrigé 12:47Z, l'ancien n'existe pas) : P18 (M3 plan-b → M5 en reprise, 40) puis les 5 lignes de J1 (M3 plan-b, 41 ; jamais la l.77).
- src/lib/geld.js : KS-12 (M5 C5) seul pendant le 41.

## Fichiers partagés à écrivain unique (hors jeton)
- src/modules/verlauf/aktionen.js (libellés du Verlauf) : écrivain unique = M4 VERLAUF. Chaque porteur (M3, M5, M4) écrit sa ligne demandée dans travail/M4/AKTIONEN-DEMANDES.md (item · clé · libellé allemand) ; VERLAUF les pose en un commit par train, sur la tête du train, et répond « posé @commit ».
- src/data/repositories/auditMappe.js : B11 (M4 DATENCENTER, 1 ligne) d'abord, puis P82 (M3 ln-b, 42 lignes).
- src/modules/datencenter/components/DatencenterNachweisPaket.jsx : P80 (M3 ln-b) écrit ses 2 lignes lui-même (DATENCENTER n'y touche pas).
- src/supabase.js : écrivain unique M4 SOCLE-RESEAU ; les autres envoient leurs lignes.
- Fuhrpark (src/lib/fuhrpark*, src/modules/fuhrpark/repository.js) et src/modules/fahrgemeinschaft/repository.js : M5 C6a/C6b ; les autres envoient leurs lignes.
- Verwaltung (verwaltung/repository.js, plansperreFunktion.js, PlansperreJeFunktion.jsx) : M5 C9 ; les autres envoient leurs lignes.
## Tenue de la file
Depuis 14.11 10:0xZ, CTRL tient cette file par délégation de M4 : il donne le tour dans l'ordre ci-dessus, une fenêtre à la fois par fichier, note qui a le jeton et le reprend au RENDU. M4 tranche seulement les cas hors ordre.

## aktionen.js (VERLAUF, seul écrivain) — règle CTRL 12:04Z
- Chaque libellé d'AKTIONEN-DEMANDES.md entre EN LIGNES (travail/M4/lignes/T4x/<item>-aktionen.txt), dans le train de son ÉMETTEUR et APRÈS lui (règle « un code émis ou historique » des bancs agenten-finition / k1676).
- T41 : B5 (émetteur urlaubKuerzungRepository.js, dans train41-cand-v2 @487e4dc281), P82 auditmappe_rahmen (après DATENCENTER P82). Suivants selon leur émetteur : P3 P33, P3 P21, GF-21, MT-06, PN-08, PN-07.
