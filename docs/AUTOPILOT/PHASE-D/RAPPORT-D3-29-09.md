# Rapport D3 — worktree-wf_ed2436b2-185-15 — commit cb884c6481e260102ebdfa157cc6f7a4ea3737f4

Extrait du journal du workflow wf_ed2436b2-185 (29.09.2026) : le rapport structuré rendu par l agent, tel quel. Il NOMME les structures JSX de src/legacy/App.jsx à changer, les ancres et les recettes de chaque écran : c est la feuille de route de l intégrateur.

## Fichiers
- src/modules/koordination/components/BerichtLeser.jsx (NEUF)
- src/modules/koordination/logic.js
- src/modules/koordination/repository.js
- src/modules/koordination/hooks.js
- src/modules/koordination/index.js
- src/modules/koordination/components/GfCockpit.jsx
- src/modules/koordination/components/TeamleiterBereich.jsx
- src/modules/todo/components/TodoEcke.jsx
- src/modules/verlauf/aktionen.js
- src/styles.js
- src/i18n.auto.js
- src/diagnose/gate-sweep.json (regenere par le banc)
- src/modules/koordination/__tests__/d3-ein-einziger-bericht-leser.test.js (NEUF)
- src/modules/koordination/__tests__/d3-bericht-leser-kette.test.jsx (NEUF)
- src/modules/koordination/__tests__/agenten-gf-berichte-lesen.test.js (reecrit)
- src/modules/koordination/__tests__/agenten-jede-abteilung-meldet.test.js (reecrit)
- src/modules/koordination/__tests__/agenten-format-alle-aufgaben.test.jsx (une attente mise a jour)
- src/modules/koordination/__tests__/n337-das-woerterbuch-nahm-den-woertern-ihre-zeichen.test.js (plafond explique, valeur inchangee)

## Bancs
BANCS NEUFS (deux etages, monde invente, aucune donnee personnelle)
- src/modules/koordination/__tests__/d3-ein-einziger-bericht-leser.test.js — 40 cas, VRAIES portes sur le magasin de demo : les deux champs neufs et leur conservation a la correction de titre, le texte entier en paragraphes, lu != traite, les deux historiques et leur trou nomme (null != []), le refus de piece motive (type/taille/vide/nom) et la taille qu on ne juge pas, le complement date (droit, trace, cloche, double clic, refus), la marque de lecture (une ligne par PERSONNE, un accuse une seule fois, un regard ne defait pas le travail), la tache liee qui ne recopie pas le texte, « fermer ou corriger ne supprime pas ses preuves », la largeur du lecteur (bornee, survit a un localStorage qui jette).
- src/modules/koordination/__tests__/d3-bericht-leser-kette.test.jsx — 28 cas, VRAI composant rendu (renderToStaticMarkup) pour les DEUX roles, plus la cascade de la feuille CONSTRUITE resolue a 375 et 1280 px dans les deux themes : un seul lecteur monte dans les deux ecrans, aucune boite de confirmation restee lecteur, retour a la liste sans perdre les filtres, rapport long + deux pieces, ancres, lu/traite, piece nachgereicht, refus visible, aufgaben===null != [], aucun controle desactive sans son motif, poignee de largeur au clavier.

