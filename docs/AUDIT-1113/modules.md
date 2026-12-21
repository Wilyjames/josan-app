# AUDIT-1113 — lot « modules » (M2.a2-modules, 2e tour)

Code audité : `a/train36-1112` @ee18deeb2cb718abf7c7435d8e0b1334a7e5c267. Branche `m2/a2-modules-1113`.
Lecture seule : rien n'est changé dans `src/` sauf un banc rouge (`*.rouge.test.js`). Aucune migration.
Bancs lancés sous le piège officiel (`m2/piege-proxys-1112` @fe84f2af50, `scripts/profils-1111/lanceur-sur.sh`),
`env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY`, `node node_modules/vitest/vitest.mjs run`. Chaque passage : « tentatives sortantes : 0 ».

## 1. Périmètre et lecture

Tous les fichiers du périmètre ont été lus en entier (bancs existants compris) :

| module | fichiers | monté où | qui le voit |
|---|---|---|---|
| `pflichten` | index, anker, PflichtenDeckung.jsx (+1 banc) | dossier MA de la Verwaltung (`VerwaltungBereich.jsx:1301`) | profils qui ouvrent le dossier MA (Büro/Verwaltung, GF, Admin) ; MA, Dispo : non |
| `schale` | 15 fichiers | **seuls 5 sont montés** : `wochenziel.js`, `startadressen.js`, `ZeitumstellungHinweis.jsx`, `mitteilung-themen.js` (App.jsx:525, DispoFaden.jsx), `gruppen.js` (cité par `geraete-konto.js`) | plan (Dispo, TL, Büro, GF, Admin) ; fil MA ↔ Dispo |
| `tutorial-integriert` | 5 fichiers | coque, tous les profils | tous |
| `geraet` | 2 fichiers | carte « Benachrichtigungen » des comptes (App.jsx:18037, 21854), interrupteur `geraet:berechtigungen` AUS | tous (une fois allumé) |
| `rueckgaengig` | angebot.js, RueckgaengigLeiste.jsx (+4 bancs) | plan (App.jsx:8346, 12160), Baustellen-Adressen (`BaustellenAdressenPanel.jsx:71-101`), interrupteur `ui:toast_rueckgaengig` AUS | Dispo/TL/Büro/GF/Admin qui écrivent le plan ; archive : droit plan ou verwaltung |
| `maTabbarB2` | demoDaten.js (+1 banc) | aucun écran (données de démo lues par `seedPalette.maTeamB2.js`) | personne |
| `maTeamB2` | 27 fichiers | `TeamMaB1.jsx:207-212` (app MA) | MA ; en Ansicht (viewAs) : lecture seule |
| `src/audit-kosten` | 7 bancs | aucun écran | — |

Hors périmètre, lu pour suivre une promesse : `App.jsx` 2355-2440 (file de sauvegarde de la semaine), 6960-6973, 8236-8350, 8377-8425, 9517-9540, 11290-11314, 12011-12013, 12140-12162 ; `stammdaten/archivRueckgaengig.js` et `BaustellenAdressenPanel.jsx` ; `lib/pflichten/deckung.js:535-580` ; `lib/lohn.js:1076-1079` ; `lib/tutorial/{lauf,seiten,sichtRegister}.js` (clés) ; `maTeamB1/{TeamMaB1.jsx,chatsZeilen.js,useTeamMaChats.js}` ; `anschlaege/hooks.js:84-160`, `ln/hooks.js:1361-1391`.

## 2. Fiches (1 MAJEUR, 0 BLOQUANT, 9 mineures)

