# RAPPORT L2 — Le LN digital (Wortlaut 263)

Agent Opus 5, branche `worktree-wf_d87d08a6-cf5-1 (arbre C:\Users\wilfr\josan-app\.claude\worktrees\wf_d87d08a6-cf5-1). Repartie en avance rapide sur worktree-wf_44923df2-0af-1 (bfa7097a), qui portait déjà la fusion de v2-socle d88dba59. Aucun `git push`.`, commit `18d4b99dbef5f1dd773bea1b466aea7c22ce0b01` (livré le 30.09.2026 vers 21h20, workflow wf_d87d08a6-cf5, après deux reprises pour pannes réseau). Rapport de l agent, mot pour mot, pour l intégrateur.

## Fichiers

- src/modules/dateien/components/DokumentAnsicht.jsx
- src/modules/phasec/PhaseCSchirme.jsx
- src/i18n.auto.js
- scripts/v10/register-schirme-p5.mjs
- src/diagnose/schirme-nach-abbildung.json
- src/lib/__tests__/wortlaut-263-der-ln-wird-digital.test.js
- src/__tests__/audit-schirm-rendu.test.js
- docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md
- src/lib/dokument/korrektur.js
- src/lib/dokument/objekt.js
- src/lib/dokument/ablage.js
- src/lib/dokument/pdf.js
- src/lib/dokument/teilen.js
- src/lib/dokument/unterschrift.js
- src/lib/lnwVordruck.js
- src/lib/roles.js
- src/modules/verlauf/aktionen.js
- src/modules/ln/components/LnwBearbeiten.jsx
- src/styles.js

## Bancs

CE QUE J AI JOUÉ, CIBLÉ, DOSSIER PAR DOSSIER ET GARDE PAR GARDE. La suite complète n a jamais été lancée (RAM courte). 1 908 mesures vertes, aucun rouge à l arrivée.

1) src/lib/__tests__/wortlaut-263-der-ln-wird-digital.test.js : 37 vertes (25 à la reprise, 12 neuves de ma main). Les douze neuves : cinq pour l envoi (③), quatre pour le geste explicite du receveur (⑥), deux pour « le papier reste » (⑤), une pour `istLnwVorlage` / `LNW_VORLAGEN` / `LNW_VORLAGE_ID`. Chaque bloc cite « Wortlaut 263 » dans son titre.
2) src/lib/__tests__/wortlaut-260-zonen-lnw-und-kontrolle.test.js : 17 vertes.
3) src/lib/dokument/__tests__/ (f4-das-dokument-objekt, f4-das-pdf-wird-gemessen-und-zurueckgelesen) avec f1-jede-zone-unterschreibt-ihre-person, 260 et 263 : cinq fichiers, 106 vertes.
4) src/modules/phasec/__tests__/ (dossier entier, neuf fichiers, dont p2.phasec-anker et p2.phasec-rendu et c5-die-kette-der-integration) : 155 vertes.
5) src/modules/dateien/__tests__/ (dossier entier, 32 fichiers) : 395 vertes.
6) src/modules/ln/__tests__/ (dossier entier, 50 fichiers) : 765 vertes.
7) src/__tests__/audit-schirm-rendu.test.js : 132 vertes. IL ÉTAIT ROUGE À LA REPRISE, et il avait raison (voir ci-dessous).
8) src/__tests__/i18n.coverage, i18n.doublons, i18n.logik : 22 vertes. Les quatre mots neufs du retour au manager sont posés dans les cinq blocs (fr, en, tr, pl, ro) ; les refus nommés de la clause y étaient déjà, dans les cinq langues aussi.
9) src/__tests__/schirme-nach-abbildung.test.js : 16 vertes, après régénération du registre par `node scripts/v10/register-schirme-p5.mjs` (21 écrans, 408 ancres, 99 recettes).
10) charte4b.sweep-29-09, design.kein-backtick-in-styles, p0.design-premium, p1.schirme-premium, p2.phasec-premium, p3.coque : 312 vertes.
11) src/__tests__/v10.loi.test.js : 5 vertes, après régénération de la couverture du Wortlaut.
12) eslint sur les huit fichiers de la mission : zéro. Un vrai rouge a été payé au passage, l import `V` du banc 263 ne servait à rien depuis la coupure réseau ; il porte maintenant sa mesure au lieu de disparaître.