BANCS REECRITS AVEC L ECRAN, JAMAIS AFFAIBLIS
- agenten-gf-berichte-lesen.test.js : le 1er it() exigeait la forme litterale de frage({ titel, text: kopf(b), details: lesenText(b), okLabel }). Il exige desormais la DISPARITION des deux moities de cette boite, l import ET le montage de BerichtLeser avec ses gestes, l ouverture par setOffenId, la marque par la porte dediee en best-effort, et le retour a chemin unique qui ne touche pas setF. Les quatre it() sur les vraies questions (effacer, restaurer, danger, motif obligatoire) n ont pas bouge d une lettre.
- agenten-jede-abteilung-meldet.test.js : l it() « la MEME boite de lecture que la GF » mesurait DEUX FOIS la meme forme litterale, dans deux fichiers — il garantissait la ressemblance de deux copies, jamais l unicite. Il exige desormais l unicite elle-meme (composant importe et monte) plus tout ce qu il exigeait avant.
- agenten-format-alle-aufgaben.test.jsx : la ligne d import attendue passe de « clean, euro, prozent » a « clean, prozent » — euro n avait plus qu un seul appel dans TeamleiterBereich, celui de lesenText (le corps de l ancienne boite). Les trois autres assertions (prozent, pas de toFixed nu, tagLbl) sont intactes.
- n337 (digue des signes) : PLAFOND inchange { fr:9, tr:17, pl:8, ro:11 }. Le turc etait monte a 18 parce qu une traduction NEUVE et JUSTE (« Mevcut bir goreve baglа » avec ses signes) a revele une ancienne fausse ; corrigee a la source (« Kusuru karara bagla » -> « bagla » avec le g doux). La digue descend, elle ne remonte pas.

COURSES VERTES
- npx vitest run src/modules/koordination src/modules/todo src/modules/verlauf : 58 fichiers, 1032 cas.
- Gardes de la maison, toutes vertes : p0.design-premium, charte4b.sweep-29-09, design.klassen-existieren, design.kein-backtick-in-styles, design.sektionen-koerper, design.schrift-einheitlich, design.kontrast-kopfzeile, audit-knopf-ohne-grund, n158-kein-akt-ohne-spur, gate-sweep, audit.gf-berichte-verlauf, audit-schirm-rendu, i18n.doublons, i18n.coverage, i18n.logik, k1676 (dans verlauf).
- Bancs voisins qui citent mes fichiers, tous verts : ln/S66, notation r20 et bauD, statistik r19 et k1677, verwaltung r07, agenten-n158-die-sechs, agenten-reparatur-app-worte, n190-wochenbericht, szenario.09, szenario.10, szenario.27b-P11.

GATE SWEEP (clause 232)
- node scripts/v10/gardes/gate-sweep.mjs --tor koordinationRepository.berichtAlsGelesen : onze verdicts, aucun rouge (GOOD/WRONG ACTOR et LIVE RIGHT REMOVED sur wache: torWache("koordination", {…}), AUDIT bericht_gelesen_markiert, NOTIFICATION berichtGelesenNotif, RUECKWEG « Symmetrisches Tor »).
- --tor koordinationRepository.berichtAnlageNachreichen : idem, AUDIT bericht_anlage_nachgereicht, NOTIFICATION berichtAnlageNachgereichtNotifs.
- node scripts/v10/gardes/gate-sweep.mjs --rot : SORTIE VIDE. Total 504 portes, 3052 verts, 0 rouge (502 avant, 0 rouge deja).

LINT
- npx eslint src/modules/koordination src/modules/todo src/modules/verlauf src/styles.js src/i18n.auto.js : zero erreur, zero avertissement.

CE QUE CES BANCS NE PROUVENT PAS, ET ILS LE DISENT : un banc n est pas un navigateur. Aucun pixel n est rendu ; le rendu est mesure par le JSX REELLEMENT produit et par la resolution de la cascade de la feuille construite. La preuve d ecran reste due au sweep premium.

