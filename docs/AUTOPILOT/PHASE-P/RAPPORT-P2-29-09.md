# Rapport P2 — worktree-wf_ed2436b2-185-2 — commit 157b1aeabb20d3161267ea958d05e7dd031e2fc9

Extrait du journal du workflow wf_ed2436b2-185 (29.09.2026) : le rapport structuré rendu par l agent, tel quel. Il NOMME les structures JSX de src/legacy/App.jsx à changer, les ancres et les recettes de chaque écran : c est la feuille de route de l intégrateur (P5).

## Fichiers
- src/modules/phasec/anker.js
- src/modules/phasec/gruppe.js
- src/modules/phasec/PhaseCSchirme.jsx
- src/modules/phasec/__tests__/_phasec-fixtures.js
- src/modules/phasec/__tests__/p2.phasec-anker.test.js
- src/modules/phasec/__tests__/p2.phasec-rendu.test.js
- src/modules/phasec/__tests__/p2.die-gruppe-war-immer-leer.test.js
- src/modules/phasec/__tests__/c5-die-kette-der-integration.test.js
- src/modules/projekte/components/AkteAnsicht.jsx
- src/modules/projekte/components/Checkliste.jsx
- src/modules/projekte/components/KontrolleVorbereiten.jsx
- src/modules/dateien/components/DokumentAnsicht.jsx
- src/modules/ln/components/LnwTab.jsx
- src/modules/verwaltung/components/KundenStammdaten.jsx
- src/styles.js
- src/i18n.auto.js
- src/__tests__/p2.phasec-premium.test.js

## Bancs
553 cas verts sur vingt bancs, eslint zéro sur tous les fichiers touchés, Gate Sweep 499 portes / 3 018 verts / 0 rouge / 2 471 « ohne ».

