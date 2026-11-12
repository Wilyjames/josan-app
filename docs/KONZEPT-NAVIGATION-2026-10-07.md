# KONZEPT La navigation : aller partout, revenir, savoir où l'on est

Clause 407. Concept court, à juger par le propriétaire avant toute ligne de code. Rien n'est posé dans `src/` par ce document ; il ne déclare aucune fonction livrée.

## 0 Le Wortlaut qui fait foi

Mot pour mot, 07.10.2026, après la seconde chaîne de 17 h 27 :

« il doit avoir un systeme tres moderne et professionel de navigation
un systeme de navigation tres pousser dans l app »

Trois mots plus anciens tiennent encore et bornent ce concept. Sur les menus : « et ses menus doivent etre ultra detaillé pas contracté en 1 petit menu ». Sur le téléphone : « bon retravaille la barre de navigation sur la vue mobile..surtout en bas c est moche et surcharge ». Et la clause 60 : les menus d'avant sont restaurés, la consolidation est annulée ; depuis, aucune entrée de menu ne se retire ni ne se renomme (menus sacrés, n°60).

La clause 402 (remonter et descendre dans le Wochenplan sans trop défiler) reste à la fenêtre Wochenplan. Ce concept-ci est la navigation d'ensemble, au-dessus de tous les écrans.

## 1 Ce qui existe, mesuré dans le code (origin/v2-socle, 7580d00b)

| Pièce | État | Où |
| --- | --- | --- |
| Une porte unique pour changer d'écran | EXISTE. `go(v, ziel)` vérifie le droit, change l'écran, peut viser une ancre ; un refus nomme l'écran et le profil et s'écrit au Verlauf (`zugriff_verweigert`) | `src/legacy/App.jsx:4384` |
| Ouvrir une cible d'un autre écran | EXISTE. `oeffneZiel` porte écran, semaine, Kasten, LN, conversation, personne de la paie | `App.jsx:4430` |
| Recherche globale au clavier | EXISTE. La loupe 🔎 et Ctrl+K (⌘K) ouvrent `GlobalSearch` : Mitarbeiter, Baustellen, A-Nummern, Rechnungen, Anträge, Material, Akten, Dokumente, filtrés par les droits ; flèches, Entrée, Échap | `App.jsx:3787`, `src/components/GlobalSearch.jsx`, `src/lib/globalSuche.js:43` |
| Recherche du Mitarbeiter | EXISTE. `MaSearch`, Ctrl+K aussi | `App.jsx:18117` |
| Menu | EXISTE. Quinze groupes, environ soixante entrées, filtrés par profil, ordonnés par l'usage si l'appareil le veut, pliage par appareil | `App.jsx:3230`, `src/lib/menue.js` |
| Barre du bas au téléphone | EXISTE. Deux ou trois écrans choisis par l'usage, plus « Mehr » qui ouvre le tiroir | `App.jsx:4026`, `App.jsx:5466` |
| Le bouton Retour du navigateur et le geste retour du téléphone | N'EXISTE PAS. L'écran vit dans un état React, jamais dans l'adresse : Retour quitte l'app ou ne fait rien, un rechargement ramène à l'écran d'arrivée, un lien ne peut pas viser un écran | `src/router.jsx:7` (une seule route, attrape-tout) |
| Fil d'Ariane | N'EXISTE PAS. La barre du haut porte le titre de l'écran seul | `App.jsx:4934` |
| Historique récent des lieux | N'EXISTE PAS (seul l'assistant garde ses questions) | `src/lib/assistent/gedaechtnis.js` |
| Favoris | N'EXISTE PAS (l'épingle du menu verrouille un groupe plié, ce n'est pas un favori) | `App.jsx:4711` |
| Raccourcis | Ctrl+K seulement ; Échap ferme le tiroir | `App.jsx:3787`, `App.jsx:3863` |
| Ouvrir une Akte de partout | EXISTE par `phaseCOeffnen`, MAIS la loupe ne s'en sert pas : un résultat « Akte » ouvre l'écran Postfach ou Datencenter, pas l'Akte trouvée | `src/lib/phasec.js:103`, `src/lib/globalSuche.js:182` |
| Ouvrir un dossier de décision de partout | N'EXISTE PAS. Seuls la bande et la Lage savent l'ouvrir | `App.jsx:5016` |
| Ouvrir une personne de partout | N'EXISTE PAS comme lieu ; seul l'Administrator peut « voir comme » un Mitarbeiter | `App.jsx:4775` |

