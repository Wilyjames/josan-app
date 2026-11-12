# RAPPORT E3 — LN unifié + LN-Dossier (update 11, U11)

Agent Opus 5, arbre `worktree-wf_e0befa73-c6d-3`, commit `346a8e4d1bde250f42bd279edaa83b69b65e9c5e` (livré le 30.09.2026, workflow wf_e0befa73-c6d). Rapport de l agent, mot pour mot, pour l intégrateur.

## Fichiers

- src/modules/ln/dossier.js (neuf, 520 lignes, pur)
- src/modules/ln/dossierRepository.js (neuf, 200 lignes, deux portes)
- src/modules/ln/components/LnDossier.jsx (neuf, 470 lignes, ecran n 13 de la section 5)
- src/modules/ln/index.js (surface publique elargie)
- src/modules/ln/__tests__/e3-lndossier-unit-etats-und-dossier.test.js (neuf, banc UNIT)
- src/modules/ln/__tests__/e3-lndossier-kette-portes-und-recette.test.js (neuf, banc KETTE)
- src/modules/ln/__tests__/e3-lndossier-schirm-rendu.test.js (neuf, banc de rendu)
- src/modules/verlauf/aktionen.js (deux codes d action nommes, k1676)
- src/i18n.auto.js (446 lignes de traduction, 90 phrases, cinq langues)
- src/styles.js (bloc == ANKER-E3-LNDOSSIER ==, 170 lignes)
- docs/AUTOPILOT/PHASE-E/ECART-updates-9-13.md (neuf, section LN)

## Bancs

TROIS BANCS NEUFS, DEUX ETAGES, 90 CAS VERTS.

UNIT (e3-lndossier-unit-etats-und-dossier.test.js, 50 cas) : les huit etats et les quatre neufs reconnus avant toute ecriture ; un etat inconnu qui ne retombe PAS sur angefordert ; les trois mensonges de le propriétaire (brouillon qui n est pas eingereicht, document envoye qui n est pas akzeptiert, photo recue non lue qui n est pas geprueft) ; planX qui ne fabrique plus d akzeptiert ET mapStatus qui rend toujours ce qu il rendait (le garde existant ne s affaiblit pas) ; clause 237 (quatre jours donnent UN dossier, un Leistungszeitraum, deux mois a l en-tete) ; le rejet du Nord qui ne touche pas le Sud ; la table etapes vers statuts et les transitions refusees qui disent lesquelles ; les inconnus (muster null, frist null, rechnung unbekannt contre offen, betrag null) ; la checkliste et ses deux degres ; les fassungen ; Klassisch en lecture seule ; sichtenVergleich ; la balance qui compte les inconnus a part.

KETTE (e3-lndossier-kette-portes-und-recette.test.js, 26 cas) : les portes REELLES sur le magasin de la demo, le journal relu par verlaufListe et les cloches par notificationsRepository. Phase inconnue refusee en la nommant ; akzeptiert refuse ici parce qu il a deja sa porte ; les champs v1 (st, fileId, fname, motiv, anzahlAblehnungen, wer) intacts apres ecriture ; une ligne de Verlauf avec avant, apres et acteur ; aktionLabel qui rend le libelle et non l identifiant ; la cloche a dispo:lnb avec identifiant stable ; une cloche muette qui n annule pas la pose ; archiver sans motif refuse, avec motif passe ; mois clos qui refuse en nommant le mois, cle illisible et cloture illisible qui ne refusent JAMAIS ; second clic sans reecriture, sans trace, sans seconde cloche ; reprise sans motif refusee, avec motif qui retire la phase, trace l avant et retire la cloche ; KW 39 archivee qui laisse KW 40 exactement ou elle etait.

RENDU (e3-lndossier-schirm-rendu.test.js, 14 cas) : les ancres du cadre et les huit filtres d etat ; « pas encore mesure » distinct de « file vide » ; aucun bouton desactive muet (chaque disabled porte un title non vide) ; le statut dans sa pastille et jamais sur le bouton ; la table etapes vers statuts rendue avec ses portes nommees ; la lecture du PDF qui ne part pas au chargement ; l ancre du champ de motif verifiee sur la source.

