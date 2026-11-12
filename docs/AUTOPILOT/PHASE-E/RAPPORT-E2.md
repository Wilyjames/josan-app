# RAPPORT E2 — Lohn une seule vérité + Konditionen Gültig-ab (update 10, U10)

Agent Opus 5, arbre `worktree-wf_e0befa73-c6d-2`, commit `492cc837d478ca275b4ebe7e5485c17db1fad4e1` (livré le 30.09.2026, workflow wf_e0befa73-c6d). Rapport de l agent, mot pour mot, pour l intégrateur.

## Fichiers

- src/modules/lohn/konditionen.js (neuf, pur) : la couche datée du barème. KONDITION_ARTEN, konditionFehler, normKondition, konditionenBefund, konditionAm, konditionHistorie, konditionSerien, istEchterTag, tagDavor, loehneAm, sdAm, satzAm, konditionMonat, konditionText.
- src/modules/lohn/einheit.js (neuf, pur) : l'adaptateur de l'agrégateur unique. LOHN_EINGAENGE, doppelteZustaendigkeiten, lohnMonatKarte, lohnMonatSumme, lohnMonatEinheitlich, lohnDivergenz.
- src/modules/lohn/repository.js (modifié) : trois portes neuves, konditionen() en lecture nue, konditionenSetzen, konditionenZuruecknehmen ; plus LOHN_KONDITIONEN_KEY, LOHN_KONDITIONEN_QK, konditionRechtText, konditionZeile.
- src/modules/lohn/components/KonditionenGueltigAb.jsx (neuf) : l'écran « Konditionen mit Gültig-ab », premium et responsive, vingt-sept ancres.
- src/styles.js (modifié) : bloc nommé == ANKER-E2-KONDITIONEN == ... ---- fin ANKER-E2-KONDITIONEN ----, préfixe .kge-, uniquement des jetons de P0.
- src/i18n.auto.js (modifié) : cinquante chaînes en cinq langues avec leurs signes.
- src/modules/verlauf/aktionen.js (modifié) : lohn_kondition_gesetzt et lohn_kondition_zurueckgenommen (K-1676).
- src/modules/lohn/index.js (modifié) : la surface publique du module, sans réexporter l'écran pour ne pas l'attirer dans le morceau de démarrage.
- src/diagnose/gate-sweep.json (régénéré) : 499 puis 502 portes, 0 rouge des deux côtés.
- src/modules/lohn/__tests__/e2-konditionen-mit-gueltig-ab.test.js (neuf, 37 cas).
- src/modules/lohn/__tests__/e2-ein-aggregator-vier-eingaenge.test.js (neuf, 21 cas).
- src/modules/lohn/__tests__/e2-kette-eine-schicht-ein-mensch.test.js (neuf, 12 cas).
- src/modules/lohn/__tests__/e2-konditionen-schirm-charte.test.js (neuf, 26 cas).
- docs/AUTOPILOT/PHASE-E/ECART-updates-9-13.md (neuf) : la cartographie mesurée, section Lohn.
- docs/AUTOPILOT/PHASE-E/RAPPORT-E2-30-09.md (neuf) : le rapport complet, dont les changements d'App.jsx ligne par ligne.

## Bancs

Quatre bancs neufs, 96 cas, tous verts (npx vitest run --root <worktree> src/modules/lohn/__tests__/e2-).

e2-konditionen-mit-gueltig-ab.test.js, 37 cas, deux étages. UNIT 1, sans version datée pas un centime ne bouge : loehneAm rend sd.loehne LUI-MÊME, prouvé par identité de référence, et sdAm rend sd lui-même. UNIT 2, une version vaut à partir de son jour, jamais avant, et un mois est jugé à son premier jour. UNIT 3, deux versions du même nombre ne s'ajoutent pas, la plus récente en vigueur gagne, et l'histoire dit jusqu'à quand chacune a valu. UNIT 4, neuf refus nommés un par un, et normKondition rend null plutôt qu'un objet à moitié. UNIT 5, null n'est pas [] (unbekannt contre leer) et satzAm rend satz null pour kein_satz, jamais un zéro muet. KETTE 6, la porte refuse sans droit en nommant la cause, accepte avec droit, écrit sa ligne de Verlauf et sonne, et un double clic ne fabrique pas un second fait. KETTE 7, un mois clos refuse la date d'effet en nommant le mois, le mois suivant reste ouvert. KETTE 8, la reprise exige un motif, la version reste au magasin et cesse de payer, une seconde reprise et une reprise fantôme sont refusées en le disant. KETTE 9, septembre paie au taux de septembre et octobre au taux d'octobre dans le même tirage.

