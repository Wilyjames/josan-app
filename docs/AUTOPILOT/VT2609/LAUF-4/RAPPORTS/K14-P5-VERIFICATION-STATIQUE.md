# Porte 3 de F, vérification statique des ouvertures P5

Ordre de le propriétaire relayé par la coordination : pré-vérifier EN STATIQUE les ouvertures « proposées non prouvées » de M3 (P5-A-OUVRIR.json, porte_3), sans navigateur, par le résolveur de cascade et le grep par contenu. M3 joue en vif en parallèle, la convergence se fait via la coordination.

## Le périmètre réel

Le fichier porte 42 écrans P5 (sans adresse propre) : un déjà prouvé à l'écran (josan-tiroir), un exclu (telefon-hochformat-474, une contrainte de largeur, pas un écran), et 40 proposées non prouvées. Cinq de ces 40 ont déjà reçu leur ouverture par la méthode du composant, avant ce tour (lnw-vorbereitung, nav-lupe, datencenter-zu-klaeren, nk-register, pflichten-deckung) : je ne les reprends pas. Ma part réelle est donc 35, pas 33 ; l'écart tient peut-être à une version plus récente du fichier que je n'ai pas encore, à vérifier avec la coordination plutôt qu'à forcer mon compte sur le sien.

Méthode appliquée à chacune des 35 : l'ancre existe-t-elle au mot dans le fichier cité, quel composant la porte réellement, sous quelle condition ce composant se monte-t-il (grep de ses appelants, remontée jusqu'à la vue App.jsx), et cette condition correspond-elle à l'hôte proposé.

## Liste 1, confirmées statiquement, onze entrées que M3 n'a plus qu'à jouer

schicht-detail (plan.schicht-detail) est à App.jsx:11886, dans PlanEdit, montée à view==="plan" : correspond. wochenplan-zelle-zusatz (wochenplan.zelle.zusatz), App.jsx:10083, même PlanEdit, même vue : correspond. stammdaten-kombinationen est à App.jsx:18776, dans Stammdaten, view==="stamm" : correspond. kraftstoff-verbrauch-woche (kraftstoff.verbrauch-woche-wahl) vit dans VerbrauchWoche.jsx, rendu par KraftstoffLeitstand sous KraftstoffFuelView, montée à view==="fuel" : correspond.

nav-favoriten (menue-favoriten) est à App.jsx:5246, dans Dispo, visible dès que merk.favoriten.length>0, sans condition de vue : exact pour « plan » comme pour toute vue, avec un bémol à noter, ce n'est pas un clic qui l'ouvre mais une condition de données déjà vraie, l'écran la montre sans qu'il faille rien cliquer pour la révéler.

bericht-leser vit dans BerichtLeser.jsx, rendu par GfCockpit, montée à ["gfcockpit","berichte","entscheidungen"].includes(view). « berichte » en fait partie : correspond, un hôte valide parmi trois, pas le seul. unterkunft-entscheidung est rendu dans UnterkunftBereich, montée à view==="unterkunft" : correspond. unterkunft-haeuser (unterkunft.seg-haeuser) est un bouton d'onglet dans UnterkunftBereich lui même, même vue : correspond.

datencenter-nachweis-paket vit dans DatencenterNachweisPaket.jsx, rendu dans DatencenterView, montée à view==="datencenter" : correspond. datencenter-fiche (datencenter.fiche.oeffnen) est dans le même fichier DatencenterView.jsx, même vue : correspond. assistent-befehl vit dans AuftragKarte.jsx, rendu par AssistentFrage, montée entre autres à view==="assistent" : correspond.

## Liste 2, fausses, avec le vrai producteur, vingt deux entrées

Une famille domine : cinq hypothèses pointent en réalité vers le même endroit, l'onglet Heute de l'app Mitarbeiter (App.jsx, fonction MA, tab==="heute"), jamais vers l'hôte Dispo proposé.

dokument-ansicht (hôte proposé « dokumente ») a bien son ancre (DokumentAnsicht.jsx:905), mais ce composant est importé par src/components/MaDokument.jsx, montée seulement à tab==="heute" dans MA (App.jsx:19679) : le vrai producteur est l'onglet Heute du Mitarbeiter, pas la vue Dispo « dokumente ». ma-dokument (même hôte proposé) est MaDokument lui même, même tab, même famille.

baustellen-checkliste, wochenplan-material, sakra-mappe et audit-mappe (hôtes proposés durchfuehrung, plan, auditmappe et auditmappe, ancre dans SakraMappe.jsx) partagent le même sort : SakraMappe n'est montée qu'à App.jsx:19643, encore tab==="heute" dans MA. Les quatre pointent vers le même composant, sakra-mappe et audit-mappe citant même la même ancre au mot : un seul vrai producteur pour quatre hypothèses. ln-unterwegs (hôte proposé « auditmappe ») appartient à la même famille, UnterwegsLeiste étant rendue dans SakraMappe (SakraMappe.jsx:139).

nachweis-panel (hôte proposé « lohnauto ») a sa MaAbweichungMelden montée seulement à App.jsx:19670, tab==="heute" dans MA. assistent-heute (hôte proposé « assistent ») cite le wrapper heute.abweichung.tor, qui est ce même emplacement App.jsx:19670 : deux hypothèses pour le même endroit, ni l'une ni l'autre « assistent ».