GATE SWEEP, SUR LES DEUX PORTES NEUVES.
`node scripts/v10/gardes/gate-sweep.mjs --tor korrigieren` ne trouve pas `dokumentAblage.korrigieren` : il tombe sur `sonstigeAntraegeRepository.checkinKorrigieren`, qui n a rien à voir. `--tor anManagerZurueck` répond « Keine solche Tür ». Les deux portes sont donc HORS du corpus du balayage, exactement comme `versenden`, `geteilt`, `nachfuehren` et `unterschreiben` avant elles : le balayage n énumère que les objets nommés `…Repository`, et `dokumentAblage` n en est pas un. Le balayage entier reste à 531 portes, 3 247 verts, 0 rouge ; `--rot` ne rend pas une ligne.

LE ROUGE QUE J AI TROUVÉ ET PAYÉ (n° 7). Depuis la pose de `src/modules/ln/components/LnwBearbeiten.jsx` par la fenêtre coupée, `audit-schirm-rendu` rougissait. Ce banc rend CHAQUE écran sans lui passer de props et exige que ceux qui ne peignent rien soient nommés un par un, avec leur raison ; c est la seule façon qu a un rendu hors ligne de voir un écran s éteindre. L écran de correction rend `null` sans document ni gabarit, exactement comme l aperçu qui le monte. Il entre dans la liste AVEC sa condition exacte, pourquoi une grille de champs vides tromperait, et où il est vraiment mesuré. La garde ne faiblit pas : elle compte dix-huit écrans au lieu de dix-sept, et le libellé de l échec le dit.

CE QUE CES BANCS NE PROUVENT PAS. Un banc n est pas un navigateur. `renderToStaticMarkup` ne clique sur rien et ne pose aucun pixel : que la frappe entre dans le champ, que le lot parte au clic, que la cloche arrive chez la Sakra et que le PDF s ouvre, cela se voit à l écran, par une recette. Les trois recettes de `lnw-bearbeiten` et les trois phrases neuves de `dokument-ansicht` sont écrites pour ça, et elles attendent un joueur. La cloche est doublée dans les bancs de chaîne (ses envois sont relus un par un) ; le magasin des documents, lui, est le vrai storage.js en mémoire, et le moteur PDF est le vrai jsPDF relu par pdf.js.

## API

A) LES PORTES (src/lib/dokument/ablage.js).
1) `dokumentAblage.korrigieren(id, gabarit, { aenderungen = [], von = null, grund = "" })` rend `{ refus }` ou `{ dokument, geaendert: n }`. Garde : domaine « dateien » (celui du Postfach où le document vit ; les profils lnb, teamleiter, verwaltung, einsatzleiter, chefin, master l ont en standard). Un LOT, jugé ENTIER avant la première écriture, appliqué en mémoire, rangé une fois. Refus nommés : keine_berechtigung, unbekanntes_dokument, kein_leistungsnachweis, eingefroren, inhalt_unterschrieben, unbekannte_tabelle, unbekannte_zeile, leerzeile_bleibt_leer, unbekanntes_feld, unbekannte_spalte, spalte_nicht_korrigierbar, keine_aenderung, unbekannte_aenderung. Trace Verlauf : `ausgangsdokument_korrigiert`.
2) `dokumentAblage.anManagerZurueck(id, gabarit, { von = null })` rend `{ refus }` ou `{ dokument, dateiId, gemeldet, datei, plan }`. Elle tire le PDF SIGNÉ, le range au magasin d octets, sonne chez chaque profil dont le MENU porte la vue « ln » (master, chefin, teamleiter, lnb, lus à la matrice par `profileMitAnsicht`, jamais recopiés), puis écrit. Aucun domaine de la matrice, et c est voulu : celui qui rend le document est celui qui l a reçu, la Sakra, un Mitarbeiter, qui ne porte aucun domaine de la Disposition ; le droit suit le FAIT, et le fait est vérifié, sans une signature la porte refuse. Refus : unbekanntes_dokument, kein_leistungsnachweis, ohne_unterschrift_kein_rueckweg, keine_manager_empfaenger. Trace : `ausgangsdokument_zurueck_an_manager`.
3) `dokumentAblage.unterschreiben(...)` rend en plus `rueckmeldung: { dateiId, gemeldet, an } | { refus }` dès que la dernière zone SIGNABLE est signée sur un Leistungsnachweis. Un retour qui échoue n efface pas la signature : elle est un fait, elle se range quoi qu il arrive, et le refus voyage à côté.

