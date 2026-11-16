# Portage MQ_PROFIL — entrée du lot de M3 (décision M6 me9p)
DIAG, 16.11 15:45Z. Lecture seule. Code : 8b2c35a640 (prod 43). Aucun nom.
Fichiers : APP = src/legacy/App.jsx ; PM = src/modules/ma-profil/ProfilMaquette.jsx ;
ST = src/modules/maDesign2/stunden/Stunden.jsx ; C2 = src/modules/ma-einreichen/MaC2Antrag.jsx.

Règles pour tout le lot :
- On PORTE dans l'écran vivant ; on ne touche pas encore aux zones mortes Z1–Z8 (lot séparé).
- Chaque item garde sa clé AUS. Un comportement qui n'avait pas de clé en reçoit une (proposée ci-dessous, M6 tranche).
- Chaque banc reçoit une clause qui juge le FICHIER CIBLE, et une clause « vivant » : la cible n'est pas sous `!MQ_PROFIL` ni sous la branche fausse de `MQ2.*`.
- R9 : chaque geste est joué sous la carte read_from COMPLÈTE (pas une clé seule).
- ATTENTION bancs existants : b9, w1i3, ab11, fz09-app, k3-ma-dokumente LISENT App.jsx, donc la zone morte. Ils sont verts alors que rien ne se voit. Au retrait des zones mortes, leurs clauses App.jsx doivent être RE-POINTÉES vers la cible, jamais retirées (à trancher par M6 au lot de retrait).

## 1. P60 (a) — cloche « Startpunkt geändert »
- Source : APP:21750 (onBlur dans MaProfil, Z1) : `if(kastenKarte(STARTPUNKT_SCHALTER)==="an"){const b9=startpunktGeaendertNotif({ma:me,zeit:new Date().toISOString()});if(b9.length)notificationsRepository.sendeAlle(b9)…}`, après `r.ok`.
  Fonction : startpunktGeaendertNotif, src/modules/notifications/startpunktMeldung.js:59 (destinataires STARTPUNKT_EMPFAENGER l.50).
- Cible : PM:184 `saveStart` (aujourd'hui : speichern({start}) sans cloche). Ajouter le même bloc APRÈS une écriture réussie, dans un try.
- Clé : `ma:startpunkt_meldung` (STARTPUNKT_SCHALTER, startpunktMeldung.js:48), AUS. Lue par kastenKarte, comme la source.
- Banc : src/__tests__/qcm/b9-startpunkt-sagt-sich-weiter.test.js + clause PM : saveStart appelle startpunktGeaendertNotif sous la clé ; AUS = aucune cloche ; EIN = une cloche, seulement si la valeur a changé et l'écriture a réussi ; « attend » (hors ligne) = pas de cloche en double.

## 2. P60 (b) — bloc « BESTÄTIGTE BÜROTAGE »
- Source : APP:21281 (MaStunden, Z6) : `eigeneBueroTage({buero:bueroU,maId:(maByName(sd,name)||{}).id})`, liste de dates, vide → « Noch keine bestätigten Bürotage. », data-testid="ma-buerotage".
  Fonction : eigeneBueroTage, src/modules/verwaltung/bueroTageEigene.js:34.
- Cible : ST. Les données sont DÉJÀ là : ST:161 lit `state:buero` dans `bueroU`. Ajouter une section (même data-testid) avec eigeneBueroTage.
- Clé : la source n'en avait pas (bloc toujours affiché dans l'écran mort). Pour l'écran vivant, c'est un nouveau comportement → clé proposée `ma:buerotage_anzeige`, AUS. (M6 tranche le nom.)
- Banc : src/__tests__/qcm/w1i3-eigene-buerotage.test.js + clause ST : AUS = pas de section ; EIN = seulement ses propres jours, seulement les jours validés, plus récent d'abord.
- R9 à jouer : sous AUS-06 EIN, le profil MA a-t-il le droit de lire `state:buero` ? ST:161 avale l'erreur (`catch(()=>{})`) : un refus donnerait une liste VIDE, sans bruit. Le banc doit jouer le profil MA sous la carte complète et prouver que la lecture passe (sinon : ligne app_state_lese_rest à poser, comme HF2.c).

## 3. P64 + FZ-08 (a) — « Meine Meldungen » Fahrzeug
- Source : APP:20340 `const meldAnFz=…schalterAn("ma:meine_meldungen")…; const meineMeld=meineMeldungen(fp,{maId,maName})` ; affichage APP:20450 (section « MEIN FAHRZEUG » morte, Z2), data-anker="fuhrpark-meine-meldungen-ma", lecture seule (pannen + anfragen).
  Fonction : meineMeldungen, src/modules/fuhrpark/meineMeldungen.js:25.
- Cible : PM:657 `sFz` (data-anker="fuhrpark-qr-selfservice-ma"). PM a déjà `fp` (useFuhrpark, utilisé l.298-300 et 678).
- Clé : `ma:meine_meldungen`, AUS (lue par schalterAn dans un try, comme la source).
- Banc : src/__tests__/u-app3-h-1111/ab11-ab2-0-meine-meldungen-app.test.js (partie Fuhrpark) + clause PM : liste montrée une fois fp lu, sans bouton d'écriture ; le MA voit les siens, pas ceux d'un autre ; AUS = rien.

