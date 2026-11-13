# CARTE DE COUVERTURE DE L’AUDIT MÉTIER (M1.allumage, 13.11.2026 ≈06:05Z)

Code : ee18deeb2c (prod = train 36). Sources :
- **1er tour** : la carte de M2.s-methode (bus `travail/s-methode/carte-audit.md`, « carte M1 de 03:16Z »). Elle couvre la vague 1 M2 (docs/AUDIT-1111, m2/synthese-audits-1111), les RAPPORT m1/ba-01..10-*-1111 et la vague 2 m1/audit-ba{01,04,13,14,15,16,17}-1112.
- **2e tour (AUDIT2)** : les rapports lus sur leurs branches. M2 : a2-droits, a2-modules, a2-partiels, a2-plan, a2-sql (`docs/AUDIT-1113/*.md`). M1 : a2-gestes, a2-ma, a2-outils (`docs/AUDIT2-1113/*.md`).
- Le CSS mesuré par M3 n’est pas un audit métier ; il ne compte pas.

Règle de classement (celle de s-methode) : **audité** = dans le périmètre d’un audit, avec des fiches ou une lecture en entier ; **partiel** = le rapport dit lui-même ce qui n’a pas été fait, ou bien le domaine n’est vu qu’en passant ; **non audité** = aucune fiche.

## Verdict en une phrase

**Il n’est PAS vrai que « tout est audité ».** Chaque module de src/modules a maintenant au moins un audit, et ce qui restait « non audité » au 1er tour a été lu au 2e. Restent : **4 parties seulement partielles** (App.jsx, roles.js, styles.js, src/lib), le métier SQL partiel (kvs_ par échantillon, uebernahme_ à moitié), et **41 libs métier de src/lib jamais citées**.

## 1. src/modules (63 dossiers)

