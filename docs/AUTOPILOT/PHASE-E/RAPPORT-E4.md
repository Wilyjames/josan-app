# RAPPORT E4 — Le Lohn-Manager réajuste les heures (update 16, U16 — Wortlaut 222/223)

Agent Opus 5, arbre `worktree-wf_e0befa73-c6d-4`, commit `6135778639c8b9ad5282d92c74d0f1960c63dd41` (livré le 30.09.2026, workflow wf_e0befa73-c6d). Rapport de l agent, mot pour mot, pour l intégrateur.

## Fichiers

- src/modules/zeitbefund/abrechnung.js (NEUF, 380 lignes, pur)
- src/modules/zeitbefund/repository.js (deux portes neuves, korrekturAlsGelesen etendue, ABRECHNUNG_UNBEKANNT et ABRECHNUNG_NACH_ABSCHLUSS)
- src/modules/zeitbefund/logic.js (trois motifs ajoutes au catalogue, champ abrechnung sur leererZeitbefund)
- src/modules/zeitbefund/adapter.js (mitZusatz pose zb.abrechnung)
- src/modules/zeitbefund/leser.js (istFuer passe par istMitAbrechnung)
- src/modules/zeitbefund/zeiterfassung.js (zeilenAus rend z.doppel, satzFuer)
- src/modules/zeitbefund/components/Zeiterfassung.jsx (septieme colonne + composant AbrechnungZelle)
- src/lib/lohn.js (istEinsatz honore le decompte)
- src/lib/entscheidungen.js (seizieme regle lohn_abrechnung_ungesehen)
- src/modules/verlauf/aktionen.js (deux codes d action, k1676)
- src/styles.js (bloc ANKER-E4-ABRECHNUNG + reparation d un commentaire casse par la fusion de Z4)
- src/i18n.auto.js (43 cles x 5 langues)
- src/modules/zeitbefund/__tests__/e4-der-lohnmanager-rechnet-die-stunden-ab.test.js (NEUF, UNIT, 54 cas)
- src/modules/zeitbefund/__tests__/e4-kette-vom-befund-bis-zum-lohn.test.js (NEUF, KETTE, 35 cas)
- src/lib/__tests__/d1-die-eine-warteschlange-der-entscheidungen.test.js (15 regles -> 16, seizieme source dans la fixture)

## Bancs

BANCS NEUFS, deux etages, 89 cas, tous verts.

UNIT, src/modules/zeitbefund/__tests__/e4-der-lohnmanager-rechnet-die-stunden-ab.test.js (54 cas) : les quatre motifs de l update 16 et la preuve qu ils sont DERIVES du catalogue commun (aucune seconde liste, sonstiges non dedouble, les six motifs d hier tous restes) ; les deux cercles de profils (trois corrigent, trois regardent, et ce ne sont pas les memes) ; la regle stricte de la clause 223, refus par refus, avec zero qui PASSE parce que retirer toutes les heures est un droit ; la proposition du systeme et son troisieme silence (ni releve ni plan rend null, jamais zero) ; l ecart dans ses quatre etats (mesure, sans proposition, absent, taux inconnu) ; la liste append only et la reprise qui n efface pas ; la double valeur, dont la preuve que la proposition COMPAREE est celle du jour du decompte et que le taux enregistre fait foi ; les trois regards ; ce que la cloture liste ; le point de lecture unique et istEinsatz (zero retenu, decompte devant un releve tranche, comportement d hier inchange sans decompte).

KETTE, src/modules/zeitbefund/__tests__/e4-kette-vom-befund-bis-zum-lohn.test.js (35 cas), joue les gestes contre un vrai magasin memoire et mesure ce qui est ECRIT. La recette du concept, point par point : correction sans motif refusee et rien d ecrit (categorie, texte, minutes, categorie hors des quatre, Teamleiter refuse et nomme, profil hors domaine refuse par la garde existante, GF et Admin passent) ; correction avec motif = entree ajoutee a la liste existante, state:ist intact, UNE ligne de Verlauf avec l ecart en minutes et en centimes, TROIS cloches vers dispo:chefin, dispo:teamleiter et dispo:master, entree dans la file unique visible par les trois profils, paie qui retient le decompte par befundKarte#istFuer, Einsatz nicht erfasst qui cree des heures la ou il n y en avait aucune, retrait a zero ; gesehen par chacun des trois sans que l un ecrase l autre, chacun avec sa ligne de journal nommant ce qui reste ouvert, Lohn-Manager refuse de se voir lui-meme, paie qui vaut deja le decompte avant tout regard, cloture qui liste puis se tait ; mois clos qui refuse le Lohn-Manager par la garde d hier et la GF par le verrou neuf, tandis que la NOTE passe encore (le garde d hier n est pas affaibli) ; chemin de retour avec motif obligatoire, ligne conservee et marquee, proposition qui reprend la main, double reprise refusee ; la grille qui porte les deux nombres, l ecart et les trois regards, avec euroCent null sans taux.

