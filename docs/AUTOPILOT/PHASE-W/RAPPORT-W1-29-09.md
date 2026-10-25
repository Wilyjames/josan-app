# Rapport W1 — worktree-wf_ed2436b2-185-11 — commit 290eefb22c0649834573f00518b40792d405f101

Extrait du journal du workflow wf_ed2436b2-185 (29.09.2026) : le rapport structuré rendu par l agent, tel quel. Il NOMME les structures JSX de src/legacy/App.jsx à changer, les ancres et les recettes de chaque écran : c est la feuille de route de l intégrateur.

## Fichiers
- src/modules/einsatzsteuerung/personen.js (NEUF — effektivePerson, empfaengerWechsel, empfaengerSpur, ENTZUG_GRUND/entzugGrund, AKTION_EMPFAENGER_GEAENDERT)
- src/lib/woche.js (effektiveZelle NEUF ; weekEinsaetze pose maId+personQuelle ; teamHatSakra cesse de recopier la regle)
- src/modules/einsatzsteuerung/logic.js (zellenEntscheidung rend zelleVorher/zelleNachher sur ses 5 sorties)
- src/modules/notifications/ereignisse.js (stornoNotifikationen : l'identifiant enregistre passe devant le nom)
- src/modules/verlauf/aktionen.js (AKTION_LABEL.schicht_empfaenger_geaendert)
- src/i18n.auto.js (3 textes x 5 langues : fr, en, tr, pl, ro)
- src/modules/einsatzsteuerung/__tests__/w1-die-glocke-geht-an-abgerechnet-als.test.js (NEUF, UNIT)
- src/modules/einsatzsteuerung/__tests__/w1-kette-die-glocke-einer-schicht.test.js (NEUF, KETTE)

## Bancs
VERTS, aucun rouge. Mes deux bancs a deux etages : w1-die-glocke-geht-an-abgerechnet-als.test.js (UNIT, 27 mesures : effektiveZelle, effektivePerson, empfaengerWechsel, les deux etats de zellenEntscheidung, la trace sur journal remplace par un carnet, les cinq langues) + w1-kette-die-glocke-einer-schicht.test.js (KETTE, 10 chaines : une semaine inventee, le pupitre qui joue ce que W5 doit ecrire, et le carnet des cloches RELU). Les deux : 37 verts, puis 50 avec k1676.

Bancs des fichiers touches, tous verts : src/modules/einsatzsteuerung/__tests__/ = 71 fichiers / 767 tests ; src/lib/__tests__/ (woche.js) = 163 fichiers / 2128 tests ; src/modules/notifications/__tests__/ + src/modules/verlauf/__tests__/ + i18n.coverage + i18n.doublons + i18n.logik + n163 + n356 + audit-sprache-schluessel = 51 fichiers / 631 tests ; passe finale sur les trois dossiers touches = 116 fichiers / 1363 tests.

UN ROUGE RENCONTRE ET CORRIGE, pas contourne : k1676 ⑨ « codes morts non declares historiques : schicht_empfaenger_geaendert ». J'avais pose le libelle et laisse l'emission a W5 — « le declencheur manquant » exactement. Je n'ai PAS declare le code historique (ce serait un mensonge : il est futur, pas passe) ; j'ai ecrit l'emetteur (empfaengerSpur) a cote de la fonction qui calcule ce qu'il ecrit. Vert depuis.

Lint : npx eslint sur les 8 fichiers = 0 erreur, 0 avertissement (deux passes, avant et apres le dernier commit).
Gate Sweep : node scripts/v10/gardes/gate-sweep.mjs --rot = sortie vide, EXIT=0 ; sweep complet = 499 portes, 3018 gruen, 0 ROT, 2471 ohne.
node --check sur les 8 fichiers : OK. Aucun CRLF introduit.
Memoire : mesuree avant chaque lot (PowerShell FreePhysicalMemory) et attendue sous 900 Mo — deux attentes reelles (591 Mo puis 255 Mo), lots joues a 1176, 987, 953, 1476 et 1379 Mo.

## API, structures JSX à changer, ancres et recettes
PORTES ET FONCTIONS NOMMEES (aucune porte de repository neuve : W1 ne livre que des fonctions pures + une trace, donc les onze controles du Gate Sweep ne s'appliquent a aucune porte neuve ; le sweep est neanmoins a 0 rouge).

1) src/lib/woche.js — effektiveZelle(pd) -> { name, maId, quelle: "abgerechnet"|"gemeldet"|null }. PURE, sans Stammdaten (sinon cycle : logic.js importe deja weekEinsaetze). C'est le SEUL endroit ou « abgerechnet prime sur gemeldet » est ecrit : weekEinsaetze et teamHatSakra cessent d'en porter une copie. quelle=null pour une ligne vide (jamais "" deguise).
   weekEinsaetze pose desormais sur chaque Einsatz : maId (identifiant EFFECTIF : abMaId sinon maId, "" si la semaine est ancienne) et personQuelle. ereignisse.js lisait e.maId depuis toujours et PERSONNE ne le posait : la branche etait morte.

2) src/modules/einsatzsteuerung/personen.js (NEUF)
   · effektivePerson(pd, sd) -> { name, maId, quelle, ma, eindeutig, grund, aufloesung }. Compose effektiveZelle + personDerZelle (U0.1) ; ne recopie NI la regle de priorite NI la resolution. Un homonyme ne pose AUCUN identifiant (n°152 retourne contre nous) et le dit.
   · empfaengerWechsel(vorher, nachher, sd) -> { neu: [personne], entfallen: [personne], wegen: "abgerechnet"|"gemeldet"|"" }. Identite par identifiant quand les deux cotes en ont un, par le nom sinon.
   · empfaengerSpur(wechsel, { woche, block, tag, baustelle }) -> Promise. Ecrit la ligne de Verlauf, best-effort, RIEN quand le destinataire n'a pas bouge.
   · ENTZUG_GRUND / entzugGrund(wechsel) : le motif du retrait, jamais muet.
   · AKTION_EMPFAENGER_GEAENDERT = "schicht_empfaenger_geaendert".