| id | gravité | fichier:ligne | ce que fait le code | ce qu'il devrait faire (source de l'exigence) | scénario | banc |
|---|---|---|---|---|---|---|
| FAUTE-A2-modules-01 | **MAJEUR** | `src/legacy/App.jsx:8302-8317` (`dupRueckgaengig`, `was:"del"`) ; effets posés par `meldeEntfernt` App.jsx:9517-9536 | « Rückgängig » après « Schicht löschen » remet le Kasten, personnes comprises. La suppression a déjà envoyé l'avis **kritisch** « du bist für diesen Einsatz NICHT mehr eingeplant » à chaque MA qui avait confirmé, et soldé la cloche « bitte bestätigen » de ceux qui n'avaient pas répondu (`schichtGlockenErledigen`, l.9524). L'annulation ne défait ni l'un ni l'autre. | Défaire le geste ENTIER (`rueckgaengig/angebot.js` en-tête ②/③) ; une cloche ne contredit jamais le plan (App.jsx:9520-9522, Wortlaut 477). Pour `del` : prévenir à nouveau les personnes rendues (avis + cloche à confirmer) ou retirer l'avis. | La Dispo supprime le mardi d'une Schicht confirmée et clique « Rückgängig » dans les 8 s. Le plan montre le MA, la Dispo voit « bestätigt », le MA garde « NICHT mehr eingeplant ». Il ne vient pas. Un MA qui n'avait pas encore répondu n'a plus rien à confirmer. Derrière `ui:toast_rueckgaengig` (AUS) : **ne pas allumer avant correction.** | `src/modules/rueckgaengig/__tests__/faute-a2-modules-01.rouge.test.js` (3 témoins verts + 1 rouge) |
| FAUTE-A2-modules-02 | mineur | `src/modules/rueckgaengig/angebot.js:68` | La garde « relire puis comparer » ne joue que si `stand` ET `standJetzt` sont fournis. Sans eux, `angebotAnnehmen` défait sans rien relire, sans le dire. | L'en-tête promet ③ « avant de défaire, on relit l'état » pour tout geste. `angebotBauen` devrait refuser une offre sans `stand`/`standJetzt` (rendre `null`), comme il refuse une offre sans `zurueck`. | Un futur appelant oublie `standJetzt` : son « Rückgängig » écrase ce qu'un collègue a changé entre-temps. Aujourd'hui, le seul appelant (`archivAngebot`) les fournit : aucun dégât actuel. | — |
| FAUTE-A2-modules-03 | mineur | `src/legacy/App.jsx:8302` (`dupRueckgaengig`) | Revérifie `nurLesen`, pas `monatSperrt`. | `delSchichtAusfuehren` redit la garde du mois clos « parce qu'entre le clic et l'exécution la clôture a pu tomber » (App.jsx:8380-8383, S99). Même raison pour l'annulation. | La clôture du mois tombe dans les 8 s : l'annulation réécrit un jour d'un mois clos. Fenêtre très courte. | — |
| FAUTE-A2-modules-04 | mineur | `src/modules/pflichten/components/PflichtenDeckung.jsx:250-255` | En-tête : `sperrend` d'abord, puis **toute** inconnue rend « nicht bewertet » (bleu), même s'il y a une ligne rouge `fehlt`/`abgelaufen` non bloquante. | S182-3 (même fichier, l.199-214) : « une exigence ne disparaît pas derrière un bon résumé ». Une ligne rouge connue doit passer avant le bleu (« teilweise » ou le pire résultat). | 4 obligations : 1 « nicht bewertet », 1 « Nachweis fehlt » non bloquante. Le titre dit « nicht bewertet » en bleu ; qui ne déplie pas ne voit pas le manque. | — |
| FAUTE-A2-modules-05 | mineur | `src/modules/schale/{mobbar.js, zaehler.js, gruppen.js (istOffen/umschalten/sichtbareEintraege), anker.js, components/Mobbar.jsx, SeitenGruppe.jsx, SchirmKopf.jsx}` | Aucun écran ne les monte (grep : seul un commentaire de `styles.js:11100`). Leurs bancs sont verts sur du code mort. Les promesses écrites (barre du bas à 4 places + « Mehr », repli des groupes mémorisé « 62 entrées puis 15 », compteur « nicht gemessen ») ne sont pas tenues par ce code. | Carte d'audit : ce qui est promis doit être à l'écran ou retiré. Dire où vivent la barre et le repli réels (App.jsx) ou retirer ces fichiers. | Un relecteur lit `mobbar.js` et croit la barre MA réglée par lui. | — |
| FAUTE-A2-modules-06 | mineur | `src/lib/tutorial/lauf.js:31`, `seiten.js:278` (lus par `tutorial-integriert/TutorialAnstoss.jsx:76-90`) | Progrès et « déjà proposé » sont gardés par APPAREIL (`josan:tutorial:*`), pas par compte. | Décision du 22.10 (c), écrite dans `schale/gruppen.js:78-83` : l'état d'affichage se range « PAR COMPTE, SUR L'APPAREIL » via `geraete-konto.js`. | Tablette partagée : le 2e MA ne voit pas la pastille « neu » ni le bon compteur « 3 / 7 » ; le progrès du 1er lui est montré. Ni droit ni argent. | — |
| FAUTE-A2-modules-07 | mineur | `src/modules/geraet/berechtigungen.js:43` + `GeraeteBerechtigungen.jsx:152` | Le motif est une phrase composée (titre + chemin) passée entière à `tt()` : clé jamais traduite. | Règle i18n de la maison (`schale/mitteilung-themen.js:25-30`) : gabarit avec marqueur, la valeur interpolée hors de la clé. | En polonais, la ligne « Kamera ist für diese App abgelehnt … » reste allemande. Interrupteur AUS. | — |
| FAUTE-A2-modules-08 | mineur | `src/modules/geraet/berechtigungen.js:98-103` | `getUserMedia` qui lève `NotFoundError` (aucune caméra/micro) rend « unbekannt » et laisse le bouton « Erlauben … ». | En-tête du même fichier (Wortlaut 460) : distinguer « auf diesem Gerät nicht verfügbar ». `NotFoundError`/`OverconstrainedError` → `NICHT_MOEGLICH`. | PC sans caméra : on peut redemander sans fin, sans motif. | — |
| FAUTE-A2-modules-09 | mineur | `src/modules/maTeamB2/useMaGruppe.js:34` | Toute erreur de `server.verlassen` (réseau compris) rend « Gruppe verlassen ist noch nicht freigeschaltet ». | Règle « jamais d'erreur avalée » : un refus réseau n'est pas « pas encore livré ». | Le MA hors réseau lit que le geste n'existe pas. | — |
| FAUTE-A2-modules-10 | mineur | `src/modules/maTeamB2/MaTeamUnterSchirm.jsx:65-72` + `useMaGruppe.js:23-24` | « Gelesen & verstanden » : si `server.bestaetigen` passe puis `server.lesen` échoue, l'écran dit « Bestätigung fehlgeschlagen ». La confirmation est pourtant posée. | Le message doit dire ce qui est vrai : « bestätigt — Ansicht nicht aktualisiert ». | Le MA croit sa lecture d'Unterweisung non signée et la refait (le serveur ne la double pas). | — |