BANCS DES FICHIERS TOUCHES, tous verts : npx vitest run src/modules/zeitbefund = 10 fichiers, 293 cas ; npx vitest run src/lib/__tests__ = 168 fichiers, 2204 cas ; npx vitest run src/modules/verlauf (k1676) = vert ; design.kein-backtick-in-styles, design.klassen-existieren, charte4b.sweep-29-09, audit-sprache-schluessel, schirme-nach-abbildung = 5 fichiers, 57 cas.

GATE SWEEP : node scripts/v10/gardes/gate-sweep.mjs --rot rend zero ligne ; le balayage complet compte 501 portes, 3036 verts, 0 rouge. abrechnungSetzen est verte sur GOOD ACTOR, WRONG ACTOR, LIVE RIGHT REMOVED, CLOSED MONTH, STALE VERSION/CAS, DOUBLE CLICK, IDEMPOTENCE, AUDIT, NOTIFICATION (les trois cloches) ; RUECKWEG et MISSING REASON sortent en ohne avec leur motif R2. abrechnungZuruecknehmen est verte sur dix, dont MISSING REASON.

LINT : npx eslint sur src/modules/zeitbefund, src/lib/lohn.js, src/lib/entscheidungen.js, le banc D1, src/modules/verlauf/aktionen.js et src/styles.js rend zero.

BUILD : npx vite build passe (7,88 s), dist regenere.

## API

FONCTIONS PURES, src/modules/zeitbefund/abrechnung.js (toutes exportees, toutes sans magasin).
ABRECHNUNG_KATEGORIE_IDS = ["einsatz_nicht_erfasst","schicht_vor_ort_geaendert","fehler_im_plan","sonstiges"] ; ABRECHNUNG_KATEGORIEN (derive de KORREKTUR_KATEGORIEN, jamais recopie) ; abrechnungKategorieLabel(id).
ABRECHNUNG_ROLLEN = ["lohn","chefin","master"] ; BLICK_ROLLEN (= GESEHEN_ROLLEN) ; BLICK_ZIELE = ["dispo:chefin","dispo:teamleiter","dispo:master"] (derive).
abrechnungRolleFehler(rolle) et blickRolleFehler(rolle) rendent "" ou le motif.
minutenZahl(v) rend un entier 0..1440 ou null ; MINUTEN_MAX = 1440.
abrechnungFehler({kategorie,text,minuten}) rend "" ou l un des six refus nommes.
vorschlagVon(zb) rend {minuten,herkunft:"ist"|"plan"|null,von,bis} ; IST_MARKE_OK.
abweichungVon({vorschlagMinuten,abrechnungMinuten,satzCentProStunde}) rend null ou {minuten,vorschlagFehlt,richtung:"mehr"|"weniger"|"gleich",satzBekannt,euroCent}.
ABRECHNUNG_ART = "abrechnung" ; artVon(k) ; istZurueckgenommen(k) ; abrechnungsEintraege(korrekturen) ; letzteAbrechnung(korrekturen) ; abrechnungVon(zb).
doppelwert(zb,{satzCentProStunde}) rend {vorschlag,abrechnung,massgeblich:{minuten,quelle},abweichung,blick}.
blickStand(eintrag) rend {gesehen:[{rolle,von,ts,kommentar}],offen:[rolle],vollstaendig}.
ungeseheneAbrechnungen(zeitbefunde,{monat}) rend null quand la liste n a pas ete lue.
entscheidungsQuelleAbrechnung(zeitbefunde) rend la forme que objektLesen attend (title = la PERSONNE, baustelle a cote).
istMitAbrechnung(ist,abrechnung) : le point de branchement de la paie.
Dans src/modules/zeitbefund/zeiterfassung.js : satzFuer(saetzeCent, zb) rend le taux en centimes ou null ; zeilenAus accepte saetzeCent et rend z.doppel.

