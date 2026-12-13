# zwilling:q2_konzept_1213

**Clé** : `read_from["zwilling:q2_konzept_1213"] = "an"` (AUS par défaut). Z1, Q2 (13.12.2026) — contre-audit du concept
(ch. 5 et 6). Clé **client** seulement (aucune migration, aucune porte serveur) : fiche seule.

**Dépend de** : `zwilling:leitstand_voll_1213` et `zwilling:regler_premium_1213` (onglet « Vergleich » premium du Regler).

**AN** : concept ch. 5, capacité 7 « Simuler » — « Et si un cinquième chantier commence ? ». Dans « Vergleich », une
quatrième sorte de scénario, « Neue Baustelle » : nombre de personnes (pastilles 2 à 10), nombre de jours (1 à 5),
fonction facultative (pastilles du plan). Sur le plan de la semaine prochaine (copie, rien n'est écrit) : Beauftragt
monte du besoin (8 h par Schicht), Geplant et Bestätigt restent, « Schichten ohne Person » = le besoin, « Aus freien Tagen
deckbar » = les jours ouvrés libres des personnes déjà au plan (même fonction si choisie), plafonnés au besoin.
Comparable côte à côte à « Personal fällt aus » (« drei Sipo krank »). Aucun nom de personne, aucune paie.
Fichiers : `src/modules/zwillingRegler/q2/` (`schalter.js`, `neueBaustelle.js`) ; `reglerPremium/VergleichPremium.jsx`
(liste des sortes, champs, calcul).

**AN (2)** : concept ch. 6 « Anschläge : qui n'a pas lu, et quelles Schichten cela met en risque » (et Terrain « ce qui
n'est pas lu devient une condition rouge visible au bureau avant la Schicht »). Dans le Schwarzes Brett (vue gestion), à côté
de « n ohne Lesebestätigung · Erinnern » : « ⚠ n Schichten in Gefahr · ab TT.MM. » — les Schichten PLANIFIÉES à venir des
Mitarbeiter visés qui n'ont pas signé, d'aujourd'hui à la fin de validité de l'Aushang (au plus 14 jours) ; la liste
dépliée nomme chacun avec ses jours et ses Baustellen, la plus proche d'abord. Lecture seule : rien n'est bloqué. La liste
des non-signés est celle de `offeneLeser` (une seule règle). Fichiers : `src/modules/zwillingRegler/q2/aushangRisiko.js`
(calcul pur + lecture du plan : semaines de la fenêtre seulement) ; `src/modules/anschlaege/components/SchwarzesBrett.jsx`
(9 lignes ; prop `risikoPlanStart` pour bancs et scène). Plan illisible : aucune pastille, rien n'est inventé.

**AN (3) — 6.P4 prévision des absences** : dans le Vorausblick de la Lage (classique et premium), section « Abwesenheiten
je KW » : pour chacune des 4 prochaines KW, les personnes et jours ouvrés d'absence ACCORDÉE, l'Urlaub DEMANDÉ (« +n
beantragt ») et les Schichten planifiées qui tombent sur ces jours. Source : les Anträge que l'hôte lit déjà pour la
Bedarfsprognose (`state:antraege`) et le plan — aucune lecture neuve. Le motif n'est jamais rendu ; aucune maladie future
n'est devinée (l'écran le dit). Anträge non lus → « nicht gemessen » ; plan non lu → Schichten non mesurées (jamais 0).
Fichiers : `src/modules/zwillingRegler/q2/abwesenheitPrognose.js` ; `etape6/components/Vorausblick.jsx` (calcul gardé par la
clé + section ; sa règle CSS vit DANS la section) ; `premium/VorausblickPremium.jsx` (section). Scène :
`etape6/__tests__/browser/vorausblick.html?s=abw[&prem=1]`.

**AN (4) — 6.P7 Dispoteam, un message devient une tâche liée à son objet** : dans Team (fil à deux), « Als Aufgabe
übernehmen » vaut pour tout message REÇU qui porte un texte (Nachricht, Frage, Verweis, Empfehlung), pas seulement
l'Empfehlung. La tâche revient au message (`refTabelle` team_nachrichten, `refId` = id du message) et nomme son objet (le
Verweis : Schicht, Baustelle, Mitarbeiter, Fahrzeug, Dokument ; sinon le Bezug d'écran), avec le libellé que l'app a écrit.
Une tâche par message (`clientRequestId` dm-msg-<id>) ; la porte du module (`todoFehler`) juge. Fichiers :
`src/modules/zwillingRegler/q2/nachrichtAufgabe.js` ; `src/modules/dispoteam/komm/KommTeam.jsx` (3 lignes modifiées, 0 ajoutée ;
la branche AUS garde l'appel d'hier au caractère près). Le tri des demandes par heures en jeu est chez F5b.

