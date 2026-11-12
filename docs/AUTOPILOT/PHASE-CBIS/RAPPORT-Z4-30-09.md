# Rapport Z4 — worktree-wf_ed2436b2-185-16 — commit 16d3d7538e1af3ed5125d2ce6be4ef88555b86ba

Extrait du journal du workflow wf_ed2436b2-185 (30.09.2026) : le rapport structuré rendu par l intégrateur Z4 (C bis dans App.jsx), tel quel.

## Fichiers
- src/legacy/App.jsx
- src/modules/ln/components/LnManagementView.jsx
- src/modules/zeitbefund/einbindung.js
- src/modules/zeitbefund/index.js
- src/modules/zeitbefund/adapter.js
- src/modules/zeitbefund/components/Zeiterfassung.jsx
- src/modules/zeitbefund/__tests__/z4-alte-federn-gehen-durch-die-tore.test.js
- src/__tests__/schirme-nach-abbildung.test.js
- src/diagnose/schirme-nach-abbildung.json
- src/diagnose/gate-sweep.json
- src/i18n.auto.js
- src/styles.js
- docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md
- src/modules/durchfuehrung/__tests__/agenten-e38-die-meldung-des-sakra-traegt-spur.test.js
- src/modules/durchfuehrung/__tests__/agenten-konf2-S05-die-tuer-des-abgeschlossenen-monats.test.js
- src/modules/durchfuehrung/__tests__/agenten-06-09-praesenz-der-lohn-sieht-und-schreibt.test.jsx
- src/modules/durchfuehrung/__tests__/n449-die-zweite-meldung-des-sakra-verschwand.test.js
- src/lib/__tests__/n303-die-geliehene-ansicht-handelte-im-namen-des-mitarbeiters.test.js

