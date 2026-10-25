# Rapport P3 — worktree-wf_ed2436b2-185-3 — commit 01eaa129f232835c1f7c4b10b0f30143936f8448

Extrait du journal du workflow wf_ed2436b2-185 (29.09.2026) : le rapport structuré rendu par l agent, tel quel. Il NOMME les structures JSX de src/legacy/App.jsx à changer, les ancres et les recettes de chaque écran : c est la feuille de route de l intégrateur (P5).

## Fichiers
- src/modules/schale/gruppen.js
- src/modules/schale/mobbar.js
- src/modules/schale/zaehler.js
- src/modules/schale/anker.js
- src/modules/schale/components/SeitenGruppe.jsx
- src/modules/schale/components/Mobbar.jsx
- src/modules/schale/components/SchirmKopf.jsx
- src/components/GlobalSearch.jsx
- src/modules/notifications/components/NotificationBell.jsx
- src/styles.js
- src/i18n.auto.js
- src/lib/ui-schrift.js
- src/__tests__/p3.coque.test.js
- src/__tests__/agenten-responsive-shell.test.jsx
- docs/DESIGN-PREMIUM.md

## Bancs
827 cas verts sur 47 fichiers, EXIT=0, en un seul lot final (mémoire libre mesurée à 928 Mo avant lancement).

Le banc du lot : src/__tests__/p3.coque.test.js, 86 cas, quatorze sections. Sections 1 a 11 heritees du predecesseur (repli des groupes, ui-schrift, compteurs, barre mobile, cascade du repli, focus clavier, compteurs sur les jetons, jetons de coque sur le navy, place de la barre mobile, en-tete d ecran, charte). Sections 12 a 14 ajoutees par ce tour : les ancres de la clause 232 (7 cas), la loupe globale (12 cas), le groupe du menu rendu (6 cas). Chaque garde a son temoin positif ou negatif.

Gardes voisines, toutes vertes : p0.design-premium (63), charte4b.sweep-29-09, agenten-responsive-shell, agenten-bauD-app-zusage-kachel-feld-2026-09-04, n301-das-kreuz-lag-unter-der-kopfzeile, agenten-11-09-rezepte-dokumentation, i18n.doublons, i18n.coverage, i18n.logik, seiten-abdeckung, n281-die-lupe-las-nur-eine-tuer, n302-la-vue-empruntee, src/modules/notifications/__tests__ (34 fichiers), agenten-konf2-S07-die-glocke, n439-die-schrift, v10.der-hausstandard, messung-k1843-k1844-cascade-css-corrections.

Lint : npx eslint sur src/modules/schale/, GlobalSearch.jsx, NotificationBell.jsx, p3.coque.test.js, styles.js, i18n.auto.js -> EXIT=0, zero erreur, zero avertissement. Trois erreurs heritees corrigees au passage (import React inutile dans les trois composants de la coque, react-refresh/only-export-components sur SeitenGruppe).

Gate Sweep : node scripts/v10/gardes/gate-sweep.mjs --rot -> sortie VIDE (0 octet), avant et apres le lot. Compte plein inchange : 499 portes, 3 018 verts, 0 rouge, 2 471 sans objet. Identique au JSON d ecran src/diagnose/gate-sweep.json, donc rien a regenerer : P3 n ecrit aucune porte de repository.

Sonde de cascade hors ligne (postcss, via src/__tests__/_kaskade.js) aux largeurs 375, 430, 560, 561, 768 et 1280 px, themes clair et sombre. Contrastes mesures sur les valeurs LUES : titre sur ligne de resultat choisie 12,72 clair et 13,08 sombre ; sous-titre 6,90 et 7,13 ; au repos 15,09 / 8,18 et 13,21 / 7,20 ; lisere d accent sur la surface voisine 3,24 clair et 8,63 sombre (seuil 3 d un contour). Fixtures inventees, prefixees zz-, aucune donnee personnelle.

## API, structures JSX à changer, ancres et recettes
PIECES LIVREES (API nommee, aucune porte de repository dans ce lot).

src/modules/schale/gruppen.js : gruppenLesen(), gruppenSchreiben(karte), gruppeVonAnsicht(nav, view), istOffen(grp, {gespeichert, nav, view}), umschalten(grp, {...}) [PURE], sichtbareEintraege(nav, {gespeichert, view}), GRUPPEN_FELD.
src/modules/schale/zaehler.js : zaehlerFuerAnsicht(file, ansicht), zaehlerFuerGruppe(file, eintraege), zaehlerFuerMenue(file, nav), ausLegacyBadges(badges), pastille(compteur).
src/modules/schale/mobbar.js : mobbarAnsichten(drole, nav), mobbarBauen({drole, nav, file, view}), MOBBAR_PLAETZE, MOBBAR_ERKLAERUNG, MOBBAR_ERKLAERT.
src/modules/schale/anker.js : gruppenAnker(grp).
Composants : SeitenGruppe({grp, items, view, offen, zaehlerGruppe, zaehlerAnsicht, onUmschalten, onGo}), Mobbar({drole, nav, file, view, onGo, onMehr}), SchirmKopf({titel, sub, zaehler, aktionen, id, anker}).