B) LES FONCTIONS PURES.
`src/lib/dokument/objekt.js` : `zelleSetzen(dok, tabelle, zeile, feld, wert, schicht, herkunft)` et `dokumentZelle(dok, tabelle, zeile, feld)`. Trois gestes qui ne disent pas la même chose : une valeur (la case porte ce que le manager a écrit, avec sa couche « befund » et son origine « ln-manager », rangées sur la ligne sous `quellen` parce que le moteur PDF lit la case TELLE QUELLE) ; `null` (la case retourne à l inconnu, sa provenance disparaît avec elle) ; la chaîne VIDE (le manager déclare qu il n y a rien à écrire là, la case entre dans `frei` et s imprime blanche, pas « zu ergänzen »). Douze refus neufs dans `DOKUMENT_REFUS`.
`src/lib/dokument/korrektur.js` (nouveau, pur) : `korrekturPruefen`, `darfSpalteAendern`, `darfZelleAendern`, `darfFeldAendern`, `korrekturFelder`, `korrekturPlan`, `korrekturPruefenAlle`, `korrekturHerkunft`, `KORREKTUR_ART`, `KORREKTUR_SCHICHT`, `LN_MANAGER_HERKUNFT`, `KORREKTUR_SCHICHT_GUELTIG`. La porte ET l écran lisent CE fichier, jamais leur propre copie de la règle.
`src/lib/lnwVordruck.js` : `LNW_VORLAGE_ID(typ)`, `LNW_VORLAGEN`, `istLnwVorlage(v)` ; la zone `auftraggeber` porte « Nr. 12 » dans son libellé sur les trois types ; la case InfraGO porte `blockschrift: { vonZone: "sakra", firma: "Josan GmbH" }`.
`src/lib/dokument/pdf.js` : une entrée de `unterschriften` accepte `blockschrift: { vonZone, firma }` ; le plan la mesure (débordement compris) et le moteur l écrit APRÈS la signature de la zone nommée, jamais avant, avec le nom TEL QUE la signature le porte, sans retoucher la casse.
`src/lib/dokument/teilen.js` : `managerMeldungen(dokument, gabarit, drolen, { dateiId, von, unterzeichner })`, une cloche par profil, adresse `dispo:<drole>`, cible `{ view: "ln" }`, id déterministe par document ET par profil (un second retour remplace au lieu d empiler).
`src/lib/roles.js` : `profileMitAnsicht(ansicht)`, le sens inverse de `ansichtenVon`.
`src/lib/dokument/unterschrift.js` : `unterschriftenStand` rend en plus `imApp` et `offenImApp` ; `vollstaendig` compte désormais les zones QU ON PEUT SIGNER DANS L APP. La règle ne faiblit pas, elle se dit juste : deux des quatre entrées du bloc LNW ne sont pas des zones de signature du tout (les cases « Firma und Name … in Blockschrift »), et le document ne pouvait donc JAMAIS devenir complet par la route de l app.
`src/modules/verlauf/aktionen.js` : deux libellés neufs (`AKTION_LABEL`), K-1676.

C) LES COMPOSANTS.
`src/modules/ln/components/LnwBearbeiten.jsx` (nouveau). Props : `{ dokument, gabarit, akteur = "", onKorrigieren(id, aenderungen, { von }), onFertig, toast }`. Il compose un LOT et n écrit rien ; il ne devine aucune règle ; il ne préremplit jamais un champ avec « zu ergänzen » ; il ne fabrique pas un blanc en silence. Douze ancres : lnw-bearbeiten, .gesperrt, .refus, .feld, .feld-zuruecksetzen, .tabelle-oeffnen, .zeile, .zelle, .zelle-zuruecksetzen, .speichern, .verwerfen, .schliessen.
`src/modules/dateien/components/DokumentAnsicht.jsx`. Deux props neuves : `onKorrigieren(id, aenderungen, { von })` et, de ma main, `onZurueckAnManager(id, { von })`. Deux ancres neuves : `dokument.bearbeiten` (porte de l écran de correction) et `dokument.zurueck-an-manager`. Sans le fil de l hôte, aucun bouton ; un geste sans porte serait un geste mort.
`src/modules/phasec/PhaseCSchirme.jsx`, branche DOKUMENT. Trois gestes : `ansehenGeste` (258), `korrigierenGeste` (263 ②) et, de ma main, `zurueckAnManagerGeste` (263 ⑥). Elle passe désormais les huit fils : onHerunterladen, onAnsehen, onDrucken, onTeilen, onAppSenden, empfaenger, darfSenden, onKorrigieren, onZurueckAnManager.

