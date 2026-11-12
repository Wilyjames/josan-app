# Rapport P5 — worktree-wf_ed2436b2-185-18 — commit b417000592c837fc156e3e4e4db157561d11d9af

Extrait du journal du workflow wf_ed2436b2-185 (30.09.2026) : le rapport structuré rendu par l intégrateur P5 (rendu premium, Schicht-Detail de S1, moteur LNW de L1, registre F7), tel quel.

## Fichiers
- src/legacy/App.jsx
- src/styles.js
- src/i18n.auto.js
- src/modules/phasec/PhaseCSchirme.jsx
- src/modules/phasec/anker.js
- src/modules/projekte/components/KontrolleVorbereiten.jsx
- src/modules/dateien/components/DokumentAnsicht.jsx
- src/modules/ln/components/LnwTab.jsx
- src/modules/ln/components/LnwVorbereitung.jsx
- src/modules/ln/components/LnManagementView.jsx
- src/modules/lohn/components/BueroKalender.jsx
- src/modules/koordination/components/GfCockpit.jsx
- src/modules/einsatzsteuerung/components/NachweisPanel.jsx
- src/lib/lnw.js
- src/lib/lnwMaterial.js
- src/lib/lnwVordruck.js
- src/lib/nachweis.js
- scripts/v10/register-schirme-p5.mjs
- src/diagnose/schirme-nach-abbildung.json
- src/diagnose/seiten-abdeckung.json
- src/diagnose/gate-sweep.json
- src/__tests__/schirme-nach-abbildung.test.js
- src/__tests__/p3.coque.test.js
- src/__tests__/audit-schirm-rendu.test.js
- src/__tests__/n163-die-glocke-spricht-die-sprache-des-lesers.test.js
- src/__tests__/agenten-11-09-side-nav-fixe-au-defilement.test.js
- src/__tests__/agenten-responsive-legacy-dispo.test.jsx
- src/lib/__tests__/a5-der-wochenplan-ruft-die-neuen-tueren.test.js
- src/lib/__tests__/b4-der-schirm-ruft-die-drei-tueren-der-phase-b.test.js
- src/modules/phasec/__tests__/f1-der-knopf-hing-an-keinem-draht.test.js
- src/modules/bestaetigung/__tests__/agenten-konf2-s02-zwei-tueren-ein-name.test.js
- src/modules/koordination/__tests__/d1-entscheidungsfeld-21-09-ac23.test.jsx
- src/modules/koordination/__tests__/n337-das-woerterbuch-nahm-den-woertern-ihre-zeichen.test.js

## Bancs
TOUT EST VERT, ARBRE PROPRE.