e2-ein-aggregator-vier-eingaenge.test.js, 21 cas. La carte est une traduction, chaque chiffre est celui de berechneLohnMonat ; les deux graphies de chaque champ voyagent ensemble et L.zu est le MÊME objet que L.zuschlaege ; la ligne VMA (deux jours, 28,00 euros) et l'arrondi réglé sont portés alors que la carte legacy les ignorait ; lohnMonatSumme lit res.summe et dit gemessen false quand il n'a rien ; les quatre entrées n'ont aucune responsabilité en double ; lohnDivergenz rend einig, abweichung (0,01 euro chiffré), unvollstaendig et nicht gemessen sans jamais inventer un zéro.

e2-kette-eine-schicht-ein-mensch.test.js, 12 cas, le banc de chaîne demandé. Un homme, une Schicht de huit heures nettes, un mois, cinq surfaces : Lohn (berechneLohnMonat), Lohn-Monat (lohnMonatEinheitlich), Nachweis (nachweisMonat), AZK (nachweisMonat().azk) et export (csvMonat, datevZeilen). Les cinq disent huit heures et 120,00 euros, lohnDivergenz rend einig, écart zéro, aucune surface muette, et la chaîne AZK se referme (Soll 168, Abbau 160). Avec une Kondition datée au 1er octobre, septembre reste à 120,00 euros sur les cinq et octobre paie 132,00 euros sur les cinq. Là où les surfaces ne peuvent pas dire le même nombre, le banc le nomme : le VMA versé porte Lohnkosten-Gesamt à 134,00 euros pendant que le brut reste à 120,00, et l'écart vaut exactement le VMA.

e2-konditionen-schirm-charte.test.js, 26 cas. Toute classe .kge- posée est déclarée et aucune règle ne vit pour rien ; zéro couleur en dur, zéro rgba, zéro !important neuf, zéro accent grave, zéro style en ligne, six jetons de P0 cités et déclarés ; sous 430 px une colonne, la ligne d'une version se replie, les actions prennent toute la largeur, l'en-tête colle à une surface, trois cibles à --tap, aucune largeur figée ; vingt-sept ancres toutes préfixées kondition. et aucune en double ; les phrases de l'écran, les libellés dynamiques des trois arts et les neuf motifs de refus existent dans les cinq langues ; quatre champs patients, deux DatumFeld, aucun bouton qui refuse sans title, et le refus de droit est la même phrase que celle que la porte jette.

Voisins joués, tous verts : src/modules/lohn (146 fichiers, 1 570 cas), src/modules/verlauf et src/__tests__/gate-sweep (14 fichiers, 198 cas), src/__tests__/i18n. et src/__tests__/design. et charte4b et p0.design-premium (12 fichiers, 156 cas).

Gate Sweep : node scripts/v10/gardes/gate-sweep.mjs rend 502 portes, 3 037 verts, 0 rouge ; --rot ne sort rien. Les deux portes neuves sont vertes aux onze contrôles (celles qui rendent « ohne » le rendent pour la raison prévue : konditionenSetzen ne défait rien donc ne doit pas de motif, et son Rückweg est la porte jumelle ; konditionenZuruecknehmen EST un Rückweg).

Lint : npx eslint sur les douze fichiers touchés, code de sortie lu depuis un fichier, EXIT=0, zéro problème.

Build : npx vite build vert, et le compte des INEFFECTIVE_DYNAMIC_IMPORT reste à vingt, exactement comme avant la mission.

## API

FONCTIONS PURES, src/modules/lohn/konditionen.js.
KONDITION_ARTEN = ["grundlohn", "fest", "zusatz"], les trois nombres que rateFor consulte. KONDITION_ART_LABEL, le libellé allemand de chacun.
konditionSchluessel(k) rend "maId|art|schluessel" ou "".
konditionFehler(k) rend la phrase du refus ou "". C'est la seule autorité : le title du bouton et le throw de la porte la lisent tous les deux.
normKondition(k) rend la version normalisée ou null.
konditionenBefund(liste) rend { stand, liste, n, verworfen }, stand parmi unbekannt (rien lu, liste null), leer, gemessen.
konditionenNorm(liste) rend les versions vivantes, les reprises écartées.
konditionTag(datum) rend le jour auquel une lecture juge (un mois à son premier jour).
konditionAm(liste, schluessel, datum) rend la version en vigueur ou null.
konditionHistorie(liste, schluessel, datum) rend les versions avec bis et stand (abgeloest, inKraft, kuenftig).
konditionSerien(liste) rend les séries connues, triées.
konditionMonat(gueltigAb) rend "YYYY-MM" ou "".
istEchterTag(iso) dit si ce jour existe vraiment.
tagDavor(iso) rend la veille en heure locale.
loehneAm(sd, konditionen, datum) rend le barème du jour, ou sd.loehne LUI-MÊME quand aucune version n'existe.
sdAm(sd, konditionen, datum) rend les Stammdaten du jour, ou sd lui-même.
satzAm(sd, konditionen, maId, fn, datum) rend { satz, art, quelle, version, gueltigAb, tag, grund, zusatz, zusatzQuelle }. quelle vaut kondition, stammdaten ou kein_satz ; satz vaut null pour kein_satz.
konditionText(k) rend une ligne lisible.