CE QUE LES BANCS ONT TROUVE, ET QUI EST CORRIGE. Trois vrais defauts, tous du meme genre : une valeur fabriquee que rien ne signalait.
1. fristVon(zeitraum, null) rendait une echeance a zero jour, parce que Number(null) vaut 0 et que 0 est fini. Un dossier sans delai contractuel passait donc en retard tout seul.
2. La checkliste fabriquait ses phrases avec le compte dedans. Une chaine batie a l execution ne peut pas etre une cle de traduction : elle serait restee allemande pour cinq langues sur six, sans qu un banc rougisse. Le compte vit maintenant dans un champ anzahl, a cote de la phrase.
3. empfaengerDesDossiers cherchait les noms dans days[d].pers ; la semaine legacy les range dans block.pers[i].perDay[d].gemeldet. Le dossier rendait donc TOUJOURS « aucun destinataire », y compris sur un chantier qui avait son Sakra au plan. Le monde du banc portait la meme erreur, il a ete refait a la vraie forme AVANT la correction.
4. L ancre lnd-grund n existait pas dans la page : GeduldigesFeld pose data-anker APRES avoir etale le reste de ses props, donc un data-anker glisse dans les props etait remplace par undefined. Elle passe par ankerName.

MESURES DE CONTROLE. npx vitest run src/modules/ln : 765 sur 765, 50 fichiers. src/modules/verlauf plus audit.ln-eingereicht : 213 sur 213. i18n.coverage, i18n.doublons, i18n.logik, charte4b.sweep-29-09, k1676, design.*, n412-der-anker-der-zukunft : tous verts. Gate Sweep : node scripts/v10/gardes/gate-sweep.mjs --tor lnDossierRepository.phaseSetzen et --tor lnDossierRepository.phaseZuruecknehmen, onze controles, aucun rouge ; --rot sur tout le depot : sortie VIDE. npx eslint sur les onze fichiers : sortie vide. npx vite build : OK. Aucun navigateur ouvert, aucune migration jouee, aucun push, aucun git add -A.

## API

A. FONCTIONS PURES, src/modules/ln/dossier.js

Constantes : LN_DOSSIER_STATUS (les huit, dans l ordre du cycle), LN_STATUS_NEU (entwurf, rueckgabe_erhalten, in_korrektur, archiviert), LN_STATUS_ALT (les quatre herites, jamais renommes), LN_DOSSIER_META (par etat : label, farbe, ic, endgueltig, zaehltAlsErledigt, satz), SCHRITT_STATUS (la table etapes vers statuts, onze lignes {schritt, von, nach, tor, beweis}).

statusBekannt(s) rend un booleen. dossierMeta(s) rend {status, unbekannt, label, farbe, ic, endgueltig, zaehltAlsErledigt, satz} ; un etat inconnu rend unbekannt:true et ne se range dans aucun voisin.
schritteOhneTor() rend les lignes de la table qu aucune porte n ecrit (zero aujourd hui, et le banc le tient).
uebergangErlaubt(von, nach) rend {erlaubt, grund} ; trois causes de refus distinctes (depart inconnu, arrivee inconnue, chemin non prevu).
dossierStatusVonRec(rec, {planX}) rend l etat etendu ; lit rec.phase d abord, puis st ; planX seul rend eingereicht et jamais akzeptiert.
dossierGesamtStatus(tage) rend le PIRE etat des journees obligatoires, null si aucune ; un inconnu passe en tete.
dossierId({weekTag, bi, anr, von, bis}) rend l identite stable : la Baustelle plus sa periode, jamais le jour.
lnDossier(week, bi, lnState, {kunden, rechnungen, stammdaten, fristTage}) rend le dossier complet : id, weekTag, bi, titel, kunde, anr, kundenAbweichung, zeitraum (du moteur L1), muster, empfaenger, status, statusMeta, frist, tage[], tageGesamt, tagePflichtig, dateien[], versionen[], boxRec, checkliste[], rechnung{}.
lnWarteschlange(weeks, lnState, opt) rend la file triee (ce qui bloque d abord).
warteschlangeBilanz(liste) rend le compte par etat, plus unbekannt, ohneStatus et offen.
fehlerCheckliste({titel, kunde, zeitraum, tage, muster}) rend [{code, schwere, anzahl, text}] ; schwere vaut sperrt ou hinweis ; le compte est dans anzahl, jamais dans la phrase.
dossierDarfRaus(dossier) rend {darf, grund}.
rechnungAbgleich({anr, zeitraum}, rechnungen) rend {stand, nummern, betrag, hinweis} ; stand vaut unbekannt, offen, teilweise ou zugeordnet ; gere les Sammelrechnungen a plusieurs A-Nummern.
fristVon(zeitraum, fristTage) rend null sans delai, sinon {iso, label, tage}.
versionenVon(tage, boxRec) rend la pile des fassungen, la plus ancienne en tete.
dateienVonRec(rec) rend les pieces (un fichier v1 ou la liste du Wortlaut 57).
klassischNurLesen({weekTag, bi, d, ungelesen}) rend {nurLesen:true, grund, ziel}.
sichtenVergleich({file, postfach, klassisch}) rend {gleich, abweichungen} ; une vue non mesuree se nomme et ne compte pas comme divergence.