· npx vitest run src/__tests__ : 7 935 cas, 475 fichiers (2 fichiers et 4 cas sautés), ZÉRO rouge.
· npx vitest run src/lib/__tests__ src/components/__tests__ src/data src/modules : 15 749 cas, 1 238 fichiers, ZÉRO rouge.
· node scripts/v10/gardes/gate-sweep.mjs --rot : sortie VIDE (0 octet). Balayage complet : 506 portes, 3 070 verts, 0 rouge, 2 496 sans objet — identiques avant/après (summe comparée avant de commiter le JSON d'écran).
· node scripts/v10/gardes/feuille-baut-sich.mjs : CSS OK, 774 784 caractères, 11 448 lignes.
· npx eslint src scripts : sortie vide, zéro erreur, zéro avertissement.
· npx vite build : réussi (nécessaire pour les 4 cas de port de v10.oeil / v10.supervision, qui exigent dist/).
· Dette du Wortlaut (scripts/v10/loi) : 18 → 9 règles sans preuve (le banc en veut moins de 10).

Mémoire libre mesurée avant chaque lot (Get-CimInstance) : jamais sous 1 288 Mo, jamais de lot lancé sous 900 Mo.

DIX-SEPT ROUGES HÉRITÉS DE LA FUSION, TOUS CORRIGÉS (aucun n'était dans le rapport du prédécesseur) : 4 refus muets de `frage()`, 2 cas du geste « Akte anlegen », 3 blocs de feuille/garde, 4 cas citant App.jsx au caractère près, 2 du dictionnaire n°337, 1 du rendu vide, 1 du titre muet — plus 2 imports morts de lnw.js qui cassaient le lint.

## API, structures changées, registre, ancres et recettes
A · PORTES NOMMÉES (aucune porte de repository neuve ; toutes celles que j'appelle portent déjà leurs onze contrôles, Gate Sweep 0 rouge)

· `dokumentAblage.versenden(id, gabarit, { empfaenger, von })` — Wortlaut 251, domaine « dokument-senden ». Appelée par TROIS hôtes désormais : branche DOKUMENT (PhaseCSchirme.jsx:509), Kontrollbogen (même geste, gabarit du document envoyé) et LnwTab.jsx:224. Le droit se lit `darfSchreiben("dokument-senden", drole, schreibRechte)` — PhaseCSchirme.jsx:522 et LnwTab.jsx:80 (sous l'alias `darfBereich`, la prop `darfSchreiben` occupant déjà le mot).
· `dokumentAblage.nachfuehren(...)` — appelée en plus par `checklisteMitAkte` (PhaseCSchirme.jsx) : la Checkliste NAÎT avec l'AKTE (clause 235).

B · STRUCTURES JSX D'App.jsx CHANGÉES, AVEC LEUR LIGNE (je suis le seul à y avoir touché)

· l.4236 `<button className="burger">` → + `data-anker="menue-oeffnen"` (porte du menu au registre).
· l.4636 `<div className="mobbar-platz">` → + `data-anker="mobbar-platz"` (porte de la barre mobile).
· l.15449 `<nav className="tabbar">` → + `data-anker="ma-tabbar"`, et chaque onglet → + `data-anker={"ma-tab-"+id}` (porte de la Sakra-Mappe).
· src/modules/koordination/components/GfCockpit.jsx l.749 `<div className="kf-lt">` → + `data-anker="gf-bericht-leser"` (porte du lecteur de Bericht).
· src/styles.js : la règle `.side-grp:not(.gopen):not(.mvs-grop) .side-grp-items{max-height:0}` du bloc ANKER-P3-COQUE (ex-l.10113) est RETIRÉE, sa raison écrite à sa place — voir « offen », point 1.

VÉRIFIÉ, DÉJÀ APPLIQUÉ PAR LE PRÉDÉCESSEUR : P1 C1 (l.2554, le ternaire remplace `||[]`), C2 (l.2117-2130, try/catch + laedt/fehler), C3 (l.7490, style en ligne retiré), C4 (l.8110, trois `className="num"`), C5 (l.14880) ; P3 point 4 (l.4242, `title={tt(label)}`). P3 points 1, 2 et 3 sont SUPERSÉDÉS par l'intégration D5 (aria-expanded/aria-controls, repli mémorisé `.zu`, barre mobile montée l.4637) : les ancres réelles sont `menue-gruppe-*`, `menue-eintrag-*`, `mobbar-*`, pas les `schale-*` proposées par P3. P2 : aucune structure d'App.jsx, comme son rapport le disait.

C · REGISTRE F7 — 469 DEVIENT 557

Source seconde : `src/diagnose/schirme-nach-abbildung.json` (fichier de Z4, commit acfcf8a1 — le nom `seiten-nach-abbildung.json` de la consigne aurait créé un doublon et cassé le banc de Z4 ; j'ai étendu le fichier existant). Générateur : `scripts/v10/register-schirme-p5.mjs`. Garde : `src/__tests__/schirme-nach-abbildung.test.js` (chaque ancre littérale doit être POSÉE dans le fichier de son écran, chaque gabarit CONSTRUIT, chaque porte a son chemin + sa vue + son hôte + ses ancres, l'hôte MONTE vraiment l'écran, chaque recette cite une ancre, aucune collision avec les 469, témoin positif).

ANCIEN TOTAL : 469 (document du 05.09 seul). NOUVEAU TOTAL : 557 = 469 du document + 88 recettes portées par 18 écrans. 427 PASS, 42 FAIL (mesures de la campagne BE, antérieures), 88 « nicht gespielt ». Le taux tombe donc de 91,0 à 76,7 % : c'est la mesure, pas un recul — les 88 recettes se jouent sur le staging par le Gate Sweep, pas ici.

LES QUATRE ÉCRANS AJOUTÉS PAR MOI (les quatorze autres viennent du prédécesseur) :
· `menue` — src/legacy/App.jsx, auto-hébergé. Porte : `menue-oeffnen`. Ancres : `menue-ordnung`, `menue-ordnung-schalter` ; gabarits `menue-gruppe-`, `menue-gruppe-kopf-`, `menue-gruppe-pin-`, `menue-gruppe-b-`, `menue-eintrag-`. 3 recettes : le repli VOULU survit au rechargement et n'est pas un accordéon ; un chiffre non mesuré se lit « — » avec son motif, jamais zéro ; l'ordre par l'usage s'éteint, se rallume, et dit quand il n'a rien mesuré.
· `mobbar` — src/legacy/App.jsx, auto-hébergé. Porte : `mobbar-platz`. Ancres : `mobbar`, `mobbar-mehr` ; gabarit `mobbar-`. 2 recettes : elle n'existe qu'à 375 px et le contenu ne dort pas dessous ; l'entrée de l'écran ouvert porte aria-current="page" et « Mehr » ouvre le tiroir.
· `sakra-mappe` — src/components/SakraMappe.jsx, hôte src/legacy/App.jsx. Porte : `ma-tabbar`. 27 ancres. 3 recettes : un jour AVEC vacation nomme tout et un champ vide dit « nicht angegeben » ; ce qui n'a pas été mesuré est NOMMÉ (data-abschnitt) et ne se lit jamais « rien » ; un jour sans vacation et un plan NON LU ne disent pas la même phrase.
· `bericht-leser` — src/modules/koordination/components/BerichtLeser.jsx, hôte GfCockpit.jsx. Porte : `gf-bericht-leser`. 31 ancres + gabarit `bericht-leser-status-`. 4 recettes : le lecteur prend la page et « Zurück » ne perd aucun filtre ; une pièce se joint, se relit, se retire, et un refus s'écrit dans `bericht-leser-fehler` ; une tâche née du rapport garde son lien et un lien mort le DIT ; « Gelesen » est un accusé nommé, pas un état inventé.

D · GARDE ÉLARGIE, AVEC SON TÉMOIN : `gabaritDa` du banc du registre reconnaissait `data-anker={` seulement ; sa jumelle littérale reconnaît aussi `id="…"` depuis toujours. Un id CONSTRUIT (le corps d'un groupe, visé par aria-controls) se lisait comme une ancre absente. Les quatre écritures sont maintenant jouées sur un texte inventé, et une cinquième — l'ancre écrite en dur — ne passe pas.

## Ouvert
1. LE MENU DE BUREAU : J'AI TRANCHÉ POUR LE STATU QUO, ET C'EST À RELIRE (n°60). La fusion avait mis deux lots en contradiction : la règle CSS de P3 (`.side-grp:not(.gopen)…max-height:0`) supposait SON rendu, où le repli est mémorisé et plusieurs groupes peuvent être ouverts ; l'intégration D5, qui a été retenue, garde `openGrp` (UN seul groupe `gopen`) et pose le repli voulu sur `.zu`. Les deux ensemble faisaient du menu de bureau un ACCORDÉON — un seul groupe visible à la fois, là où la maison les montre tous depuis toujours. Deux bancs s'accusaient l'un l'autre (p3.coque ⑤ contre d5-menue-kette). J'ai retiré la règle de P3, parce qu'une refonte du menu revient à le propriétaire, pas à une cascade — mais SI L'ACCORDÉON DE BUREAU EST VOULU, c'est la décision inverse qu'il faut prendre, et elle se reprend en une ligne (la règle et sa raison sont écrites à sa place dans styles.js).

2. LES 42 FAIL DU REGISTRE ne sont pas de moi : ce sont les verdicts mesurés de la campagne BE (Kraftstoff du Mitarbeiter, Push, FirstLogin, compte sans fiche, Ist-Zeiten hors tolérance, Kosten-Zuordnung…). Ils vivent dans les 469 du document et aucune intégration ne les change.

3. DEUX ÉCRANS NÉS APRÈS L'ABBILDUNG NE SONT PAS AU REGISTRE, chacun pour une raison mesurée. « Entscheidungen » est rendue par le Zahlen-Cockpit sous l'ancre `chefin-digest`, que le document du 05.09 porte DÉJÀ parmi ses 469 : l'inscrire compterait deux fois la même fonction. L'Aufgabe-Panel est monté par `AufgabeSchirm`, un composant qui n'est qu'un passage (il retourne `<AufgabePanel …/>` nu) : il n'a aucun élément à lui pour porter l'ancre de sa porte, et lui en donner un voudrait dire encadrer l'écran d'un autre — une hauteur qui ne se mesure pas sans navigateur.

4. LA DETTE DU WORTLAUT EST À 9, PAS À 0. Restent sans preuve dans le code : 199, 218, 220, 221, 222, 225, 234, 241, 242. Les neuf que j'ai fermées le sont parce que le fichier porte VRAIMENT la règle et le dit (230 et 231 dans nachweis.js, 232 dans phasec/anker.js, 233 et 239 dans lnwVordruck.js, 236 dans PhaseCSchirme.jsx, 237 et 240 dans lnw.js, 238 dans lnwMaterial.js). Je n'ai fabriqué aucune citation. 234 (« Art der Arbeit » dans le Schicht-Detail) n'est nommée nulle part dans src — c'est un vrai manque, pas un oubli de forme.

5. LA CLOCHE DE LA SCHICHT VERS « ABGERECHNET ALS » (clause 241, phase W) : je ne l'ai pas touchée. Je l'ai croisée dans `dokumentEmpfaenger` / `weekEinsaetze`, que le calcul des destinataires de l'envoi dans l'app emploie (PhaseCSchirme.jsx, `empfaengerVon`).

6. L'AUTOMATISME DE LA CLAUSE 235 EST UNE NAISSANCE, PAS UN RECALCUL. La Checkliste naît avec l'AKTE (geste « Akte anlegen », qui est un acte d'une personne). Elle ne naît PAS encore aux deux autres moments que la clause nomme — le Kasten posé au Wochenplan et l'import de la Dispo — parce qu'y accrocher une écriture voudrait dire écrire depuis un chemin de rendu, ce que la maison refuse (n°158). Un chantier déjà doté n'est jamais retouché : le recalcul garde son bouton, qui dit ce qu'il a fait.

7. AUCUN NAVIGATEUR N'A ÉTÉ OUVERT, aucune migration jouée, rien poussé. Un banc n'est pas un navigateur : l'équilibre réel des écrans, la hauteur sous la barre mobile, la lisibilité au soleil restent dus au sweep de P4 et au regard de le propriétaire.

8. DEUX FICHIERS GÉNÉRÉS NON DÉTERMINISTES ont été restaurés plutôt que commités : docs/AUTOPILOT/VT10F/WELT-DUMP.json et VT2609/WELT-D0-DUMP.json ne changent qu'en UUID et en horodatage à chaque tour de banc. WORTLAUT-ABDECKUNG.md l'est aussi (horodatage seul) : j'ai commité la version dont la dette dit 9, et restauré les recompilations suivantes.

## Résumé
MISSION P5 TERMINÉE, ARBRE PROPRE, TOUT VERT.

J'ai repris le worktree du prédécesseur à d111dadb (les sept branches d'agents y étaient déjà fusionnées), fusionné origin/v2-socle (9eeb760c) — un seul conflit, dans PhaseCSchirme.jsx, résolu par UNION : la généralisation du gabarit par document du prédécesseur, plus la porte `versenden` et le droit « dokument-senden » de la fenêtre voisine.

CE QUE J'AI TROUVÉ EN VÉRIFIANT, ET QUI N'ÉTAIT DANS AUCUN RAPPORT. QUATRE GESTES OUVRAIENT UNE QUESTION ET NE PARTAIENT JAMAIS : « In der App senden », les trois changements d'état d'un document, « An den Sakra senden » et « Monat übernehmen ». `frage()` ne rend `{ok,text}` QUE si on lui passe `eingabe` ; sans lui elle rend un BOOLÉEN, et les quatre lisaient `a.ok` dessus — `true.ok` vaut `undefined`, donc le geste sortait par son `return` après un oui, sans un mot. Deux lisaient même `a.text`, un motif qu'aucun champ n'offrait. Quatre refus muets, dans le chemin exact que ma mission devait câbler.

ET L'ENVOI ÉTAIT RECOLLÉ À LA MAIN. Le panneau documentaire et l'onglet LNW rangeaient, sonnaient, puis marquaient « gesendet » en trois écritures que rien ne tenait ensemble : une cloche qui ne partait pas laissait derrière elle une fiche disant « envoyé ». Les deux passent maintenant par `dokumentAblage.versenden` (Wortlaut 251), qui sonne d'abord et pose la fiche ensuite, sous son domaine à lui. Le Kontrollbogen reçoit le même geste et le partage WhatsApp, avec les concernés de SON chantier — le calcul ne lisait que le document de la branche DOKUMENT.

LA CHECKLISTE NAÎT ENFIN AVEC SON DOSSIER (clause 235) : consolider une AKTE l'engendre, une par A-Nummer, par la porte idempotente et sur une chaîne relue FRAÎCHE — un chantier déjà doté n'est pas touché, parce que relier une version que personne n'a demandée serait l'écriture muette que la maison refuse.

LE REGISTRE F7 PASSE DE 469 À 557 FONCTIONS : 469 du document du 05.09, plus 88 recettes portées par 18 écrans nés après. J'en ai ajouté quatre (le menu, la barre mobile, la Sakra-Mappe, le lecteur de Bericht) ; ce qui leur manquait n'était pas leurs ancres mais une PORTE avec une ancre, que j'ai posée en quatre attributs.

TROIS GARDES CONDAMNAIENT CE QUI LES EXPLIQUE ou jugeaient les règles des autres : celle des couleurs en dur de D1 découpait jusqu'à la fin de la feuille et condamnait vingt-huit couleurs de P1/P2/P3 ; celle des largeurs du couloir Dispo lisait « width:100 » dans le COMMENTAIRE qui raconte le style retiré ; celle des gabarits d'ancre ne reconnaissait pas un `id` construit. Toutes trois jugent maintenant ce qu'elles disent juger, avec leur témoin.

ET UNE CONTRADICTION ENTRE DEUX LOTS SUR LE MENU SACRÉ : la règle CSS de P3 plus le rendu de D5 faisaient du menu de bureau un accordéon que personne n'avait demandé. J'ai gardé le comportement de la maison et écrit la raison à la place de la règle retirée — mais c'est la seule décision de ce tour qui touche au n°60, et elle est à relire (point 1 de « offen »).

MESURE FINALE : 7 935 + 15 749 cas verts sur 1 713 fichiers, zéro rouge ; Gate Sweep 506 portes, 0 rouge, sortie --rot VIDE ; feuille CSS OK ; eslint sur src et scripts : sortie vide ; dette du Wortlaut 18 → 9. Sept commits, aucun push, aucun `git add -A`, aucune migration jouée, aucun navigateur ouvert.