D) src/legacy/App.jsx : AUCUNE LIGNE À CHANGER, et voici pourquoi, ligne par ligne.
Ligne 206 : `import PhaseCTor from "../modules/phasec/PhaseCTor.jsx";` déjà là.
Lignes 4015 à 4021 : `<PhaseCTor data={data} drole={drole} akteur={akteurPerson(verlaufAkteur())||DROLE_LABEL[drole]||"Disposition"} unterzeichner={…} schreibRechte={…} …>` déjà là ; PhaseCTor.jsx ligne 34 fait `return <PhaseCSchirme {...props} ziel={ziel} />`, donc `drole`, `akteur` et `schreibRechte` arrivent entiers. Les deux gestes neufs se construisent DANS PhaseCSchirme à partir de `dokumentAblage` (déjà importé) et de `akteur` ; le droit est jugé par `darfSchreiben("dateien", drole, schreibRechte)` ligne 86, déjà calculé.
Ligne 210 : `import { dokumentAblage, DOKUMENTE_QK }` et ligne 3625 `dokBadgeQ` (le badge du Datencenter) ne sont pas touchés ; ils lisent la liste, et la liste a la même forme.
Pour l INTÉGRATEUR DE M1, en revanche, une ligne EST à poser, mais dans MaDokument.jsx (Sakra-Mappe), pas dans App.jsx : `onZurueckAnManager={(id, { von }) => dokumentAblage.anManagerZurueck(id, gabarit, { von })`. Le bouton apparaît alors seul, grisé avec son motif tant que rien n est signé.

## Ce qui reste ouvert

CE QUE JE N AI PAS FAIT, ET POURQUOI. CINQ DÉCISIONS POUR LE PROPRIÉTAIRE.

1) LE MOT D ÉTAT « KONFORM » MANQUE, ET JE NE L AI PAS INVENTÉ. le propriétaire dit : « une fois que tout est fait selon sa modification il envoie au sakra », et « le Ln conforme doit etre envoyer au sakra ou a kide droit via l app et via whassap ». Aujourd hui un Leistungsnachweis corrigé reste dans l état où il était (`entwurf`), et rien ne distingue « pas encore relu » de « relu, corrigé, prêt à partir ». Les trois états existants suffisent pour ENVOYER, mais pas pour DIRE. PROPOSITION, à poser seulement sur un mot de le propriétaire : un état `geprueft` entre `entwurf` et `gesendet`, posé par un geste du Leistungsnachweis-Manager (« Als konform freigeben »), qui ne gèle rien et se reprend. Je ne l ai pas ajouté seul, parce qu un état neuf traverse toute la grammaire des transitions, le Postfach, le Verlauf et les cinq langues.

2) LA CASE « FIRMA UND NAME DES AUFTRAGGEBERS IN BLOCKSCHRIFT » RESTE VIDE APRÈS LA SIGNATURE DU BAUÜBERWACHER. La clause ⑤ et la capture de le propriétaire ne parlent que de la case SAKRA, et c est celle-là que le moteur remplit. Mais sur l InfraGO il y a une seconde case du même genre, sous la signature du Bauüberwacher (le n° 12) : quand il signe DANS L APP, cette ligne de papier reste blanche, et un donneur d ordre peut renvoyer la feuille pour ça. Tout est là pour la remplir : la firme est le champ de tête `auftraggeber` du document, et le nom est celui que la Sakra a tapé sur son appareil (`kundenName`, rangé dans la signature). Ce serait UNE ligne dans `INFRAGO_UNTERSCHRIFTEN` : `blockschrift: { vonZone: "auftraggeber", firmaFeld: "auftraggeber" }`, plus la lecture du champ dans pdf.js. Je ne l ai pas posée parce que la clause ne le demande pas et que la maison ne fabrique pas un nom sur une feuille qui part chez le client. À trancher.