PORTES, src/modules/zeitbefund/repository.js, toutes sous wache: torWache("zeitbefund").
zeitbefundRepository.abrechnungSetzen({sid,tag,person,ort,minuten,kategorie,text,beleg,vorschlagMinuten,satzCentProStunde,akteur,rolle}) rend l entree. Refus nommes : ABRECHNUNG_FALSCHE_ROLLE, les six de abrechnungFehler, ZEITBEFUND_OHNE_IDENTITAET, la garde du mois clos du 5.2 puis ABRECHNUNG_NACH_ABSCHLUSS. Trace : aktion "zeitbefund_abgerechnet", details {kategorie,label,version,abweichungMinuten,abweichungCent,vorschlagFehlt,beleg}. Cloche : trois envois, id "zeitbefund-abrechnung:<id>:<an>" (le destinataire DANS l identifiant, sinon sende en ecrase deux sur trois).
zeitbefundRepository.abrechnungZuruecknehmen({id,abrechnungId,akteur,rolle,grund}) : motif obligatoire (RUECKNAHME_OHNE_GRUND), meme profil, meme serrure du mois, marque zurueckgenommen sans effacer, aktion "zeitbefund_abrechnung_zurueck".
zeitbefundRepository.korrekturAlsGelesen({id,korrekturId,rolle,akteur,kommentar}) : etendue. gesehen garde la derniere marque (les lecteurs d hier sont intacts) et gesehenVon[rolle] les accumule ; details du journal portent {art,rolle,kommentar,offen}.
Codes d action dans AKTION_LABEL (k1676) et leurs cinq langues : zeitbefund_abgerechnet, zeitbefund_abrechnung_zurueck. Pas de code nach_abschluss, parce qu un mois clos REFUSE.

REGLE DE FILE, src/lib/entscheidungen.js : lohn_abrechnung_ungesehen, quellen ["lohnAbrechnungUngesehen"], schwere orange, impakt geld, schicht befund, ziel "durchfuehrung", besitzer chefin. Le ziel est durchfuehrung parce que c est la SEULE vue de la paie que les trois profils atteignent (DISPO_ALLOW : lohn et lohnmonat manquent au Teamleiter, que la clause 222 nomme pourtant).

COMPOSANTS ET PROPS.
Zeiterfassung recoit une prop de plus : saetzeCent = null, une table {maId: centProStunde}. null vaut "pas donne" et l ecart s ecrit alors en minutes seules.
AbrechnungZelle (interne au fichier) : props z, laeuft, darfAbrechnen, refusAbrechnen, darfSehen, refusSehen, eigeneRolle, onAbrechnen(z,{minuten,kategorie,text,beleg}), onAbrechnungZurueck(z), onGesehen(z). Les saisies passent par GeduldigesFeld (clause 249) ; tout controle desactive porte son title.

ANCRES DE L ECRAN (data-anker) : ze-kopf-abrechnung ; ze-abr ; ze-abr-ungemessen ; ze-abr-vorschlag ; ze-abr-ohne-vorschlag ; ze-abr-wert ; ze-abr-minuten ; ze-abr-offen ; ze-abr-abweichung ; ze-abr-euro ; ze-abr-ohne-basis ; ze-abr-grund ; ze-abr-beleg ; ze-abr-blick ; ze-abr-blick-chefin ; ze-abr-blick-teamleiter ; ze-abr-blick-master ; ze-abr-gesehen ; ze-abr-form ; ze-abr-eingabe-minuten ; ze-abr-eingabe-kategorie ; ze-abr-eingabe-text ; ze-abr-speichern ; ze-abr-abbrechen ; ze-abr-oeffnen ; ze-abr-zurueck.

