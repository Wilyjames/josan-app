## 3 La coque (die Schale)

La coque est ce qui entoure chaque écran : la barre, la barre du haut, la page du Ressort, la barre du pouce, le tiroir. Elle est réécrite comme une pièce neuve (`src/schale/`, §10) qui enveloppe les écrans d'aujourd'hui sans les toucher.

### 3.1 La barre (die Leiste) : Ressort › Module, dépliés sur place

La barre reste bleu nuit, collante, 280 px au bureau (clauses 441, 443, 459 : sa largeur suit la police). Elle porte, de haut en bas :

1. **Le logo** seul (12.09 : « et le JOSAN à côté » — le mot-marque est parti, il ne revient pas), 44 px, avec le nom de la maison en `alt`.
2. **La loupe** sous forme d'un champ discret « Suchen… ⌘K » : la palette (N3) devient visible sans chercher la loupe ; elle ouvre la même `GlobalSearch`. Au téléphone, ce champ vit dans la tête du tiroir.
3. **Les favoris** (N4), sept au plus, sous un sourcil « FAVORITEN » visible (le sourcil est aujourd'hui masqué par la règle générale de `menueZentralen.js:56` : défaut à corriger).
4. **Les Ressorts**, un par ligne, avec leur icône au trait (`LinienIcon`), leur nom et leur compteur (§4.4) ; le Ressort ouvert porte le repère d'or (filet gauche + encre claire : deux signes, règle 2.11 du menu). La barre ne montre **que les Ressorts**, comme depuis le 03.11 (« rien que les Zentralen ont le droit d'y être ») : leurs modules se lisent dans la Ressort-Leiste (§3.3), un clic plus bas. Les 68 boutons de `NAVG` restent dans le DOM avec leurs `data-view` et `data-anker` ; seule la LECTURE change, comme le fait déjà `menueZentralen.js`. Déplier les modules sous le Ressort, dans la barre et dans le tiroir, est possible sans rien retirer et sans clic de plus ; c'est la lecture souple du mot du 03.11, et la question est posée au §14 (Q2) : le défaut est la lecture stricte.
5. **Le Tutorial** reste une entrée de la barre, au même endroit qu'aujourd'hui, sous la même forme que ses voisines (clause 372 : « le point se fond dans le menu »).
6. **Le pied**, trois lignes exactement (ordre du 12.09, « pas 4 ») : thème · taille · clé ; la police ; Profil wechseln | Abmelden. Il ne change pas de contenu ; il prend le même rail d'icônes que le reste (plus un seul emoji : « ça c'est affreux »).