## 3. Réponse à la question centrale, module par module

### rueckgaengig — une annulation peut-elle restaurer un état faux ou écraser une écriture plus récente ?
- **Écraser une écriture plus récente : non** (vu sur le code de ee18).
  - Plan : `dupRueckgaengig` compare la forme stockée (`packWeek`) du Kasten à la photo d'« après » et refuse si elle a changé (App.jsx:8309-8310). L'écriture passe par la file de semaine, avec fusion à trois voies et conflits montrés (App.jsx:2364-2376). Elle ne peut donc pas écraser en silence une écriture arrivée au serveur mais pas encore à l'écran.
  - Archive Baustelle : le geste inverse est rejoué par `mutiereStammdaten` sur des données FRAÎCHES (file CAS). Archiver ou désarchiver deux fois donne le même état. Rien n'est supprimé.
  - Une offre neuve remplace l'ancienne, et l'offre meurt à 8 s (minuterie + `angebotLebt`).
- **Restaurer un état faux : oui, pour les avis** → FAUTE-A2-modules-01 (MAJEUR). Garde optionnelle → 02. Mois clos non redit → 03.

### pflichten
Promesse : « que faut-il établir, avant quand, qui valide ». Jamais de faux zéro : une source muette donne une limite, pas un vide.
Vu, juste : les trois états sont visibles. Une recherche qui lève donne « nicht bewertet » ligne par ligne (l.195). Le geste n'existe que pour un document attendu et non couvert, et il est retiré si la porte refuse (`wacheFehler`, VerwaltungBereich.jsx:1312). Les pièces médicales sont masquées sous l'interrupteur `pflichten:medizin_unbewertet` (AUS, fiche D1 antérieure). Le « 0 obligation = gedeckt » est sous l'interrupteur D2 (AUS, connu).
Faute : 04.

### schale
Vu, juste :
- `wochenIndex` vise une semaine par son tag. Un tag disparu rend `-1`, et l'appelant le dit (App.jsx:2410).
- `startadressenMutation` est pure, applique par id, ignore un champ vide et compte seulement ce qui a vraiment été écrit (le toast App.jsx:11314 lit `angewandt`).
- `umstellungsNacht` calcule sur de vrais instants de Berlin (midi → midi). La phrase « gilt für Ruhezeit und Lohn » est tenue côté paie : `netMinutes(von,bis,datum)` compte en minutes réelles quand le jour est donné (lib/lohn.js:1078).
- `themenSatz` traduit le thème avant de le poser.

Faute : 05 (code mort). Hors périmètre, signalé seulement : `App.jsx:11312`. Une Baustelle dont un jour est verrouillé est retirée de la saisie groupée d'adresses sans le dire : le toast ne compte que les autres.

### tutorial-integriert
Promesse : expliquer l'écran réel, sans rien écrire.
Vu, juste :
- Aucune écriture : seulement sessionStorage et localStorage.
- Le voile se ferme au clic, Échap ferme, les flèches sont ignorées dans un champ.
- Une zone absente fait passer à l'étape suivante.
- Le halo laisse passer le clic vers le vrai bouton (`pointer-events:none`) : c'est l'écran réel, et le mode d'exercice est séparé (« Im Übungsmodus ausprobieren »). À trancher par le propriétaire si l'on veut bloquer les gestes réels pendant la visite. Ce n'est pas une faute de code.