B. LES DEUX PORTES, src/modules/ln/dossierRepository.js (domaine ln, magasin state:ln)

lnDossierRepository.phaseSetzen({key, phase, akteur, rolle, grund, frist}). Ecrit UNIQUEMENT rec.phase, rec.phaseVon, rec.phaseTs, rec.phaseGrund et, si demande, rec.korrekturFrist. N accepte que les quatre etats neufs (SCHREIBBARE_PHASEN) ; archiviert et in_korrektur exigent leur motif ; le chemin doit exister dans SCHRITT_STATUS ; un mois clos refuse ; le second clic rend {unveraendert:true} ; trace ln_phase_gesetzt ; sonne a dispo:lnb sous l identifiant ln-phase:<key>.
lnDossierRepository.phaseZuruecknehmen({key, akteur, rolle, grund}). Motif obligatoire, mois clos qui refuse, retire les cinq champs, trace ln_phase_zurueck, retire la cloche par le meme identifiant.
lnDossierRepository.list() en lecture pure.
Messages exportes : PHASE_UNBEKANNT, PHASE_OHNE_GRUND, PHASE_OHNE_SCHLUESSEL, PHASE_NICHT_GESETZT.
Garde de droit EN CLAIR au pied du fichier : wache: torWache("ln").
Codes d action et cinq langues : ln_phase_gesetzt (« Phase des Leistungsnachweises gesetzt ») et ln_phase_zurueck, poses dans AKTION_LABEL et traduits fr, en, tr, pl, ro.

C. LE COMPOSANT, src/modules/ln/components/LnDossier.jsx (export defaut, exporte aussi par src/modules/ln)

Props : weeks (null = pas encore mesure), lnState (null = pas encore mesure), rechnungen, kunden, stammdaten, fristTage, darfSchreiben, monatGeschlossen, gelesen (un Set de fileId), onDateiOeffnen, onPhaseSetzen, onPhaseZuruecknehmen, onKlassischOeffnen, toast.
Aucune de ces props n a de valeur inventee : weeks et lnState a null donnent l etat « noch nicht gemessen », distinct d une file vide.

D. CE QU IL FAUT CHANGER DANS src/legacy/App.jsx, LIGNE PAR LIGNE (numeros sur 346a8e4d)

1. Ligne 10686, const lnKey=(tag,bi,d)=>`${tag}|${bi}|${d}`; a SUPPRIMER. La maison l exporte deja depuis src/modules/ln (logic.js:29). C est litteralement la phrase du concept, « lnKey ecrit une seule fois ». L import existe deja dans le bloc d imports du module ln ; il suffit d y ajouter lnKey et de retirer la ligne.

2. Lignes 4492 a 4494, le montage view==="ln". Le concept dit « LN-Dossier remplace le contenu de Leistungsnachweise sans changer l entree » (section 4, ligne 231 du Wortlaut). Deux changements : passer nurLesen a LNView, et donner a LnManagementView un second enfant, l ecran du dossier. Forme proposee, a une ligne :
{view==="ln"&&<LnManagementView {...props} week={week} wi={wi} drole={drole} lnZiel={lnZiel} akteur={DROLE_LABEL[drole]||"LN-Management"} dossier={<LnDossier weeks={data.weeks} lnState={lnState} rechnungen={props.rechnreg} kunden={(data.stammdaten&&data.stammdaten.kunden)||null} stammdaten={data.stammdaten} darfSchreiben={darfSchreiben("ln",drole,(data.stammdaten&&data.stammdaten.schreibrechte)||null)} onPhaseSetzen={(a)=>lnDossierRepository.phaseSetzen({...a,akteur:DROLE_LABEL[drole],rolle:drole})} onPhaseZuruecknehmen={(a)=>lnDossierRepository.phaseZuruecknehmen({...a,akteur:DROLE_LABEL[drole],rolle:drole})} onKlassischOeffnen={()=>{}} toast={props.toast}/>} klassisch={<LNView {...props} week={week} drole={drole} nurLesen/>}/>}
LnManagementView doit alors recevoir et rendre la prop dossier a cote de klassisch ; c est un ajout d onglet dans ce composant, qui appartient deja au module et non a App.jsx.