**AN (5) — 6.A3 Tagesbericht, les objectifs du jour viennent de la boucle** : dans « Mein Tagesbericht », onglet Tag, SON
rapport seulement (jamais en lecture, jamais le rapport d'un autre), le bloc « Ziele des Tages · aus deinem Regelkreis » :
les objectifs de la boucle du profil principal (étape 4, `profilRegelkreis`) en écart aujourd'hui, avec leurs Fälle (et les
heures, marquées geschätzt, quand la règle en a), puis ses trois actions au plus. Source : la file que la coque lit déjà
(menueWelt → `kompassFuerProfil`, + `regelkreisLesen` pour les règles que la file ne donne pas au profil) — aucune lecture
neuve. « In Geplant übernehmen » passe la ligne au TagEditor par le geste existant (`geplantZusatz`) : elle s'ajoute au champ
Geplant de la première tâche du jour, comme une frappe ; jour futur ou sans tâche → aucun geste (l'écran le dit). File non lue
→ « Nicht gemessen » ; profil sans boucle → « kein Regelkreis ». Classes existantes du bloc Aufträge : aucune règle CSS.
Fichiers : `src/modules/zwillingRegler/q2/zieleDesTages.js`, `q2/ZieleDesTages.jsx` ; `tagesbericht/components/MeinTagesbericht.jsx`
(4 lignes modifiées, 1 ajoutée ; AUS : l'empreinte d'hier). Scène : `tagesbericht/__tests__/browser/q2-ziele.html?q2=1[&k=design][&leer=1]`.

**AN (6) — 6.L4 Abschluss, ce qui empêche de clore, par titulaire, avec la date** : sous les points du Monatsabschluss
(mois ouvert, Prüfung présente), le bloc « Was den Abschluss aufhält · nach Zuständigen ». Chaque point ouvert de la
Prüfung que l'écran a DÉJÀ calculée (`abschlussPruefung` : aucun calcul de plus, aucun montant) est rangé chez ses
titulaires : les profils dont la matrice des droits LIVE (`profileMitAnsicht`) ouvre la vue où ses cas se traitent (la table
des lieux de l'écran ; Prüfassistent et Klärungen : la vue Lohn). Geschäftsführung, Administrator et QM, qui ouvrent tout,
ne sont nommés que si personne d'autre ne tient la vue ; un point sans titulaire est dit. Date : l'app ne tient pas de date
de clôture saisie ; la règle est le mois calendaire (`abschliessbarAb`) → « Abschluss geplant ab » (mois en cours) ou
« Abschluss möglich seit » (rouge s'il reste des points) — l'écran le dit. Fichiers : `src/modules/zwillingRegler/q2/abschlussHindernisse.js`,
`q2/AbschlussHindernisse.jsx` ; `abschluss/components/MonatsAbschluss.jsx` (2 lignes modifiées, 0 ajoutée). Rien sous lohn.
Scène : `abschluss/__tests__/browser/q2-hindernisse.html?q2=1[&leer=1]`.

**AN (7) — 6.V2 Datencenter / Dateien, le document reçu ferme sa demande** : au même endroit que les clés de la nuit
21.11 (`verwaltungRepository.dokumentSpeichern`), la pièce enregistrée lit les demandes ENCORE OUVERTES (cloches
`dokument_angefordert` et `unterlage_angefordert`), ferme celles qu'elle règle — même personne, même type, pièce neuve ou
nouvelle date ; Datencenter : l'entrée renouvelée ou une plus ancienne du type — et écrit au Verlauf « Anforderung erfüllt »
(`anforderung_erfuellt`) : la pièce, la personne, les demandes fermées. Pièce médicale : ni type ni id de demande (le nombre
seul). Rien d'ouvert → rien d'écrit. Ne lève jamais. Sous Q2, ce chemin remplace l'appel des deux clés de la nuit 21.11 ;
AUS : l'appel d'hier. Fichiers : `src/modules/zwillingRegler/q2/anforderungErfuellt.js` ; `verwaltung/repository.js`
(2 lignes modifiées, 0 ajoutée) ; `verlauf/aktionen.js` (le libellé, 1 ligne). Pas d'écran neuf : la demande disparaît là où
elle se lisait, la ligne se lit au Verlauf.

**AN (8) — 6.V4 Notation, des points objectifs proposés depuis les faits** : sur l'écran Notation, le bloc « Aus erfassten
Fakten · nur Vorschläge ». Le barème connaît des sources objectives qu'aucune porte ne proposait ; seulement ce que l'app a
déjà enregistré, par personne : une Kraftstoff-Anfrage dont le Beleg manque depuis au moins 7 jours (la règle du module,
`belegFehltSeitTagen`, lue au Leitstand ; clé = l'Anfrage, refTabelle « fuelreq » — la MÊME que la mesure de la ligne 124 :
un fait, une clé ; jamais un montant) et un Nachweis échu non renouvelé de la Personalakte planifiable (jamais un type médical). « LN verspätet » n'est pas
enregistré par personne : rien n'est proposé, l'écran le dit. Un fait déjà proposé ou compté ne revient pas ; source
désactivée ou à 0 point : rien. « Vorschlagen » crée une proposition (`notationRepository.faktVorschlagen`, compte Mitarbeiter
refusé, une par fait, trace `notenvorschlag_erstellt`) qui rejoint « Notenpunkt vorgeschlagen » ; la décision (n°20,
`ereignisEntscheiden`) pose le point de SA source (hier : toujours la ponctualité — inchangé pour elle). Sources illisibles :
l'écran le dit. Fichiers : `src/modules/zwillingRegler/q2/notationFakten.js`, `q2/NotationFakten.jsx` ;
`notation/repository.js` (la porte `faktVorschlagen` ajoutée, 2 lignes de la décision modifiées) ;
`notation/components/StellungnahmeBereich.jsx` (4 lignes modifiées, 0 ajoutée). Scène : `notation/__tests__/browser/q2-fakten.html?q2=1`.

Répartition avec MESURE (ligne 124, z1/mesure-1213), arbitrée par Z1 : une seule source qui PROPOSE — ce bloc
(`faktVorschlagen` → `notenVorschlaege`) ; MESURE COMPTE (proposé, décidé, délai). Même fait = même clé (quelle + refId).

**AN (9) — 6.K2 Chat, le problème déclaré devient un événement de la boucle, lié à sa Schicht** : « Problem melden »
(chat/einreichen.js → fil Disposition, thème « problem ») écrivait un message que seul l'avertissement du Cockpit comptait.
Sous la clé, la règle `problem_gemeldet` (lib/entscheidungen.js, `Q2_REGELN`, `nurWennGefragt`, `pastille: false` : le
Cockpit l'annonce déjà) entre dans la file : un fait par message « problem » non lu du Mitarbeiter (la définition du
Cockpit), chez l'Einsatzleitung (`besitzer`), ziel `msgs`. Chaque fait est lié à la Schicht que le PLAN donne à la personne
ce jour-là (`chat/logic.js#maSchichten`, le fil `s_<KW>_b<block>_t<tag>`) : une seule ce jour → Baustelle et Schicht nommées ;
aucune ou plusieurs → « ohne Schicht » (jamais devinée). Le texte libre ne sort jamais (il peut porter une donnée de santé).
Source livrée par `useC2Quellen` (state:msgs, la clé de cache `["q2","msgs"]`) seulement sous la clé ET pour un profil qui
lit le thème « problem » (`themenVon`) ; AUS : le même objet gelé vide, aucune requête. Fichiers :
`src/modules/zwillingRegler/q2/chatProblem.js` ; `src/lib/entscheidungen.js` (2 lignes modifiées, le tableau `Q2_REGELN` ajouté) ;
`src/hooks/useC2Quellen.js` (3 lignes modifiées, 4 ajoutées). App.jsx : 0 ligne. Pas d'écran neuf : le fait vit dans la file
(Entscheidungsfeld, Kompass, Regelkreis).

**AN (10) — ligne 140 du tri de C, « une seule file » : la file vient du serveur seul** (avec `zwilling:ein_zustand_1213`).
Hier (étape 2), chaque écran calculait sa file LOCALE, la publiait, puis la FUSIONNAIT avec la file du serveur. Sous la clé
Q2, le navigateur mesure et publie toujours (`zustandBeobachten`), mais `entscheidungenFuer` rend la file que
`zwilling_fakten_lesen` a servie à ce profil, seule (`zustandNurServer` : mêmes identifiants, même filtre d'atteignabilité,
sans doublon) — Kompass, Lage, bande et pastilles lisent donc une seule file, celle du serveur. Serveur pas encore lu, ou
profil hors du compte : la file d'hier, sans mélange. La porte de publication relit la file dès qu'elle a publié (sinon
jusqu'à trois minutes d'écart). Sans `zwilling:ein_zustand_1213`, rien ne change. Fichiers : `zwillingZustand/zustand.js`
(`zustandNurServer` ajoutée) ; `lib/entscheidungen.js` (1 ligne modifiée, 1 ajoutée) ; `zwillingZustand/laden.js` (2 lignes
modifiées).

**AN (11) — ligne 144 du tri de C : « Mein digitaler Zwilling » et le Netz-Cockpit lisent les FAITS dans la file unique**
(avec `zwilling:ein_zustand_1213`). Règle de Z1 : ils lisent dans la file ce qu'elle porte et gardent leur propre lecture
pour ce qu'elle ne porte pas ; aucun geste n'est retiré.
· Mein Zwilling — une étape que la file porte (fait `netz:<Ablauf>#<n>` ↔ objet `kette:<Ablauf>:folge_<n>`) prend le titre,
  la Frist et l'ordre de la file ; ses deux gestes (« Erledigt melden », « … weitergeben ») agissent sur le même objet. Une
  étape que ma lecture sert sans que la file la porte (Vertretung par fonction, chaîne hors file) reste, avec ses gestes,
  après. Une étape de la file qui n'est pas à ma fonction ce jour n'est pas ajoutée : la Lage la montre (même file, ligne
  140). Aufträge, Signale, Vertretung : la lecture propre (`tagesbericht_mein_zwilling_lesen`), inchangée. Après un geste,
  l'écran relit sa lecture ET la file. S'applique aux quatre rendus (Fokus, D1, Premium, classique) : la donnée change,
  pas le dessin.
· Netz-Cockpit — « Laufende Abläufe » : « Jetzt » d'un Ablauf que la file porte est l'étape ouverte la plus petite de la
  file ; un Ablauf hors file (la Leitung voit tous les Abläufe, la file seulement ceux de ses profils) garde la lecture
  d'hier. « Wartet auf dich » (propositions du Netz, validations du moteur) et « Probleme » : la lecture propre — la file
  ne les porte pas.
File non lue, profil hors du compte, lecture tombée : rien ne change. Pas de nouvel écran (les mêmes cartes, d'autres
valeurs) : pas de capture.
**Reste nommé (PARTIEL, arbitrage Z1 voie 2)** : les Schritte servis par fonction (titulaire, Vertretung D1) que la file ne
porte pas restent sur `tagesbericht_mein_zwilling_lesen` — cause : découpage par fonction (Schritte) contre découpage par
profil (file `zwilling_fakten`). La part « ce que la file porte d'autre » est déjà montrée par R3 (« Auch in deiner Liste »).
Aucun geste retiré ; pas de migration serveur. Fichiers : `zwillingRegler/q2/schlangeSchirme.js` (pur) et `q2/useSchlange.js` (neufs) ;
`tagesbericht/components/MeinZwilling.jsx` (2 lignes modifiées, 1 ajoutée) ; `tagesbericht/components/NetzCockpit.jsx`
(3 lignes modifiées, 0 ajoutée).
**Suite t7 (13.12, lignes 144 + 188, ordre de la propriétaire : FAIT)** — même clé (q2_konzept + ein_zustand) : Mein Zwilling
lit `zwilling_mein_zwilling_profil_lesen()` (migration additive `20261213731000`, numéro donné par Z1 ; inverse sans
effacement). Même forme de réponse que la RPC d'hier ; **Schritte, Aufträge et Vertretung viennent de la file servie à mes
profils** (la règle unique `zwilling_verteil_profile` + la Vertretung de profil, même filtre que `zwilling_fakten_lesen`) :
· Schritte : les faits `kette_schritt_wartet` servis à moi, complétés depuis l'état (aufgabe_id, Funktion, nächster Schritt) ;
  jamais paie/geld ; Frist effective comme hier.
· Aufträge : miroir neuf dans la file (`quelle` ereignis, `regel` auftrag_offen) — destinataire = un profil : la ligne du
  catalogue `7459117e5a` (« Auftrag der Leitung: Übernehmen ») restreinte au profil de l'étape (④ de 121300 : Abteilung de
  la Funktion, sinon la besitzerRolle) ; jamais une Funktion du Tagesbericht comme destinataire, aucune table
  fonction→profil neuve ; ni texte libre ni nom (titre « Auftrag an <Funktion> », référence = md5 tronqué) ; fermé quand il
  est übernommen. « Übernehmen » reste jugé par Funktion (`tagesbericht_auftrag_uebernehmen`, aucun droit neuf) : un Auftrag
  que la file me sert sans que je porte la Funktion s'affiche « Übernehmen nur durch Träger der Funktion », sans bouton.
· Vertretung : celle de la file (`zwilling_vertretung`) — qui je couvre aujourd'hui, qui couvre mes profils ; des libellés
  de profil, jamais une personne.
**Reste nommé (règle Z1)** : ce que la RPC d'hier me donne par ma Funktion et que la file ne me sert pas (pas de ligne au
catalogue, ou ligne d'un autre profil) reste affiché, marqué « über deine Funktion » — aucun geste retiré. Serveur sans la
RPC neuve (ou clé éteinte au serveur) : la lecture d'hier. Les quatre rendus (classique, Premium, D1, Fokus) suivent la même
règle. Fichiers : migration + inverse ; `zwillingRegler/q2/meinZwillingProfil.js` (neuf) ; `tagesbericht/repository.js` (une
méthode) ; `MeinZwilling.jsx` (4 lignes modifiées, 0 ajoutée), `MeinZwillingPremium.jsx`, `MeinZwillingFokus.jsx`,
`premium/MeinZwillingD1.jsx` (1 à 2 lignes modifiées, 0 ajoutée). Bancs : `src/__tests__/q2-t7-1213/l144-mein-zwilling-profil-pglite.test.js`
(6/6), `tagesbericht/__tests__/t7-mein-zwilling-profil-1213.test.jsx` (7/7), `…-browser.test.js` (18/18 : std, Premium, D1 ;
390, 1440, 2560 ; clair et sombre) — UTC et Berlin. Captures : `docs/z1-rapports/captures-l144-t7-1213/`.

**AN (12) — ligne 83 du tri de C (Q2 5.G1) : la bande Zwilling en tête porte aussi la PRÉVISION** (état et meilleure
action y étaient). Rien n'est recalculé : le Vorausblick de la Lage (étape 6, `vorausblickRechnen`) dépose son dernier
résultat (`q2/bandPrognose.js`, `vorausblickMelden`, clé AN seulement) et la bande de chaque écran en lit sa part, en une
ligne sous l'état (classique `zmb-prognose`, premium `zp-satz`) : Planung → la première KW avec Lücke (« Prognose: KW 52
fehlen 3 (Funktion, Funktion) · 2 Wochen mit Lücke ») ou « gedeckt » ; Abwesenheit → les absences connues (6.P4) qui
touchent une Schicht ; Nachweise → les pièces qui expirent avant une Schicht planifiée (nombre, première date, jamais le
nom de la pièce ni de la personne) ; Projekte → les LV-Budgets, seulement si le Vorausblick les a lus. Pas encore calculé
sur cet appareil : « Prognose noch nicht berechnet — sie entsteht im Vorausblick der Lage. » ; source non lue : « nicht
gemessen ». Paie, écran sans prévision, profil qui n'atteint pas la Lage : rien. Fichiers : `q2/bandPrognose.js` (neuf) ;
`etape5/ZwillingModulBand.jsx` (4 lignes modifiées, 0 ajoutée) ; `premium/BandPremium.jsx` (2 modifiées) ;
`etape6/components/Vorausblick.jsx` (2 modifiées). Scène `src/modules/zwillingRegler/__tests__/browser/q2-band-prognose.html?v=plan|dokumente|abwesenheiten&prem=1&vb=0`.
Captures : `docs/z1-rapports/captures-q2-1213/band-prognose-{plan,premium,offen}-{2560,1920,1440,390}-{hell,dunkel}.png` —
relues : la ligne sous l'état, en rouge pour une Lücke, sans débordement, aucune erreur de console.

**AN (13) — ligne 80 du tri de C (Q2 5.10) : rejouer N'IMPORTE QUELLE semaine close, pas seulement la Vorwoche.**
Sous le curseur du Leitstand (classique, D1 premium, Leitstand premium) : « ‹ Frühere Woche » / « Spätere Woche › ».
Le curseur passe à `woche:<lundi>` ; `zeitraumFenster` rend alors la semaine ENTIÈRE (lundi–dimanche, aucune prévision)
et tout le Leitstand (chaîne, tuiles, exceptions, poids) est recalculé par les MÊMES fonctions que la Vorwoche d'hier
(`ketteVoll`, banc ③ : même semaine, mêmes chiffres). Seules les semaines que le plan chargé contient sont proposées ;
« Spätere Woche » retombe sur « Vorwoche » puis « Diese Woche ». Pour une semaine rejouée, « Damals gesichert, heute
nachgespielt » : la chaîne écrite UNE fois à la clôture (`zwilling_kette_woche`, jamais réécrite) contre la même semaine
avec le stand d'aujourd'hui, maillon par maillon (un écart est marqué) ; rien de gesichert → l'écran le dit. Aucune
lecture nouvelle ; les heures de la chaîne seulement (ni paie, ni santé, ni personne). « Par qui, quand » (fermé sur
autorisation de Z1, migration additive `20261213730200_q2_kette_woche_wer_wann`) : la MÊME lecture
`zwilling_kette_woche_lesen` (mêmes gardes, même signature, mêmes droits ; aucune table, colonne ni RLS touchée — les
colonnes `geschrieben_am` / `geschrieben_von` existaient depuis 20261213140000) rend aussi, par ligne, l'instant
d'écriture, le PROFIL principal de l'auteur (jamais un nom ni un uuid) et ses Vertretungen ce jour-là ; l'écran dit
« Gesichert am 30.11.2026, 08:14 · von: Geschäftsführung (in Vertretung für: …) », ou, serveur d'avant la migration,
« Wer und wann gesichert hat: vom Server nicht geliefert. ». Inverse : `supabase/rollback/20261213730200_…_inverse.sql`
(la lecture d'avant, rien d'effacé). La migration n'est appliquée nulle part. Banc PGlite
`src/modules/zwillingRegler/leitstand/__tests__/q2-kette-woche-wer-wann-pglite.test.js`. Capture
`leitstand-wer-wann-{2560,1920,1440,390}-{hell,dunkel}.png` (scène `?q2=1&wer=1&z=woche:2026-11-23`) — relue. Fichiers : `q2/wocheNachspielen.js` et `q2/WocheNachspielen.jsx`
(neufs) ; `leitstand/ausnahmen.js` (2 lignes modifiées) ; `leitstand/Leitstand.jsx` (4 modifiées) ;
`premium/LeitstandPremium.jsx` (4 modifiées) ; `leitstandPremium/LeitstandPremium.jsx` (3 modifiées). Scène :
`src/modules/zwillingRegler/leitstand/__tests__/browser/leitstand.html?q2=1&z=woche:2026-11-23` (`&premium=1`, `&prem=1`).
Captures : `docs/z1-rapports/captures-q2-1213/leitstand-woche-nachspielen{,-premium,-d1}-{2560,1920,1440,390}-{hell,dunkel}.png`
— relues : gestes, KW et phrase, tableau damals/heute, aucun débordement, aucune erreur de console.

**AN (14) — ligne 93 du tri de C (Q2 6.P4) : Abwesenheit, la COUVERTURE — remplaçants classés par effet** pour une
Urlaub à accorder et pour un Ausfall sans motif. Rien n'est recalculé : le moteur est celui de HF3 (« Ersatz nach
Wirkung », serveur `zwilling_ersatz_optionen` / `zwilling_ersatz_fuer_fakt`, migration 20261213640300) ; le client
`verhalten/ersatzNachWirkung.js` est la copie IDENTIQUE de celle de hotfix-regler et de F5b. Il classe par la semaine la
moins chargée, n'écarte personne de déjà planifié, ne lit ni tarif ni motif.
· Urlaub (aperçu raccord 7, sous la carte « Was diese Entscheidung bewirkt ») : les cases du Wochenplan de la personne
  dans la période (`q2/abwesenheitErsatz.js`, `zellenImZeitraum` : semaine, bloc, jour, rang ; storniert exclue) ; trois
  Schichten au plus, chacune avec ses remplaçants ; « und n weitere Schicht(en) — im Wochenplan ». Aucune Schicht : rien.