3) src/modules/einsatzsteuerung/logic.js — zellenEntscheidung rend en plus zelleVorher et zelleNachher sur ses cinq sorties. entfernt / entferntId / zugewiesen NE CHANGENT PAS (ils disent la COLONNE, pour le Verlauf, et c'est toujours vrai). Sur un refus de la porte, les deux etats sont IDENTIQUES : une cloche partie sur une ecriture refusee ne se rattrape pas.

4) src/modules/notifications/ereignisse.js — stornoNotifikationen : const id = clean(e.maId) || (maId ? maId(e.name) : "").

LA CAUSE, MESUREE (pas supposee) : zellenEntscheidung calcule qui prevenir avec wenDesFeldes, qui AMPUTE exprès la cellule de sa colonne abgerechnet quand on ecrit gemeldet. L'intention etait juste (tracer la colonne au Verlauf). Mais App.jsx se sert de la MEME valeur pour deux metiers : la ligne du journal, et l'adresse de la cloche. Sur « gemeldet X · abgerechnet Y », corriger X envoyait « Neue Schicht zugewiesen » a X, qui n'y va pas. Le geste par abgerechnet, lui, etait DEJA juste (correction Q01, 02.09) : la regle existait, elle n'etait appliquee que d'un cote.

=== RELEVE COMPLET DES CHEMINS QUI CHOISISSENT UN DESTINATAIRE (mission (2)) ===
Lignes VERIFIEES sur ma tete (merge de origin/v2-socle, 3fd8085b). CORRIGE = fait par moi hors App.jsx. W5 = a appliquer par l'integrateur.