STRUCTURES DE src/legacy/App.jsx A CHANGER (nommees, non touchees par moi).

1. l.3587-3609, le bloc NAV.map([grp,items]) qui rend chaque groupe. A remplacer par <SeitenGruppe key={grp} grp={grp} items={items} view={view} offen={istOffen(grp,{gespeichert:grpKarte,nav:NAV,view})} zaehlerGruppe={za.gruppen[grp]} zaehlerAnsicht={za.ansichten} onUmschalten={()=>{const k=umschalten(grp,{gespeichert:grpKarte,nav:NAV,view});setGrpKarte(k);gruppenSchreiben(k);}} onGo={(id)=>{if(go(id))setMenuOpen(false);}} />. Motif : le titre actuel n a ni aria-expanded ni aria-controls, et son compteur est une SOMME de sept sources (items.reduce) qui compterait deux fois un fait present dans deux ecrans du meme groupe.
2. l.3171 et l.3183, l etat openGrp (accordeon a un seul groupe ouvert, rien de memorise). A remplacer par const [grpKarte, setGrpKarte] = useState(gruppenLesen()) et la lecture par istOffen. La regle 4A.2 demande que l appareil se SOUVIENNE du repli, ce qu un accordeon ne peut pas faire.
3. La barre mobile n est montee NULLE PART. A ajouter comme dernier enfant de <main className="main">, apres le contenu : <Mobbar drole={drole} nav={NAV} file={ausLegacyBadges(karteDesBadges)} view={view} onGo={(id)=>go(id)} onMehr={()=>setMenuOpen(true)} />. La feuille lui reserve deja sa place sous le contenu (--mobbar-raum).
4. l.3734, <div className="mainbar-t">{tt(label)}</div>. A ajouter title={tt(label)}. MESURE : a 375 px ce titre porte overflow-x:hidden, text-overflow:ellipsis et white-space:nowrap, donc il est TRONQUE sans que rien ne permette de le lire, ce que la clause 228 interdit. A 1280 px aucune des trois proprietes ne s applique, donc le defaut est propre au telephone. Un attribut, aucune structure.
5. La fonction badge(id) (sept cas : antr, msgs, ln, unbest, fuel, postfach, stamm) reste la source tant que la file unique de F5 n est pas branchee. La passer telle quelle a ausLegacyBadges({plan:badge("plan"), ...}) : l adaptateur rend exactement les chiffres d aujourd hui, et le jour ou la file arrive il se retire sans qu aucun appelant ne change.

ANCRES ET RECETTES, ECRAN PAR ECRAN (pour le registre des 191 pages, F7).