| module | 1er tour | 2e tour (source) | état au 13.11 | ce qui manque encore |
|---|---|---|---|---|
| abschluss | partiel | M2.a2-partiels (m2/a2-partiels-1113 · docs/AUDIT-1113/partiels.md) | audité | — |
| abwesenheit | audité | — | audité | — |
| anforderungen | partiel | M2.a2-partiels (m2/a2-partiels-1113 · docs/AUDIT-1113/partiels.md) | audité | — |
| anschlaege | audité | M1.a2-gestes (m1/a2-gestes-1113 · docs/AUDIT2-1113/a2-gestes.md) | audité | — |
| antraege | audité | — | audité | — |
| assistent | audité | M1.a2-outils (m1/a2-outils-1113 · docs/AUDIT2-1113/a2-outils.md) | audité | — |
| audit | audité | M1.a2-outils (m1/a2-outils-1113 · docs/AUDIT2-1113/a2-outils.md) | audité | — |
| bestaetigung | audité | M1.a2-gestes (m1/a2-gestes-1113 · docs/AUDIT2-1113/a2-gestes.md) | audité | — |
| chat | audité | — | audité | — |
| dateien | audité | — | audité | — |
| datencenter | audité | — | audité | — |
| demo | audité | M1.a2-outils (m1/a2-outils-1113 · docs/AUDIT2-1113/a2-outils.md) | audité | — |
| diagnose | audité | M1.a2-outils (m1/a2-outils-1113 · docs/AUDIT2-1113/a2-outils.md) | audité | — |
| dispoteam | audité | — | audité | — |
| dokumentation | audité | — | audité | — |
| durchfuehrung | partiel | M2.a2-partiels (m2/a2-partiels-1113 · docs/AUDIT-1113/partiels.md) | audité | 2 MAJEUR prouvés par lecture du JSX, banc de rendu à faire |
| einsatzsteuerung | audité | — | audité | — |
| erfahrung | partiel | M2.a2-partiels (m2/a2-partiels-1113 · docs/AUDIT-1113/partiels.md) | audité | — |
| fahrgemeinschaft | audité | M1.a2-gestes (m1/a2-gestes-1113 · docs/AUDIT2-1113/a2-gestes.md) | audité | — |
| fuhrpark | audité | — | audité | — |
| gemeinsam | partiel | M2.a2-partiels (m2/a2-partiels-1113 · docs/AUDIT-1113/partiels.md) | audité | styles et icônes non lus (sans métier) |
| geraet | non audité | M2.a2-modules (m2/a2-modules-1113 · docs/AUDIT-1113/modules.md) | audité | — |
| ketten | partiel | M2.a2-partiels (m2/a2-partiels-1113 · docs/AUDIT-1113/partiels.md) | audité (lecture partielle, voir à droite) | lib/ketten/repository.js lu par plages |
| koordination | audité | M1.a2-gestes (m1/a2-gestes-1113 · docs/AUDIT2-1113/a2-gestes.md) | audité | — |
| kraftstoff | audité | — | audité | — |
| ln | audité | — | audité | — |
| lohn | audité | — | audité | — |
| ma-design | audité | M1.a2-ma (m1/a2-ma-1113 · docs/AUDIT2-1113/M1.a2-ma.md) | audité | — |
| ma-einreichen | audité | M1.a2-ma (m1/a2-ma-1113 · docs/AUDIT2-1113/M1.a2-ma.md) | audité | — |
| ma-profil | audité | M1.a2-ma (m1/a2-ma-1113 · docs/AUDIT2-1113/M1.a2-ma.md) | audité | — |
| ma-suche | partiel | M2.a2-partiels (m2/a2-partiels-1113 · docs/AUDIT-1113/partiels.md) | audité | — |
| ma | partiel | M2.a2-partiels (m2/a2-partiels-1113 · docs/AUDIT-1113/partiels.md) | audité | — |
| maB3 | audité | M1.a2-ma (m1/a2-ma-1113 · docs/AUDIT2-1113/M1.a2-ma.md) | audité | — |
| maDesign2 | audité | M1.a2-ma (m1/a2-ma-1113 · docs/AUDIT2-1113/M1.a2-ma.md) | audité | — |
| maHeute | audité | M1.a2-ma (m1/a2-ma-1113 · docs/AUDIT2-1113/M1.a2-ma.md) | audité | — |
| maTabbarB2 | non audité | M2.a2-modules (m2/a2-modules-1113 · docs/AUDIT-1113/modules.md) | audité (lecture partielle, voir à droite) | données de démo seulement, aucun écran |
| maTabbar | audité | M1.a2-ma (m1/a2-ma-1113 · docs/AUDIT2-1113/M1.a2-ma.md) | audité | — |
| maTeamB1 | audité | M1.a2-ma (m1/a2-ma-1113 · docs/AUDIT2-1113/M1.a2-ma.md) | audité | — |
| maTeamB2 | non audité | M2.a2-modules (m2/a2-modules-1113 · docs/AUDIT-1113/modules.md) | audité | — |
| material | audité | — | audité | — |
| mitteilungen | partiel | M2.a2-partiels (m2/a2-partiels-1113 · docs/AUDIT-1113/partiels.md) | audité | — |
| navigation | audité | — | audité | — |
| notation | audité | M1.a2-gestes (m1/a2-gestes-1113 · docs/AUDIT2-1113/a2-gestes.md) | audité | — |
| notifications | audité | — | audité | — |
| papierkorb | audité | — | audité | — |
| pflichten | non audité | M2.a2-modules (m2/a2-modules-1113 · docs/AUDIT-1113/modules.md) | audité (lecture partielle, voir à droite) | lib/pflichten lu seulement pour ce que l écran consomme |
| phasec | partiel | M2.a2-partiels (m2/a2-partiels-1113 · docs/AUDIT-1113/partiels.md) | audité (lecture partielle, voir à droite) | anker.js lu en survol |
| projekte | audité | — | audité | — |
| pwa | audité | — | audité | — |
| rechte | audité | — | audité | — |
| rueckgaengig | non audité | M2.a2-modules (m2/a2-modules-1113 · docs/AUDIT-1113/modules.md) | audité | — |
| schale | non audité | M2.a2-modules (m2/a2-modules-1113 · docs/AUDIT-1113/modules.md) | audité (lecture partielle, voir à droite) | 15 fichiers, 5 montés : les 10 autres sont lus mais sans écran |
| smart | audité | M1.a2-outils (m1/a2-outils-1113 · docs/AUDIT2-1113/a2-outils.md) | audité | — |
| stammdaten | audité | — | audité | — |
| statistik | audité | — | audité | — |
| suche | partiel | M2.a2-partiels (m2/a2-partiels-1113 · docs/AUDIT-1113/partiels.md) | audité | — |
| todo | audité | M1.a2-gestes (m1/a2-gestes-1113 · docs/AUDIT2-1113/a2-gestes.md) | audité | — |
| tutorial-integriert | non audité | M2.a2-modules (m2/a2-modules-1113 · docs/AUDIT-1113/modules.md) | audité (lecture partielle, voir à droite) | lib/tutorial lu pour les clés de stockage seulement |
| tutorial | partiel | M2.a2-partiels (m2/a2-partiels-1113 · docs/AUDIT-1113/partiels.md) | audité | — |
| unterkunft | audité | — | audité | — |
| verlauf | audité | — | audité | — |
| verwaltung | audité | — | audité | — |
| zeitbefund | audité | — | audité | — |