A. App.jsx — LA CLOCHE (a corriger, W5)
· 6390-6393 setP — LE DEFAUT PRINCIPAL. Lit e.zugewiesen (colonne) -> melde(schichtZuweisungNotif(e.zugewiesen,...)). Doit devenir : const w = empfaengerWechsel(e.zelleVorher, e.zelleNachher, data.stammdaten) ; boucler sur w.neu (cle de dedup `${week.tag}:${bi}:${d}:${p.maId}` avec le maId EFFECTIF) ; empfaengerSpur(w, {woche:week.tag, block:bi, tag:d, baustelle:spurBaustelle()}). zuweisungIstNeuAufDerZelle (6390) devient redondant — empfaengerWechsel repond deja « le destinataire a-t-il change » ; le garder ne nuit pas.
· 6353 + 6357 setP — meldeEntfernt(bi,pi,d,e.entfernt,e.entferntId) et zuweisNotifFreigeben(bi,pi,d,e.entfernt) : lisent la COLONNE. Doivent lire w.entfallen (nom + maId), avec entzugGrund(w) comme motif.
· 6377 setP — entferntNotifiziert.current.delete(...:${e.zugewiesen}) : doit porter le maId effectif.
· 6300-6305 zuweisNotifFreigeben — resout par maByName(altName) et ne balaye que r.perDay[d].gemeldet : doit resoudre par effektivePerson et comparer l'EFFECTIF des autres lignes, sinon la clef n'est jamais rendue sur une ligne substituee.
· 6434 + 6437 delP — zelle.gemeldet et maId||abMaId (priorite inversee) : effektivePerson(zelle, sd).
· 5349 delSchicht — p.perDay[d].gemeldet + maId||abMaId : idem.
· 5704 + 5725 tag deaktivieren — betroffen construit sur p.perDay[d].gemeldet : idem.
· 5739 reactivation du jour — p.perDay[d].gemeldet + maByName : effectif.
· 5596 + 5627-5628 baustelleGeloeschtNotif — maNamen construit avec clean(pd.gemeldet)||clean(pd.abgerechnet), ORDRE INVERSE : la cloche du chantier supprime part chez le gemeldet. Doit etre effektiveZelle(pd).name, et l'identifiant pris sur la cellule.
· 5930-5939 schichtAenderungNotif — e.name vient de weekEinsaetze donc DEJA effectif ; mais maByName(sd, e.name) rend le premier homonyme. Doit lire e.maId (pose depuis W1) avec repli sur le nom.
· 5819 meldeStorno — CORRIGE cote ereignisse.js : e.maId passe devant. Le resolveur par nom reste en repli pour les semaines anciennes ; rien a changer dans App.jsx.
· 5176-5180 1-Klick / Vortag — nm vient de teamVomVortagAnwenden (deja abgerechnet||gemeldet, vortag.js:49) donc correct en effet ; maByName(sd,nm) reste fragile aux homonymes — vortag.js ecrit deja l'identifiant, le lire.
· 8241 + 8255 import Dispo / simulation — maByName(sd, a.wert) et maByName(sd, bd.wer) : la simulation n'ecrit QUE gemeldet (8244), donc le message groupe part chez le gemeldet sur une ligne substituee.

B. Hors App.jsx — DEJA JUSTES, verifies, rien a faire
· src/lib/vortag.js:49 — abgerechnet||gemeldet, et l'identifiant voyage (l.66-68).
· src/data/repositories/planung.js:227 (_zuweisungen, chemin tables F3) — abgerechnet||gemeldet. Ne porte pas le maId : note dans offen.
· src/lib/planNachricht.js:134 planEmpfaenger — e.name de weekEinsaetze, deja effectif.
· src/modules/notifications/repository.js:1476 zuweisungIstNeuAufDerZelle — balaye les DEUX colonnes, correct.
· src/modules/durchfuehrung/repository.js — recoit maId de l'appelant, ne choisit rien.
· src/modules/einsatzsteuerung/logic.js personDerZelle / NAMENSFELDER — abgerechnet d'abord depuis U0.1.

C. Lectures « la personne de la ligne » a l'ORDRE INVERSE (affichage, pas des cloches — a aligner par W5 pour que l'ecran et la paie disent le meme homme)
4319 (equipe de la carte du Kasten), 6605 (Schicht-Bereitschaft), 6701 et 6717 (Abschluss-Ampel, istAlleErfasst), 7210 (compteur Unterkunft), 7223 (compteur Fahrgemeinschaft), 7229 (la ligne du tableau : nmw sert a isAbsent/expiredCerts ; nmC juste au-dessous utilise deja le BON ordre — les deux cohabitent sur la meme ligne), 10951 (teamUndTage, comptage pour bedarfVorschlag). 11460 est le plan IMPRIME : il montre les deux colonnes exprès, correct.

D. Structures JSX a changer — AUCUNE pour W1. Les deux champs de nom (7268 gemeldet, 7269 abgerechnet) et la datalist k2-manames (8277) appartiennent a W3 ; je n'y ai pas touche.

ECRANS, ANCRES ET RECETTES : W1 ne livre AUCUN ecran — que des fonctions pures et une trace. Je ne pose donc aucune ancre et n'inscris rien au registre F7 : il n'y a rien a y montrer. Les exigences de rendu de la clause 228 et les ancres de la clause 232 portent sur les ecrans livres ; W2, W3 et W4 en livrent, pas W1.

## Ouvert
1) W5 doit appliquer le releve A ci-dessus dans App.jsx (12 endroits). Tant que 6390-6393 n'est pas change, le defaut de la clause 241 reste VISIBLE a l'ecran : mes corrections hors App.jsx rendent l'API juste et fournissent l'identifiant effectif, elles ne detournent pas la cloche toutes seules. Un correctif non integre n'existe pas.