A. LA BARRE LATERALE, UN GROUPE. Ancres : schale-gruppe-<nom> (conteneur, porte aussi data-zaehler), schale-gruppe-<nom>-kopf (le titre, geste), schale-gruppe-<nom>-zaehler (la pastille), schale-gruppe-<nom>-items (la liste, id=side-grp-items-<nom>), schale-eintrag-<vue> (chaque entree, geste). Le <nom> vient de gruppenAnker : minuscules, tremas transcrits (BUERO), signes en tirets, jamais vide (ohne-namen). RECETTE : ouvrir le tiroir, relever aria-expanded de schale-gruppe-planung-kopf, cliquer dessus, relire aria-expanded (il doit s inverser) et mesurer la max-height de schale-gruppe-planung-items (0 quand ferme, non tronquee quand ouverte) ; recharger la page, l etat doit revenir tel quel depuis josan:anzeige ; ouvrir un SECOND groupe, le premier doit rester ouvert (ce n est plus un accordeon).
B. LA BARRE MOBILE. Ancres : schale-mobbar (la barre), schale-mobbar-<vue> (chacune des quatre, geste), schale-mobbar-mehr (geste). RECETTE a 375 px : la barre existe et est collee en bas sur la zone sure ; a 1280 px elle n existe pas ; chaque bouton mesure 44 px ; taper schale-mobbar-mehr ouvre le tiroir complet ; quand la file est illisible AUCUNE pastille ne se dessine et chaque bouton porte son motif en title.
C. L EN-TETE D ECRAN. Ancres : schale-schirm-<nom> (ou schale-schirm si l appelant ne nomme rien), plus -titel, -sub, -aktionen, -zaehler, -zaehler-unbekannt. RECETTE : a 375 px l en-tete colle en haut et passe en colonne, les actions tombent dessous ; a 1280 px il reste une rangee et le sous-titre garde la largeur de lecture ; un compteur illisible fait apparaitre schale-schirm-<nom>-zaehler-unbekannt avec le texte traduit nicht gemessen, JAMAIS un zero.
D. LA CLOCHE. Ancres : schale-glocke (enveloppe), schale-glocke-knopf (geste), schale-glocke-panel (le panneau). La pastille i.nbell-badge n en porte AUCUNE, volontairement : charte4b.sweep-29-09 l.617 lit cette ligne au caractere pres. RECETTE : cliquer schale-glocke-knopf, schale-glocke-panel apparait ; aria-expanded du bouton s inverse ; a 375 px le panneau est fixe, pleine largeur moins 10 px de chaque cote, sous la zone sure du haut.
E. LA LOUPE GLOBALE. Ancres : schale-suche (la modale), schale-suche-feld (le champ), schale-suche-schliessen (geste), schale-suche-treffer (la liste), schale-suche-treffer-<n> (chaque resultat, geste), schale-suche-leer (rien trouve), schale-suche-hinweis (moins de deux caracteres). RECETTE : ouvrir la loupe, taper deux caracteres, presser la fleche bas et relever que schale-suche-treffer-1 porte un fond ET un lisere differents de schale-suche-treffer-0 (en clair ET en sombre) ; faire defiler la liste et verifier que schale-suche et sa croix restent visibles ; mesurer que le bord gauche de schale-suche-treffer est le meme que celui de schale-suche-feld a 375 et a 1280 px ; taper moins de deux caracteres, schale-suche-hinweis parait ; taper une chaine introuvable, schale-suche-leer parait ; un resultat sans ecran propre reste desactive ET porte son motif en title.

## Ouvert
1. MAINBAR-T TRONQUE SANS TITLE, et je ne peux pas le fermer. src/legacy/App.jsx l.3734 rend <div className="mainbar-t">{tt(label)}</div>. Mesure a 375 px : overflow-x:hidden, text-overflow:ellipsis, white-space:nowrap. Le nom de l ecran est donc coupe sur telephone sans qu aucun moyen ne permette de le lire, ce que la clause 228 interdit nommement. A 1280 px aucune des trois proprietes ne s applique. La correction est UN attribut dans App.jsx, qui ne m appartient pas : title={tt(label)}. Je ne l ai pas non plus corrige par la feuille, parce qu y faire passer le titre a la ligne changerait la hauteur d une barre collante sans qu aucune mesure hors navigateur puisse dire si cela tient.

2. CE QU AUCUN BANC HORS NAVIGATEUR NE PROUVE, et qui reste du au sweep de P4 : si les quatre libelles de la barre mobile tiennent cote a cote a 360 px ; si 100 % tient dans le temoin .fs-wert du pied du tiroir ; si l en-tete collant de la loupe laisse assez de hauteur aux resultats a 360 px ; si le lisere de la ligne choisie se distingue a l oeil sur un ecran de chantier en plein soleil ; si le contenu ne passe pas sous la barre mobile en hauteur reelle. Le resolveur calcule une cascade, pas un rendu : il ne connait ni la largeur d un glyphe ni la hauteur d une boite.

3. LA FILE UNIQUE DE F5 N EST PAS BRANCHEE. zaehler.js definit la forme que la file rendra et compte par IDENTITE de fait ; tant que l ecran Entscheidungen n existe pas dans cette base, l intégrateur lui passe ausLegacyBadges, qui porte les sept chiffres d aujourd hui sans en fabriquer un huitieme. La deduplication de groupe ne devient vraie qu avec la vraie file.

4. MOBBAR_ERKLAERT EST VIDE, ET C EST LE FAIT. La regle 4A.5 dit quatre entrees choisies par l usage. L usage reel se mesure au Verlauf par profil, et ce depot ne porte aucune mesure de ce genre. La regle employee est donc DECLAREE (ecran de depart du profil, puis l ordre de son menu) et MOBBAR_ERKLAERUNG la rend avec la barre. Le jour ou l usage sera mesure, la table se remplit profil par profil.

