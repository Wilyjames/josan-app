# PREUVE — hotfix-rouges-prod, tête 1 (C.rel-cets, 07.11.2026)

Tête : aa4e7e63eb. Base prod d844b54b3 fusionnée (ancêtre vérifié). patch-id --stable vs d844b54b3 : cfdc040422cc. 12 fichiers.
App.jsx, roles.js et styles.js : intouchés (App.jsx 22520 lignes). Aucun SQL.

## Portes
- ESLint, fichiers touchés : 0.
- `eslint .` : tête 180 erreurs / 20 alertes, base d844b54b3 180 / 20. Égal : règle ny6r tenue.
- Build : 0.
- Bancs : les 7 fichiers de test du diff, 390/390 ; charte4b, p0, p2 et t26 (pglite), 165/165.
- wortlaut-263 en isolé : vertrauensdossier 79/79, ln-wird-digital 38/38.

## Corrections du code
| point | constat |
|---|---|
| (1) charte4b | `.dt-punkt-grau` et `.dt-punkt-aus` passent sur `--st-neutral` (défini dans styles.js). Contre-preuve C8, jeton --tx-muted remis : rouge. |
| (2) side.js | `sondes/rayon.cjs`, ?dev=dispo, profil GF : border-radius calculé de `.side.no-print` et `.side-brand` = 0 0 0 0 à 1440, 820 et 390. Contre-preuve C7, !important remis : p0 et p2 rouges. |
| (3) e5 | « tank » est dans MA_LEISTE et MA_TABS ; maZielTab({tab:"tank"}) rend "tank". Seul autre MA_TABS du dépôt : lib/smart/beifahrerMitarbeiter.js, indépendant. |

## Recalages, un par un
| R | jugement | contre-preuve |
|---|---|---|
| R1 sollist | da9eb8459d est dans la prod (ancêtre de d844). lnGrund : `if (e.unbestaetigt) return "nicht_bestaetigt"` (ln/logic.js:188). Le banc est plus strict : la raison exacte plus le cas confirmé qui redevient dû. | C1, règle neutralisée : rouge |
| R2 audit-schirm | Les 4 `return null` sont réels : AlleMitarbeiterKanal:66, Reaktionen:12, TeamGruppen:36/39, TeamPushHinweis:24. Les 4 bancs « nourris » existent. | C3, un fantôme dans la liste : rouge (égalité stricte) |
| R3 ladewache | useReaktionen.js:46-51 : écouteur posé seulement si `offen`, retiré au nettoyage, `weg` lit closest(".rk-leiste"). | C2, preventDefault ajouté : rouge |
| R4 n302 | La double monture est VOULUE, ce n'est pas un défaut. 7341e4a29 « ma-v19 2b … montés aussi dans Heute (jeton A 35ux) ». Les montures sont `tab==="heute"` (l.19991) et MaChat sous `tab==="chat"` (l.20012 → 21430) : onglets exclusifs, jamais deux à l'écran. Le banc est plus strict. | C4a, attribut ôté de la cloche MA (l.19834) : rouge ; C4b, posé sur la cloche Dispo (l.5580) : rouge ; C4c, ôté de MaAnschlaege du Chat : rouge |
| R5 e5 | Le banc compare la barre à MA_LEISTE ; chaque cible a un rendu. | C5, sans tank : rouge |
| R6 K16 | Matrice = barre + MA_TABS, chaque cible rendue ; une contre-preuve fantôme est incluse. | C6, sans profil : rouge (2) |
| R7 t26 | Le manifeste prod de la base porte 20261108209950 (NEU), 209800 (gf03) et 209810 (pj02). Commit bfc4d101c « train 26 (5 migrations posées staging puis prod) », ancêtre de d844. L'inversion dit donc la vérité du manifeste. ① garde le modèle « d'avant gf03/pj02 » sans rien retirer ; ①bis est ajouté. Vert sous pglite. | — |

R7 : conforme au manifeste. À poser seulement avec l'accord de A sur l'état réel de la prod. Aucun message de A sur ce point n'était au bus à 23:20Z.

## Documents
Régénérés sur la tête avec leurs générateurs :
- D1 (`wortlaut-abdeckung.mjs`) : seule la date change ;
- D2 (`leser-anker-poser.mjs`) : aucun écart.
Le diff contre la base ne porte que sur les compteurs et dates annoncés.

Mineur : D1 fait entrer `maHeute` dans « le code sans loi » (module sans citation du Wortlaut). C'est un constat vrai, à prendre par le lot MA.