2) betroffenePersonen (logic.js:3458) et benachrichtigungenBuendeln : travaillent sur a.vorher / a.wert, sans la cellule — ils ne PEUVENT pas connaitre le destinataire effectif. Et App.jsx:8244 ne simule que le champ « gemeldet ». Le message groupe de la simulation part donc toujours chez le gemeldet. Corriger exige de faire voyager la cellule dans l'action : c'est un changement de forme de AKTION_ART, je ne l'ai pas fait seul — a trancher avec W4 (qui touche les propositions) et W5.

3) planung.js _zuweisungen (chemin tables F3, l.227) rend le bon NOM mais aucun maId : un homonyme reste indistinct sur ce chemin. Non touche — le chemin tables n'etait pas dans ma mission et le modifier sans banc de bout en bout serait un pari.

4) Clause 241 ② ③ ④ (collisions multi-planificateurs, confort de saisie des noms, Planungsassistenz) : W2, W3, W4. Pas les miens.

5) Je n'ai PAS croise le chemin de la phase W en parallele au-dela de la cloche elle-meme, et je n'ai touche aucun fichier d'ecran du plan : src/legacy/App.jsx est intact (verifie par git diff --name-only : il n'y figure pas).

6) Les bancs des autres consommateurs de weekEinsaetze hors src/lib et src/modules/{einsatzsteuerung,notifications,verlauf} n'ont pas ete joues (217 fichiers citent weekEinsaetze ; la consigne limite aux bancs des fichiers touches, et la suite complete est interdite). Le champ ajoute a l'Einsatz est ADDITIF (maId, personQuelle) et name est inchange au caractere pres, mais je ne peux pas dire « vert » pour ce que je n'ai pas mesure.

7) Aucune migration SQL, aucun deploiement, aucun push : le travail est sur worktree-wf_ed2436b2-185-11, deux commits, arbre propre.

## Résumé
W1 livre, deux commits (41abc19c puis 290eefb2), arbre propre, App.jsx intact.

LE FAIT corrige a la racine : sur une ligne « gemeldet X · abgerechnet Y », c'est X qui recevait la cloche de la Schicht, et Y — celui qui va reellement sur le chantier — n'etait prevenu de rien.

LA CAUSE, lue dans le code et non supposee : zellenEntscheidung ampute exprès la cellule de sa colonne abgerechnet quand on ecrit gemeldet, pour que le Verlauf de la colonne soit juste. L'appelant se servait de cette MEME valeur pour adresser la cloche. Deux metiers, une seule valeur : le second etait faux. Le geste par abgerechnet, lui, etait deja correct depuis Q01 — la preuve que la regle existait et n'etait appliquee que d'un cote.

CE QUI EST POSE : la regle « abgerechnet prime sur gemeldet » cesse d'exister en trois copies (weekEinsaetze, teamHatSakra, personDerZelle) — elle est dans effektiveZelle (lib/woche.js) et elle seule. Au-dessus, effektivePerson et empfaengerWechsel (modules/einsatzsteuerung/personen.js) composent cette regle avec la resolution de U0.1 sans en recopier aucune. zellenEntscheidung rend les deux etats de la cellule qu'elle avait deja en main, pour que l'appelant cesse de les remonter lui-meme — c'est precisement une erreur de remontage qui a fait ce defaut. Rien n'est retire a entfernt / zugewiesen.

DEUX TROUS TROUVES EN CHEMIN, tous deux fermes : ereignisse.js lisait e.maId depuis toujours et weekEinsaetze ne le posait PAS (branche morte : toute annulation partait par le nom, donc chez le premier homonyme) ; et le banc k1676 a refuse mon libelle sans emetteur — « le declencheur manquant ». Je n'ai pas declare le code historique pour faire taire le banc : j'ai ecrit l'emetteur a cote de la fonction qui calcule ce qu'il ecrit.

MESURES : 37 verts sur mes deux bancs, 50 avec k1676 ; 767 sur einsatzsteuerung, 2128 sur lib, 1363 sur les trois dossiers touches ; lint a 0 ; Gate Sweep 499 portes, 0 rouge. Le banc de chaine est aussi la specification de W5 : son pupitre ecrit en clair la composition exacte a poser dans setP.

CE QUI RESTE : W1 rend l'API juste et fournit l'identifiant effectif, mais la cloche part d'une fermeture React. Tant que W5 n'a pas applique les 12 endroits que je nomme ligne par ligne, le defaut reste visible a l'ecran.