Faute : 06.

### geraet
Vu, juste : rien n'est demandé au montage. On dit à quoi sert la permission avant de la demander. Un inconnu n'est jamais pris pour un refus (`permissions.query` qui lève → « unbekannt »). Le flux caméra ou micro est fermé tout de suite. Interrupteur AUS.
Fautes : 07, 08.

### maTabbarB2
Vu, juste : données de démo passives (pseudonymes MA-n), lues seulement par le seed de la palette. Aucune promesse à l'utilisateur.

### maTeamB2
Vu, juste :
- Ansicht (viewAs, profils TL, Büro, GF, Admin qui regardent l'app d'un MA) : le groupe et le Sakra-Kanal ne lisent rien et le disent. Le Brett est en lecture seule. Aucun geste n'est possible (`nurLesen` est vérifié dans chaque geste ET à l'écran).
- Unterweisung : le MA n'écrit pas et ne peut pas quitter le groupe (G7).
- Double envoi bloqué : verrou synchrone (`einmalSenden`) et id de brouillon réutilisé en cas d'échec.
- Le Sakra-Kanal n'apparaît que pour un Sakra (`useTeamMaChats.js:53`). Le filtre par destinataire est appliqué (`kanalSichtFuerLeser`).
- Brett : on retire une signature seulement avec un motif obligatoire. Une signature antérieure à un changement donne « bitte erneut lesen ».

Fautes : 09, 10.

## 4. src/audit-kosten — ce que les 7 bancs prouvent vraiment

Lancés sous le piège sur ee18 : **7 fichiers, 8 cas, tous VERTS**, tentatives sortantes : 0.
Leurs en-têtes disent « ROUGE attendu » : ils ont été écrits rouges (audit des coûts Unterkunft). Ils sont verts aujourd'hui, donc **ils gardent des corrections faites** :

| banc | fait gardé |
|---|---|
| f2-uk-plan-nach-vertragsende (UK1) | Une fin de bail retire les échéances d'après le terme. Témoin relevé hors banc : 12 échéances → 6. |
| f2-uk-korrektur-monat-doppel (UK2) | Corriger le mois d'un versement le reporte sur l'échéance du bon mois. « Zahlungsplan bis heute » ne double rien : une échéance par mois (témoin relevé). |
| f2-uk-legacy-zahlung-statistik (UK3) | Un loyer saisi pour une maison sans plan arrive à la Statistik. |
| f2-uk-miete-geaendert-plan-alt (UK4) | Une hausse de loyer met à jour les échéances futures, et 700 € sur 800 € dus donne « Teilbezahlt ». |
| k10 (2 cas) | Un séjour déplacé et un changement de maison préviennent le MA avec les nouvelles dates ou la nouvelle maison. |
| k14 | Le départ d'un MA retire aussi ses séjours futurs déjà datés. |
| k17 | Passer un bail à « Storniert » au crayon est refusé si un mois couvert est clos. |

Ce qu'ils NE prouvent PAS :
- tout tourne en mémoire (`setDemo(true)`, MEM) : rien sur la porte serveur, la file CAS, le miroir ni les droits par profil ;
- k17 simule le mois clos (`vi.spyOn(abschlussRepository…)`) : la garde serveur du mois clos n'est pas jouée ;
- aucun ne joue un profil (Dispo, Büro, GF…) ni un refus de droit.

Mineur de documentation, sans fiche : les en-têtes « ROUGE attendu » sont faux aujourd'hui. Ces 7 fichiers ne sont ni dans `travail/chef-36/gel/procedures-587.txt` ni dans `balayage-62.txt`. Ils tournent dans les passages complets du 36 (`final-A-tete4.txt`, `final-B.txt`, vérifié par grep sur le bus).

## 5. Bancs rouges

| banc | rouge sur ee18deeb2c | rouge aussi sur a5949920d9 (prod) ? | tentatives sortantes |
|---|---|---|---|
| `src/modules/rueckgaengig/__tests__/faute-a2-modules-01.rouge.test.js` | oui (1 rouge / 4, 3 témoins verts) | **oui** (T29 est en prod, interrupteur AUS) | 0 / 0 |

## 6. Ce qui n'a pas pu être lu ou joué
- Aucun écran n'a été ouvert : pas de navigateur, par règle. FAUTE-01 est prouvée par lecture de la source d'App.jsx, qui ne s'importe pas dans un banc (même méthode que `faute-t29-1.test.js`).
- `lib/pflichten/registre.js` et `deckung.js` hors `deckungsScore` : lus seulement pour ce que l'écran consomme (le lot lib est un autre audit).
- `lib/tutorial/*` : lu pour les clés de stockage seulement.
- Prod : aucune requête (non indispensable).