3) `dokumentAblage` N ENTRE PAS DANS LE GATE SWEEP. Le balayage n énumère que les objets nommés `…Repository` ; les seize portes de l Ablage (dont mes deux neuves) ne sont donc jamais balayées, et le code le dit déjà en toutes lettres depuis `versenden` et `geteilt`. Ce n est pas un trou que j ai creusé, c est un trou que j ai constaté. Les faire entrer voudrait dire renommer l objet ou étendre le corpus du balayeur, et rejouer les onze contrôles sur seize portes d un coup. Décision d architecture, pas de mission.

4) M1 DOIT CÂBLER LE FIL. La porte et le bouton existent ; la Sakra-Mappe (MaDokument.jsx, mission M1) doit passer `onZurueckAnManager`. Sans ce fil, le geste explicite n existe pas côté Mitarbeiter ; le retour AUTOMATIQUE de la dernière signature, lui, part déjà tout seul, sans rien câbler. J ai câblé le fil chez la Disposition (branche DOKUMENT), parce que dix profils sur quatorze ouvrent les documents par le Datencenter sans tenir la vue « ln » : l Einsatzleiter, la Verwaltung, le Projektmanager REÇOIVENT des Leistungsnachweise sans être le Leistungsnachweis-Manager, et « au Sakra ou à qui de droit » les nomme aussi.

5) LE N° 12 NE VIENT PAS DU FORMULAIRE, IL VIENT DES MANUELS, ET JE L AI VÉRIFIÉ AVANT DE TOUCHER UNE ZONE. Les vordrucks InfraGO, FWD et FSG ne numérotent pas leurs cases. Ce sont les manuels Cockpit qui posent les repères sur l image (`scripts/handbuch/leistungsnachweis.mjs`, appels `K(n)` et `erk(n, …)`), et c est de là que le 12 est lu. Relu ligne à ligne : `erk(12, "Unterschrift des Bauüberwachers", …)` existe deux fois, pour l InfraGO (« Sachlich richtig durch Auftraggeber ») et pour le FWD et le FSG (« Auftraggeber sachl. Richtig », avec OE, Datum, Name, Unterschrift). Les trois désignent la MÊME zone, celle que le gabarit nommait déjà `auftraggeber`. Une version antérieure des manuels, d avant la clause 240 qui a RETIRÉ le point 12 « Nummer, le bureau la vend » du FWD et du FSG et renuméroté la suite, ne fait plus foi. Aucun numéro n a été inventé, aucune zone déplacée.

AUTRE CHOSE, NON DEMANDÉE MAIS À SAVOIR. Rien n est déployé. La clause 265 dit que tout ce qui est vert part en staging et en production ; ce n est pas à un agent de le faire, et la mission ne le demande pas. La branche est propre, cinq commits au-dessus de bfa7097a, jamais poussée.

## Résumé

CE QUI ÉTAIT DÉJÀ FAIT À LA REPRISE, ET QUE JE N AI PAS REFAIT. La branche coupée par la panne réseau portait déjà : la couche pure du LN digital (`lib/dokument/korrektur.js`, `zelleSetzen` et `dokumentZelle` dans objekt.js, les douze refus nommés) ; les deux portes d écriture (`korrigieren`, `anManagerZurueck`) et le retour automatique à la dernière signature ; le n° 12 porté par la zone `auftraggeber` sur les trois types ; la case « Firma und Name des SAKRA in Blockschrift » écrite par le moteur PDF après la signature de la Sakra ; l écran de correction `LnwBearbeiten.jsx` et son montage dans DokumentAnsicht ; l aperçu qui cesse d annoncer un manque là où la feuille est blanche ; le câblage de `onAnsehen` (258) ; vingt-cinq mesures vertes. J ai vérifié cet état avant de continuer, bancs joués, et je suis reparti de là.

CE QUE J AI TERMINÉ.