RECETTE (registre F7), profil Lohnbuchhaltung, ecran Zeiterfassung sous Durchfuehrung ou Lohn.
1. Ouvrir ze-abr sur une ligne ayant un plan, cliquer ze-abr-oeffnen : le formulaire s ouvre, ze-abr-speichern est desactive et son title dit la categorie manquante.
2. Saisir 480 dans ze-abr-eingabe-minuten et quitter le champ : aucun refus pendant la frappe (clause 249) ; choisir "Schicht vor Ort verlängert oder verkürzt" ; le title dit maintenant que le texte manque ; ecrire le fait du terrain, ze-abr-speichern s active.
3. Enregistrer : ze-abr-vorschlag continue d afficher la proposition et sa source, ze-abr-minuten affiche 8 h 00, ze-abr-abweichung affiche +1 h 00 et ze-abr-euro le montant (ou "unbekannt" si saetzeCent n est pas passe), ze-abr-grund porte la categorie, le texte, l auteur, l heure et la version.
4. ze-abr-blick-chefin, -teamleiter et -master sont gris ; se connecter en GF et cliquer ze-abr-gesehen : la pastille de la GF passe au vert, les deux autres restent grises, ze-abr-gesehen devient desactive et son title dit pourquoi.
5. En profil Teamleiter, ze-abr-oeffnen est desactive et son title nomme les trois profils qui decomptent.
6. Cliquer ze-abr-zurueck sans motif : la boite refuse ; avec motif, ze-abr-offen reaffiche "noch nicht abgerechnet" et le Verlauf porte les deux lignes.
7. Clore le mois puis rouvrir l ecran : ze-abr-oeffnen refuse et nomme la cloture.

STRUCTURES DE src/legacy/App.jsx A CHANGER, LIGNE PAR LIGNE (rien n y a ete touche).
(a) Construire UNE FOIS la carte complete, la ou les Zeitbefunde sont deja lus, avec les CINQ magasins et surtout le sidecar : const befund = befundKarte({anwesen, ist, durchfuehrung, antraege, conf, zusatz}) ou zusatz vient de zeitbefundRepository.list() (cle state:zeitbefunde). Sans zusatz, karteOder(befund,{ist}) ne lit pas le sidecar et le decompte n arrive nulle part. Importer befundKarte depuis ../modules/zeitbefund/leser.js a cote de la ligne 121.
(b) Ligne 7855 (bandeau de semaine) : remplacer ist&&ist[x.id] par befund.istFuer(x).
(c) Ligne 8796 (agg du Lohn automatique) : remplacer ist&&ist[e.id] par befund.istFuer(e).
(d) Ligne 11784 (fiche de paie d une personne, trs) : meme remplacement.
(e) Ligne 11981 (carte du mois par Mitarbeiter, list.forEach) : meme remplacement.
(f) Ligne 12181 (maWochen, le Verlauf par semaine) : meme remplacement.
(g) Lignes 12470, 12482, 12483 et 12486 (LohnMonatView, detail et totaux) : meme remplacement, quatre occurrences sur la meme ligne 12483 comprises.
(h) Lignes 4081, 4163, 12497 et 15652 (les quatre montages de Zeiterfassung) : ajouter saetzeCent={...} construit depuis les Stammdaten avec rateFor ou satzHerkunft (taux en CENTIMES). Sans cette prop l ecran reste juste, il ecrit "unbekannt" pour les euros.
(i) Passer befund aux agregateurs des modules, qui l acceptent deja : src/modules/lohn/components/LohnBereich.jsx lignes 359 et 433, BueroTab.jsx ligne 337, LohnabzuegeTab.jsx ligne 305 (berechneLohnMonat) et NachweisTab.jsx lignes 202 et 210 (nachweisMonat) : ajouter befund a l objet passe. src/modules/dokumentation/repository.js ligne 665 de meme.
(j) Alimenter la file unique : la ou le monde de D1 sera construit pour Entscheidungsfeld, poser welt.lohnAbrechnungUngesehen = entscheidungsQuelleAbrechnung(zeitbefunde). Une cle absente vaut "nicht gemessen", jamais zero.

## Ce qui reste ouvert