FONCTIONS PURES, src/modules/lohn/einheit.js.
LOHN_EINGAENGE, les quatre entrées et leurs responsabilités exclusives (lohnauto : Berechnung, Kontrollen, Erlaubte Korrekturen, Abschluss, Export ; lohn : Lohnzettel, Zugang für Mitarbeiter ; loehne : Sätze und Regeln mit Gültig-ab ; lohnmonat : Unteransicht derselben Berechnung).
doppelteZustaendigkeiten(eingaenge) rend les responsabilités partagées.
lohnMonatKarte(res) rend la carte du mois indexée par namensSchluessel, dans la forme legacy, avec les deux graphies de chaque champ.
lohnMonatSumme(res) rend le total lu sur res.summe, jamais recomposé.
lohnMonatEinheitlich(args) rend { res, karte, tot } d'un seul geste ; args est mot pour mot la signature de berechneLohnMonat.
lohnDivergenz(messungen) rend { stand, spanne, werte, fehlend }, stand parmi einig, abweichung, unvollstaendig, nicht gemessen.

PORTES, src/modules/lohn/repository.js.
lohnRepository.konditionen(), lecture nue hors garde, rend toujours un tableau.
lohnRepository.konditionenSetzen({ kondition, akteur, drole }). Refuse sans darfLohnsaetze(drole), refuse sur konditionFehler, refuse si le mois de la date d'effet est clos, ne repose pas la même version au même jour, écrit sur state:lohnkonditionen, invalide sa clé de cache, écrit lohn_kondition_gesetzt au Verlauf, sonne chez chefin et lohn avec un id déterministe.
lohnRepository.konditionenZuruecknehmen({ id, grund, akteur, drole }). Motif obligatoire, refuse une version inconnue et une version déjà reprise en le disant, refuse un mois clos, marque sans effacer, trace lohn_kondition_zurueckgenommen, sonne.
Exportés aussi : LOHN_KONDITIONEN_KEY ("state:lohnkonditionen"), LOHN_KONDITIONEN_QK (["lohn", "konditionen"]), konditionRechtText(), konditionZeile(k).

COMPOSANT ET SES PROPS.
<KonditionenGueltigAb sd drole toast heute /> depuis src/modules/lohn/components/KonditionenGueltigAb.jsx. sd sont les Stammdaten, drole le profil de la session, toast la fonction d'avis, heute le jour de départ du sélecteur (facultatif).

APP.JSX, LIGNE PAR LIGNE (fichier non touché, réservé aux intégrateurs ; numéros de 50888d3c plus la fusion de Z3).
1. Ligne 11679 à 11741, le useMemo nommé rows de LohnMonatView : remplacer tout le bloc par const einheit = useMemo(() => lohnMonatEinheitlich({ einsaetze: list, sd, konfig: kfg, ist, monat: mk, statusMap: null, kategorienJeMa: katsJeMa }), [list, sd, ist, kfg, mk, katsJeMa]); puis const rows = einheit.karte;. katsJeMa est la Map que la boucle actuelle 11712 à 11722 construit par kategorienAusDaten : la sortir en useMemo à part, comme LohnBereich.jsx:190. kfg est la Konfig du Lohn, que cette vue n'a pas aujourd'hui : la recevoir par useLohnKonfig() ou par sa prop.
2. Ligne 11742, le tot : remplacer par const tot = einheit.tot;.
3. Ligne 11788, const csv=async() : appeler csvMonat(einheit.res, sd, abschluss) au lieu de composer ses lignes. Nom de fichier et garde darfExport inchangés.
4. Ligne 11816, const datev=async() : appeler datevZeilen(einheit.res, sd) puis csvDatev(einheit.res, sd, abschluss). Vérifier colonne par colonne le vermerk de clôture (n°231) et la Steuerklasse (JOSAN-P1-018) avec le banc n231-die-exporttuer-liest-den-abschluss avant de basculer.
5. Ligne 3901, {view==="loehne"&&<LohnSaetzeView {...props} satzZiel={satzZiel}/>} : ajouter l'écran sous la vue existante sans rien retirer, {view==="loehne"&&<><LohnSaetzeView {...props} satzZiel={satzZiel}/><KonditionenGueltigAb sd={data.stammdaten} drole={drole} toast={toast}/></>}.
6. Près de la ligne 361 : const KonditionenGueltigAb=faul(()=>import("../modules/lohn/components/KonditionenGueltigAb.jsx")); par son CHEMIN, jamais par modules/lohn/index.js, que la ligne 302 importe en dur.
Ce que la vue gagne sans un mot de plus : la ligne VMA, l'arrondi de Brutto réglé, l'identifiant d'un homme parti, et ausfallMin, istCount, einsatzStd, katTage. Ce qu'elle ne perd pas : même clé d'indexation, mêmes noms de champs, et chaque r.L répond encore à L.zu, L.net, L.rate, L.grund, L.ist, L.von, L.bis.