Une seconde famille tient l'onglet Kraftstoff de la Mitarbeiter-App : kraftstoff-meine-woche et kraftstoff-anfrage-motiv (hôte proposé « fuel » pour les deux) rendent VerbrauchMeineWoche et KraftstoffAnfrage depuis KraftstoffBereich, montée App.jsx:21129 dans MaAntraege, donc dans l'app Mitarbeiter, sous bereich==="kraftstoff", jamais sous view==="fuel" qui est la vue Dispo (KraftstoffLeitstand, confirmée en liste 1 pour une autre pièce du même module).

Une troisième famille tient la vue Dispo « abwesenheiten » : unterkunft-uebersicht et qm-uebersicht (hôtes proposés unterkunft et qmcockpit, même ancre abw-volet-uebersicht pour les deux) ne trouvent ce bouton d'onglet que dans Dispo, sous view==="abwesenheiten" (App.jsx:5804). Les deux hypothèses visent la même ancre, qui n'appartient à aucune des deux vues proposées.

Et les cas isolés. buero-kalender (hôte proposé « cockpit ») a sa BueroTab montée seulement dans LohnBereich, sous seg==="buero", et LohnBereich est monté à view==="lohnauto" (App.jsx:5856), jamais « cockpit ». kontrolle-vorbereiten (hôte proposé « durchfuehrung ») déclenche phaseCOeffnen depuis AkteAnsicht.jsx, elle même atteinte seulement depuis BaustellenPostfach, SchichtDetail (dans PlanEdit, view==="plan"), LnManagementView ou un lien direct dans Dispo, jamais depuis view==="durchfuehrung" (vérifié : aucun appel à phaseCOeffnen ni à PHASEC_SCHIRME dans DurchfuehrungBoard.jsx). import-vorschau (hôte proposé « datencenter ») s'ouvre par setDispoVorschau, dont le seul bouton stable est « Excel importieren » dans Stammdaten (App.jsx:18601, view==="stamm"), jamais « datencenter ».

erfahrung-karte (hôte proposé « stamm ») cite l'ancre wochenplan.karte, qui est la carte du Wochenplan lui même (WochenboardGrid, App.jsx:6644), sans aucun rapport avec une fonctionnalité expérience, une correspondance de nom et rien de plus. ma-abweichung (hôte proposé « ma/plan ») cite abweichungen.tor (App.jsx:5976), qui ouvre NkRegister sous view==="abweichungen" dans Dispo, déjà le vrai producteur de nk-register, l'une des cinq déjà résolues ; « ma/plan » n'a aucun rapport. bilanz-listen (hôte proposé « bilanz ») voit Checkliste s'ouvrir par phaseCOeffnen(CHECKLISTE), appelé depuis BaustellenPostfach, SchichtDetail ou AkteAnsicht, jamais depuis une vue bilanz (aucun appel trouvé dans le module bilanz).

lnw-bearbeiten (hôte proposé « lohnauto ») voit LnwBearbeiten rendue dans DokumentAnsicht.jsx du module dateien, atteinte via phaseCOeffnen(DOKUMENT) depuis le module ln (LnManagementView, view==="ln") ou la Mitarbeiter-App, jamais depuis view==="lohnauto". ln-postfach (même hôte proposé) voit LnPostfach rendue par LnManagementView (view==="ln") ou par BaustellenPostfach, jamais par LohnBereich. datencenter-blicke-suche (hôte proposé « datencenter ») cite schale-suche, la fenêtre de recherche globale (GlobalSearch, App.jsx:5567, ouverte par sucheOpen, sans condition de vue) : un clic sur l'icône de recherche l'ouvre depuis n'importe quel écran, « datencenter » n'y ajoute rien de spécifique à blicke ou situationen.

## Liste 3, indécidables sans écran, deux entrées

nav-tasten (hôte proposé « plan ») a son modal qui existe et s'ouvre bien sans condition de vue (Tastenblatt, App.jsx:5566), mais son seul déclencheur trouvé est un raccourci clavier (r.aktion==="blatt", App.jsx:4991), jamais un clic sur une ancre. La méthode de M3 clique une ancre ; je ne peux pas dire statiquement si un clic ailleurs l'ouvre aussi.

datencenter-dossiers (hôte proposé « datencenter ») a son tiroir (dossiers.tor) bien indépendant de la vue une fois ouvert, mais je n'ai trouvé aucun bouton visible qui l'ouvre depuis zéro dans le code que j'ai lu, seulement des boutons internes au tiroir déjà ouvert et un chemin d'adresse qui n'est pas un clic d'écran. Il est possible que le vrai déclencheur vive dans un fichier que je n'ai pas encore trouvé ; à confirmer à l'écran plutôt qu'à deviner.

## Pour la convergence

Mon compte : onze confirmées, vingt deux fausses (dont deux familles qui regroupent dix hypothèses en trois producteurs réels), deux indécidables, total trente cinq. Si la coordination tient trente trois, la différence porte probablement sur une mise à jour du fichier que je n'ai pas : à recouper plutôt qu'à corriger moi même, le fichier étant sous régénération partagée.