Les manques notés par le 1er tour pour des modules audités (ex. lohn : lnOptimierung, lohnMonatAltRechner ; kraftstoff : bancs serveur belegPruefen ; fuhrpark : mois clos ; dispoteam : 11 chemins « non couverts » ; projekte : profils MA, Lohn, QM) n’ont **pas** été repris au 2e tour. Ils restent ouverts.

## 2. Hors src/modules

| partie | 1er tour | 2e tour (source) | état | ce qui manque |
|---|---|---|---|---|
| src/legacy/App.jsx | partiel (coque : 114 lignes citées, écran « feed » 0) | gestes suivis jusque dans App.jsx par a2-ma, a2-modules (6 plages), a2-outils (lien dossier, App.jsx:4857-4886), a2-partiels (App.jsx:12230) | **partiel** | aucune lecture de bout en bout ; les écrans propres d’App.jsx (feed et autres) ne sont vus que par leur domaine |
| src/lib/roles.js | non cité | a2-droits : lu seulement là où il lit la table des droits (l.1, 555-580, 825-876, 966, 1005, 1061, 1754-1901) ; a2-outils : « lu seulement » | **partiel** | les autres lignes (sur 1901) : libellés, vues, avatars, listes de profils |
| src/styles.js | CSS mesuré par M3 (pas un audit métier) | a2-outils : « lu seulement » | **partiel** | aucun audit métier (le fichier est surtout du style : faible enjeu métier) |
| src/lib (291 entrées) | partiel : 99 citées, 192 jamais | a2-droits : 9 libs des droits en entier ; a2-plan : 15 libs du plan en entier ; a2-partiels : erfahrung/ ; a2-modules : pflichten/ (pour l’écran seulement) | **partiel** | **41 libs métier jamais citées** (liste au §3), plus le reste d’infrastructure (~125) |
| src/hooks | non audité | a2-plan : les 7 hooks lus en entier | **audité** | — |
| src/audit-kosten | non audité | a2-modules : lu (7 bancs, aucun écran) | **audité** | — |
| src/components | audité (62 sur 66 lus) | — | audité | PassendesFeld, PdfSeiten, padEscape sans banc |
| SQL : droits | audité (M2.audit-serveur) | a2-droits : mesure serveur croisée avec le client | audité | edge prouvés par lecture seulement |
| SQL : métier, 17 préfixes | partiel (aucune fonction citée) | a2-sql : 407 fonctions vivantes ; en entier pour rechnung_, vorschuss_, arbzg_, zuweisung_, fuhrpark_ et 84 smart_/kvl_/uk_/sd_/… | **partiel** | kvs_ : 43 en entier, 12 en partie, 209 survolées ; uebernahme_ : 10 en entier, 20 survolées |

## 3. src/lib : libs métier toujours jamais citées (41, liste de s-methode moins le 2e tour)

bereitschaft.js, bedarfsprognose.js, befaehigungen.js, funktionen.js, funktionsliste.js, psa.js, gleissicherung.js, qualisStand.js, eigene-unterweisungen.js, unterweisung-zeilen.js, kunden.js, kundenmodus-gastgeber.js, kundenmodus-sperre.js, entscheidungen.js, konsequenzen.js, bilanzKraftstoff.js, geldSicht.js, margeRechnungSchalter.js, rechnungDoppelt.js, treffpunkt.js, akte.js, akteNummer.js, aufbewahrung.js, archivAbruf.js, baustellenArchiv.js, verlaufTabelle.js, verlaufArchivTabelle.js, verlaufMarke.js, verlaufNutzung.js, dispoImport.js, istStorniert.js, schichtStand.js, offenerKasten.js, kontrolleErfassung.js, sakra-mappe.js, unterwegs-mappe.js, ki/, umzug/, reparatur/, zwilling/, fitElba/.

Mesure : un nom est compté « cité » s’il apparaît dans au moins un des 8 rapports du 2e tour (recherche du nom de fichier). Une citation seule ne prouve pas une lecture en entier : seules les libs des rapports droits et plan sont annoncées « lues en entier ».

## 4. Ce que M1 peut dire au propriétaire

« Chaque module de l’app a été audité au moins une fois ; ce qui manquait au 1er tour a été lu au 2e tour. Il reste à auditer : 41 libs métier, le métier SQL des kvs_ (par échantillon seulement), App.jsx de bout en bout, et le reste de roles.js. »

## 5. Refaire la mesure

- Rapports : `git show origin/<branche>:<chemin>` pour les 8 rapports cités en tête.
- Libs : liste du §3 de la carte s-methode, croisée avec les 8 rapports (recherche du nom de fichier).