① L ENVOI (263 ③) ÉTAIT ÉCRIT MAIS PAS PROUVÉ. Je n ai rien eu à poser : les trois sorties existaient, et la branche DOKUMENT les câblait déjà. Ce qui manquait, c était la preuve qu elles existent POUR LE LEISTUNGSNACHWEIS. Cinq mesures neuves : l hôte câble bien les huit fils (un geste sans fil est un geste mort) ; l écran d un LNW porte les quatre prises, dans l app, WhatsApp, télécharger, et l aperçu qui précède le téléchargement ; la Sakra du jour est dans la liste des destinataires avec le motif « sakra » qui la distingue de l équipe ; une obligation ouverte grise l envoi ET nomme le champ qui manque, tandis que le téléchargement reste offert, parce qu un manque n empêche pas de LIRE ; la porte envoie vraiment, contre le vrai storage.js, une cloche par personne, le PDF joint, la pièce rangée est celle qui est partie, l état passe à « gesendet ».

② LE GESTE EXPLICITE DU RECEVEUR (263 ⑥) N EXISTAIT PAS. La porte `anManagerZurueck` était posée et aucun écran ne l appelait : une règle juste que rien ne déclenchait. DokumentAnsicht gagne le fil `onZurueckAnManager` et le bouton « An den LN-Manager zurück », la branche DOKUMENT le câble. Il est grisé tant que rien n est signé, et il porte alors le refus de la porte MOT POUR MOT : « Ohne Unterschrift geht nichts an den Leistungsnachweis-Manager zurück. » Grisé plutôt qu absent, et pour une raison : tant que rien n est signé, ce motif ENSEIGNE la marche à suivre ; le cacher laisserait le receveur chercher un bouton qui n existe pas encore. Une zone signée l ouvre, et `darfSchreiben: false` ne le ferme pas, parce que la Sakra ne porte aucun domaine de la Disposition et que c est le fait qui fait le droit.

③ LE PAPIER RESTE (263, dernière phrase), ET UN BANC LE GARDE MAINTENANT. « tout les ln ne se feront pas signer digitalement mais c est une alternative qui doit etre possible..parcek tout les bauüberwacher n accepte ps la signature digital ». Deux mesures qui ne posent rien, elles gardent : pour les trois types, le bloc de signature garde ses cases de papier, la case Blockschrift en est une, et sans une signature rien n est complet ; à l écran, l impression et la pièce de retour sont là À CÔTÉ des deux gestes neufs. Les deux chemins coexistent, et le jour où l un des trois disparaîtrait, c est ici que cela se dirait.

④ LES CINQ LANGUES, S38, LE REGISTRE. Quatre mots neufs posés dans les cinq blocs (fr, en, tr, pl, ro) ; les refus nommés de la clause y étaient déjà. S38 est mesuré sur trois boutons : « Änderungen speichern » sans une modification, l envoi avec une obligation ouverte, le retour sans signature. Le registre des écrans s étend sans toucher le premier : `anker.js` est jugé par un rendu statique, et neuf prises posées depuis (l aperçu du vrai PDF, le pad de signature par zone, le retour du LN signé) dépendent de ce que l hôte câble et de ce que porte le document ; leur inventer un geste qui les dévoile serait un mensonge, alors elles entrent dans la SECONDE source, qui demande justement qu une ancre existe en clair dans le fichier de son écran. `lnw-bearbeiten` y entre comme écran à part entière, douze ancres, trois recettes, sa porte `dokument.bearbeiten`.

⑤ DEUX ROUGES TROUVÉS ET PAYÉS SANS DEMANDER. L audit du rendu hors ligne voyait l écran neuf s éteindre et le disait ; il entre dans la liste des vides PAR DESSEIN avec sa raison, et la garde compte dix-huit écrans au lieu de dix-sept. Le lint signalait un import mort dans le banc ; la question « est-ce un Leistungsnachweis ? » porte maintenant sa mesure au lieu de disparaître.

⑥ LA COUVERTURE DU WORTLAUT RECOMPTÉE. La clause 263 portait ZÉRO preuve ce matin, elle en porte dix-huit. Deux voisines montent par les mêmes fichiers : 258 de 8 à 10, 260 de 24 à 26. La dette de la Campagne Zéro tombe de cinq règles sans preuve à quatre (restent 241, 242, 261 et 265, dont deux sont des décisions d exploitation).

Src/legacy/App.jsx n a pas été touché, et n a besoin d aucune ligne : PhaseCTor transmet déjà tout ce qu il faut. La seule ligne à poser ailleurs est celle de M1, dans la Sakra-Mappe.
