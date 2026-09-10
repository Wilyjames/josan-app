# Inspection responsive du 7 septembre 2026

## Perimetre

- Production, session Administrator : 61 entrees du menu ouvertes a 390 x 844 et 1440 x 900.
- Lecture du DOM et mesures de debordement ; captures examinees sur les ecrans signales.
- Donnees observees : 66 Mitarbeiter, 42 vehicules et 23 articles. Aucune donnee metier creee, modifiee ou supprimee pendant l'inspection.
- Il s'agit d'un audit d'affichage, pas de la validation des 100 scenarios metier.

## Corrections

| Sujet | Constat avant correction | Correction |
| --- | --- | --- |
| Stammdaten / Mitarbeiter mobile | Le champ Geburtstag ne retrecissait pas dans la ligne libelle/valeur et sortait de la carte. | Libelles au-dessus des champs, largeur commune, une carte par personne. |
| Mitteilungen mobile | Recherche des Mitarbeiter : bord droit a 375,2 px pour un cadre se terminant a 370 px. | La largeur tient compte des marges, y compris lorsque la regle mobile rend les champs pleine largeur. |
| Champs de date | Dans Unterkunft, les dates mesuraient environ 68 px de haut contre 44 px pour les champs voisins. La graisse et les majuscules du libelle se transmettaient aussi a la date. | Le controle natif remplit son cadre sans ajouter sa hauteur au padding ; hauteur tactile preservee, texte normal et largeur adaptee a la date. |
| Stammdaten desktop | Noms et e-mails comprimes dans les neuf colonnes. | Largeurs minimales lisibles ; defilement dans le tableau, pas dans la page. Infobulles pour les noms et e-mails longs. |

La premiere correction Mitarbeiter a ete verifiee directement en production sur les 66 fiches a 320, 375, 390, 620, 768 et 1440 px : aucun champ ne sortait de sa cellule. Cartes jusqu'a 620 px, tableau au-dessus.

## Modules parcourus

| Groupe | Entrees inspectees sur mobile et ordinateur |
| --- | --- |
| Direction | Zahlen-Cockpit, Berichte |
| Coordination | Koordination, Alle Aufgaben, Ziele, Uberwachung |
| Pilotage | Cockpit, Monat & Statistik, Kosten & Erlose |
| Statistiques | Rentabilitat je Baustelle, Kosten-Zuordnung, Kostenmodell, Defizit-Analyse |
| Planification | Wochenplan, Wochen-Ubersicht, Wochenbilanz, Baustellen-Postfach, Datencenter |
| Materiel | Kraftstoff, Material, Material-QR, Leistungsnachweise, Notation & Stellungnahme |
| Communication | WhatsApp, Bestatigungen, Durchfuhrung, Mitteilungen, Antrage, Abwesenheiten |
| Taches | Meine Aufgaben |
| Logement et trajets | Unterkunft, Fahrgemeinschaft |
| Vehicules | Fahrzeugliste, Auto/Mitarbeiter, Ubergabe-Protokolle, Fahrzeugpostfach, Fuhrerscheine, ADAC, TUV & Wartung, Ereignisse, Fahrten je Fahrzeug, Versicherung, Kfz-Kosten |
| Personnel | Dokumente & Scheine, Schulungen, Urlaub, Bestatigungen, Kosten, PSA & Kleidung, Medizin. Unterlagen |
| Administration | Lohn (automatisch), Lohnabrechnungen, Lohn-Monat, Stundenlohne, Speicher, Stammdaten |
| Autres | Projekte & Nachtrage, Verlauf, System-Health, Mein Konto, Showroom |

Controles mobiles supplementaires : Material / Bestand & Radar, formulaire article ouvert puis annule, Lage & Analyse ; Material-QR / Prufung, Vorschlage, Bericht, Journal, Artikel ; Unterkunft / Baustellen, Vertrage & Zahlungen, Unterkunfte et formulaire visible ; Lohn / Mitarbeiter-Verlauf, Nachweis, Buro, Abzuge, Klarung, Konditionen.

Les en-tetes de tableaux volontairement masques a 1 px avec `clip-path: inset(50%)` ont ete distingues des vrais debordements. Ils ne constituent pas un defaut visible.

## Verification du second lot