· Ausfall sans motif : sous le fait « ausfall » de la file, dans la liste de la bande Zwilling (classique et premium) —
  le serveur retrouve la case par le fait (référence hachée, aucun nom). Écran de paie : rien.
Lecture seule : le choix reste un geste du Wochenplan. LIMITE nommée : le moteur serveur (640300) et ses clés
(`zwilling:leitstand_voll_1213` et `zwilling:q6_konzept_1213`) sont sur hotfix-regler ; d'ici la fusion, et clés
éteintes, le panneau affiche le refus du serveur en allemand (« Ersatzvorschläge nicht lesbar — bitte erneut versuchen. »
/ « … gerade ausgeschaltet. »), jamais un faux classement — comme F5b. `AbwesenheitenView.jsx` non touché. Fichiers :
`q2/abwesenheitErsatz.js`, `q2/AbwesenheitErsatz.jsx`, `verhalten/ersatzNachWirkung.js` (neufs) ;
`etape5/ImpaktVorschau.jsx` (2 lignes modifiées) ; `etape5/ZwillingModulBand.jsx` (2) ; `premium/BandPremium.jsx` (2).
Scène `src/modules/zwillingRegler/__tests__/browser/q2-abwesenheit-ersatz.html?v=urlaub|srv|band&prem=1`. Captures :
`docs/z1-rapports/captures-q2-1213/abwesenheit-ersatz-{urlaub,server,band,band-premium}-*` — relues (le refus d'avant la
fusion ; la réponse du serveur injectée : rangs, « weitere frei », « niemand frei » ; sans débordement).