5. UNE PAIRE DE JETONS DE P0 QUI NE VA PAS ENSEMBLE, signalee a P0 et non corrigee par moi : --akzent-tinte vaut #221A08 dans les DEUX themes. C est l encre de l accent PLEIN (5,32 en clair, 9,29 en sombre), pas celle de --akzent-weich, ou elle rend 1,09 en sombre. Rien ne le disait dans le document avant la section 13. Je n ai pas renomme ni redefini le jeton : P0 est seul sur les jetons, et un jeton qui change de valeur change vingt ecrans.

6. GlobalSearch.jsx l.70 garde un background: C.prim en ligne sur son .antrag-ic. C est le motif partage par toutes les modales de la maison ; le corriger pour la seule loupe creerait une divergence visible entre modales. Il appartient a la reprise generale des 1 765 couleurs litterales, par ecran, que le document range en section 8.

## Résumé
J ai repris la mission P3 (la coque) au commit 9ddaec5c du predecesseur, verifie son travail, corrige ce qui etait faux, et termine.

CE QUE J AI TROUVE JUSTE ET GARDE : gruppen.js (l etat du repli, memorise par appareil, non accordeon), zaehler.js (un chiffre, une source, null n est pas zero), mobbar.js (quatre entrees plus Mehr, regle declaree et non inventee), Mobbar.jsx, SchirmKopf.jsx, le bloc ANKER-P3-COQUE de la feuille et la section 12 du document. Le conflit de merge sur styles.js etait un cas d union propre (bloc D1 contre bloc P3) : les deux sont conserves, la feuille s importe, 657 384 caracteres.

CE QUI MANQUAIT, ET QUE J AI LIVRE. (a) LES ANCRES DE LA CLAUSE 232 : aucune piece n en portait. Les six en ont maintenant, sur chaque zone et chaque geste, tirees du NOM et jamais du rang, tremas transcrits et jamais effacos, jamais vides. Une seule n en porte pas, mesuree et non oubliee : la pastille de la cloche, que charte4b.sweep lit au caractere pres. (b) SeitenGruppe.jsx, la piece qui manquait entre l etat et le rendu, avec l aria-expanded et l aria-controls que le titre d App.jsx n a pas. (c) LA LOUPE GLOBALE, refaite sur les jetons de P0.

QUATRE DEFAUTS MESURES PAR LA SONDE AVANT D ECRIRE, ET CORRIGES. La ligne choisie au clavier ne se voyait NULLE PART : role=combobox, les fleches deplacent la selection, Entree ouvre, et aucune propriete ne changeait entre la ligne choisie et ses voisines ; le lecteur d ecran savait ou il etait, l oeil ne le savait pas. Un resultat s ecrivait en 11 px, avec un rayon de 999 px sur une boite de deux lignes, parce qu il empruntait une pastille d etiquette. Trois bords gauches dans la meme modale a 375 px, le retrait de la liste etant ecrit en ligne dans le JSX et donc insensible a la fenetre. Et l en-tete, croix de fermeture comprise, s en allait avec le defilement. Un cinquieme, plus petit : le champ n etait pas une cible DECLAREE, la regle des 44 px ne nommant que les boutons.

DEUX FOIS LA MESURE M A CONTREDIT. Ma propre regle .suche-zeile-aktiv, ecrite sur la seule classe, etait verte en clair et MUETTE en sombre : [data-theme=dark] .team-pill (0,2,0) bat (0,1,0), et le defaut que la regle corrigeait se rouvrait des qu on eteignait la lumiere. Corrige par sa jumelle de theme, jamais par un !important : le plafond reste a 103, le plafond des couleurs litterales a 1 765. Et j allais poser --akzent-tinte sur --akzent-weich : 1,09 en sombre. Le banc tient desormais ce chiffre.

UN DEFAUT VENU DU RAPPROCHEMENT DES DEUX ETATS. La cle nicht gemessen existait deja plus bas dans les cinq langues ; la copie ajoutee en haut par le predecesseur n aurait JAMAIS rien affiche, la derniere ecrite gagnant, et en polonais elle portait meme une autre traduction. Les cinq copies mortes sont retirees, la place porte le motif, et les copies d en bas restent intactes parce que d autres ecrans s appuient dessus.

ET UN DANS MA PROPRE REDACTION : la section 13 du document portait quatre tirets longs, que la regle de la maison interdit et que son banc compte. Refaites.

L ETAT FINAL : 827 cas verts sur 47 fichiers, lint a zero, Gate Sweep a 499 portes et 0 rouge (sortie --rot vide, identique au JSON d ecran), arbre de travail propre. Je n ai pas pousse, je n ai ouvert aucun navigateur, je n ai touche ni a App.jsx ni aux jetons de P0, et je n ai applique aucune migration.