ANCRES (registre F7), préfixe kondition. : schirm, kopf, stichtag, unbekannt, leer, verworfen, neu, mitarbeiter, art, funktion, betrag, gueltig-ab, notiz, probe, aktionen, speichern, serien, serie, serie-auf, verlauf, version, stand, zuruecknehmen, ruecknahme, grund, abbrechen, ruecknahme-los.

RECETTE, sept actes. 1. Ouvrir Stundenlöhne en Lohnbuchhaltung : kondition.schirm est là, et sans version kondition.leer dit « Keine datierte Kondition. Es gilt der Satz aus den Stammdaten. ». 2. Choisir un homme à kondition.mitarbeiter : kondition.probe annonce le taux du jour et sa provenance. 3. Taper un montant à kondition.betrag lettre par lettre : aucun refus ne part avant la sortie du champ, et kondition.speichern porte son motif en title. 4. Poser une date d'effet au premier du mois prochain et enregistrer : la série apparaît, le Verlauf porte lohn_kondition_gesetzt, deux cloches partent. 5. Ramener kondition.stichtag au mois en cours puis l'avancer : la probe change de nombre et la pastille passe de künftig à gilt. 6. Poser une date d'effet dans un mois clos : refus en nommant le mois, rien n'entre. 7. Reprendre par kondition.zuruecknehmen : sans motif le bouton est désactivé et dit « Grund ist Pflicht », avec motif la version reste marquée et le taux revient à celui des Stammdaten. Sous 430 px : une colonne, en-tête collant, actions pleine largeur, ligne de version repliée, aucun défilement horizontal.

## Ce qui reste ouvert

1. Le barème lu à la date, PARTOUT. sdAm existe et les bancs le prouvent, mais aucun consommateur de production ne l'appelle encore. Le faire appeler par lohnVoll, nachweisMonat, la Statistik et le bandeau du plan change le montant de tout mois recalculé après un changement de taux. C'est le but de l'update 10, et c'est une décision de le propriétaire dans sa fenêtre, pas la mienne.
2. La date d'effet des Zuschläge et du régime VMA ne vérifie pas que le jour existe. gueltigAbVon (src/lib/lohn.js:160) ne juge que la forme, donc « 2026-13-45 » passe. istEchterTag est écrit, prouvé et disponible ; l'appliquer à vmaRegelSetzen et aux règles de Zuschlag durcirait deux portes que E2 n'a pas mandat de toucher.
3. Le Zusatz GLOBAL d'un code (sd.funktionsZusaetze) n'a pas de version datée : il n'appartient à personne, et une version par personne le dirait mal. À trancher si la maison veut l'historiser.
4. Les quatre entrées ne sont pas recâblées : App.jsx est réservé aux intégrateurs, les six changements sont nommés ligne par ligne ci-dessus et dans la section 5 du rapport.
5. Les responsabilités exclusives ne sont pas encore AFFICHÉES. LOHN_EINGAENGE les tient et le banc les prouve uniques ; les peindre en tête de chaque entrée demande de toucher les quatre vues, dont trois sont dans App.jsx.
6. src/modules/lohn/index.js est importé en dur par App.jsx:302 pour seedeDemoLohn, donc tout composant réexporté de ce fichier entre dans le morceau de démarrage et son faul devient sans effet. Le build le dit déjà pour LohnBereich. L'écran neuf n'est donc pas réexporté et le compte des avertissements reste à vingt, mais le défaut de fond (les 95 morceaux au démarrage, les 94 modulepreload) reste ouvert : seedeDemoLohn mériterait son propre fichier.
7. Le nombre de clics réellement économisé par un Lohn-Manager n'est pas mesuré. La réduction des redondances l'est, en lignes et en chemins (section 8 de la cartographie), mais le comptage de clics demande une sonde d'écran. Un banc n'est pas un navigateur, et aucun de mes quatre bancs ne prouve le rendu en pixels à 375 px, le contraste réellement peint, ni qu'aucune règle d'un autre fichier n'écrase les miennes.
8. Rien n'est poussé et rien n'est déployé, conformément à la consigne. La branche worktree-wf_e0befa73-c6d-2 attend d'être fusionnée par la fenêtre qui tient v2-socle.