3. Ligne 10690, la signature de LNView. Ajouter nurLesen=false a la liste des props.

4. Les SEPT ECRITURES de Klassisch, decision 15 du concept, lecture seule. Chacune se ferme en citant klassischNurLesen, jamais en retirant le bouton (un geste absent n explique rien) :
   ligne 10750, setRec ; ligne 10759, waErhalten ; ligne 10865, setStatus ; ligne 10910, pruefen ; ligne 10915, ablehnen ; ligne 10948, anmahnen ; ligne 10979, setFlag.
   Forme : en tete de chaque fonction, if(nurLesen)return toast(tt(klassischNurLesen({weekTag:week.tag,bi:r.bi,d:r.d,ungelesen:0}).grund),"warn"); et pour setFlag, avec b.block et b.tag.

5. Les BOUTONS correspondants, qui doivent rester VISIBLES, grises, avec leur motif en title (S38) :
   ligne 10985, « Fehlende anmahnen » ; ligne 11009, le select du statut (ln-st) ; ligne 11012, « per WhatsApp erhalten » ; ligne 11026, « geprueft » ; ligne 11029, « ablehnen » ; ligne 11042, « LN setzen » ; ligne 11048, « RE setzen ».
   Forme : ajouter disabled={nurLesen||…} et title={nurLesen?tt(klassischNurLesen({weekTag:week.tag,bi:r.bi,d:r.d}).grund):…}.

6. Le LIEN vers le dossier, a poser dans la colonne d actions de la table (apres la ligne 11029) et dans la table du Verlauf (apres la ligne 11060) :
   <button className="linkbtn" onClick={()=>goto(klassischNurLesen({weekTag:week.tag,bi:r.bi,d:r.d}).ziel)}>{tt("Im Dossier oeffnen")}</button>
   La cle « Im Dossier oeffnen » n est pas encore au dictionnaire : elle est a poser en cinq langues au moment du cablage.

7. Rien d autre. Je n ai pas touche a App.jsx.

E. LES ANCRES (registre F7) ET LA RECETTE

Ancres fixes : lnd-schirm, lnd-kopf, lnd-klassisch, lnd-filter, lnd-filter-alle, lnd-filter-unbekannt, lnd-leer-ungemessen, lnd-file, lnd-file-liste par lnd-file-eintrag, lnd-file-leer, lnd-dossier, lnd-dossier-leer, lnd-dossier-kopf, lnd-dossier-status, lnd-dossier-satz, lnd-dossier-felder, lnd-kunden-abweichung, lnd-checkliste, lnd-tage, lnd-tag, lnd-tag-planx, lnd-tag-unbekannt, lnd-datei-oeffnen, lnd-versionen, lnd-leser, lnd-vergleich, lnd-pdf-fehler, lnd-pdf-ungelesen, lnd-seite, lnd-entscheidung, lnd-phase-wahl, lnd-grund, lnd-phase-setzen, lnd-phase-zurueck, lnd-schritte, lnd-schritt, lnd-schritte-ohne-tor.
Ancres construites : lnd-filter-<statut> pour les huit etats, lnd-zoom-seite, lnd-zoom-lesen, lnd-zoom-detail, lnd-check-<code> pour les sept codes de la checkliste (ohne_baustelle, ohne_kunde, ohne_zeitraum, muster_unbekannt, tage_ohne_datei, nur_plan_haken, status_unbekannt).