## API, structures JSX à changer, ancres et recettes
PORTES NOUVELLES (koordinationRepository, toutes sous wache: torWache("koordination", { je: { berichtAlsGelesen: "berichte_lesen", berichtAnlageNachreichen: "berichte_lesen" } }))
- berichtAlsGelesen({ id, akteur, rolle, schreibRechte }) -> bericht. Marque de lecture. Tient leseHistorie: une ligne par PERSONNE (jamais par clic) ; reprend la seule lecture que le magasin ait jamais gardee (gelesenAm/gelesenVon/gelesenRolle) sans rien inventer ; ne fait passer « neu » a « gelesen » que si le rapport est neuf (un regard ne defait pas « in_bearbeitung ») ; trace bericht_gelesen_markiert ; l accuse chez l auteur ne part qu a la PREMIERE ouverture. Un no-op n ecrit rien, ne trace rien, ne sonne rien.
- berichtAnlageNachreichen({ id, anlage: { dateiId, dateiName, typ, groesse }, akteur, rolle, schreibRechte }) -> bericht. La piece arrive APRES le depot, datee (ts), signee (von) et marquee nachgereicht: true ; refuse par anlageFehler avec la phrase exacte ; double clic sans effet ; ne touche a aucune piece deja la ; trace bericht_anlage_nachgereicht ; sonne chez les trois lecteurs, id deterministe portant la PIECE. Chemin de retour: sa soeur berichtAnlageEntfernen, qui ARCHIVE.

PORTES CHANGEES (aucune garde affaiblie)
- berichtSpeichern : accepte et conserve baustelle et sid (regle du module: ce que l appelant ne NOMME pas est conserve ; "" efface bien) ; le texte passe par berichtText et GARDE SES LIGNES (il passait par clean, qui ecrasait les paragraphes) ; le journal nomme baustelle et sid.
- berichtStatusSetzen : ecrit bearbeitungsHistorie ({ ts, von, nach, wer, rolle }) et complete leseHistorie ; pose bearbeitungLueckenhaft quand la liste NAIT sur un rapport deja traite.
- berichtGelesen : nom d hier conserve (App.jsx et les deux ecrans l appellent ainsi), delegue desormais a berichtAlsGelesen.

HOOK useKoordination : deux entrees neuves, berichtAlsGelesen et berichtAnlageNachreichen.