## Bancs
SUITE CONSOLIDEE (le plus large tour que j'aie joue) : 920 fichiers, 13 382 cas — 13 376 VERTS, 4 sautes, 2 rouges, tous deux expliques et aucun de mon fait (voir « offen »).

LOTS VERTS, un par un :
- zeitbefund + ln + registre + n145 + durchfuehrung + n303 : 91 fichiers, 1 332 cas — dernier tour, sur la tete finale.
- einsatzsteuerung, verwaltung, material, abschluss, notifications, fuhrpark, bestaetigung, notation, antraege : 419 fichiers, 5 067 cas.
- unterkunft, pwa, kraftstoff, chat, phasec, fahrgemeinschaft, diagnose, demo, datencenter, anschlaege, components : 227 fichiers, 2 675 cas.
- durchfuehrung, lib, verlauf, koordination, dokumentation : 254 fichiers, 3 565 cas.
- zeitbefund, lohn, ln, abwesenheit : 216 fichiers, 2 639 cas.
- src/__tests__ : 469 fichiers, 7 511 verts (seul v10.loi ③ rouge).

PORTEE : j'ai joue les bancs des fichiers que je touche. App.jsx etant epingle par 249 bancs a travers tout le depot, je les ai tous joues, dossier par dossier.

GATE SWEEP (clause 232) : 499 portes, 3 018 verts, ZERO rouge, 2 471 dispenses.
`--rot` ne rend RIEN, et le balayage nu compte bien ses 499 portes — un silence qui n'a pas mesure ne vaut pas un zero.
`--tor zeitbefundRepository.melden` : 10 controles verts sur 11, le onzieme « ohne » avec son motif nomme (« Das Tor macht nichts ruckgangig: ein Grund ist nicht geschuldet »). Les 12 portes du zeitbefundRepository sont conformes : chaque porte qui AJOUTE a sa sœur `…Zuruecknehmen`, la marque de lecture s'appelle `korrekturAlsGelesen`.

LINT : zero sur tout ce que je touche (App.jsx, LnManagementView, tout zeitbefund, tout durchfuehrung, lib/__tests__, i18n.auto.js, styles.js, schirme-nach-abbildung).

DEUX SONDES NEGATIVES — je n'ai pas rendu une garde que je n'ai pas vue rougir :
1. Banc Z4 ⑦ : `df-volet-zeit` renommee dans App.jsx → le banc rougit en NOMMANT l'ecran (« Durchführung : l'ancre "df-volet-zeit" a disparu — la recette du registre F7 ne vise plus rien »), fichier rendu, 29 cas repasses au vert.
2. Garde « porte sans ancre » : la porte du LN remise a `[]` → refus nomme (« zeiterfassung · PLANUNG > Leistungsnachweise > onglet "Praesenz" · porte sans ancre : aucune recette ne peut l'ouvrir »), puis vert.

REIMPORTS APRES ECRITURE : `styles.js` rend 653 372 caracteres de CSS avec le bloc `.bk` et le marqueur D1 ; `i18n.auto.js` rend les deux cles neuves dans les CINQ langues, signes compris.

MEMOIRE : mesuree avant chaque lot (os.freemem). Elle a oscille entre 88 Mo et 2 265 Mo pendant le tour ; j'ai attendu chaque remontee au-dessus du seuil avant de lancer.

## API, structures changées, ancres et recettes
LES CINQ PORTES — toutes montent le MEME composant `Zeiterfassung`, avec leur `sicht`. Rien n'a ete retire ni renomme (n°60).

1. Durchführung (KOMMUNIKATION) — App.jsx l.4068-4087. `sicht="durchfuehrung"`.
   Ancres : `df-volet` (tablist), `df-volet-board`, `df-volet-zeit`.
   Structure : `{view==="durchfuehrung"&&(week?<>…</>:<KeineWoche go={go}/>)}`, etat `dfVolet` (l.3387, defaut "board").
   RECETTE — cliquer `df-volet-zeit` ; on doit lire la grille de la semaine, plan a cote du reel. Cliquer `df-volet-board` ; le board d'avant revient INCHANGE.

2. LN-Management > onglet Präsenz — LnManagementView.jsx l.1029 et l.1116. `sicht="ln"`.
   Ancres : `ln-volet-praesenz` (l'onglet), `ln-praesenz-zeit` (la zone).
   Structure : `{seg === "praesenz" && <Sec …>` ; la `PraesenzKontrolle` reste AU-DESSUS, la Zeiterfassung vient sous elle.
   RECETTE — cliquer `ln-volet-praesenz` ; dans `ln-praesenz-zeit` on doit lire la meme semaine que la Präsenz-Kontrolle du dessus, sur les memes personnes.

3. Lohn-Monat — App.jsx l.12252 et l.12494. `sicht="lohn"`, par `wochen`+`monat`.
   Ancre : `lm-volet-zeit`.
   RECETTE — cliquer `lm-volet-zeit` ; on doit lire le MOIS (pas la semaine) et les memes heures que le Nachweis.

4. Abwesenheiten (KOMMUNIKATION) — App.jsx l.4150-4168. `sicht="lohn"`.
   Ancres : `abw-volet`, `abw-volet-uebersicht`, `abw-volet-zeit`.
   RECETTE — cliquer `abw-volet-zeit` ; poser une absence sur une periode ; revenir par `abw-volet-uebersicht`, elle y est.

5. Sakra-Mappe (Mitarbeiter > Plan) — App.jsx l.15648. `sicht="sakra" heute={sakraHeute.tag}`.
   Ancre : `ma-sakra-zeit`.
   RECETTE — en tant que Sakra, ouvrir son Plan du jour ; `ma-sakra-zeit` ne montre QUE son equipe et QUE le jour ; une autre equipe ou une autre journee ne s'y atteint pas.

LES TROIS PLUMES D'APP.JSX PASSENT PAR LES PORTES DE Z1 :
- `setIst(v, opt)` (l.1524) et `setAnwesen(v, opt)` (l.1563) : une case touchee passe par la porte (droit, mois clos, Verlauf, provenance, cloche) ; une carte entiere est une RESTAURATION et garde sa plume. Le nouvel argument `{durchTor:false}` le DIT au lieu de le deviner — `importSharePoint` (l.2291) le passe.
- `mutiereAnwesen(id, wert, kontext)` (l.1619) : va a `melden`/`qualifizieren` quand la case s'identifie, et retombe sur la file `sSeriell` en NOMMANT son motif sinon. La Sakra-Mappe lui passe desormais `{heute, melderTeam}` (l.15825) — sans quoi `sakraFehler` ne jugeait NI l'equipe NI le jour.

LE MODULE PUR QUI TRADUIT (neuf, Z4) : `src/modules/zeitbefund/einbindung.js` — `anwesenAuftrag`, `istAuftrag`, `ortAus`, `einsatzFinden`, `karteUnterschied`, `einzelneAenderung`, `anwesenWert`, et les motifs nommes `OHNE_SCHLUESSEL`, `OHNE_WOCHEN`, `OHNE_EINSATZ`, `OHNE_ZEITBEFUND_STATUS`, `OHNE_WERT`, `FAHRT_STATUS`. Il ne lit aucun magasin et n'ecrit nulle part : il prepare l'ordre, la porte le joue.

LES 12 PORTES DU zeitbefundRepository (de Z1, verifiees par moi) : melden, qualifizieren, istSetzen, abwesenheitEintragen, durchfuehrungSetzen, korrigieren, kastenNachPlan, korrekturAlsGelesen, qualifizierungZuruecknehmen, abwesenheitZuruecknehmen, kastenNachPlanZuruecknehmen, list.

REGISTRE F7 (`src/diagnose/schirme-nach-abbildung.json`) : 2 ecrans, 74 ancres litterales, 5 gabarits, 18 recettes.
- `zeiterfassung` (51 ancres, 13 recettes U-ZE-01 a U-ZE-13, 5 portes declarees avec leurs ancres). U-ZE-13 « Les cinq portes montrent la MEME journee » vise maintenant par ancre et non par un chemin de menu traduit.
- `buero-kalender` (23 ancres, 5 recettes U-BK-01 a U-BK-05).

BÜRO-KALENDER (clause 227, de Z5) : bien dans l'onglet Büro comme SECONDE option a cote de la saisie jour par jour — BueroTab.jsx l.535-554, ancres `buero-erfassung-kalender` et `buero-kalender-karte`, la meme validation qu'avant.

RIEN A CHANGER POUR UN AUTRE INTEGRATEUR : j'etais seul sur App.jsx et j'y ai fait le travail. Aucune structure JSX n'est laissee a quelqu'un d'autre.

## Ouvert
DEUX ROUGES RESTENT, AUCUN DE MON FAIT, TOUS DEUX MESURES :

1. `src/__tests__/v10.loi.test.js ③` — il exige moins de 10 regles du Wortlaut sans preuve au code ; il en compte 20.
   PRE-EXISTANT, ET PROUVE : sur `origin/v2-socle` il en comptait 22. Les clauses 226 et 227 n'y sont portees que par `src/modules/zeitbefund/leser.js`, `src/modules/lohn/bueroKalender.js` et `src/modules/lohn/components/BueroKalender.jsx` — trois fichiers ABSENTS de cette tete (verifie par `git ls-tree 6cffd04c`) et apportes par mes fusions de Z3 et Z5. Ma fusion fait donc DESCENDRE la dette de 22 a 20.
   Les vingt qui restent : 199, 218, 220, 221, 222, 225, 228, 230, 231, 232, 233 a 242. Elles appellent du code des phases P, S et W. Je n'ai pas touche `docs/ANFORDERUNGEN-WORTLAUT.md`.
   POUR LE PROPRIÉTAIRE : c'est une dette de coordination entre phases, pas un defaut. Le seuil de 10 ne redeviendra tenable que quand P, S et W auront livre le code qui cite leurs clauses.

2. `src/__tests__/v10.greffier.test.js ⑨` — « Test timed out in 20000ms », JAMAIS une assertion fausse.
   LE FAIT QU'IL AFFIRME EST VRAI, mesure directement trois fois hors vitest : `propageEntscheidung(170)` rend son resultat en 1,0 a 2,7 s, `fahrgemeinschaft` est bien trouve et la clause porte bien « (170) ». Sous vitest le meme balayage prend 37 s.
   Il est passe VERT trois fois plus tot aujourd'hui dans ce meme worktree, et s'est mis a deborder quand la machine s'est chargee (memoire libre tombee a 88 Mo). Ni le greffier ni `src/modules/fahrgemeinschaft` ne sont touches par un seul commit de Z4 (verifie).
   C'est l'atelier, pas le code — mais je ne peux pas le rendre vert ici, et je ne maquille pas un debordement en reussite.

PHASE W — CHEMIN CROISE ET NON TOUCHE (clause 241) : la cloche d'une Schicht qui va a l'« abgerechnet als ». Je l'ai croisee dans `src/modules/lohn` sans y poser la main, comme demande.

CE QUI RESTE AU MIROIR, ET POURQUOI (n°461) : `state:anwesen`, `state:ist` et `state:durchfuehrung` NE sont PAS devenues des projections. Les faits y vivent toujours : l'adaptateur les RELIT, il ne les remplace pas. La liste nommee des lecteurs (`ALTE_LESER` dans `src/modules/zeitbefund/repository.js` l.92) est une MESURE du 29.09, pas une impression, et `spiegelNoetig` decide le miroir par elle. NE PAS LA VIDER tant que le deversement n'a pas eu lieu : le miroir s'arreterait sans que les lectures s'arretent, et les ecrans montreraient l'ancien etat pendant que les commandes ecriraient dans le vide.

MIGRATION SQL : `zeitbefunde` (de Z1) n'est appliquee sur AUCUN monde, comme ordonne.

DEUX ARTEFACTS QUE LES BANCS REGENERENT A CHAQUE TOUR, et que j'ai REMIS en etat au lieu de les commiter : `docs/AUTOPILOT/VT10F/WELT-DUMP.json` et `docs/AUTOPILOT/VT2609/WELT-D0-DUMP.json`. Ils ne changent que par un horodatage et une fournee d'UUID tires au sort ; ce sont les temoins d'autres campagnes. `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` porte lui aussi un horodatage qui bouge a chaque tour — je l'ai commite une fois parce que son CORPS avait change (207 → 232 entrees, 1 → 20 sans preuve), puis remis apres les tours suivants.

`dist/` EXISTE MAINTENANT DANS CE WORKTREE : je l'ai construit (`npm run build`, vert) pour mesurer quatre bancs qui l'exigent au lieu d'affirmer qu'ils etaient verts ailleurs. Il est dans `.gitignore`, donc hors de tout commit.

## Résumé
C'etait une REPRISE : trois WIP et les trois fusions (Z5 9755134a, Z2 e101f984, Z3 bbe8294b) etaient deja en place. J'ai repris sans refaire, puis livre six commits.

L'INTEGRATION EST COMPLETE. Les cinq portes — Durchführung, Präsenz du LN, Lohn-Monat, Abwesenheiten, Sakra-Mappe — ouvrent le MEME composant avec leur `sicht` ; les trois plumes d'App.jsx passent par les commandes de Z1 ; le Büro-Kalender est dans l'onglet Büro. Gate Sweep a 499 portes et ZERO rouge, lint a zero, registre F7 tenu.

CE QUE J'AI TROUVE EN CHEMIN — huit defauts reels, tous corriges :

1. LA GARDE DU SAKRA NE GARDAIT RIEN. `mutiereAnwesen` n'envoyait ni l'equipe ni le jour ; `sakraFehler` ne jugeait donc RIEN et se taisait, ce qui se lisait comme un laissez-passer. Une Meldung de la veille ou d'un autre chantier passait. Elle recoit les deux, lus dans le plan.

2. UNE RESTAURATION D'UNE SEULE JOURNEE serait tombee par accident dans le chemin « une case touchee ». `importSharePoint` le DIT maintenant (`durchTor:false`) au lieu de compter sur la forme de ses donnees.

3. LA ZEITERFASSUNG PROPOSAIT « OK, löschen » — pour corriger une heure, poser une absence, reprendre un plan, mettre un Kasten a « tous presents », le constater, ou annuler son geste. Six boites, aucune ne supprime rien. Celui qui hesite lit le BOUTON, pas le titre. Chacune nomme son acte, dans les cinq langues.

4. LE REGISTRE ANNONCAIT UNE PORTE QUE PERSONNE NE POUVAIT OUVRIR : l'onglet Präsenz du LN etait enregistre avec `"anker": []`, et la garde chargee de denoncer les ancres manquantes ne jugeait que les ancres DECLAREES — le vide ne lui donnait rien a refuser. La porte recoit ses deux ancres, et une porte sans ancre est desormais refusee par son nom.

5. LA CINQUIEME PORTE SE VISAIT PAR UN MOT TRADUIT. « Präsenz » passe par `tt()` : une recette batie sur lui ne trouve plus son bouton en turc.

6. TROIS FENETRES DE BANC COMPTEES EN CARACTERES (3 400, 2 400, une signature figee) rougissaient sur du code juste : un nombre ne decrit pas un bloc, il decrit sa taille le jour ou on l'a mesuree. Elles se ferment maintenant sur des ancres, et les DEUX bornes sont verifiees — `slice(a, -1)` ne rend pas « rien », il rend tout le fichier, donc un vert qui trouve forcement ce qu'il cherche.

7. UN MOT ECRIT DANS UNE PHRASE QUI NIAIT SON EXISTENCE : le bloc CSS de Z5 ecrivait « aucun !important » en toutes lettres, et la garde du bloc D1 compte ce mot jusqu'a la fin du fichier. Le bloc dit la meme chose en mots de la maison.

8. DEUX RAPPORTS GENERES DISAIENT L'ETAT D'HIER : la couverture du Wortlaut comptait 1 regle sans preuve quand il y en a 20, et le Gate Sweep visait une ligne 1319 qui est la 1343.

Aucune garde n'a ete affaiblie : chaque banc reecrit prouve autant ou PLUS qu'avant. Les deux gardes neuves ont ete eprouvees par le NEGATIF — cassees expres, vues rougir en nommant le manque, puis rendues. Rien n'est pousse.