Le constat en une phrase : l'app sait déjà ALLER (une porte, une loupe, un menu riche), elle ne sait pas REVENIR ni DIRE OÙ L'ON EST, et la loupe s'arrête à l'écran au lieu d'ouvrir la chose trouvée.

## 2 Le principe : chaque endroit de l'app a une adresse

Un endroit, c'est un écran et, s'il y a lieu, une chose ouverte dedans : une semaine, une Baustelle, une personne, une Akte, un dossier. Toutes les pièces de ce concept parlent cette même adresse : la loupe y mène, le fil d'Ariane la découpe, l'historique la garde, un favori la retient, Retour y revient, un lien la transmet.

Trois règles ne bougent jamais.

1. Toute navigation passe par `go`. Une adresse n'est pas un droit : un lien, un récent ou un favori vers un écran que le profil n'a plus montre « Nicht mehr freigegeben für dein Profil », jamais l'écran, et le refus s'écrit au Verlauf comme aujourd'hui.
2. Une adresse porte des identifiants, jamais un nom ni une donnée personnelle. Un lien copié dans une messagerie ne dit rien de la personne ou du client.
3. Une chose disparue se dit : un récent ou un favori dont la Baustelle ou la personne n'existe plus se lit « Nicht mehr vorhanden », il n'ouvre pas un écran vide (« un inconnu n'est pas montré comme un fait »).

## 3 Les pièces

### 3.1 Retour, rechargement, lien

L'adresse de l'endroit s'écrit dans la barre du navigateur à chaque changement d'écran ou de chose ouverte. Alors le bouton Retour du navigateur, le geste retour d'Android et la touche Alt+← reviennent à l'endroit d'avant ; un rechargement rouvre le même endroit ; « Link kopieren » donne une adresse qu'un collègue ouvre avec SES droits. Après la fermeture de session pour inactivité (clause 395), la reconnexion ramène au même endroit. Le mode client (KundenModus) garde son piège à Retour : pendant qu'il est ouvert, rien de ceci ne s'applique. Les liens d'aujourd'hui (`?notif=` des push, `?mat=` et `?fz=` des codes QR) continuent de marcher tels quels.

### 3.2 Le fil d'Ariane

Sous le titre de l'écran, une ligne fine : Gruppe › Schirm › Sache, par exemple « PLANUNG › Wochenplan › KW 41 › Rheinbrücke Köln ». Chaque morceau se clique et ramène à son niveau. Les mots du groupe et de l'écran sont ceux du menu, lus dans le menu lui-même : le fil ne renomme rien. Au téléphone, le fil se réduit à « ‹ » et au nom du niveau parent.

### 3.3 La loupe devient la palette

La loupe existante (🔎 et Ctrl+K) garde sa place et son raccourci, et apprend trois choses.

1. Les écrans : taper « lohn » propose « Lohn (automatisch) », « Lohnabrechnungen » et « Lohn-Monat » avec leur groupe, seulement ceux du profil.
2. Ouvrir la chose trouvée, et non plus l'écran : une Akte s'ouvre en Akte, un dossier en dossier, une personne sur sa fiche, une Baustelle sur son Kasten de la bonne semaine.
3. Les récents et les favoris, montrés dès l'ouverture, avant la première lettre.

Quand rien ne répond, la dernière ligne propose « Josan fragen » avec la phrase tapée : la palette trouve, l'assistant comprend, et l'un passe la main à l'autre sans que l'usager recommence.

### 3.4 Les raccourcis

Un jeu court, appris en une minute, affiché par « ? » dans une feuille : Ctrl+K la palette ; Alt+← et Alt+→ arrière et avant ; « / » le champ de recherche de l'écran courant quand il en a un (le Wochenplan, clause 401) ; « G » puis une lettre pour les écrans les plus courants du profil (G puis W le Wochenplan, G puis L la Lage). Aucun raccourci ne part quand le curseur est dans un champ de saisie, et aucun ne remplace un geste : tout ce qu'il fait reste faisable à la souris et au doigt.

### 3.5 L'historique récent

Les huit derniers endroits ouverts, sur l'appareil, sans serveur et sans écriture au Verlauf : ce n'est pas une surveillance, et le Verlauf compte des actes, pas des passages. Ils s'affichent en tête de la palette.

### 3.6 Les favoris

Une étoile à côté du titre de l'écran retient l'endroit, chose comprise (« KW 41 › Rheinbrücke Köln », pas seulement « Wochenplan »). Les favoris forment un groupe « Favoriten » posé AU-DESSUS des quinze groupes, qui restent entiers : un favori est une copie, l'entrée d'origine ne quitte pas son groupe et ne change pas de nom (n°60). Sept au plus, réordonnables, retirés d'un geste.

### 3.7 Le téléphone

La barre du bas garde ses deux ou trois écrans et « Mehr » : aucune case nouvelle en bas, la clause 215 l'a dite surchargée. La palette s'ouvre par la loupe de la barre du haut ; le geste retour du téléphone marche par 3.1 ; le fil se réduit comme au 3.2 ; les favoris sont le premier groupe du tiroir. Chez le Mitarbeiter, les sept onglets ne bougent pas ; `MaSearch` reçoit les mêmes récents et ouvre la chose trouvée.

## 4 Ce qui ne bouge pas

1. Les droits : `allow`, `go`, `dispoSitzung` et le refus avec motif restent la seule porte. Aucune pièce n'ouvre un écran par un autre chemin.
2. Les menus : quinze groupes, leurs entrées, leurs mots et leur ordre propre restent ce qu'ils sont (n°60) ; le tri par usage et le pliage par appareil aussi.
3. Le registre des écrans (P5, `src/diagnose/schirme-nach-abbildung.json`) : chaque pièce neuve y entre avec ses portes, ses ancres et ses recettes, comme tout écran né après l'Abbildung, et les bancs de couverture par ancre la lisent.
4. Les jetons de la maison : `--coque-*`, `--sp-*`, `--fs-*`, `--tap`, rien en dur ; lisible en mode sombre (clause 405) et à toute largeur et taille de police (clause 403), mesuré par sonde à 375, 1024 et 1280 px.

## 5 Ce à quoi tu n'as pas encore pensé

1. Un lien envoyé à un collègue qui n'a pas le droit lui dit pourquoi, et qui peut ouvrir (le relais Staffelstab des refus de droit), au lieu de lui montrer une page vide.
2. L'Administrator qui « voit comme » un Mitarbeiter ne remplit pas son propre historique avec les endroits de l'autre.
3. Un lecteur d'écran entend où il est : le fil porte `aria-label="Brotkrumen"`, l'endroit courant `aria-current="page"`.
4. Le module `src/modules/schale/` (une barre du bas, des groupes, un en-tête d'écran) existe mais n'est importé par personne. Le concept ne le ressuscite pas ; il est à juger à part, pour ne pas laisser deux barres du bas dans le code.

## 6 Les lots, dans l'ordre de construction

| Lot | Contenu | Preuve |
| --- | --- | --- |
| N1 | L'adresse : écrite, relue au chargement, Retour et avant, Alt+←, « Link kopieren », retour après reconnexion | banc de l'adresse aller et retour pour chaque écran du menu ; sonde : Retour au navigateur sur trois écrans |
| N2 | Le fil d'Ariane, bureau et téléphone | banc : chaque mot du fil est un mot du menu ; sonde à 375 et 1280 px |
| N3 | La palette : écrans, chose ouverte (Akte, dossier, personne, Kasten), passage à Josan | banc par sorte de résultat ; sonde clavier seul |
| N4 | Récents et favoris | banc : rien ne s'écrit au Verlauf, une chose disparue se dit ; sonde |
| N5 | Les raccourcis et leur feuille « ? » | banc : aucun raccourci dans un champ |
| N6 | Le Mitarbeiter et la passe téléphone complète | sonde à 375 px, police à 150 % |

Chaque lot entre au registre P5, joue ses bancs seul, et ne rejoint la suite complète que par la fenêtre qui coordonne.

## 7 Les questions à le propriétaire, en QCM

Chaque question porte une recommandation. Un mot suffit par réponse (par exemple « 1A 2B 3A … »).

**Question 1. Où s'écrit l'adresse de l'endroit ?**
A. Dans le chemin, lisible : `josan-cockpit.de/plan/kw-41/b-1234`.
B. Après un dièse : `josan-cockpit.de/#/plan?kw=41`.
C. Nulle part : un retour interne à l'app seulement, sans bouton Retour du navigateur ni lien.
Recommandation : A. Le dièse est déjà pris par la connexion (`src/AuthGate.jsx:230` y lit le retour du lien de connexion), et C laisse le geste retour du téléphone sans effet, ce qui est le premier manque mesuré.

**Question 2. Que retient l'adresse ?**
A. L'écran seul.
B. L'écran et la chose ouverte (semaine, Baustelle, personne, Akte, dossier).
C. B, plus les filtres et la recherche de l'écran.
Recommandation : B. Les filtres changent trop souvent pour faire un historique lisible ; la chose ouverte est ce qu'on veut retrouver.

**Question 3. La palette.**
A. La loupe existante s'étend (écrans, chose ouverte, récents, passage à Josan), même place, même Ctrl+K.
B. Une palette neuve à côté de la loupe.
C. Un seul champ fusionné avec la question à Josan.
Recommandation : A. Une seule porte de recherche ; Josan reste l'endroit où l'on pose une question, et la palette lui passe la main quand elle ne trouve rien.

**Question 4. Les favoris vivent où ?**
A. Sur l'appareil, comme le pliage du menu aujourd'hui.
B. Sur le compte, ils suivent la personne sur tous ses appareils (une table et une migration).
C. Pas de favoris.
Recommandation : A pour le lot N4, B ensuite si tu le demandes. A se livre sans toucher la base ; B se pose sur A sans le défaire.

**Question 5. Où se montrent les favoris ?**
A. Un groupe « Favoriten » en tête du menu, au-dessus de SMART, et en tête de la palette.
B. Une rangée d'étoiles sous la barre du haut.
C. Seulement dans la palette.
Recommandation : A. B prend une ligne sur chaque écran, au bureau comme au téléphone.

**Question 6. Le fil d'Ariane.**
A. Toujours visible sous le titre, au bureau ; réduit au parent au téléphone.
B. Seulement quand une chose est ouverte dans l'écran.
C. Pas de fil.
Recommandation : A.

**Question 7. Les raccourcis.**
A. Le jeu court du §3.4 (Ctrl+K, Alt+← et →, « / », « G » puis une lettre, « ? »).
B. Ctrl+K et Retour seulement.
C. Des raccourcis que chacun configure.
Recommandation : A. C ajoute un écran de réglage pour un gain que peu de profils prendront.

**Question 8. Le téléphone.**
A. La barre du bas inchangée, la palette par la loupe du haut, le geste retour du téléphone.
B. Une case « Suche » de plus dans la barre du bas.
C. « Mehr » ouvre une feuille qui réunit palette, favoris et menu.
Recommandation : A. Ta clause 215 dit la barre du bas surchargée ; on n'y ajoute rien.

## 8 Les réponses de le propriétaire

Clause 417 (07.10.2026, au soir), mot pour mot : 1 « Dans le chemin, lisible (Recommandé) » ; 2 « L'écran et la chose ouverte (Recommandé) » ; 3 « La loupe existante s'étend (Recommandé) » ; 4 « Sur l'appareil d'abord (Recommandé) » ; 5 « Groupe « Favoriten » en tête du menu (Recommandé) » ; 6 « Toujours visible sous le titre (Recommandé) » ; 7 « Le jeu court (Recommandé) » ; 8 « Barre du bas inchangée, loupe en haut, geste retour (Recommandé) ».

Les huit recommandations sont retenues (1A, 2B, 3A, 4A, 5A, 6A, 7A, 8A). Le concept est accepté ; la construction suit les lots N1 à N6 du §6, dans l'ordre.