Recette, onze gestes.
R1 ouvrir l ecran sans plan charge : lnd-leer-ungemessen present, lnd-file-leer absent, les compteurs disent « nicht gemessen ».
R2 ouvrir avec un plan sans chantier : lnd-file-leer present, lnd-leer-ungemessen absent.
R3 choisir un chantier de plusieurs jours : lnd-dossier-kopf apparait, lnd-dossier-felder montre UNE periode et, si elle traverse deux mois, les deux.
R4 lire un jour qui ne porte que la croix du plan : lnd-tag-planx visible, et le dossier ne dit pas akzeptiert.
R5 cliquer une piece : lnd-seite apparait, les trois lnd-zoom-* changent la largeur peinte, lnd-vergleich met deux pages cote a cote.
R6 tenter une decision sans avoir ouvert les pieces : lnd-phase-setzen reste grise et son title dit « Erst alle Dateien oeffnen ».
R7 archiver sans motif : lnd-phase-setzen refuse et le message nomme le motif manquant.
R8 archiver avec motif : la pastille lnd-dossier-status passe a Archiviert, une ligne au Verlauf, une cloche a dispo:lnb.
R9 reprendre la phase sans motif : lnd-phase-zurueck reste grise avec sa raison ; avec motif, la phase part et la cloche est retiree.
R10 replier lnd-schritte : onze lignes lnd-schritt, chacune nommant sa porte ; lnd-schritte-ohne-tor absent tant qu aucune etape ne manque.
R11 au telephone (430 px et moins) : une colonne, la barre lnd-entscheidung collee en bas au-dessus de la barre du systeme, aucun defilement en travers de la page (les pages du PDF defilent dans leur enveloppe).

## Ce qui reste ouvert

1. LE CABLAGE DANS App.jsx N EST PAS FAIT, et c est voulu : le fichier est reserve aux integrateurs. Les sept ecritures a fermer, les sept boutons a griser, la ligne 10686 a supprimer et le montage des lignes 4492 a 4494 sont nommes un par un ci-dessus. Tant que ce cablage n est pas pose, l ecran existe et n est atteignable par aucun menu, et l onglet Klassisch continue d ecrire.

2. LnManagementView doit recevoir et rendre une prop dossier a cote de sa prop klassisch. Je ne l ai pas modifie pour ne pas entrer en collision avec les autres agents du module ; c est une dizaine de lignes dans un fichier qui appartient deja au module ln.

3. LA CLE « Im Dossier oeffnen » n est pas encore au dictionnaire. Elle est a poser en cinq langues au moment ou le lien de Klassisch sera cable, sinon elle sortira en allemand.

4. LE RAPPROCHEMENT FACTURE lit une liste de lignes {nummer, anr, von ou leistungVon, bis ou leistungBis, betrag}. Le branchement sur rechnungRepository reste a poser. Tant qu il manque, le dossier dit « nicht gemessen » plutot que d afficher zero, ce qui est le bon etat mais pas le bon resultat.

5. LE DELAI CONTRACTUEL (fristTage) n a pas de source dans la maison. Le dossier dit donc « unbekannt » pour toutes les dates limites. Si la Frist doit venir des Kunden-Stammdaten, c est un champ a ajouter la-bas, et une decision de le propriétaire, pas une valeur a deviner ici.

6. DEUX ETAPES DE LA TABLE CITENT DES PORTES QUE JE N AI PAS RELUES LIGNE A LIGNE : lnManagementRepository.akzeptieren et lnManagementRepository.ablehnen. Elles existent et sont gardees depuis longtemps ; je les nomme comme les portes des transitions vers akzeptiert et abgelehnt, sans avoir verifie qu elles ecrivent aussi rec.phase. Elles n en ont pas besoin aujourd hui (le dossier deduit ces deux etats du champ st), mais si un jour la phase devient la seule verite, il faudra les etendre.

7. LA DUPLICATION REINDEXEE, que l update 11 demande, etait DEJA FAITE par F1 le 28.09 : App.jsx:6110 pose des identifiants neufs par blockMitNeuenSids, et le banc src/lib/__tests__/f1-die-duplikation-reindexierte-nichts.test.js la tient. Je n ai rien ajoute la-dessus, et je le signale pour que personne ne la refasse.

8. LE SWEEP VISUEL ET LA PREUVE D ECRAN (desktop et mobile) ne sont pas faits : je n ouvre aucun navigateur. La responsivite est tenue par le bloc de styles et par les regles que le banc de rendu peut verifier (structure, ancres, refus), pas par une mesure de pixels. Un banc n est pas un navigateur, et ce rapport ne dit pas « PASS » pour ce qu il n a pas mesure.