1. RIEN N EST CABLE DANS App.jsx. Le decompte s ecrit, se trace, sonne et s affiche dans la Zeiterfassung, mais les vues legacy Lohn, Lohn-Monat, Nachweis et les exports lisent encore state:ist a la main (ist && ist[e.id], sept endroits nommes plus haut) : tant que ces lignes ne passent pas par befundKarte avec le sidecar, la paie legacy montre la PROPOSITION, pas le decompte. C est la premiere chose a faire, et c est celle qui change un euro.
2. Le taux horaire n arrive pas encore a l ecran. saetzeCent n est passe par aucun des quatre montages ; l ecart s affiche donc en minutes, et les euros disent "unbekannt". Ce n est pas un faux, c est un manque, et il se lit comme tel.
3. La file unique n a pas de monde. Entscheidungsfeld n est monte nulle part dans App.jsx : la regle lohn_abrechnung_ungesehen existe et sa source pure est ecrite, mais personne ne l appelle encore. Tant que welt.lohnAbrechnungUngesehen n est pas pose, la file dit "nicht gemessen" pour cette regle, ce qui est vrai.
4. La cloture du mois ne liste pas encore les ecarts non vus a l ecran. ungeseheneAbrechnungen est ecrite et prouvee ; le panneau de cloture de Z2 (abschlussHindernis, abschlussSperrGrund dans zeiterfassung.js) ne l interroge pas. A brancher soit la, soit dans src/modules/abschluss, avec une decision a prendre : le concept dit que le regard NE BLOQUE PAS, donc la liste doit s afficher sans empecher la cloture.
5. La piece justificative est acceptee par la porte (champ beleg, facultatif, trace dans le Verlauf) mais l ecran n a pas de selecteur pour l attacher. Il faudra decider si elle passe par le depot de documents existant (src/lib/dokument/ablage.js) plutot que par un second chemin.
6. La Statistik montre les heures corrigees "comme telles" par istEinsatz, qui rend abrechnung:true, et par z.doppel dans la grille ; aucun ecran de Statistik ne lit encore ce drapeau. A nommer a l integrateur de E1 (ecran Wirtschaft), qui touche le meme sujet.
7. Le verrou du mois clos de abrechnungSetzen est plus strict que le 5.2 (il refuse meme la GF avec motif). C est ce que dit le concept, mot pour mot ; si le propriétaire veut une porte de rattrapage apres cloture, elle devra etre un Nachtrag nomme, pas un assouplissement de celle-ci.
8. Un commentaire CSS casse par la fusion de Z4 (le bloc ANKER-Z5-BUEROKALENDER avait perdu son ouverture) a ete repare ici ; la meme fusion ailleurs peut porter le meme defaut. Le banc de cascade hors ligne le voit, les autres non.

## Résumé

E4 est livree. Le Lohn-Manager peut reajuster les heures de tout le monde, dans les deux sens, et chaque ecart s explique.

Le Zeitbefund porte maintenant deux valeurs cote a cote. La proposition du systeme, qui ne bouge jamais, et le decompte du Lohn-Manager, qui commande la paie. Le decompte s ecrit par deux portes neuves avec une categorie parmi les quatre motifs du terrain, un texte libre obligatoire, une piece facultative, l ecart en minutes et en euros, la version, l auteur et l heure. Sans categorie ou sans texte, la porte refuse et dit lequel des deux manque. Trois profils seulement decomptent, la Lohnbuchhaltung, la Geschaftsfuhrung et l Administrator, alors que six saisissent des heures : la garde se resserre, elle ne s elargit pas. Un mois clos refuse, et plus fort que la regle d hier, parce qu un decompte commande la paie quand une note ne fait que commenter.

Le regard des trois est devenu trois regards. La marque gesehen ne s ecrase plus, chacun pose la sienne avec un commentaire facultatif, et la cloture sait dire lequel manque. Une cloche part vers chacun, une regle de plus dans la file unique montre aux trois ce qu ils n ont pas vu, et ce regard ne bloque jamais la paie : elle vaut deja le decompte avant que quiconque ait regarde.

Trois choix portent le reste. Aucune seconde couche : le decompte s ajoute a la liste des corrections que la clause 226 avait ouverte. Un seul point de branchement : istFuer et istEinsatz, donc Lohn, Lohn-Monat, Nachweis, la feuille LNW et les exports le recoivent par construction, sans connaitre l update 16. Et aucune valeur inventee : zero minute est une decision qui passe, un taux inconnu laisse les euros a unbekannt, une journee que le systeme ignorait donne un ecart entier qui le dit.

Quatre-vingt-neuf cas de banc sur deux etages, tous verts ; 293 cas du module Zeitbefund, 2204 de src/lib, les bancs du Verlauf, du design, de la charte et des langues ; Gate Sweep a 501 portes et zero rouge ; lint a zero ; build passe. Rien n a ete pousse, et src/legacy/App.jsx n a pas ete touche : les sept endroits ou la paie legacy lit encore les heures a la main sont nommes ligne par ligne, et c est la que l integrateur doit reprendre.
