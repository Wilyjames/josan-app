# Rapport S1 — worktree-wf_ed2436b2-185-5 (basée sur origin/v2-socle, tête feafa16b « Wortlaut 232 » fusionnée au départ ; jamais poussée) — commit 1a64d471106f46de26d30c311762c9834ec30ed5

Extrait du journal du workflow wf_ed2436b2-185 (29.09.2026) : le rapport structuré rendu par l agent, tel quel. Il NOMME les structures JSX de src/legacy/App.jsx à changer, les ancres et les recettes de chaque écran : c est la feuille de route de l intégrateur (P5).

## Fichiers
- src/lib/nachweis.js (NEUF — le modèle documentaire pur, les trois niveaux, le catalogue matériel, l'aperçu)
- src/lib/woche.js (packWeek/unpackWeek : clé `n` au Kasten, `z.lnw` au jour, index 7 à la personne ; zusatzNormalisieren cite lnwTagNormalisieren)
- src/lib/excel.js (ligne `N` pour le Kasten, offset c+6 pour la lettre, aux deux sens)
- src/data/repositories/planung.js (le sidecar des tables P1 : `nw` et l'index 7, aux deux sens)
- src/modules/einsatzsteuerung/zusatz.js (istLeererZusatz et zusatzNormalisieren citent la même règle ; réexporte les trois gestes du jour)
- src/modules/einsatzsteuerung/nachweisAnker.js (NEUF — les 21 ancres fixes, hors du composant pour ne pas casser le rechargement à chaud)
- src/modules/einsatzsteuerung/components/NachweisPanel.jsx (NEUF — l'écran premium, six sections repliables)
- src/modules/einsatzsteuerung/components/SchichtDetail.jsx (accueille le panneau, huit propriétés neuves)
- src/styles.js (bloc == ANKER-S1-NACHWEIS ==, en fin de gabarit)
- src/i18n.auto.js (93 clés neuves × 5 langues)
- src/__tests__/s1.nachweis-modell.test.js (NEUF — 70 cas)
- src/__tests__/s1.nachweis-schirm.test.js (NEUF — 44 cas)

## Bancs
DEUX ÉTAGES, 114 cas verts.

s1.nachweis-modell.test.js (70 cas, la RÈGLE). Chaque cas cite le manuel qu'il mesure, avec les chiffres des manuels : ① la forme (rien ne s'invente, une Vorlage ou un mode hors catalogue s'efface, zéro n'est jamais un défaut, une date illisible ne devient pas aujourd'hui, une lettre est UNE majuscule) ; ② les trois manuels (FSG = formulaire FWD avec « FSG GmbH » ; six colonnes FWD, cinq InfraGO ; EG et WGH SANS colonne sur le FWD malgré la colonne « Warngeber », parce que le Wortlaut tranche ; GS/SR porte sa question ouverte et rien ne s'y range) ; ③ le statut jour par jour (séjour 15→20 : Aufbau le 15, Vorhaltung du 16 au 19, Abbau le 20 ; quotidien : « Aufbau und Abbau » chaque jour ; hors période null ; jour unique en séjour = « Aufbau und Abbau ») ; ④ la quantité (6 commandés / 8 déclarés → 8 avec la différence nommée ; 4 commandés / 3 utilisés → 4 ; aucune des deux → null) ; ⑤ la remarque (« 2 x Sh2, 2 x EG, 350 m FA, Vorhaltung », le texte libre avant le statut, remarque VIDE quand aucun matériel) ; ⑥ les colonnes remplies et le repli en remarque ; ⑦ la pause 30/60 (22:00→06:30 = 30, 21:00→09:45 = 60, 10 h pile = 30) ; ⑧ la lettre (surcharge, puis table du Kunde, sinon aucune AVEC son motif) ; ⑨ la Sakra proposée et jamais écrite ; ⑩ les gestes purs ; ⑪ l'aller-retour packWeek/unpackWeek des trois niveaux, deux allers-retours identiques, une semaine sans Nachweis qui ne gagne pas un octet ; ⑫ l'aller-retour Excel réel (exportWorkbook capturé, sérialisé, relu par parseWorkbook), deux espaces du Kopf compris ; ⑬ l'aller-retour par les tables P1 (weekToRows/rowsToWeek) ; ⑭ l'aperçu et sa liste `offen`.

s1.nachweis-schirm.test.js (44 cas, l'ÉCRAN). Rendu par react-dom/server : aucun des quatre poisons de la maison ; la recette des manuels lisible dans le HTML ; les 21 ancres fixes plus les indexées ; le refus qui dit son motif AVEC son témoin positif (titre vide sur un contrôle actif) ; le statut dans sa pastille et jamais dans un bouton ; les cinq langues sur les clés réellement employées, les signes vérifiés, et les quatre statuts du matériel prouvés ABSENTS des dictionnaires ; la charte sur le bloc ANKER-S1-NACHWEIS seul (zéro couleur en dur, zéro !important, zéro dégradé, zéro règle sombre écrite à la main, zéro jeton posé, media queries en fin de bloc) ; le téléphone mesuré par le résolveur de cascade hors ligne à 375 px (44 px sur les trois cibles, une colonne, défilement dans l'enveloppe).

VÉRIFICATIONS DE MAISON, toutes passées après le dernier commit :
- les 141 bancs qui importent l'un des fichiers touchés (liste calculée par grep, pas écrite à la main) : 3 048 cas, 0 rouge ;
- npx eslint sur les 12 fichiers : 0 erreur, 0 avertissement ;
- node scripts/v10/gardes/gate-sweep.mjs : 499 portes, 3 018 verts, 0 ROUGE ; --rot rend une sortie vide ;
- git config core.hooksPath vaut bien scripts/githooks ; tous les fichiers neufs sont en LF.

CE QUI N'EST PAS VERT, ET QUI SE DIT : un banc n'est pas un navigateur. Aucun pixel n'a été rendu, aucun PDF relu. La preuve d'écran à 375, 768 et 1280 px, en clair et en sombre, reste due au sweep premium.

## API, structures JSX à changer, ancres et recettes
═══ 1. LE MODÈLE — src/lib/nachweis.js (pur, n'importe RIEN) ═══

OÙ VIT CHAQUE NIVEAU, ET POURQUOI :
• KASTEN → `block.nachweis`, porté au format compact par la CLÉ `n` du bloc (`{a,rn,t,d,p,m,n}`). Une clé et pas un index : le bloc compact est un OBJET, il n'a aucune position à tenir, donc aucun piège de `push`.
• JOUR → `day.z.lnw` (DANS le Zusatz de l'index 14). Pas un index 15 : l'index 13 (`sid`) est posé par un `push` qui ne connaît que la longueur, et un troisième étage sur cet équilibre se casserait en silence ; `z` traverse déjà packWeek, unpackWeek, la ligne `Z` d'Excel et les tables P1 d'un seul tenant.
• PERSONNE → `perDay[7] = lnwBuchstabe`, index 4 à 6 comblés à vide (doctrine de `zweitfunktion`). La `personalnummer` n'est PAS stockée : elle se lit dans le profil.

CONSTANTES : VORLAGE / VORLAGEN (InfraGO, FWD, FSG), AUFTRAGNEHMER, AUFTRAGGEBER_INFRAGO, MATERIAL_MODUS / MATERIAL_MODI, MATERIAL_STATUS, KOPF_FELDER, SPALTEN, ARTIKEL_KATALOG, ARTIKEL_IDS, SAKRA_CODES, LNW_BUCHSTABE_INDEX, ZWEITFUNKTION_INDEX, FELD_ERKLAERUNG.

NORMALISATION (les portes uniques) : nachweisNormalisieren, nachweisLeer, kopfNormalisieren, materialZeileNormalisieren, lnwTagNormalisieren, lnwTagLeer, gemeldetZeileNormalisieren, zahlVon, tagVon, vorlageVon, modusVon, buchstabeVon, artikelVon, spaltenVorlage.

GESTES (purs, rendent du neuf) : vorlageSetzen(nachweis,{kunde,vorlage}), kopfSetzen(nachweis,feld,wert), buendelSetzen(nachweis,liste), materialSetzen(nachweis,index,zeile), materialEntfernen(nachweis,index), sakraSetzen(z,sakra), gemeldetSetzen(z,artikel,menge), bemerkungLnwSetzen(z,text), lnwBuchstabeSetzen(zelle,buchstabe). Les trois du jour prennent et rendent le `z` ENTIER.

LECTURE : buchstabeFuer({ueberschrieben,vomKunden,grund}), sakraVorschlag(personen), feldErklaerung(feld), zahlSchreiben(n).

APERÇU (pur, À REMPLACER PAR L1) : vorschauStatusAmTag(bestellung,tag), vorschauMengeAmTag(bestellt,gemeldet), vorschauPosten(zeile,gemeldet), vorschauBemerkung({material,tag,gemeldet,freitext}), vorschauSpalten({vorlage,material,tag,gemeldet}), vorschauPause(von,bis), vorschauSakraZeile({...}). Quand L1 aura livré src/lib/lnwMaterial.js, ces corps délèguent à materialStatusAmTag, mengeAmTag, bemerkungLnw et spaltenFuer et disparaissent ; l'écran ne change pas d'une ligne, il ne connaît que les noms.

═══ 2. CE QUE L'INTÉGRATEUR DOIT CHANGER DANS src/legacy/App.jsx ═══
(je n'y ai pas touché)

A) LE CALL SITE, ligne ~7504, `<SchichtDetail …>` dans la modale `zDetail`. AJOUTER huit propriétés (toutes facultatives ; tant que `personen` n'est pas passé, le panneau ne s'affiche pas du tout — `personen` vaut `null` par défaut, et null n'est pas `[]`) :
  nachweis={b.nachweis}
  datum={isoDay(dayDate(week.monday, zDetail.d))}
  wochentag={String(DAYS_S[zDetail.d]).toUpperCase()}   ← les manuels impriment « MO », DAYS_S rend « Mo »
  von={splitUhrzeit(D.uhrzeit||"")[0]} bis={splitUhrzeit(D.uhrzeit||"")[1]}
  personen={(b.pers||[]).map((p,pi)=>({index:pi, ...(p.perDay[zDetail.d]||{})}))
            .filter(x=>clean(x.gemeldet)||clean(x.abgerechnet)||clean(x.funktion))
            .map(x=>({index:x.index, id:x.maId||x.abMaId||clean(x.abgerechnet)||clean(x.gemeldet),
                      name:clean(x.abgerechnet)||clean(x.gemeldet), funktion:x.funktion,
                      personalnummer:<la table des Personalnummern, voir offen>, lnwBuchstabe:x.lnwBuchstabe||""}))}
  kunde={kundenStammVon(data.stammdaten).find(k=>gleicherName(k.name, D.kunde))||null}
  onNachweisAendern={(nNeu)=>setNachweis(zDetail.bi,nNeu)}
  onPersonAendern={(pi,zelleNeu)=>setPersonLnw(zDetail.bi,pi,zDetail.d,zelleNeu)}
`index` est la position dans `block.pers`, pas la place à l'écran : c'est elle que `onPersonAendern` rend. Sans elle le champ de la lettre se ferme et dit pourquoi.

B) DEUX PORTES D'ÉCRITURE NEUVES, sur le modèle exact de `setZusatz` (App.jsx ~6020) : `if(monatSperrt(d))return; if(nurLesen)return;` puis `mut(...)` puis `logEreignis({...}).catch(()=>{})`.
  const setNachweis=(bi,nNeu)=>{ … mut(w=>{ if(nachweisLeer(nNeu)) delete w.blocks[bi].nachweis; else w.blocks[bi].nachweis=nNeu; });
    logEreignis({domaene:"plan",aktion:"schicht_nachweis_geaendert",ref:week.tag, …}) };
  const setPersonLnw=(bi,pi,d,zelleNeu)=>{ … mut(w=>{ Object.assign(w.blocks[bi].pers[pi].perDay[d], zelleNeu); });
    logEreignis({domaene:"plan",aktion:"schicht_lnw_buchstabe_geaendert",ref:week.tag, …}) };
La porte du JOUR n'a rien de neuf à faire : `z.lnw` passe par `setZusatz` déjà en place, puisque les trois gestes du jour rendent le `z` entier.

C) DEUX CODES D'ACTION NEUFS À DÉCLARER (mémoire « Code d'action = libellé, k1676 ») : `schicht_nachweis_geaendert` et `schicht_lnw_buchstabe_geaendert` → AKTION_LABEL + cinq langues, et jouer k1676 avant de pousser. Je ne les ai pas posés : ils naissent avec les portes, qui sont à l'intégrateur.

D) `import { nachweisLeer } from "../lib/nachweis.js";` dans App.jsx.

═══ 3. L'ÉCRAN : ANCRES ET RECETTES ═══

ÉCRAN : Schicht-Detail › Nachweis dieser Schicht (NachweisPanel.jsx), ouvert depuis PLANUNG › Wochenplan par le clic sur une cellule de jour.
Ancre d'accueil dans l'hôte : `sd-nachweis`.

ANCRES FIXES (21, exposées par src/modules/einsatzsteuerung/nachweisAnker.js et vérifiées une à une par le banc) :
nw · nw-fehler · nw-kunde · nw-kunde-f · nw-vorlage-f · nw-auftragnehmer · nw-kopf · nw-kopf-buendel · nw-material · nw-material-tbl · nw-material-leer · nw-material-neu · nw-material-add · nw-team · nw-team-tbl · nw-team-leer · nw-meldung · nw-meldung-bem · nw-meldung-leer · nw-vorschau · nw-vorschau-kopf · nw-vorschau-tbl · nw-vorschau-sakra · nw-vorschau-bemerkung · nw-vorschau-offen · nw-vorschau-hinweis

ANCRES INDEXÉES (nées avec leur ligne) : nw-kopf-<champ> · nw-erkl-<champ> · nw-vorlage-<InfraGO|FWD|FSG> · nw-material-z<i> · nw-material-weg<i> · nw-material-offen<i> · nw-material-neu-artikel · nw-material-neu-menge · nw-material-neu-von · nw-material-neu-bis · nw-material-neu-<aufenthalt|taeglich> · nw-team-z<i> · nw-sakra-<i> · nw-buchstabe-<i> · nw-meldung-<i> · nw-meldung-f<i> · nw-vorschau-sp-<colonne>

RECETTE 1 — le statut du matériel en séjour (manuels, règle 1, 1er cas) :
Gestes : ouvrir le Schicht-Detail du 17.06.2026 d'un Kasten ; nw-vorlage-InfraGO ; poser le Kunde « DB InfraGO AG » ; nw-material-neu-artikel = Sh2, nw-material-neu-menge = 2, von = 2026-06-15, bis = 2026-06-20, nw-material-neu-aufenthalt, nw-material-add.
Ce qui doit se lire : dans nw-material-z0, la pastille « Vorhaltung » (et « Aufbau » au 15, « Abbau » au 20) ; dans nw-vorschau-bemerkung, « 2 x Sh2, Vorhaltung » ; dans nw-vorschau-sp-sh2, « 2 » ; nw-vorschau-offen est absent.

RECETTE 2 — le mode quotidien :
Gestes : la même, avec nw-material-neu-taeglich.
Ce qui doit se lire : « Aufbau und Abbau » dans la pastille de nw-material-z0 CHAQUE jour du 15 au 20, et la même mention à la fin de nw-vorschau-bemerkung.

RECETTE 3 — la quantité déclarée par la Sakra (manuels, règle 3) :
Gestes : commande Sh2 = 6 ; nw-sakra-0 pour désigner la Sakra ; nw-meldung-f0 = 8.
Ce qui doit se lire : nw-vorschau-bemerkung porte « 8 x Sh2 (6 bestellt, 2 zusätzlich), Vorhaltung », et nw-vorschau-sp-sh2 porte « 8 ». Avec 3 au lieu de 8, la remarque reste « 6 x Sh2, Vorhaltung » et la colonne « 6 ».

RECETTE 4 — ce qui n'a pas de colonne (règle commune aux trois manuels) :
Gestes : sur InfraGO, ajouter FA 350 m.
Ce qui doit se lire : dans nw-material-z0 le libellé « nur in der Bemerkung » ; aucun nw-vorschau-sp-baustellenlaenge ; nw-vorschau-bemerkung contient « 350 m FA ». En basculant sur nw-vorlage-FWD, nw-vorschau-sp-baustellenlaenge apparaît avec « 350 », et EG passe en remarque seule.

RECETTE 5 — le refus dit son motif :
Gestes : ouvrir nw-material-neu sans rien saisir.
Ce qui doit se lire : nw-material-add est désactivé et son `title` dit « Ohne Material und ohne Menge gibt es nichts zu speichern ». Une ligne de personnel sans position dans le Wochenplan ferme nw-buchstabe-<i> avec son motif ; une ligne sans nom ferme nw-sakra-<i> avec le sien.

RECETTE 6 — ce qui manque ne se tait pas :
Gestes : ouvrir le panneau d'un Kasten sans Vorlage, sans Kunde et sans période de matériel.
Ce qui doit se lire : nw-vorschau-offen liste, pastille ambre par ligne, « vorlage », « kunde », « sakra », « tag », « material.zeitraum », chacun avec sa phrase ; la colonne « Pause » dit « nicht gemessen » et non « 0 » ; chaque champ vide dit « zu ergänzen » et jamais un tiret.

RECETTE 7 — les deux valeurs qui attendent le propriétaire (clause 230) :
Gestes : ouvrir nw-kopf, puis ajouter un matériel GS/SR.
Ce qui doit se lire : sous nw-kopf-interneNr, l'explication dit que sa forme est encore à clarifier par le propriétaire ; sous nw-material-offen<i>, « GS/SR : ce que recouvre l'abréviation reste à clarifier par le propriétaire ». Les deux champs EXISTENT et ne s'inventent pas.

RECETTE 8 — le rendu (clause 228) :
Gestes : à 375 px puis à 1280 px, en clair puis en sombre, replier et déplier chaque section par sa tête.
Ce qui doit se lire : une seule colonne sous 430 px, chaque tête de section et chaque choix à 44 px au moins, aucun défilement horizontal de la PAGE (les deux tableaux défilent dans leur .tbl-wrap), le chevron qui tourne, l'anneau de focus visible au clavier sur chaque tête.

## Ouvert
1. L1 N'EST PAS DANS CETTE BASE. src/lib/lnwMaterial.js n'existe pas : les fonctions vorschau* de src/lib/nachweis.js SONT la règle aujourd'hui, écrites contre les manuels et non contre une idée. Quand L1 livrera, elles délèguent à materialStatusAmTag / mengeAmTag / bemerkungLnw / spaltenFuer et leur corps disparaît ; le banc de l'aperçu devient alors le banc de concordance des deux, il porte déjà les cas exacts des manuels pour cela. L'écran ne changera pas : il ne connaît que les noms.

2. L'ORDRE DES POSTES DANS LA REMARQUE EST UNE DÉCISION, PAS UNE RÈGLE ÉCRITE. Les deux manuels montrent deux ordres DIFFÉRENTS pour le même matériel (FWD : « 2 x Sh2, 350 m FA, 2 x EG, 1 x WGH » ; InfraGO : « 1 x GS/SR, 1 x WGH, 2 x EG, 1 x EB, 2 x Sh2, 350 m FA »), et aucun des deux ne suit l'ordre des colonnes de son propre formulaire. Faute de règle, l'aperçu garde l'ordre dans lequel la commande a été saisie : le seul ordre que quelqu'un a voulu. Si L1 trouve la règle, elle prime.

3. DEUX VALEURS RESTENT CHEZ LE PROPRIÉTAIRE (clause 230), et les champs le DISENT : ce que recouvre « GS/SR » sur le formulaire InfraGO, et la forme de l'« interne Nr. / Objektnr. » du FWD (« sera donnée dans le panneau du Wochenplan »). Rien ne s'y range tout seul, et aucun autre article du catalogue ne vise la colonne GS/SR.

4. LA PERSONALNUMMER N'A PAS DE SOURCE CÂBLÉE. Le modèle et l'écran la LISENT (`personen[].personalnummer`) et ne la stockent jamais. src/lib/lnw.js reçoit aujourd'hui une table `personalnummern` en paramètre ; personne ne dit encore d'où elle vient. Tant que l'intégrateur ne la passe pas, la colonne affiche « zu ergänzen », ce qui est juste, mais la question de sa source reste entière.

5. UN KASTEN SANS AUCUN JOUR OCCUPÉ N'ATTEINT PAS LES TABLES P1. weekToRows ne lui écrit aucune ligne et rowsToWeek retire ses trous d'index : son Nachweis s'y perd, comme son addr, son rechnr et ses bsid s'y perdaient déjà. Ce n'est pas une régression de S1, c'est une limite du chemin des tables ; le chemin KV (packWeek) la couvre. Si quelqu'un veut la fermer, il faudra donner au Kasten une ligne à lui dans les tables, et ce n'est pas une décision de S1.

6. LES DEUX PORTES D'ÉCRITURE ET LEURS DEUX CODES D'ACTION SONT À L'INTÉGRATEUR (voir `api`, section 2). Je n'ai écrit aucune porte de repository : le modèle est pur et l'écran n'écrit rien. Le Gate Sweep reste donc à 0 rouge sur 499 portes, et ce n'est pas un vert acheté — il n'y avait rien à lui donner. Les deux portes neuves de App.jsx devront, elles, passer les onze contrôles : garde de droit en clair, logEreignis avec AKTION_LABEL + cinq langues, serrure du mois (déjà là via monatSperrt), et un chemin de retour pour la porte qui AJOUTE une ligne de matériel.

7. LA PREUVE D'ÉCRAN RESTE DUE. Un banc n'est pas un navigateur : aucun pixel n'a été rendu, aucun PDF relu. Le sweep premium à 375, 768 et 1280 px, en clair et en sombre, reste à faire avant toute mise en ligne — la recette 8 ci-dessus est écrite pour lui.

8. LE PDF DU FORMULAIRE N'EST PAS TOUCHÉ. Le moteur (lnw.js) écrit toujours « FWD = une feuille par jour » et ignore les règles des 10 lignes, de la ligne vide et du jour jamais coupé : c'est la mission L1, pas la mienne. L'aperçu de S1 montre ce que L1 DEVRA écrire, pas ce que la maison imprime aujourd'hui — les deux divergent tant que L1 n'a pas livré, et il faut le savoir avant de comparer une capture à cet écran.

## Résumé
S1 est livrée : le Schicht-Detail est devenu la source de tous les documents (clause 231), modèle ET écran, contre la spécification des trois manuels Cockpit lus en entier (clause 230).

LE MODÈLE, trois niveaux, tous « zu ergänzen » tant qu'ils sont vides. Au Kasten, `block.nachweis` porte le Kunde, la Vorlage, le Kopf et la commande de matériel avec sa période et son mode ; il voyage sous la clé `n` du bloc compact, une clé et non un index parce qu'un objet n'a pas de position à tenir. Au jour, `z.lnw` porte la Sakra, les quantités déclarées et la remarque ; il vit DANS le Zusatz de l'index 14 et non à un index 15, parce que l'index 13 est posé par un `push` qui ne connaît que la longueur et qu'un troisième étage sur cet équilibre se casserait en silence. À la personne, `perDay[7]` porte la surcharge de la lettre du gabarit, les index 4 à 6 comblés à vide, exactement la doctrine de `zweitfunktion`. La Personalnummer n'est pas stockée : elle se lit dans le profil, et l'écrire ici en ferait une seconde vérité.

LE PIÈGE QUI SE SERAIT CASSÉ SANS BRUIT. La maison porte DEUX normalisations du Zusatz, celle de woche.js et celle de zusatz.js, et les deux jettent ce qu'elles ne connaissent pas. Un `lnw` posé d'un seul côté serait parti au premier enregistrement, sans une erreur. Les deux CITENT désormais la même fonction, posée dans `lib/` pour cela. Le même raisonnement a conduit aux tables P1 : elles ont leur propre sidecar, qui recopie champ par champ, et il fallait l'ouvrir aussi.

L'ÉCRAN, six sections repliables, premium, jetons de P0 seulement, bloc nommé dans styles.js. Chaque champ porte son explication en deux lignes, « Wozu » et « Landet auf », dans les cinq langues : c'est ce qui manquait le plus, personne ne savait en tapant une case ce qu'elle allait imprimer. L'écran se termine par l'aperçu « So steht es auf dem Nachweis », qui montre la ligne de la Sakra, ses colonnes et sa remarque telles que le moteur les écrira, et qui NOMME ce qui manque au lieu de montrer une belle ligne vide.

CE QUE LES BANCS ONT TROUVÉ. L'audit de rendu hors ligne de la maison a mesuré quarante-cinq fois le mot « undefined » dans mon HTML : le monde VT2609 passe des lignes de personnel sans position dans le Wochenplan. La place à l'écran et la place dans le magasin sont deux choses, et une seule variable les portait. L'ancre prend désormais la place dans la liste ; l'écriture exige la position réelle, et sans elle le champ se ferme et dit pourquoi, parce que rabattre l'une sur l'autre aurait posé la lettre d'une personne sur la ligne d'une autre, en silence. Deux gardes de la charte ont rougi aussi, et elles avaient raison : un jeton de texte peignait des bordures, et la remarque coupait les mots n'importe où.

CHIFFRES : 114 cas neufs verts sur deux étages, 3 048 cas verts sur les 141 bancs qui importent l'un des douze fichiers touchés, lint à zéro, Gate Sweep à 499 portes et zéro rouge. Cinq commits dans le worktree, jamais poussés. Rien n'est appliqué sur aucun monde, App.jsx n'est pas touché, et ce qu'il doit changer est nommé ligne par ligne dans `api`.