BANCS DE CE LOT (quatre fichiers, 95 cas)
· src/modules/phasec/__tests__/p2.phasec-anker.test.js — 36 cas, NEUF. Rend les sept écrans en douze passes (état ordinaire, document envoyé, figé, avec retour signé, avec trace, Akte et Checkliste sans Baustelle, Kontrolle déjà préparée, hôte vide et hôte plein) et croise TROIS sens : ① toute ancre déclarée est peinte, ② toute ancre peinte est déclarée, ② bis tout geste peint porte une ancre. Plus la forme des noms, l'unicité, le préfixe par écran, la recette (quatre étapes au moins, trois de ses ancres citées, le téléphone joué) et le fichier nommé qui porte vraiment ses ancres. Quatre témoins positifs.
· src/modules/phasec/__tests__/p2.phasec-rendu.test.js — 23 cas (21 avant). La liste des cibles n'est plus écrite à la main : chaque bouton, champ, liste déroulante et lien PEINT est récolté avec sa VRAIE chaîne d'ancêtres, puis mesuré à 375 px dans les deux thèmes (loi du pouce) et sur son anneau de focus. Trois témoins positifs. Une seule cible écartée, NOMMÉE et MESURÉE comme cachée : input.dka-datei.
· src/modules/phasec/__tests__/p2.die-gruppe-war-immer-leer.test.js — 7 cas, NEUF. Garde du correctif de la grappe, sur les deux bouts (la FORME de ce que rend baustellenRegister, l'EFFET sur un Kasten du plan).
· src/__tests__/p2.phasec-premium.test.js — 29 cas (cascade hors ligne, deux largeurs, deux thèmes), repris du prédécesseur ; le contrôle ⑥ ne juge plus deux classes mortes.

MESURE DE LA GARDE (le défaut réintroduit une fois) : avec le `|| []` remis, trois cas rougissent — les deux de l'effet et « l'Akte : chacune de ses ancres est peinte ». Le correctif a été rétabli et la mesure refaite.

GARDES DE LA MAISON REJOUÉES, TOUTES VERTES : p0.design-premium, charte4b.sweep-29-09, messung-k1843-k1844-cascade-css, audit-schirm-rendu, audit-knopf-ohne-grund, n191-ein-toter-knopf, i18n.coverage, i18n.doublons, audit-sprache-schluessel, f4-dokument-ansicht-charte-und-sprachen, u3-checkliste-charte, u4-die-kette-der-baustellenkontrolle, u5-die-zwei-schirme-charte, f1-die-tuer-legte-den-zaehler, dokumentation-schirm, c5-die-kette-der-integration.

CE QU'UN BANC NE PROUVE PAS : aucun pixel n'est posé, aucun glyphe mesuré, aucun clic joué. renderToStaticMarkup ne déclenche aucun useEffect. Rien ici ne dit qu'un écran est beau. La preuve d'écran reste due : c'est P4.

## API, structures JSX à changer, ancres et recettes
AUCUNE PORTE DE REPOSITORY ÉCRITE DANS CE LOT — Gate Sweep inchangé à 0 rouge (499 portes, 3 018 verts).

AUCUNE STRUCTURE JSX D'App.jsx À CHANGER. Les sept écrans sont montés tels quels (PhaseCSchirme par PhaseCTor, LnwTab dans le module ln, KundenStammdaten dans les Stammdaten) ; les ancres vivent à l'intérieur des composants. src/legacy/App.jsx n'a pas été touché et n'a rien à changer pour ce lot.

API NOMMÉE, NEUVE — src/modules/phasec/anker.js
· PHASEC_SCHIRME_ANKER — les sept écrans, chacun avec schirm, datei, wurzel, anker de racine, eintraege[] et rezept[].
· PHASEC_ANKER — Map<nom, {anker, art:"zone"|"geste", was, einmalig, durch, schirm}>, 94 entrées.
· schirmVonAnker(anker) — le nom de l'écran, ou null pour une ancre inconnue.
Convention : <ecran>.<zone ou geste>. `einmalig:false` = ancre de ligne répétée. `durch:"<ancre du geste>"` = ancre qu'un rendu statique n'atteint pas ; elle est alors prouvée dans le source de son écran, et le geste nommé doit lui être vraiment peint.

94 ANCRES, 57 zones et 37 gestes, dont 14 derrière un geste (marquées *) ; (n) = ancre de ligne répétée.

① AKTE — src/modules/projekte/components/AkteAnsicht.jsx, racine .akt
ZONES akte.schirm, akte.kopf, akte.identitaet, akte.schichten, akte.dokumente, akte.kontrollen, akte.ln, akte.material, akte.entscheidungen, akte.aktionen, akte.leer, akte.fehler*
GESTES akte.schliessen, akte.dokument-oeffnen(n), akte.checkliste-oeffnen, akte.kontrolle-vorbereiten
RECETTE 1. Ouvrir un Kasten du Wochenplan puis « Akte » : akte.kopf porte « Akte » et un numéro, ou « zu ergänzen », jamais un vide. 2. Lire akte.identitaet : six paires ; une valeur absente s'écrit « zu ergänzen », jamais 0 ni un tiret. 3. Lire akte.schichten : date, semaine, horaire, statut ; une colonne vide dit « zu ergänzen ». 4. Cliquer le premier akte.dokument-oeffnen : la Dokument-Ansicht s'ouvre sur CE document. 5. Revenir, cliquer akte.checkliste-oeffnen puis akte.kontrolle-vorbereiten : checkliste.schirm puis kontrolle.schirm paraissent. 6. Lire akte.entscheidungen : soit la phrase « Nichts offen », soit une liste, jamais une liste vide sans phrase. 7. À 375 px : une colonne, akte.aktionen en bas, ses deux gestes pleine largeur, aucun défilement horizontal.

② DOKUMENT-ANSICHT — src/modules/dateien/components/DokumentAnsicht.jsx, racine .dka
ZONES dokument.schirm, dokument.kopf, dokument.aktionen, dokument.refus*, dokument.offen, dokument.vorschau, dokument.rueckgabe, dokument.versionen, dokument.verlauf
GESTES dokument.schliessen, dokument.pdf, dokument.drucken, dokument.versenden, dokument.unterschrieben, dokument.abgelehnt, dokument.neue-version, dokument.rueckgabe-waehlen, dokument.version-oeffnen(n)
RECETTE 1. Depuis akte.dokument-oeffnen : dokument.kopf porte le titre du gabarit et une pastille d'état, jamais la couleur d'un bouton. 2. Lire dokument.offen : chaque manque porte son libellé, un manque obligatoire sa pastille « Pflicht » et son motif. 3. Lire dokument.vorschau : une valeur absente s'écrit « zu ergänzen », les cases sont VIDES, aucune signature dessinée. 4. Cliquer dokument.pdf : le PDF descend, sans signature ni numéro de bureau rempli. 5. Sur un document figé : dokument.versenden n'existe pas, dokument.neue-version existe. 6. Cliquer le dernier dokument.version-oeffnen : le panneau bascule, dokument.versionen marque la courante. 7. À 375 px : dokument.aktionen en colonne, chaque geste au moins 44 px, aucun défilement horizontal.

③ BAUSTELLEN-CHECKLISTE — src/modules/projekte/components/Checkliste.jsx, racine .ckl
ZONES checkliste.schirm, checkliste.kopf, checkliste.fehler*, checkliste.abgleich, checkliste.listenkopf, checkliste.teil-a, checkliste.teil-b, checkliste.personal, checkliste.offen, checkliste.versionen, checkliste.aktionen, checkliste.leer
GESTES checkliste.schliessen, checkliste.akte-anlegen, checkliste.alle-anzeigen, checkliste.version-oeffnen(n), checkliste.entwurf-speichern
RECETTE 1. Depuis akte.checkliste-oeffnen : checkliste.abgleich porte une pastille d'état et, s'il existe, le numéro d'AKTE. 2. Sans AKTE : checkliste.akte-anlegen existe ; le cliquer fait paraître un numéro. 3. Rapprochement ambigu : checkliste.aktionen n'existe PAS. 4. Lire checkliste.personal : un sigle non reconnu porte la pastille « Kürzel roh ». 5. Lire checkliste.offen : obligatoires d'abord ; checkliste.alle-anzeigen déroule le reste et disparaît. 6. Cliquer checkliste.entwurf-speichern : une version paraît dans checkliste.versionen ; une version signée n'est jamais réécrite. 7. À 375 px : une colonne, checkliste.aktionen collé au bas, au-dessus de la zone sûre.

④ KONTROLLE VORBEREITEN — src/modules/projekte/components/KontrolleVorbereiten.jsx, racine .kvb
ZONES kontrolle.schirm, kontrolle.kopf, kontrolle.refus*, kontrolle.konflikt, kontrolle.umfang, kontrolle.tage, kontrolle.manko, kontrolle.schon-da, kontrolle.aktionen, kontrolle.dokument
GESTES kontrolle.schliessen, kontrolle.umfang-waehlen(n), kontrolle.tag-waehlen(n), kontrolle.vorbereiten, kontrolle.herunterladen
RECETTE 1. Depuis akte.kontrolle-vorbereiten : kontrolle.konflikt nomme les quatre versions du gabarit et dit laquelle fait foi. 2. Cliquer chaque kontrolle.umfang-waehlen : kontrolle.tage change ; aucune étendue ne sélectionne un jour toute seule. 3. Sans jour choisi : kontrolle.vorbereiten refuse ET son title dit pourquoi. 4. Choisir un jour puis kontrolle.vorbereiten : un document paraît dans kontrolle.schon-da et kontrolle.dokument. 5. Lire kontrolle.manko : un manque obligatoire porte « Pflicht » ; tant qu'il reste, rien ne sort. 6. Sans droit d'écriture : kontrolle.aktionen n'a aucun geste et la phrase qui le remplace nomme le droit manquant. 7. À 375 px : une colonne, chaque jour au moins 44 px, aucun défilement horizontal.

⑤ LNW-VORBEREITUNG (onglet) — src/modules/ln/components/LnwTab.jsx, racine .lnw-tab
ZONES lnw.schirm, lnw.wahl, lnw.leer — GESTE lnw.baustelle-waehlen
RECETTE 1. Module LN, onglet LNW-Vorbereitung : lnw.leer dit ce qui manque ET pourquoi, deux phrases. 2. Ouvrir lnw.baustelle-waehlen : seuls les chantiers de la semaine affichée. 3. Chantier sans AKTE : lnw.leer renvoie à la Checkliste, jamais un vide muet. 4. Chantier avec AKTE : la préparation paraît sous lnw.wahl et couvre TOUTE l'AKTE. 5. À 375 px : lnw.baustelle-waehlen pleine colonne, au moins 44 px.

⑥ KUNDEN (onglet des Stammdaten) — src/modules/verwaltung/components/KundenStammdaten.jsx, racine .kst
ZONES kunden.schirm, kunden.kopf, kunden.refus*, kunden.ungeregelt, kunden.liste, kunden.neu, kunden.fiche*, kunden.codes*
GESTES kunden.ungeregelt-oeffnen(n), kunden.waehlen(n), kunden.neu-name, kunden.neu-anlegen, kunden.typ*, kunden.version*, kunden.gueltig-ab*, kunden.periode*, kunden.ausfall*, kunden.bemerkung*, kunden.code-feld*(n)
RECETTE 1. kunden.ungeregelt nomme chaque client sans gabarit ; kunden.ungeregelt-oeffnen ouvre CE client. 2. Cliquer un kunden.waehlen : kunden.fiche montre ce client ; la ligne choisie porte son accent sur son liseré et son fond, pas sur la couleur du texte. 3. Sans droit d'écriture : chaque champ de kunden.fiche est refusé ET porte son motif en title. 4. Un champ vide affiche « zu ergänzen », jamais un tiret muet. 5. Lire kunden.codes : un code interdit dit « verboten », un code absent dit d'où il devrait venir. 6. kunden.neu-name puis kunden.neu-anlegen : le client paraît dans kunden.liste et la bannière le compte. 7. À 375 px : kunden.fiche en une colonne, kunden.neu pleine largeur, aucun défilement horizontal.

⑦ HÔTE DES PANNEAUX — src/modules/phasec/PhaseCSchirme.jsx, racine .phc-voile
ZONES phasec.voile, phasec.panel, phasec.leer — GESTES phasec.leer-schliessen, phasec.schliessen
RECETTE 1. Ouvrir un panneau : phasec.voile porte role=dialog et aria-modal ; cliquer à côté le ferme. 2. Ouvrir un document qui n'existe plus : phasec.leer dit ce qui manque ET pourquoi, et porte un geste de sortie. 3. Cliquer phasec.leer-schliessen : le voile se ferme, l'écran de dessous n'a pas bougé. 4. À 375 px : phasec.voile respecte les zones sûres et ne fait défiler que lui-même.

CINQ PHRASES NEUVES, en cinq langues (fr, en, tr, pl, ro) : « Diese Version öffnen », « Diesen Kunden öffnen », « Diesen Kunden öffnen und den LNW-Typ wählen », « Diesen Kunden schließen », « Ohne Namen lässt sich kein Kunde anlegen. »

## Ouvert
1. LA PREUVE D'ÉCRAN RESTE DUE. Aucun pixel n'a été posé, aucun clic joué, aucun glyphe mesuré. Rien dans ce lot ne dit qu'un écran est beau ni qu'un geste mène vraiment où la recette l'annonce. C'est P4, navigateur autorisé, staging seulement, après la bascule de P0 à P3.

2. LES QUATRE ÉCRANS RÉPARÉS N'ONT JAMAIS ÉTÉ VUS PLEINS. Le correctif de la grappe (gruppe.js et AkteAnsicht.jsx) fait qu'en production l'Akte montre pour la première fois son Zeitraum, ses Kalenderwochen, ses Schichten, ses documents, ses contrôles, son LN et son matériel ; que la Checkliste trouve son dossier au lieu de dire « keine Akte » ; que la Kontrolle reçoit un numéro d'AKTE ; et que la LNW-Vorbereitung S'OUVRE, donc que son enfant LnwVorbereitung (update 5) rend enfin. Ce dernier n'est pas de mon lot et n'a jamais été regardé à l'écran avec de la matière : à mesurer en priorité à P4, et à signaler à l'agent de l'update 5.

3. QUATORZE ANCRES SONT PROUVÉES D'UNE FORCE MOINDRE, et c'est dit, pas caché : elles ne paraissent qu'après un geste (les cinq refus d'écran, la fiche d'un Kunde et ses huit champs), que renderToStaticMarkup ne peut pas jouer — le dépôt n'a ni jsdom ni testing-library. Elles sont prouvées en clair dans le source de leur écran, et le geste qui les dévoile est, lui, vraiment peint. Une décision reste à le propriétaire : ajouter jsdom pour les mesurer par un clic, ou les laisser à la recette de P4.

4. L'ENREGISTREMENT AU REGISTRE DES 191 PAGES RESTE À FAIRE PAR L'INTÉGRATEUR. Les sept écrans sont nés après l'Abbildung du 05.09 : ils n'existent dans aucune des 469 fonctions du document, et clause 232 demande pour eux une « source seconde déclarée ». src/modules/phasec/anker.js est prête à l'être ; je ne l'ai pas branchée à src/diagnose/seiten-abdeckung.json, qui rapproche des mots-clefs de campagne et n'est pas de mon lot.

5. DEUX GARDES DE LA MAISON LISENT LA FEUILLE ENTIÈRE, COMMENTAIRES COMPRIS (f4-dokument-ansicht, u4-die-kette-der-baustellenkontrolle) : un nom de classe cité dans un commentaire de styles.js s'y lit comme une règle et les fait rougir. Mesuré le 29.09. À décider par le propriétaire : affiner les deux gardes, ou garder l'interdiction d'écrire un nom de classe en commentaire.

6. RIEN N'A ÉTÉ POUSSÉ, rien n'a été déployé, aucune migration SQL n'a été appliquée. Le travail est dans le worktree, sur la branche worktree-wf_ed2436b2-185-2, arbre propre.

## Résumé
J'ai repris l'état P2 du prédécesseur (a2ce36e2), résolu les deux conflits par union et par le plus strict, vérifié son travail — ses 108 cas étaient verts —, puis terminé la mission.

CE QUE J'AI LIVRÉ, TROIS CHOSES.

① LES ANCRES ET LES RECETTES (clause 232). `data-anker` n'existait NULLE PART dans le dépôt et aucun des sept écrans de la phase C n'avait d'ancre de zone : une recette n'aurait pu viser que des classes de style, et P2 venait d'en réécrire quatre cents lignes. J'ai posé 94 ancres (57 zones, 37 gestes) sur les sept écrans, déclaré leur registre dans src/modules/phasec/anker.js avec une recette par écran, et écrit le banc qui empêche ce registre d'être un catalogue de promesses : il croise trois sens — toute ancre déclarée est peinte, toute ancre peinte est déclarée, tout geste peint porte une ancre. Sans le troisième, un bouton neuf sans ancre n'aurait été vu par personne.

② UN DÉFAUT QUE PERSONNE N'AVAIT VU, ET QUI ÉTEIGNAIT QUATRE ÉCRANS. `baustellenRegister` rend un tableau de groupes, un par Kunde, chacun portant SES `eintraege`. Deux lectures lisaient `reg.eintraege` sur le tableau lui-même — donc `undefined` — et le `|| []` qui suivait le rattrapait en silence : `gruppeAusBaustelleKey` rendait `null` POUR TOUTE BAUSTELLE, TOUJOURS. Pas une erreur, un contrôle éteint. L'Akte ne trouvait jamais sa grappe (Zeitraum, Kalenderwochen, Schichten, documents, contrôles, LN, matériel : tout vide), la Checkliste retombait sur « keine Akte », la Kontrolle préparait sans numéro d'AKTE, la LNW-Vorbereitung ne s'ouvrait jamais. `lib/checkliste.js` lit la même fonction correctement, par `flatMap` : les deux lectures ne pouvaient pas être justes ensemble. Corrigé aux deux endroits, l'Akte lisant désormais la fonction de la maison au lieu d'une seconde règle recopiée à la main. Le défaut a été réintroduit une fois pour prouver la garde neuve, puis retiré.

Le banc ne pouvait pas le voir : ses fixtures n'avaient aucune personne dans le bloc, et `weekEinsaetze` n'émet un Einsatz que par personne — une semaine sans `pers` est une semaine sans Schicht, donc une grappe nulle de toute façon. Le banc mesurait la racine d'écrans qui n'avaient jamais rien eu à montrer. Fixtures corrigées.

③ LES BANCS NE JUGENT PLUS UNE LISTE ÉCRITE À LA MAIN. Le banc de rendu jugeait sept classes de cible nommées une par une ; il récolte désormais CHAQUE élément tactile peint par les six écrans, avec sa vraie chaîne d'ancêtres — la chaîne compte, `.akt-akt>button` ne vaut qu'à sa profondeur — et mesure la loi du pouce à 375 px dans les deux thèmes et l'anneau de focus. Aucune cible ne reste sous 44 px. Une seule est écartée, nommée, et sa mise à l'écart est MESURÉE (la feuille la cache), pas supposée. Au passage, deux gardes de la maison ont nommé trois règles de la feuille qu'aucun écran n'écrit : elles sont retirées, avec le contrôle du banc premium qui les maintenait seul en vie.

Au passage encore, trois boutons qui refusaient sans dire pourquoi portent leur motif.

553 cas verts sur vingt bancs, eslint zéro, Gate Sweep 499 portes et 0 rouge. Rien n'est poussé, aucune migration n'est appliquée, src/legacy/App.jsx n'est pas touché et n'a aucune structure à changer pour ce lot. Un banc n'est pas un navigateur : la preuve d'écran reste due, c'est P4.

## NACHTRAG de l'orchestrateur (29.09, 23h55) — trois câblages absents, mesurés par la session voisine sur la tête 405f0c07

À l'intégrateur P5 : ces trois hôtes sont montés sans leurs fils ; le bouton fait alors rien, en silence, ce qui est un défaut de la maison (un geste se mesure par son effet). À câbler dans App.jsx / PhaseCSchirme.jsx, chacun sous son droit et avec son motif de refus :

1. PhaseCSchirme, branche KONTROLLE : `KontrolleVorbereiten` est monté sans `onVorbereiten`, `onHerunterladen`, `onExport`, `aktuellesDokument` ni `kette`. Le bouton « Kontrollbogen vorbereiten » ne fait donc rien. Clause 236 : la Kontrolle naît sur Knopfdruck, UNE par chantier, datée par son Einsatzzeitraum ; noms des Mitarbeiter = personne effective « abgerechnet als » (clause 245, `effektivePerson` de W1 quand elle est dans ta base, sinon `abgerechnet || gemeldet`).
2. `LnwTab` : `LnwVorbereitung` est monté sans `onEntwurfAnlegen`, `onSenden` ni `onOeffnen`. Clause 237 : UN Leistungsnachweis par Baustelle pour son Leistungszeitraum, par le moteur de L1 (`lnwVorbereiten`, `lnwPerioden`).
3. `DokumentAnsicht` : « PDF erzeugen » range le PDF (`exportieren`) sans le donner à l'utilisateur ; « Drucken » n'a pas de fil (`onDrucken` non passé) ; « Versenden » passe l'état à « gesendet » sans rien envoyer. CE POINT 3 EST PRIS PAR LA SESSION VOISINE (branche claude/trusting-euler-f3cc45 : moteur de sortie unique `lib/dokument/teilen.js`, boutons « PDF herunterladen », « Drucken », « Per WhatsApp », « In der App senden », branche DOKUMENT de PhaseCSchirme) : n'y touche pas ; si sa branche est dans origin/v2-socle quand tu démarres, les hôtes 1 et 2 appellent son moteur pour télécharger et envoyer ; sinon, laisse `onHerunterladen`/`onSenden` nommés et dis-le dans offen.

Ordre de le propriétaire (Wortlaut 248, écrit par la session voisine) : « tout les documnts , leistungsnachweis qui sont vorbereitet par l app , checkliste , baustelle kontrole doivent pouvoir etre tellecharger par pdf..ou envoyer par whassap ou par app aux concernées ».

4. (ajout 00h15) Branche DOKUMENT de PhaseCSchirme : `gabarit={dokument.gabarit || null}` vaut toujours null parce que `normDokument` ne garde pas `gabarit` ; DokumentAnsicht rend alors un panneau vide et `exportieren(id, null)` part sans gabarit. La session voisine le répare dans son commit 248 par un registre `vorlage → gabarit` (lib/dokument/gabarite.js) : quand tu relies la Kontrolle (point 1), branche-toi sur ce registre s'il est dans ta base, sinon nomme le trou dans offen.

5. (ajout 30.09 01h00) La branche de la session voisine est FUSIONNÉE dans origin/v2-socle (5c02a3d7) : elle contenait déjà P2 (157b1aea), donc ton `git merge 157b1aea` sera un no-op. Elle apporte le domaine « akte », la Checkliste par A-Nummer (parties A/B, « entfällt »), le champ `betra` du Zusatz, le dépôt idempotent `dokumentAblage.nachfuehren`, et l'exclusion nommée de phasec/anker.js dans i18n.logik (les `schirm:` ne sont pas des libellés). Quand tu fusionneras P1 (5231a4cc) : src/styles.js se réunit par union, et src/modules/phasec/__tests__/c5-die-kette-der-integration.test.js (lignes 284 à 335) porte un conflit P1 contre P2 sur la manière de borner la tranche C5 de styles.js : GARDE LA VERSION DE P2 (elle cherche la fin au « == ANKER- » suivant). Deux bancs ne rougissent que sous charge et passent seuls : agenten-szenario-99 et audit-schirm-rendu.
6. Clause 250 (5) : le bouton de la Baustellenkontrolle est ouvert à TOUS les profils (ALLE_PROFILE, comme « akte »). Clause 250 (3) : l'interne Nr. / Objektnr. du FWD est un TEXTE LIBRE saisi pendant la planification : l'explication « attend le propriétaire » du modèle de S1 et de L1 est à réécrire en ce sens.

7. (ajout 30.09 01h20) Le commit 248 de la session voisine (moteur de sortie : lib/dokument/gabarite.js, teilen.js, geraet.js ; DokumentAnsicht ; branche DOKUMENT de PhaseCSchirme comme MODÈLE ; quatre ancres dokument.*) arrive dans origin/v2-socle après sa fusion. Pour relier la Kontrolle (point 1) et le LNW (point 2), P5 passe aux hôtes KontrolleVorbereiten et LnwVorbereitung les mêmes fils que la branche DOKUMENT : onHerunterladen, onDrucken, onTeilen, onAppSenden, empfaenger et darfSenden, avec gabaritFuerDokument (registre vorlage → gabarit). Clause 248 : tout document préparé par l'app se télécharge en PDF ou s'envoie par WhatsApp (partage simple, wa.me) ou par l'app aux concernés (personne effective « abgerechnet als », Einsatzleiter, Sakra). Défaut réparé chez elle : ouvrir une version appelait versionAnlegen (une version de plus à chaque clic) ; c'est phaseCOeffnen désormais.