- 92 tests existants reussis : DatumFeld, responsive legacy, shell, defauts navigateur, Fuhrpark et communication.
- ESLint reussi sur les fichiers controles ; verification de diff sans erreur d'espacement.
- `node scripts/responsive-fields-smoke.mjs` : 28 configurations reussies, chacune avec 66 lignes.
- Largeurs : 320, 375, 390, 620, 768, 1024, 1440 px ; police normale et 125 % ; themes clair et sombre.
- Le test de rendu utilise le CSS reel dans une page locale isolee, sans connexion ni donnees de production. Il verifie le clic sur le champ natif, l'espace du texte, les cadres, les marges et l'absence de debordement de page.
- Captures locales : `tmp/responsive-fields/fields-390.png` et `tmp/responsive-fields/fields-1440.png`.
- Verification finale retablie et effectuee directement sur `https://josan-cockpit.de/`, build `DbeKJH0g` : 61 entrees du menu a 390 et 1440 px, puis relecture des deux ecrans charges a la demande. Aucun debordement de page ni anomalie de cadre/date releve dans ces etats affiches.
- Les 66 fiches ont ete remesurees a 320, 375, 390, 620, 768 et 1440 px : zero champ hors cellule. En desktop, nom environ 230 px et e-mail environ 246 px ; date mobile 44 px.
- Mitteilungen en production a 390 px : recherche finissant a 363,2 px dans un cadre finissant a 370 px, soit 6,8 px de marge a droite.
- Unterkunft en production : dates a 44 px, texte de graisse 400 sans majuscules forcees ; le clic donne bien le focus au controle natif et retire le calque. Aucune valeur saisie ou enregistree. Les dates restent lisibles et sans debordement en desktop.

## Limites et suite

- Le navigateur integre s'est temporairement bloque. La verification finale a ensuite pu etre terminee dans un onglet fonctionnel de production, apres selection du profil Administrator.
- Les modules sans semaines, documents, demandes, logements ou projets ne permettent pas de verifier leurs listes remplies et tous leurs cas d'erreur. Leurs etats vides ont ete inspectes ; cela ne rend pas les scenarios metier verts.
- L'inspection portait sur le profil Administrator. Les autres profils, les navigateurs iOS/Android reels, les exports et tous les dialogues metier ne sont pas certifies par cette passe.
- System-Health signalait six controles non executes : aucun statut global "tout vert" n'est attribue par ce rapport.

## Deploiement

- Premier correctif mobile en production : build `7L9KP_e7`, version Cloudflare `296931cf-210d-4c7f-bcd8-4ba62db91c82`.
- Avant publication, le build sans ce correctif a ete compare aux fichiers publics de production : `index-Cq-cqx7P.js` et `styles-DdQh6oCX.js` etaient identiques octet par octet. Les anciennes modifications locales etaient donc deja publiees.
- Second lot en production : build `DbeKJH0g`, version Cloudflare `a6aedcb5-3d96-483a-9f84-f446a23c482b`.
- Staging aligne sur le meme code : build `D-hB2mMF`, version `f23d953e-37a8-435d-be26-235b1b4d966b`. Donnees et comptes restent separes.
- Les deux pages publiques et leurs fichiers JavaScript ont repondu HTTP 200 ; leurs pages de connexion se sont affichees sans erreur JavaScript dans un navigateur isole. Le blocage temporaire du lien staging dans Codex a ensuite disparu et le choix de profil a ete observe.

## Recontrole demande sur la production uniquement

- Staging laisse de cote : aucune intervention ni publication sur cet environnement pendant ce recontrole.
- Nouveau `npm run build` reussi : toujours `DbeKJH0g`.
- Comparaison en lecture seule avec `https://josan-cockpit.de/` : `index.html`, `assets/index-DbeKJH0g.js`, `assets/styles-BEu0QT33.js` et `sw.js` repondent HTTP 200 et sont identiques octet par octet au nouveau build local.
- Recontrole navigateur en production : les 66 fiches Mitarbeiter ne presentent aucun champ hors cellule en mobile ; aucun debordement de page en mobile ni desktop. Noms et e-mails gardent leurs largeurs minimales desktop.
- Mitteilungen a 390 px : marge droite du champ de recherche de 6,8 px, aucun debordement de page.
- Unterkunft a 390 et 1440 px : les deux dates restent a 44 px de haut, graisse 400, sans majuscules forcees ni debordement du controle natif.
- Aucun nouveau deploiement necessaire : les corrections verifiees sont deja en production. Aucune donnee metier modifiee. Les limites de couverture indiquees plus haut restent applicables.