LOGIQUE PURE (exportee par src/modules/koordination/index.js)
BERICHT_FELDER_NEU, berichtOrt (null, jamais {}), berichtText, berichtAbsaetze, berichtKennzahlen, istBerichtGelesen, istBerichtBearbeitet, berichtLeseHistorie, berichtBearbeitungsHistorie (chacune rend { eintraege, vollstaendig }), BERICHT_ANLAGE_MAX (2 Mo, le plafond de lib/files.js#prepFile, pas un plafond neuf), BERICHT_ANLAGE_TYPEN, anlageFehler, darfAnlageNachreichen, berichtAnlageNachgereichtNotifs, berichtAufgabeVorlage (beschreibung: null — le texte ne se recopie pas), berichtAufgabeVerweis(b, aufgabe) (repasse titel et besitzerRolle A L IDENTIQUE parce que todoSpeichern est un UPSERT ; rend null si la porte refuserait), LESER_BREITE_* + leserBreiteKlemmen/Lesen/Schreiben (cle app:berichtleser, tout sous try).

COMPOSANT : import BerichtLeser from "src/modules/koordination/components/BerichtLeser.jsx" (aussi exporte par le module).
Props : bericht, akteur, drole, schreibRechte, aufgaben (null = lecture REFUSEE, [] = aucune), onSchliessen, onStatus(b, status), onAnlageNachreichen(b, anlage), onAnlageEntfernen(b, anlage), onAufgabeNeu(vorlage), onAufgabeVerweis(verweis), onFehler(texte).

STRUCTURES JSX A CHANGER PAR L INTEGRATEUR (je n ai pas touche src/legacy/App.jsx)
1. App.jsx l.4010 — <GfCockpit view={view} toast={props.toast} akteur={drole} …/> : App.jsx passe le PROFIL sous le nom akteur depuis toujours. Il faut passer la PERSONNE dans akteur et ajouter drole={drole} (et schreibRechte quand l ecran le connait), sinon « gelesen von … » nomme un profil et non une personne (n°159) et darfAnlageNachreichen juge sur un mot qui n est pas le profil.
2. App.jsx l.4003 — <TeamleiterBereich … akteur={drole} …/> : meme correction.
3. GfCockpit.jsx (routeur de vue, ~l.795) — <BerichteTab ko={ko} toast={toast} akteur={akteur} /> : ajouter drole={drole} une fois que le point 1 fournit le profil. Laisse en l etat faute de prop drole dans GfCockpit aujourd hui.
4. TeamleiterBereich.jsx (~l.390) — <BerichteBlock ko={ko} toast={toast} akteur={akteur} /> : idem. ATTENTION, le banc agenten-jede-abteilung-meldet.test.js exige ce LITTERAL exact : changer les deux dans le meme commit.

ECRAN LIVRE — « Bericht-Leser », monte dans la vue berichte (GF, Administrator) ET dans la vue koord (Teamleiter). Ancre du registre existante : chefin-bericht-lesen (page 43 de src/diagnose/abbildung-seiten.json).

ANCRES (data-anker) — zones : bericht-leser, bericht-leser-leer, bericht-leser-kopf, bericht-leser-gelesen, bericht-leser-bearbeitet, bericht-leser-fakten, bericht-leser-baustelle, bericht-leser-schicht, bericht-leser-text, bericht-leser-kennzahlen, bericht-leser-anlagen, bericht-leser-anlage, bericht-leser-anlage-nachgereicht, bericht-leser-anlage-neu, bericht-leser-anlage-entwurf, bericht-leser-aufgabe, bericht-leser-aufgabe-zeile, bericht-leser-aufgabe-unbekannt, bericht-leser-lesehistorie, bericht-leser-lesehistorie-luecke, bericht-leser-bearbeitung, bericht-leser-bearbeitung-luecke, bericht-leser-accuse, bericht-leser-fehler, bericht-leser-befehle, bericht-leser-status.
ANCRES — gestes : bericht-leser-schliessen, bericht-leser-breite (poignee role=separator, souris ET fleches), bericht-leser-anlage-waehlen, bericht-leser-anlage-senden, bericht-leser-anlage-verwerfen, bericht-leser-anlage-entfernen, bericht-leser-aufgabe-neu, bericht-leser-aufgabe-wahl, bericht-leser-aufgabe-verweis, bericht-leser-status-gelesen, bericht-leser-status-in_bearbeitung, bericht-leser-status-erledigt.
ANCRES — formulaire d envoi (todo/TodoEcke) : bericht-form-baustelle, bericht-form-schicht.

RECETTES POUR LE REGISTRE DES 191 PAGES (F7)
R1 « Lire un rapport long » — GF, vue berichte. Gestes : cliquer la carte d un rapport (ou 📖 Lesen). A lire : bericht-leser s ouvre ; le titre en tete, les chips periode et temps couvert ; bericht-leser-text porte UN paragraphe par bloc du rapport, aucun « … » ; bericht-leser-fakten nomme auteur, Abteilung, periode, Baustelle, Schicht ; la pastille bericht-leser-gelesen passe a « Gelesen » et bericht-leser-bearbeitet reste « Noch nicht bearbeitet. ».
R2 « Champ absent » — ouvrir un rapport sans Baustelle. A lire : bericht-leser-baustelle affiche « nicht angegeben », jamais un tiret muet.
R3 « Les pieces » — ouvrir un rapport a deux pieces. Gestes : cliquer 📎 lage.pdf. A lire : deux lignes bericht-leser-anlage, le poids a cote ; l apercu s ouvre a la demande (rien n est charge avant le clic).
R4 « Piece supplementaire » — GF, rapport deja lu. Gestes : bericht-leser-anlage-waehlen, choisir un PDF, bericht-leser-anlage-senden. A lire : une troisieme ligne bericht-leser-anlage, avec la pastille « nachgereicht » et sa date ; les deux premieres inchangees.
R5 « Refus de fichier » — choisir un .exe. A lire : la ligne du brouillon passe en rouge et porte « Dateityp nicht erlaubt » ; le fichier N EST PAS envoye ; le reste du brouillon reste choisi. Meme ecran pour un profil sans droit : bericht-leser-anlage-waehlen est desactive et son title dit « Diese Rolle darf hier keinen Anhang nachreichen. ».
R6 « Lu n est pas traite » — cliquer bericht-leser-status-in_bearbeitung. A lire : la pastille de traitement change, bericht-leser-bearbeitung gagne une ligne datee « Gelesen -> In Bearbeitung » avec la personne ; bericht-leser-lesehistorie ne bouge pas.
R7 « L histoire qu on n a pas » — ouvrir un rapport anterieur au journal de lecture. A lire : bericht-leser-lesehistorie-luecke affiche « Fruhere Eintrage wurden nicht aufgezeichnet. — nicht gemessen », JAMAIS une liste vide.
R8 « Tache liee » — cliquer bericht-leser-aufgabe-neu. A lire : une ligne bericht-leser-aufgabe-zeile avec le titre du rapport ; ouvrir la tache : sa description est VIDE, sa source est « Bericht ». Variante : choisir une tache dans bericht-leser-aufgabe-wahl puis bericht-leser-aufgabe-verweis — le titre, l etat et le porteur de la tache ne changent pas.
R9 « Retour sans perte » — poser un filtre (etat « Neu » + une recherche), ouvrir un rapport, cliquer bericht-leser-schliessen. A lire : la liste revient avec le MEME filtre, le MEME tri et la MEME recherche.
R10 « Deux roles » — ouvrir le meme rapport chez le Teamleiter (vue koord). A lire : le meme etat, le meme texte, les memes pieces ; les commandes suivent le droit et chaque bouton ferme porte son motif en title.
R11 « Largeur » — sur ordinateur, tirer bericht-leser-breite, ou la selectionner au clavier et presser Fleche droite. A lire : le panneau s elargit, la colonne de texte NE s allonge PAS au-dela de la mesure de lecture ; recharger la page garde la largeur. Sous 430 px la poignee disparait, le panneau prend la largeur utile et les commandes collent en bas.

## Ouvert
1. TROIS BANCS ROUGES HERITES DU MERGE DE D2, PAS DE MOI. src/__tests__/szenario.27b-01-koordination.test.js (C1, G4) et szenario.27b-P14-alltag.test.js (F7) echouent sur « Ohne Grund wird keine Aufgabe blockiert » — la regle neuve de D2 (todo/aufgabe.js l.256, introduite par le commit 0a345da9 contenu dans e16627d5). Ces trois bancs datent du 23.09 et appellent todoStatus({ status: "blockiert" }) SANS blockGrund. Je ne les ai pas touches : la garde ne doit pas etre affaiblie, et ce sont les bancs qui doivent passer le motif. A faire par D5 (ou par D2) dans le meme commit que la regle.
2. LE REGISTRE DES 191 PAGES (F7) DECRIT L ANCIEN LECTEUR. src/diagnose/seiten-abdeckung.json, ligne pdf 43, scenario BE|gf|chefin-bericht-lesen, decrit encore « frage({titel:b.titel, text:kopf(b), details:lesenText(b), okLabel:"Schl… » : cette phrase est perimee depuis ce commit. Les onze recettes ci-dessus la remplacent. Je n ai pas reecrit le registre — il appartient a l integrateur (F7).
3. UNE DIVERGENCE DEJA CONNUE, TOUJOURS OUVERTE. docs/AUTOPILOT/VT2609/BE-BEFUNDE/revue-2-3.json dit que la fiche d Abbildung de chefin-bericht-lesen affirme « Pure lecture — aucune ecriture, aucune trace », alors que le code marque la lecture depuis le 05.09. Mon commit ne change pas ce fait, il le RENFORCE (une porte dediee, un historique, un accuse) : la fiche reste a corriger.
4. akteur PORTE LE PROFIL, PAS LA PERSONNE. App.jsx passe akteur={drole} aux deux ecrans depuis toujours : « gelesen von … » nomme donc « Geschaftsfuhrung » et non un nom (n°159). Corrige par les quatre points « structures JSX a changer » ci-dessus ; je n ai pas touche App.jsx.
5. CLAUSE 241 (phase W) NON TOUCHEE. Je n ai croise nulle part le chemin de la cloche d une Schicht vers « abgerechnet als » ; aucun de mes fichiers ne l approche.
6. LE BROUILLON DU LECTEUR VIT DANS L ETAT DU COMPOSANT. Les pieces choisies survivent a un refus, a une erreur de reseau et a un repli de section ; elles ne survivent PAS a la fermeture du panneau (« ← Zurück zur Liste »). C est une limite nommee, pas un oubli : le brouillon de CREATION, lui, vit dans TodoEcke et porte deja plusieurs pieces avec retrait avant envoi.
7. MIGRATION DES CHAMPS NEUFS. leseHistorie, bearbeitungsHistorie, bearbeitungLueckenhaft, baustelle, sid et nachgereicht sont des champs de l objet KV state:koordination : aucune migration SQL n est due, aucun rapport ancien n est reecrit a la lecture, et l absence d une liste se lit « nicht gemessen ». Si la bascule « tables » arrive, ces six champs sont a porter.
8. LE PLAFOND DE 2 Mo VIENT DE lib/files.js#prepFile (3 400 000 signes de data-URL). Si ce plafond bouge un jour, BERICHT_ANLAGE_MAX doit bouger avec lui : le banc ⑤ le mesure l un contre l autre.

## Résumé
D3 est livre. Le lecteur d un rapport d Abteilung etait une BOITE DE CONFIRMATION (frage) detournee en lecteur permanent, ecrite DEUX fois — une par ecran, deja divergentes d un commentaire. Elle est remplacee par un seul composant, BerichtLeser.jsx, monte chez la Geschaftsfuhrung et chez le Teamleiter : panneau large et redimensionnable (poignee souris ET clavier, largeur gardee sur l appareil), texte integral en paragraphes, auteur, date, Abteilung, et les deux champs neufs Baustelle et Schicht (sid) — ecrits aussi par le formulaire d envoi, sans quoi ils seraient restes vides a jamais. Les pieces s ouvrent par DateiLink, chargees a la demande ; une piece peut desormais etre nachgereicht apres le depot, datee et signee, sans toucher a celles deja la. Lire n est plus traiter : deux pastilles et deux histoires datees, qui a ouvert et qui a travaille.

DEUX PORTES NEUVES passent les onze controles : berichtAlsGelesen (elle nomme les LECTEURS, pas les clics) et berichtAnlageNachreichen (elle refuse en disant pourquoi et sonne chez les trois lecteurs). Gate Sweep : 504 portes, ZERO rouge. La tache liee se cree ou se rattache sans que le texte du rapport soit recopie une seule fois.

TROIS DEFAUTS SONT TOMBES EN CHEMIN, aucun n etait visible. La porte des rapports rangeait le texte par clean, qui ecrase les retours a la ligne : le rapport entrait entier et en un seul bloc, et aucun lecteur ne pouvait retrouver ce que l auteur avait separe. La forme normalisee d une piece jetait le drapeau nachgereicht, donc le complement du mardi se serait affiche comme arrive avec le rapport du lundi. Et le turc ecrivait « bagla » la ou le verbe s ecrit « bagla » avec son g doux — revele par une traduction neuve et juste du lecteur, corrige a la source plutot que plafonne.

PREUVES : deux bancs neufs a deux etages sur un monde invente (40 cas sur les vraies portes, 28 cas sur le vrai composant rendu pour les deux roles avec la cascade resolue a 375 et 1280 px dans les deux themes), trois bancs voisins REECRITS avec l ecran et RESSERRES — celui qui exigeait la forme litterale de frage exige desormais la disparition des deux moities de cette boite ET le montage du composant unique. 1032 cas verts sur koordination, todo et verlauf ; quinze gardes de la maison vertes ; lint a zero. Rien n est pousse, App.jsx n est pas touche, aucune migration SQL n est appliquee.