**Le rail étroit (die schmale Leiste).** Au bureau, un bouton au bas de la barre la replie à 72 px : seules les icônes des Ressorts restent, le nom apparaît en infobulle, le Ressort ouvert déplie ses modules dans un volet volant au survol ou au focus. L'état est mémorisé par appareil. C'est le geste de celui qui planifie huit heures sur le Wochenplan et veut ses 208 px de plus (le Wochenplan en demande : clause 04.11, « tous les écrans doivent bien s'élargir »). Rien n'est retiré : tout ce que la barre large montre, le rail le montre au survol.

**Le tiroir (die Schublade)** sous 1020 px garde son voile, sa fermeture par Échap, par le voile et par le choix ; sa largeur `--side-w-max` ; son piège de focus. Sa tête porte le champ de recherche et la croix.

### 3.2 La barre du haut (die Kopfleiste) : 56 px, et pas un de plus

Une hauteur fixe, 56 px au bureau comme au téléphone (64 px avec la zone sûre), qui ne s'enroule jamais. De gauche à droite :

1. **☰** sous 1020 px (44 px, `menue-oeffnen`).
2. **Le fil** (N2), qui devient le titre : « Disposition › Wochenplan › KW 45 › Rheinbrücke ». Il parle en Ressorts, pas en groupes de `NAVG` (le groupe reste lisible dans le `title` de la première miette, parce que n°60 ne retire aucun mot). Le dernier morceau est le titre de l'écran, en `--t-titel`, graisse 600 ; il porte l'étoile des favoris et « Link kopieren » derrière un geste unique « ··· » (aujourd'hui en clair à droite du fil : ils y restent au bureau ≥ 1280 px, ils passent dans « ··· » en dessous). Au téléphone, le fil se réduit au parent : « ‹ Disposition » puis le titre sur UNE ligne qui ne se coupe jamais en milieu de mot : il se réduit au cran `--fs-md`, puis s'ellipse avec son `title` (règle 2.4 bis : « on s'ellipse avec un title, ou on passe à la ligne sans »). La clause 270 ③ (pas d'ellipse) visait la coupure muette ; la coupure en milieu de mot d'aujourd'hui est pire que l'ellipse avec son `title`, et la question est posée au §14.
3. **La période** (die Zeitwahl) : le sélecteur de semaine des neuf vues (`WOCHEN_SICHTEN`), et le sélecteur de mois des vues de mois, dans UN segment compact de 36 px : « ‹ KW 45 · 02.11–08.11 › » ; un clic sur la KW ouvre un calendrier des semaines (la liste d'aujourd'hui, plus les 53 semaines d'un coup). Il vit DANS la barre, jamais sur une seconde ligne.
4. À droite, quatre pièces, pas sept : **la présence** (die Anwesenheit : les avatars empilés des collègues connectés, avec le point vert ; clic = le panneau Dispo-Team d'aujourd'hui), **la cloche** (die Glocke, inchangée, avec son centre), **l'aide** (die Hilfe : l'amorce du tutoriel intégré de CET écran, avec son compte de chapitres, exactement comme `tutorialSeite.js` ① la dessine), et **le compte** (das Konto : l'avatar de la personne, qui ouvre un menu : nom et profil, Profil wechseln, Hell / Dunkel, Schrift, Passwort ändern, Mein Konto, Abmelden). Le thème, la clé et Abmelden ne sont plus des boutons nus dans la barre (`m-dup`) : ils sont dans le menu du compte ET au pied du tiroir, où le 12.09 les a mis. La loupe de la barre reste (8A : « loupe en haut ») sous 1020 px, où le champ de la barre latérale n'est pas visible.
5. **Les sept gardiens invisibles** (`MaterialWaechter`, `FuhrparkWaechter`, `KraftstoffWaechter`, `AbwesenheitWaechter`, `UnterkunftWaechter`, `KoordinationWaechter`, `NotifyAbweisung`) sortent de la barre dans un `<Waechter/>` monté à côté : ils ne changent pas, ils cessent d'habiter un `<header>`.

### 3.3 La Ressort-Leiste et la page du Ressort (die Ressort-Leiste, die Ressortseite)

Le propriétaire a voulu les Zentralen (03.11) et, le même jour, la bande bleu nuit et or « en tête de chacun de ses écrans, la même bande montre TOUS ses modules en cartes ». Elle coûte 240 px au bureau et 150 au téléphone sur chaque écran du Ressort (Fuhrpark : 383 px, trois rangées de tuiles), et c'est la raison première pour laquelle le contenu commence sous la ligne de flottaison. Elle ne disparaît pas : elle change de forme.

**La Ressort-Leiste.** Sur chaque écran de module, sous la Kopfleiste, une bande **bleu nuit** de 56 px au bureau et 48 px au téléphone : à gauche « ‹ Disposition » (icône au trait et nom ; clic = la page du Ressort), puis TOUS les modules du Ressort en pastilles de texte (icône 16 px + le mot exact du menu, n°60), l'active en or (`--nacht-gold` sur navy, texte navy), les autres en ivoire sur navy ; au téléphone la rangée défile avec un fondu de bord et une accroche, l'active ramenée en vue. La phrase de chaque module est dans son `title`. C'est le composant `ZentraleBand` d'aujourd'hui dans son mode compact (`data-kompakt`, qui sert déjà sept écrans), généralisé à tous et redessiné sur navy : les pastilles blanches à icône grise du mode compact actuel sont, à l'œil, la forme la moins raffinée de l'app. Mêmes ancres `zentrale.<id>` et `zentrale.<id>.<view>`, mêmes droits (`zentraleSicht`), même `go(view)`. La bande garde ainsi ce qu'elle promettait : « un clic passe de l'un à l'autre ». Un réglage de Mein Konto, « Ressortband : Leiste (Standard) · volle Szene », rend la scène de 240 px à qui la préfère : rien n'est retiré, la question est posée au §14 (Q1).

**La page du Ressort.** La scène pleine (icône 56 px, titre 26, phrase, tuiles des modules avec compteurs et phrase) vit sur UNE page par Ressort, ouverte par le nom du Ressort dans la barre et par « ‹ Disposition » dans la Ressort-Leiste ; sous les tuiles, ce que le Ressort a à dire aujourd'hui : ses faits ouverts de la file unique (§4.4), ses chiffres (les KPI que son premier écran porte déjà), ses trois dernières choses. C'est une Lage par Ressort, et la Lage de la maison en est le modèle ; une adresse par Ressort (`/ressort/disposition`), indexée par la loupe et les favoris. Ouvrir un Ressort depuis la barre ouvre sa page ; qui préfère tomber sur le premier module le règle dans Mein Konto (« Ressort öffnet : Seite · erstes Modul »).

**Un seul bleu nuit par écran.** Sur les écrans qui portent un Kopf de module (Leistungsnachweise, Material, Material-QR, Kraftstoff, Unterkunft, Fahrgemeinschaft, Projekte, Mitteilungen), la Ressort-Leiste et le Kopf se **soudent** en un seul bloc navy : la Leiste de 56 px au-dessus, le Kopf réduit à 72 px dessous (anneau de 44 px en or de nuit, la phrase, deux gestes), au lieu de deux scènes séparées de 240 + 200 px. Pour les Ressorts à un seul module (`einzeln` : Kraftstoff, Unterkunft, Fahrgemeinschaft, Leistungsnachweise, Projekte, Mein Konto), la page du Ressort EST l'écran du module et le Kopf garde sa scène. La Lage ne porte jamais de scène en tête : la salutation reste première (01.11, « l'accueil doit être chaleureux »), et les pastilles Lage · Josan-Assistent · Entscheidungen sont la Ressort-Leiste du Ressort Assistenz, posée sous elle.

### 3.4 La barre du pouce (die Daumenleiste) et le téléphone

Au téléphone (≤ 820 px, et plus seulement ≤ 430), une barre de **quatre** cases plus « Mehr », 56 px + zone sûre, chaque case 44 px, icône au trait et mot sur une ligne (10,5 px, jamais coupé : « Leistungsnachweise » s'y écrit « LN » par son nom court déclaré, le nom entier en `title`). Les quatre : **la Lage** (le point de départ de tous : 30.10), **l'écran de départ du métier** (`startAnsicht` : le Wochenplan pour l'Einsatzleitung, Kraftstoff pour le Kraftstoff…), **Mitteilungen** (la communication est le second geste du téléphone), et **l'écran courant** s'il n'est pas l'un des trois (sinon le Ressort le plus utilisé, `nutzungJeAnsicht`). « Mehr » ouvre le tiroir. Le bouton J ne vit pas dans la barre (le J flottant d'aujourd'hui reste, à droite au-dessus de la barre, avec son compteur ; la bande Josan reste en bas de page : 556). La règle est déclarée, pas devinée, et vit dans `schale/mobbar.js`, qui existe déjà et n'est branché nulle part.

Le propriétaire a tranché le 07.10 « barre du bas inchangée » et avait dit le 08.10 qu'elle était « moche et surchargée ». Les deux tiennent : la barre ne change pas de nature (des écrans plus « Mehr »), elle change de dessin et passe de deux cases à quatre parce qu'à deux cases elle n'aide personne. La question est posée au §14.

### 3.5 Ce qui ne bouge pas dans la coque

`go()` reste la seule porte vers un écran, avec son refus motivé au Verlauf (11.08). Les adresses (`/plan/kw45-2026/kasten-3`), les favoris et les récents sur l'appareil (`josan:navigation`), le repli par appareil (`josan:anzeige`), les raccourcis (Ctrl+K, Alt+←/→, « / », « G » puis lettre, « ? »), la feuille des raccourcis, la loupe qui ouvre la chose trouvée, les ancres `schale-*`, `menue-*`, `nav.*`, `mobbar-*`, `zentrale.*`, le piège de focus du tiroir, l'Échap : tout est repris tel quel, et les bancs qui les mesurent restent verts (§10).

## 4 La navigation (das Hin und Her)

### 4.1 Une seule taxonomie

Partout où l'app nomme un endroit, elle le nomme pareil : **Ressort › Module › Bereich › Sache**. La barre, le fil, la palette, les favoris, les récents, la page du Ressort, les notifications (« Öffnen » mène au Bereich, pas au module) et le tutoriel (« Du bist in Disposition › Wochenplan ») parlent cette langue. Les groupes de `NAVG` (STEUERUNG, PLANUNG…) ne disparaissent pas : ils restent la table du menu, dans le code, cités dans le `title` du fil ; ils cessent d'être une seconde carte visible.

### 4.2 Trois gestes pour tout

- **Aller** : la barre (un clic : le Ressort et sa page), la Ressort-Leiste (un clic de plus : le module), la palette ⌘K (écrans, modules, Ressorts, personnes, Baustellen, Akten, dossiers, commandes), les favoris, les liens des notifications et de la file, « G » puis lettre.
- **Revenir** : Retour du navigateur et geste Android (N1), Alt+←, « ‹ parent » au téléphone, Échap qui ferme ce qui est ouvert (tiroir, panneau, dialogue, palette, dans cet ordre).
- **Savoir où l'on est** : le fil dans la barre du haut, le Ressort marqué dans la barre et le module en or dans la Ressort-Leiste, l'onglet actif à l'encre avec son trait d'or, le titre du document ouvert (`document.title` suit : « Wochenplan · KW 45 — Josan Cockpit »).

### 4.3 La palette devient le lanceur

`GlobalSearch` connaît déjà les écrans, les favoris, les récents, les décisions, les personnes, les Baustellen, les A-Nummern, les factures, les Anträge, le matériel, les Akten, les documents, et passe la phrase à Josan quand rien ne répond. Elle apprend trois choses : les **Ressorts** (taper « lohn » propose « Lohn & Gehalt » et ses quatre modules), les **commandes** (« dunkel », « Schrift größer », « nächste Woche », « Plan senden », « Woche kopieren » — chaque commande n'est qu'un geste déjà présent à l'écran, appelé par son nom, et refusé par `go()` ou par le droit comme à l'écran), et les **Bereiche** (« Lohn › Konditionen »). Son en-tête collant et sa ligne choisie au clavier restent ce que P3 a corrigé.

### 4.4 Un seul chiffre par fait

La file unique (`lib/entscheidungen.js`, quinze règles) est déjà la source des compteurs du menu, de la Lage et du Kompass. La refonte en fait la source de TOUS les chiffres de la coque : le compteur d'un Ressort = ses faits ouverts ; d'un module = les siens ; la cloche = ses notifications non lues (ce n'est pas un fait : elle garde son chiffre à elle) ; le bouton J = ce que Josan a à dire (idem). Ce qui disparaît, c'est la contradiction : un même fait n'est plus compté dans « Mehr » et dans une case, ni dans la tuile et dans la bande. « Nicht gemessen » reste « — » et son motif dans le `title` (n°450). Un banc le tient : pour chaque profil de la démo, la somme des compteurs de la barre égale le nombre de faits ouverts de la file.

### 4.5 Le téléphone sait aussi revenir

Le geste retour d'Android et l'Alt+← ferment d'abord ce qui est ouvert (dialogue, panneau, tiroir), puis remontent l'adresse. Un lien profond (`?notif=`, `?mat=`, `?fz=`, `/ma/plan`) continue d'ouvrir la chose ; une adresse refusée dit pourquoi et qui peut (« Nicht mehr freigegeben für dein Profil » + le relais). Rien de neuf : c'est N1, écrit ici pour que la coque neuve le reprenne au complet.