## Résumé

MISSION E3 (update 11, Wortlaut 219) LIVREE DANS SON ARBRE, TOUT VERT, RIEN DE POUSSE.

J ai d abord fusionne origin/v2-socle (50888d3c) puis la branche de P5 (b4170005), qui apporte le moteur L1 de src/lib/lnw.js avec la clause 237 : la fusion s est faite sans un conflit, verifiee par merge-tree avant d etre posee.

CE QUE J AI CONSTRUIT. Un module pur, src/modules/ln/dossier.js, ou vivent la table etapes vers statuts, les huit etats du cycle et le dossier d une Baustelle pour tout son Leistungszeitraum. Deux portes, phaseSetzen et phaseZuruecknehmen, qui passent les onze controles du Gate Sweep sans un rouge. Un ecran, LnDossier.jsx, organise comme le concept le demande : une file a gauche, un dossier a droite, la lecture du PDF par pdfAnsehen avec trois paliers de zoom et la comparaison plan contre reel, et le bouton de decision qui reste accessible pendant la lecture, colle en bas au telephone. Et trois bancs a deux etages, 90 cas, sur un monde invente sans une donnee personnelle.

CE QUE LE CONCEPT EXIGEAIT, ET QUI EST TENU. Les quatre etats ajoutes sont RECONNUS avant d etre ecrits : statusBekannt les connait, dossierMeta les nomme, le repository refuse ce qu il ne connait pas, et un etat inconnu ne retombe jamais sur angefordert, il se nomme comme inconnu et bloque la sortie du dossier. planX ne fabrique plus d akzeptiert : la croix du plan dit qu un justificatif est passe quelque part, elle ne dit ni qui l a controle ni qu un client l a accepte. Et mapStatus, le lecteur des ecrans d avant, rend exactement ce qu il rendait hier : un cas du banc le mesure, pour que la severite nouvelle du dossier ne devienne pas un changement muet sous les ecrans existants.

LA CLAUSE 237 COMMANDE LA FORME. Le dossier ne suit ni le jour ni la semaine ISO : il suit la Baustelle et sa periode de prestation, telle que le moteur L1 la rend, une entree toujours, avec les deux mois a l en-tete quand le chantier en traverse deux. Les cles journalieres week.tag|bi|d ne sont pas ecrasees, elles deviennent les pieces du dossier, visibles et cliquables, pour que les anciens LN se retrouvent.

TROIS DEFAUTS TROUVES PAR LES BANCS, TOUS DU MEME GENRE : une valeur fabriquee que rien ne signalait. Une echeance a zero jour nee de Number(null), qui faisait passer en retard un dossier sans delai contractuel. Des phrases de checkliste baties a l execution, donc intraduisibles, qui seraient restees allemandes pour cinq langues sur six sans qu un seul banc rougisse. Et un destinataire cherche a la mauvaise adresse dans la semaine legacy, si bien que le dossier repondait TOUJOURS « aucun Sakra » sur un chantier qui avait le sien au plan. Le monde du banc portait la meme erreur que le code : je l ai refait a la vraie forme avant de corriger, sans quoi j aurais ecrit un vert de plus sur un desastre.

CE QUI RESTE A FAIRE EST DANS App.jsx, ET JE N Y AI PAS TOUCHE. Le fichier est reserve aux integrateurs. J ai nomme, ligne par ligne et numero par numero, les sept ecritures de Klassisch a fermer, les sept boutons a griser avec leur motif, la ligne 10686 ou lnKey est ecrit une seconde fois contre la lettre du concept, et le montage des lignes 4492 a 4494. Le reste, ce que la maison ne tient pas encore (le delai contractuel des Kunden, le branchement des factures), est dit comme inconnu a l ecran plutot que rempli par un zero.

CHIFFRES. Huit commits dans mon arbre, aucun push, aucun git add -A, aucune migration jouee, aucun navigateur ouvert. src/modules/ln 765 sur 765, src/modules/verlauf 213 sur 213, les gardes i18n, charte 4B, k1676, design et ancres tous verts. Gate Sweep --rot : sortie vide. eslint sur les onze fichiers : sortie vide. npx vite build : OK. Le plafond des cascades forcees reste a 101, pas une de plus.
