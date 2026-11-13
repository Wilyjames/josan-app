# M3.paieB39 — D2 (paie) — PLAN (13.11, ~21:00Z)

Base lue : a/train38-1113 @729e94851f. Source : travail/M4/AUDIT-TRAIN1-37.md l.111 (D2) et
origin/coord/audit-lohn:AUDIT-lohn.md (l.12, 34, 49, 94, 100, puis § « FIN (07.11) » l.121-125).

## 1. Constat : les 3 points de D2 sont DÉJÀ dans la base 38
La ligne D2 de l'audit cite « Réserve 1 … à faire » et « Toujours ouvert ». Mais le même
AUDIT-lohn.md, plus bas (§ FIN 07.11), les donne FERMÉS sur leurs branches, et ces branches
sont entrées en prod aux trains 24 et 25 :
- L-M17 Schlussauszahlung (solde AZK payé le mois de la sortie) : 2367aa068 (lohn-buero),
  entré par fff3a23ee (train 25). Dans a/train38-1113 : OUI.
- L-M7 / L-M12 Statistik = paie (FinanzenView, GF-Cockpit, useLohnPforte) : 40b00d81a et
  e360fbebc (stat-kosten), entrés par 5181e1ec5f (train 24). Dans a/train38-1113 : OUI.
- L-B2 Wartezeit EFZG 4 semaines (Krank Büro) : f624d86e3 (lohn-buero), train 25.
  Code : src/modules/lohn/buero.js:1263 (bueroKrankInWartezeit). Dans a/train38-1113 : OUI.
Banc de contrôle (piège v2, local, sans donnée réelle) sur 729e94851f :
  lohn-buero-l-m17-schlussauszahlung, audit-lohn-buero-absenzen, audit-lohn-statistik-unbestaetigt,
  audit-lohn-reste-statistik-ohne-abrechnung, lm7-use-lohn-zaehlt : 5 fichiers, 16/16 verts,
  EXIT=0, tentatives sortantes : 0.
(Les commits ne sont pas dans origin/main, mais main est figée au 02.11 ; la prod suit les trains.)

## 2. Ce qui reste VRAIMENT ouvert autour de D2 — et à qui c'est
- Wartezeit EFZG au CHANTIER (krankBezahlt, l'« incohérence à suivre » de L-B2) : c'est dans
  coord/lohn-ouverts / lohn-mineurs = D1 (M3.paieA39). Pas pour moi.
- E6 (L-M5) : la décision de l'Inhaber EXISTE (Wortlaut n°560, 07.11, commit 184835a19 :
  ÜZ +25 % > 8 h par jour gardée, n°154 ② ne vise plus l'ÜZ journalière). MAIS 184835a19
  n'est que sur origin/coord/lohn-ouverts : le n°560 n'est PAS dans
  docs/ANFORDERUNGEN-WORTLAUT.md de a/train38-1113. → question à M4 (DEMANDE).

## 3. Proposition
- D2 : AUCUN code neuf (n'inventons pas un doublon de L-M17/L-M7/L-M12/L-B2 déjà en prod).
  Pas de clé lohn:… neuve, pas de fiche schalter, pas de branche de code tant que M3/M4
  n'ont pas dit autre chose. Si M3/M4 veulent un livrable : un seul fichier de banc
  « témoin D2 » (monde inventé) qui épingle les 3 comportements, sur m3/d2-paie-39-1113,
  sans toucher src/ ni LohnBereich.jsx ni src/lib.
- E6 : M4 dit si le n°560 vaut acte (et qui le pose dans le Wortlaut de la base : il arrive
  avec D1 si paieA39 reprend lohn-ouverts).
- 4 bis : pas de delta d'app → pas de liste blanche/transitive à jouer, pas d'écran pour nav37.