## Résumé

Le travail a continué, il ne s'est pas arrêté, et la mission E2 est terminée. Tout est commité dans le worktree, l'arbre est propre, rien n'est poussé.

Ce qui a été mesuré d'abord. Le moteur par Einsatz (lohnVoll) est bien déjà unique, le concept décrit l'état sur ce point. En revanche l'agrégateur du MOIS existe en deux exemplaires : berechneLohnMonat dans le module, et un useMemo de soixante-trois lignes dans LohnMonatView (App.jsx:11679 à 11741) qui refait sa carte, ses Zuschläge, son arrondi, puis alimente ses propres CSV et DATEV. Sept faits manquent au second, dont deux sont de l'argent : la ligne VMA du mois (quatorze euros par jour et par homme quand le régime est ouvert, absente de l'écran ET de son fichier DATEV) et l'arrondi de Brutto réglé aux Konditionen. Et le taux horaire n'avait aucune date d'effet, alors que les règles de Zuschlag en ont une depuis le 05.09 et le régime VMA aussi : l'onglet Konditionen écrit sd.loehne par setStammdaten sans porte, donc un Grundlohn porté de 15,00 à 16,50 euros le 3 octobre change aussi septembre pour tout lecteur qui rejoue le mois.

Ce qui est posé. Un module pur qui donne au barème une date d'effet, avec cette promesse vérifiée par identité de référence au banc : tant que personne n'a posé une version, loehneAm rend sd.loehne lui-même, donc pas un centime ne bouge. Un adaptateur, pas un troisième agrégateur, qui rend la sortie de berechneLohnMonat dans la forme que les entrées legacy lisent déjà, avec les deux graphies de chaque champ pour qu'aucun lecteur n'ait à choisir. Deux portes vertes aux onze contrôles du Gate Sweep, avec droit en clair, serrure du mois, trace, cloche et motif obligatoire au retour. Un écran « Konditionen mit Gültig-ab » qui s'ajoute sans rien retirer, avec son bloc nommé dans styles.js, ses vingt-sept ancres et cinquante chaînes en cinq langues. Et une fonction qui NOMME un écart au lieu de le masquer par une somme recalculée, avec « nicht gemessen » distinct de zéro.

Ce que le banc a trouvé en s'écrivant, et qui est un vrai défaut. gueltigAbVon ne juge que la forme d'une date : « 2026-13-45 » la passe, et ce n'est pas un jour. Pour un taux cela ouvrait deux portes, une serrure de mois qui aurait comparé « 2026-13 » à un Monatsabschluss qui n'existera jamais, donc qui n'aurait rien refusé, et une version rangée à une place que personne ne peut atteindre. La question est posée par istEchterTag à la porte qui en a besoin, sans toucher au garde partagé avec les Zuschläge et le VMA, et la même question leur est rendue en « offen ».

Les preuves. Quatre bancs neufs, 96 cas verts, dont le banc de chaîne demandé par le concept : un homme, une Schicht, un mois, et les cinq surfaces (Lohn, Lohn-Monat, Nachweis, AZK, export) disent huit heures et 120,00 euros, écart zéro. Avec une Kondition datée au 1er octobre, septembre reste à 120,00 euros sur les cinq et octobre paie 132,00 euros sur les cinq. Les voisins : 146 fichiers et 1 570 cas pour le module Lohn, 198 cas pour verlauf et le Gate Sweep, 156 cas pour i18n et le design. Gate Sweep 502 portes, zéro rouge. Lint à zéro sur les douze fichiers touchés, code de sortie lu depuis un fichier. Build vert, sans un avertissement de plus qu'avant.

App.jsx n'est pas touché. Les six changements qu'un intégrateur doit y faire sont nommés ligne par ligne, ici et dans la section 5 du rapport.