## 4. P64 + FZ-08 (b) — « Meine Meldungen » Fahrgemeinschaft
- Source : APP:20336 (MaFahrgemeinschaftPanel, Z4) : `meineFg=meldAn?meineFgMeldungen(fgMeldQ.data||[],{maName:name}):[]`, data-anker="fg-meine-meldungen-ma", lecture seule.
  Fonction : meineFgMeldungen, src/modules/fahrgemeinschaft/meineMeldungen.js:19. Lecture : fgMeldQ (dépôt fgProblemRepository, clé de requête « fahrgemeinschaft », rafraîchie après un signalement).
- Cible : PM:724 `sFg` (data-anker="mitarbeiter-fahrgemeinschaft"). PM importe déjà fgProblemRepository (l.47).
- Clé : `ma:meine_meldungen`, AUS.
- Banc : ab11 (partie FG) + clause PM : le signalement part sous le NOM du MA (von) que la lecture compare ; la liste se rafraîchit après un signalement ; lecture seule ; AUS = rien.

## 5. FZ-09 — Handfahrten, monter / descendre, côté MA
- Source : APP:20188 (MaFahrgemeinschaftPanel, Z4) :
  `const handAn=(()=>{try{return schalterAn("fahrgemeinschaft:handfahrten_ma");}catch{return false;}})();`
  `handQ=useQuery({queryKey:FAHRG_QK,queryFn:()=>fahrgemeinschaftRepository.liste(),enabled:handAn})`
  `meineHandFahrten(handQ.data,{maId:me?.id,name},heuteIso)` (src/modules/fahrgemeinschaft/meineFahrten.js), + boutons Einsteigen/Aussteigen ; AUS = la phrase « keiner » d'hier reste à sa place.
- Cible : PM:724 `sFg`. PM n'a aujourd'hui ni handfahrten ni einsteigen/aussteigen (0 occurrence).
- Clé : `fahrgemeinschaft:handfahrten_ma`, AUS. Le plafond des places côté porte reste vivant et ne bouge pas (fahrgemeinschaft/repository.js:599, logic.js:1728, clé fahrgemeinschaft:plaetze_deckel).
- Bancs : src/__tests__/m5-t41-fz09/fz09-app-schalter-aus.test.js (AUS, aujourd'hui sur APP) + src/modules/fahrgemeinschaft/__tests__/fz09-schalter-aus.test.js + k3-fg-ma-07b01-handweg-in-der-ma-karte.test.js (EIN : une cloche par geste ; ein/aus/ein relève ; sans maId pas de cloche inventée ; ses propres trajets seulement). Ajouter les clauses PM : AUS = pas de lecture (enabled:false) et phrase « keiner » ; EIN = mêmes gestes depuis PM.

## 6. P57 A — 9 lignes mortes → corrections dans PM
Clé : ce sont des textes et de la solidité, pas un nouveau geste. Proposition : une clé `ma:profil_p57a`, AUS, si M6 la veut ; sinon M6 note l'exception. Banc commun : src/__tests__/k3/k3-ma-dokumente.test.js + clauses PM.
| # | Source (APP, Z1 sauf mention) | Ce que fait la source | Cible PM | Aujourd'hui en PM |
|---|---|---|---|---|
| 1 | 21585 `maAnsehen` | dateiLaden(fileId,{lesen:getFile}) : hors ligne / absent / refusé = 3 phrases | PM:237 `maAnsehen` | getFile direct, une seule phrase « Datei nicht gefunden » |
| 2 | 21644-21646 photo | compressImage échoue → « Foto konnte nicht verarbeitet werden » ; sSet échoue → schreibFehlerText(err) | PM:243 `upFoto` | un seul catch : un refus d'écriture s'affiche comme « photo illisible » |
| 3 | 21648-21649 `down` | dateiLaden(l.fileId,{lesen:getFile,merken:true}) : 3 phrases + dernier bulletin gardé en mémoire (lié au compte) | PM:238 `down` | getFile direct, rien gardé |
| 4 | 21654 | toast(passwortFehlerText(error)) : jamais le texte anglais brut | PM:259 | `error.message` brut |
| 5 | 21759 | ttSatz(`noch ${dl} …`) : la phrase entière traduite | PM:483 | gabarit allemand non passé par ttSatz |
| 6 | 21920 (Z8) | AntragModal « sonstige » ouvre pré-rempli par antragVorlageNehmen() | C2 (MaC2Antrag.jsx, état du texte à l'ouverture) + bouton « Änderung melden » dans PM `sDaten` (l.447) qui appelle antragVorlageSetzen(AENDERUNG_VORLAGE) puis ouvre le C2 « sonstige » | rien. NB : antragVorlageSetzen n'a AUCUN appelant hors bancs au code 43 ; le pré-remplissage n'a jamais marché |
Fonctions : src/ma/profilHilfen.js — passwortFehlerText l.16, dateiLaden l.42 (+ DATEI_*_TEXT l.27-29), AENDERUNG_VORLAGE l.57, antragVorlageSetzen l.60, antragVorlageNehmen l.61.
Vivantes, rien à porter : APP:112 (import) et APP:2061 (setVerf espacé, verfSchreiber).

## Ordre conseillé pour M3
1. P57 A (textes, PM seul, risque faible). 2. P60 (a) (PM:184). 3. P64/FZ-08 (sFz puis sFg). 4. FZ-09 (sFg). 5. P60 (b) (ST), APRÈS la preuve R9 sur `state:buero`.
Pour chacun : banc rouge (clause cible) → portage → vert → RENDU à M6. NAV37 refait le visuel.