**AN (15) — ligne 89 du tri de C (maquette 5.M) : l'aperçu d'une demande d'Urlaub porte TROIS options.** Aux deux
d'hier (Genehmigen, Ablehnen), `urlaubImpakt` ajoute « In Prüfung lassen — erst den Ersatz klären » : le geste réel déjà
sous la demande (« → in Prüfung », statut in_pruefung) — rien n'est décidé, aucune heure ne s'ouvre, l'Einsatzleitung
clarifie le remplacement (la Deckung de la ligne 93 dit qui pourrait remplacer). Rangée par effet avec les deux autres
(`nachWirkung`). Pas de titulaire nouveau. AUS : les deux options d'hier, à l'objet près. Fichier : `raccord7/stimme.js`
(1 ligne modifiée — l'import —, 11 ajoutées : `urlaubPruefenOption` et son appel). LIMITE nommée : le volet « Einsatz freigeben /
ablehnen » d'`AbwesenheitenView.jsx` (freigabeImpakt) reste non monté — fichier sous la garde de paie, non touché.
Captures : `docs/z1-rapports/captures-q2-1213/urlaub-drei-optionen-{2560,1920,1440,390}-{hell,dunkel}.png` (carte ouverte,
scène `q2-abwesenheit-ersatz.html?v=urlaub&offen=1`) — relues.

**AUS** (absente, « aus », mal écrite) : les trois sortes d'hier, au caractère près ; le Brett d'hier, au caractère près
(aucune lecture du plan).

**Hors clé (correction d'affichage)** : `reglerPremium/stil.js` — à 390 px, l'écart sous un chiffre (« −96 ») était coupé
quand la marque « besser » le précédait ; il passe à la ligne.

**Bancs** : `src/modules/zwillingRegler/__tests__/q2-konzept-1213.test.jsx`, `src/modules/anschlaege/__tests__/q2-aushang-schichten-gefahr-1213.test.jsx`, `src/modules/zwillingRegler/__tests__/q2-abwesenheit-prognose-1213.test.jsx`, `src/modules/dispoteam/__tests__/q2-nachricht-aufgabe-1213.test.js`, `src/modules/tagesbericht/__tests__/q2-ziele-des-tages-1213.test.jsx`, `src/modules/abschluss/__tests__/q2-abschluss-hindernisse-1213.test.jsx`, `src/modules/verwaltung/__tests__/q2-anforderung-erfuellt-1213.test.js`, `src/modules/notation/__tests__/q2-notation-fakten-1213.test.jsx`, `src/modules/zwillingRegler/__tests__/q2-chat-problem-1213.test.jsx`, `src/modules/zwillingZustand/__tests__/q2-eine-schlange-1213.test.jsx`, `src/modules/tagesbericht/__tests__/q2-schlange-schirme-1213.test.jsx`, `src/modules/zwillingRegler/__tests__/q2-band-prognose-1213.test.jsx`, `src/modules/zwillingRegler/__tests__/q2-woche-nachspielen-1213.test.jsx`, `src/modules/zwillingRegler/__tests__/q2-abwesenheit-ersatz-1213.test.jsx`, `src/modules/zwillingRegler/__tests__/q2-urlaub-optionen-1213.test.jsx`. Scène du Brett : `src/modules/anschlaege/__tests__/browser/q2-brett.html?q2=1&auf=1`. Scène : `hotfix-regler.html?tab=vergleich&premium=1&q2=1&nb=1`.
Captures : `docs/z1-rapports/captures-q2-1213/` (2560×1080, 1920×1080, 1440, 390 ; clair et sombre).

**AN (16) — ligne 63 du tri de C : « nie erreicht » dit sa CAUSE PRINCIPALE.** Sous le signal « In den letzten Wochen
nie erreicht » (classique, D1 premium, Leitstand premium), une phrase : « Hauptursache im gewählten Zeitraum: <cause>
(− h · % des Verlusts) ». Source : `verlusteJeGlied(...).jeRegel` que l'écran calcule DÉJÀ pour la colonne « Verlust je
Ursache » (`src/modules/zwillingRegler/q2/hauptursache.js`, pur). La cause est celle du Zeitraum affiché : l'historique
`zwilling_kette_woche` ne garde que des heures, aucune cause par semaine — la phrase le dit (« im gewählten Zeitraum »).
Sans Zuordnung je Schicht : « Hauptursache: nicht bestimmbar … » ; sans perte : « … kein Verlust an diesem Glied ».
Banc : `src/modules/zwillingRegler/__tests__/q2-hauptursache-1213.test.jsx`. Scène : `leitstand.html?q2=1&nie=1&glied=5`
(`&prem=1`, `&premium=1`). Captures `leitstand-hauptursache{,-d1,-premium}-*`.

**AN (17) — ligne 61 du tri de C : chaque Soll du Leitstand affiche aussi sa DATE** (l'origine et la valeur atteignable
y étaient déjà). `src/modules/zwillingRegler/q2/sollDatum.js`, pur : Soll de la Leitung → « am 27.11.2026 »
(`zwilling_soll.geaendert_am`, jour de Berlin) ; dérivé du Gesamt-Soll → « Gesamt-Soll vom … » ; tiré de l'historique →
« Verlauf bis Woche vom … » (la dernière semaine servie de `zwilling_kette_woche`) ; Vertrag, Fristen, Startwert : aucune
date tenue → « ohne Datum ». Écrans : Leitstand classique, D1 premium, Leitstand premium, onglet Glieder du Regler.
Banc : `src/modules/zwillingRegler/__tests__/q2-soll-datum-1213.test.jsx`. Captures `leitstand-soll-datum{,-d1,-premium}-*`,
`regler-glieder-soll-datum-*`.

**AN (18) — ligne 68 du tri de C : l'effet rejoué sur les quatre dernières semaines, pour les Fristen qui n'en avaient pas.**
HF2 (556c4728ae, sur hotfix-profil) rejoue « schritt » et les deux Ziele de la chaîne (plan_bestaetigt, ln_3t). Ici, dans
l'onglet Fristen du Regler (vue fix2 et premium), avant « Speichern » : « Vor dem Speichern: die letzten vier Wochen »,
« Heute » (valeur en vigueur : réglage firma, sinon le Standard) / « Mit diesem Wert », pour vorwarnung (fuhrpark,
nachweis, abfahrt), objektiv (entscheidung_2t, blockiert_2t, abwesenheit_tag, ruecklauf_2t, beleg_48h, nk_5t), relance
(nachtrag) et veraltet (messung). Calcul au serveur : **migration additive `20261213731200_q2_frist_rejeu.sql`** —
`zwilling_frist_rejeu(p_art, p_element, p_einheit, p_alt, p_neu)`, lecture seule, des nombres (anzahl, spaet, quote),
jamais un nom ni un identifiant ; données : `zwilling_fakten` (erste_am, geschlossen_am, frist ; faits protégés exclus) et
`nachtrag_verlauf` ; garde du Regler (42501 / 55000) puis clé q2 (55000) ; hors catalogue / hors borne : 22023.
Inverse `supabase/rollback/20261213731200_q2_frist_rejeu_inverse.sql` (retire les deux fonctions neuves, aucune donnée).
LIMITES dites à l'écran : « Veraltet nach » — aucun historique des moments de mesure : rejeu sur les faits ouverts
d'AUJOURD'HUI ; « vorschuss_2t » — aucun fait daté : « keine datierten Fälle ». Mise en commun avec HF2 à la fusion :
la branche « autres sortes » de FristDurchspielen (« noch kein Nachspielen ») est couverte par ce bloc sous la clé q2.
Bancs : `src/modules/zwillingRegler/__tests__/q2-frist-rejeu-1213-pglite.test.js` (serveur),
`src/modules/zwillingRegler/__tests__/q2-frist-rejeu-1213.test.jsx` (client). Scène :
`hotfix-regler.html?tab=fristen&q2=1` (`&premium=1`). Captures `regler-frist-rejeu{,-premium}-*`.

**Retour** : retirer la clé de `read_from`. Rien côté serveur.
