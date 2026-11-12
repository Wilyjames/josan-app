# RAPPORT — a/l-revue-d-1111 (A.l-revue-d, part D de la revue lib)

Poste : fautes de la revue lib (a/rev-lib-1111 @1af4f418fd, a/mod-lib-1111 @00b80abd40) et fautes routées par M1/M2,
part D = racine de `src/lib` s–z (sauf storage.js, startWache.js, woche.js) + `dispo/**`, `planung/**`, `navigation/**`,
`pflichten/**`, `reparatur/**`, `umzug/**`. Chef : A.chef-lib.
Base : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30). Aucune PR, aucune migration, aucun geste prod/staging.

## LOT 1 — a/rev-lib-1111 rejouée sur la part D (FAIT)

| id | fichier (part D) | origine dans rev-lib | ici |
|---|---|---|---|
| K7 virgule allemande dans les volumes du contrat | vertrag.js | 06d20bf6a (entier) | cherry-pick -x 94b08b31b, PUIS interrupteur `vertrag_komma` AUS (e8e08d829) |
| K8 échéance d'Unterweisung lue au jour, 30.02 refusé | unterweisung-stand.js | 06d20bf6a | 94b08b31b |
| P001-5 journal hors ligne : la trace part à la table ; un « oui » sur erreur ne se garde pas | verlauf.js, verlaufTabelle.js | bc952d43e (entier) | cherry-pick -x 4bb103413 |
| F28 `zeileNachLoeschung` exportée | schichtSpeicher.js | e6efc23d2 (entier) | cherry-pick -x 61b22f56f |
| P084-05 hors ligne, pas d'erreur S1 interne | verlauf.js | c5a22d9ef (entier) | cherry-pick -x ae7c61a18 |
| G7 taux à trois décimales réaffiché juste | tarifZahl.js | bced4c0ab (mixte) | repris à la main, fca74f66a |
| T10 Treffpunkt sans parenthèse orpheline, « ! » hors du lien | treffpunkt.js | 6d12f7208 (mixte) | fca74f66a |
| K2 jamais « -0 » | zahlEingabe.js | 0e5d89256 (mixte) | fca74f66a |
| P091-4 « 25:00-99:00 » / durée nulle : pas de Schicht sur la carte | schichtSpuren.js | f16130df5 (mixte) | fca74f66a |
| M4 heure impossible → `uhrzeit_format` | schichtVollstaendig.js | eafb57eed (mixte) | fca74f66a |
| L3 pastille « App aktualisiert » après rechargement de la Versionswache | versionsWache.js | 73ef1685f (mixte) | fca74f66a |

Des commits mixtes je n'ai pris QUE les fichiers de la part D ; leurs autres fichiers (format.js, lohn.js, arbzg.js, woche.js,
rechte*.js, maSuche.js, …) sont aux parts A, B, C et aux fenêtres nommées. Les bancs mixtes de l'audit
(g1-g7, t5-t12, k1-k6, p091-4, m1-m4, l1-l3) lisent ces autres fichiers : je ne les ai pas repris ; leurs cas de la part D sont
dans le banc NEUF `src/__tests__/l-revue-d-1111/rev-lib-part-d.test.js` (11 cas rouges sur la base, 21 verts après).
50c7f2a8f7 / 892281e1f8 (startWache.js) : pas à moi (A.l-horsligne), non pris.

### Décision tranchée (PROTOCOLE §5) — K7 derrière un interrupteur AUS
rev-lib livrait K7 sans interrupteur (« BON »). Lire « 86,5 » comme 86,5 au lieu du défaut du contrat change un Soll mensuel,
un droit à congés, un solde AZK : c'est un calcul de paie → interrupteur `vertrag_komma`, AUS par défaut
(`VITE_VERTRAG_KOMMA=an`, banc : `vertragKommaSetzen`). AUS = la lecture d'hier au caractère près (banc AUS et AN).
Fiche : docs/schalter/vertrag-komma.md. Les écrans écrivent des NOMBRES (App.jsx:14022, :19337) : la bascule ne bouge un
chiffre que si un texte à virgule est arrivé autrement (import) — à compter en prod avant de basculer (c'est A qui bascule).
Jugés SANS effet de paie (pas d'interrupteur) : G7 (affichage du champ de tarif : sans la correction, « 19.125 » émis se
réaffichait « 19125 »), K2 (affichage), P091-4 (la carte ; la paie comptait déjà 0), M4 (liste des lacunes d'une Schicht).

### Preuve ZahlFeld (1411cd0469, rev-components)
1411cd0469 ne touche que src/components/ZahlFeld.jsx ; zahlEingabe.js ne change que `zahlAnzeige` (« -0 » → « 0 »).
Les 12 bancs qui lisent ZahlFeld sont dans la série des lecteurs ci-dessous.

## Boîte du bus
- P051-F5 (src/lib/smart/startTag.js:122, de M1.r16b) : pas ma part (smart/** = A.l-revue-a). Transférée à A.l-revue-a
  (20261111T035616Z-A_l-revue-d-A_l-revue-a-ykbr), ack avec note. Non touchée.
- P025-F2 (smart/beifahrer.js, de M1.r15a) : retirée par M1.chef-routeurs (pas ma part), ack sans rien faire.
- P021-F5 part lib (= P061-2 = P031-F2, schichtVollstaendig.js:67, transférée par M1.chef-routeurs) : FAITE — c'est M4
  du lot 1 (fca74f66a). Banc du parcours 021 (a/parcours-021-1111 @9dbd1a85ac, .rouge) repris vert :
  src/__tests__/l-revue-d-1111/p021-f5-uhrzeit-unmoeglich.test.js. La part App.jsx:10203 est à A.u-app2, P021-F1 (planMerge.js) au Lot J.

## LOT 2 — revue en profondeur de la part D (corrigé, banc rouge avant / vert après)

| id | fichier | défaut | banc |
|---|---|---|---|
| R1, R2 | treffpunkt.js | un lien finissant par SA parenthèse (« …/Hbf_(Koeln) ») la perdait ; « Tor 3 (https://…) links halten » laissait « Tor 3 ( links halten » | treffpunkt-klammern (3 rouges → verts) |
| V1 | verlauf.js | `verlaufNachholen` n'avait AUCUN appelant dans l'app : la trace gardée hors ligne (« verlauf:offen ») ne repartait jamais — et P084-05 rend le geste réussi sur la foi de cette file. Elle repart après toute écriture réussie du journal et à l'événement `online` (pause d'une minute après un rejeu sans effet). | verlauf-file-rejeu |
| V2 | verlauf.js:440, :1294 | `netzFehler` jugeait l'erreur ENVELOPPÉE (`verlauf_anhaengen : … statement timeout`, code 57014 dans `cause`) : un refus du serveur passait pour une panne réseau, le geste était dit réussi. Jugée maintenant sur `cause`. | verlauf-file-rejeu |
| V3 | verlauf.js | un rejeu redéposait la ligne sous un nouvel id : la file doublait à chaque rejeu refusé, et un rejeu hors ligne comptait « écrite » une ligne qui ne l'était pas. | verlauf-file-rejeu |
| U1 | unterwegs-mappe.js | la copie hors ligne d'une Schicht 22:00-06:00 était effacée à 00:00, en pleine Schicht (documents et Leistungsnachweis perdus sur la voie). Elle vit jusqu'à la fin de la Schicht, et pas plus. | revue-lot2 |
| S1 | sessionMeldungen.js | un 5xx du service d'authentification affichait « E-Mail oder Passwort falsch. » | revue-lot2 |
| W1 | planung/wochenVorschlag.js, wochenLots.js | un jour planifié par la seule marque « geplant » (jour dupliqué sans ses infos) était invisible au Planungsassistent (postes ouverts non proposés) | revue-lot2 |
| W2 | planung/wochenLots.js | « personne sans adresse de départ » ne lisait que `start` ; le reste de la maison lit `start || adresse` | revue-lot2 |
| PS1 | planung/planSatz.js | « von 22 bis 6 SA », « 22-6 SA », « 1,5 SA » rendaient 6, 6 et 5 postes | revue-lot2 |

### Décisions tranchées (PROTOCOLE §5)
- U1 : la conception L6 §5 dit « effacée à la fin de la journée ». Par analogie avec sakra-mappe.js (schichtenHeute : « la Schicht
  de nuit commencée hier qui n'est pas encore finie » reste dans la Mappe), la journée d'une Schicht de nuit finit à sa fin.
  Règle étroite : copie d'HIER seulement, Schicht qui passe minuit, préparée après son heure de fin (donc pas celle de la veille),
  fin non passée. Compte différent, avant-hier, Schicht de jour : effacée comme avant.
- S1 : pas de phrase neuve (le dictionnaire des cinq langues n'est pas à moi) : le 5xx prend la phrase du 402, déjà traduite
  (« Der Dienst ist vorübergehend gesperrt — das liegt NICHT an deinem Passwort … »).
- V1 : le rejeu se déclenche DANS verlauf.js (écriture réussie, `online`), sans toucher App.jsx ni main.jsx.
  Limite connue : une ligne gardée sous un autre compte du même appareil est rejouée sous le compte courant ; refusée par le
  serveur, elle reste en file (comme avant), retentée au plus une fois par minute.

## Défauts trouvés, NON corrigés ici (à router par le chef)
- D-1 — `schreibfile.js` : au dernier souffle (`spuelen(null,{letzterAtem:true})`) le notaire ne dépose que les valeurs EN
  ATTENTE ; une valeur déjà EN VOL (retirée de `wartend` avant l'écriture) n'est déposée nulle part tant que
  `writeWeekZusammengefuehrt` relit la semaine (planung.js:954 `readWeek`, réseau) — le dépôt pré-réseau de `sSet`
  (storage.js:819) n'arrive qu'APRÈS cette relecture. Page fermée pendant la relecture = cellule perdue (famille S10).
  La correction touche trois propriétaires : schreibfile.js (dire au notaire les valeurs en vol), planung.js `vormerkenWeek`
  (A.l-f19 : ne pas déposer par-dessus un dépôt de `sSet` déjà fait, sinon `ausstandErledigt(key,json)` ne le retire plus),
  App.jsx:2381 (A.u-app2). Déposer sans cette garde serait PIRE (une copie non fusionnée resterait en file) : rien fait seul.
- D-2 — `dispo/wocheErsetzenPlan.js:356` (outil d'import du classeur, scripts/dispo/woche-ersetzen.mjs) : avec UN seul
  candidat, un seul mot commun de 4 lettres suffit (« Thomas Becker » → relié à « Thomas Schmidt »). Non touché : la règle
  « une seule fiche proche → reliée » est la clause 528 tranchée par le propriétaire le 09.10 ; la resserrer (exiger tous les mots,
  comme `alleWoerter` le fait à plusieurs candidats) est une décision.
- D-3 — douteux, sans appelant fautif trouvé, non touchés : schichtStand.js:26 (« 2026-02-30T… » accepté), sollBesetzung.js:33
  (« 1,5 » fait tomber la ligne), stammdaten.js:248 (« 2026-02-31 »), versionsWache.js:71 (l'arrêt de `nachDerEingabe` jeté),
  verlauf.js:1026/1031 (`liveGrenze()` recalculée entre la fenêtre vive et l'archive).

## Migrations
Aucune.

## Bancs (codes nus) — tête du RENDU
- `npx vitest run src/__tests__/l-revue-d-1111 src/__tests__/mod-lib-1111 src/__tests__/rev-lib-1111` (11 fichiers) : 0
- preuves « rouge avant » sur les sources d'avant : rev-lib-part-d 11 rouges ; treffpunkt-klammern 3 ; verlauf-file-rejeu 3 ;
  revue-lot2 9 ; VW1 1
- lecteurs des 11 fichiers du lot 1 + ZahlFeld (`git grep -l`, 1 274 fichiers de banc, 4 commandes : 385 + 389 + 249 + 251) : 0, 0, 0, 0
- lecteurs de verlauf.js / verlaufTabelle.js après le rejeu de la file (922 fichiers, 3 commandes : 365 + 281 + 276) : 0, 0, 0
- lecteurs de unterwegs-mappe, sessionMeldungen, planung/* (23 fichiers) : 0
- `npx vitest run src/lib/planung src/lib/dispo src/lib/navigation src/lib/pflichten` (21 fichiers) : 0
- lecteurs de treffpunkt (42), versionsWache (4), ui-schrift + v10 + f22b (13) : 0, 0, 0
- `npx eslint` sur les fichiers touchés et le dossier de bancs : 0
- `npm run build` : 0
- Invariants : App.jsx 22520, styles.js 21440, roles.js 1901 (non touchés) ; verlauf.js l.1 à 569 inchangées.

## Fautes de la boîte — état
| faute | état |
|---|---|
| P001-5 (M2.v01, via chef) | FAITE — bc952d43e0 repris (4bb103413) ; banc du parcours 001 = rev-lib-1111/verlauf-offline-journal-zu |
| P021-F5 part lib (M1) | FAITE — M4 ; banc du parcours 021 repris vert |
| F22b eslint (A.q-f22b) | FAITE — 3 erreurs, eslint 0 |
| S-INDEX-19 (M2.s-index) verlauf.js:318/402 | REFUSÉE — c'est le SEMIS du compteur, lu une fois par monde (ensuite tenu : l.777, trigger 20261030390100) ; chemin KV figé en prod sous verlauf:kv = aus ; une RPC + migration pour une lecture unique ne se justifie pas |
| P051-F5, P025-F2 (smart/**) | pas ma part — transférée à A.l-revue-a / retirée par le routeur |

## LOT 3 — relève (11.11, après 14:17Z) : 7 fautes candidates (bus …-y0tj), fautes de la boîte, D-2

Base : merge (fast-forward) de origin/coord/train-ecrans-5 @3ec56f5625 (train 32a). Chaque correction : banc rouge AVANT, vert APRÈS
(dossier src/__tests__/l-revue-d-1111/).

| id | fichier | verdict | correction | banc (rouges avant) |
|---|---|---|---|---|
| C1 | pflichten/deckung.js `passt` + planungsAssistent.js `scheineFuer` | VRAIE (la plus grave) : titre jugé par SOUS-CHAÎNE — « LF » dans « Prüfungsschein 200 HELFER Helfer », « MO » dans « Motorsägenschein », « ARB » dans « Arbeitsschutzunterweisung », « HELFER » dans « Ersthelfer », « BÜP » dans « HBÜP », « BEDIENER » dans « Hilfsbediener » | règle UNIQUE neuve `pflichten/scheinTitel.js` `scheinTitelPasst` : le mot-clé COMMENCE un mot ; trois lettres ou moins = mot ENTIER. Les deux fichiers la lisent. | kandidat1-schein-titel-wort (14 → 0 ; témoins : les 13 fonctions couvertes par leur Prüfungsschein standard, « LF-Schein », « Lokführerschein », « SiPo-Schein », « 200 ARB Arbeiter », `fuerFunktionen`) |
| C2 | dispo/kw41Loeschplan.js:317 | VRAIE : les fils de Schicht `s_<slug>_b<bi>_t<d>` (chat/logic.js:41) et `d_s_…` restaient dans state:chatindex | `(^|_)[bs]_` comme le retour (wocheUmschluesseln.js:851) | kandidat2-kw41-chatindex-schicht (1 → 0) |
| C3 | umzug/d6Anmelden.js:52 `neueEintraege` | VRAIE au niveau de la fonction, LATENTE sur le chemin d'aujourd'hui : base `null` → `false` → naissance ligne par ligne (doublon à deux appareils). Tracé : storage.js ne passe pas `null` aujourd'hui (base inconnue → `ohne` → blob), mais zeileSchreiben lit `null` comme vide. Interrupteur schreib_zeile.warueck AUS. | base non liste + valeur non vide = naissance (CAS de la clé). Une seule ligne (registre lauf4/liens). | kandidat3-warueck-geburt-ohne-basis (2 → 0) |
| C4 | schrumpfRefus.js:152 `diffAnwenden` | NON ATTEIGNABLE : perd une entrée SANS id née/modifiée, mais toutes les clés de LISTEN_FORMEN portent leur champ d'id et le seul appelant (dokument/loeschGeste.js:49) retire/modifie PAR id ; une entrée sans id ne s'annonce pas non plus à la Listen-Wache du serveur. | rien | — |
| C5 | pflichten/deckung.js:229, :255 | VRAIE : une obligation sans `umfang` faisait LEVER deckungVon / deckungenVon (useMemo de PflichtenDeckung.jsx : l'écran tombe) ; le fichier prévoit lui-même « Non évalué » pour une obligation venue d'ailleurs | `p.umfang || {}` | kandidat5-deckung-ohne-umfang (3 → 0) |
| C6 | reparatur/r6Verlauf.js `r6Plan` | VRAIE : l'id en conflit écartée par son id COURTE (18 car.) → toute id voisine de même préfixe disparaissait du plan (trace non recopiée) | écarter l'id ENTIÈRE | kandidat6-r6-kurzid-praefix (1 → 0) |
| C7 | torwache.js:69/:77 | VOULU (commentaire l.23-30, 70-76 ; le verrou est la RLS) | rien | — |
| 050-F4/F4b (M1.r16b) | verlauf.js:1019, :1030 (+ verlaufNutzung.js par ricochet) | VRAIE : hors « tables », Verlauf vide pour un compte au KV du journal fermé (S1) | `mitTabelleLesen()` (fin de fichier) : insert seul OU (équipe ET KV fermé) → KV + table. Écart à la proposition du routeur : pas de question au serveur en démo/solo (la proposition appelait app_state_schreibbar même là). Aucun droit élargi (verlauf_seite borne). | p050-f4-verlauf-kv-zu (3 → 0 ; témoins : KV ouvert → table non lue ; démo → serveur non questionné) |
| P040-01 (M1.r16a) | navigation/merkliste.js | VRAIE | `merkSichtbar(stand, allow)` (fin de fichier, sans dépendance : banc N4) cache sans effacer ; App.jsx:5282/5284/5606 la liront (A.u-app2, message du routeur) | p040-01-merk-sichtbar (4 → 0) |
| D-2 | dispo/wocheErsetzenPlan.js:356 | DÉCISION A.chef-lib (…-yhtj) : resserrer | candidat unique relié seulement si `alleWoerter` ; sinon `offen`, aucune fiche ne naît | d2-woche-ersetzen-ein-kandidat-alle-woerter (1 → 0) ; wortlaut-527 vert |

### Couvertures retirées par C1 (données réelles : les noms standard `Prüfungsschein <code> <sigle> <nom>`)
Seules les couvertures FAUSSES tombent : « 200 HELFER Helfer » ne couvre plus 275 ; « 375 HIB Hilfsbediener » ne couvre plus 250 ;
« 350 HBÜP Hilfs-Bahnübergangsposten » ne couvre plus 325 (le BÜP couvre toujours le HBÜP, voulu par la table) ; titres libres
« Ersthelfer », « Motorsägenschein », « Arbeitsschutzunterweisung » ne couvrent plus 200/275. Chaque Prüfungsschein standard couvre
toujours SA fonction (banc). Effet : affichage de couverture (Pflichten, Vorschau, Funktionsliste via scheineFuer) et poids du
Schein dans le classement du Planungsassistent (« ja » → « fehlt ») ; le blocage du planning (`darfEingeplantWerden`, documents par
`fuerFunktionen`) n'est pas touché ; aucune paie. Pas d'interrupteur.
Reste connu : « 400 ATWS BED ATWS-Bediener » couvre encore 250 (le mot « BEDIENER » de la table FUNKTION_SCHEIN y commence un mot) :
c'est la table, pas la comparaison — signalé, non touché.
Mêmes sous-chaînes ailleurs, routées : funktionsliste.js:213 → A.l-revue-b (…-6112), bedarfsprognose.js:235 → A.l-revue-a (…-337y).

### Routages écrits (le poste précédent ne les avait pas envoyés)
D-1 → A.l-f19 (…-msbg, planung.js) et A.u-app2 (…-qkg2, App.jsx) ; la part schreibfile.js reste ici, à faire quand la garde
de planung.js est posée. D-2 → A.chef-lib (…-eqe4) → décidé, fait (ci-dessus).

### Bancs (codes nus)
- src/__tests__/l-revue-d-1111 (14 fichiers) : 0
- lecteurs (`git grep -l`) de planungsAssistent/pflichten/deckung/funktionsliste/vorschau/faktenraum/qualif/Schein (457 fichiers) :
  3 rouges, tous HÉRITÉS du train et sans lien (lauf4/heritage ⑤ : rev-ln/rev-mateam ; lauf4/kontrollen ⑦ : lohn/repository.js:602 ;
  lauf4/sceaux-morts ② : kanal/unterkunft)
- lecteurs de d6Anmelden/warueck (34) : 1 rouge hérité (s1-rls-fermer-pglite ④, policies SQL des tables miroirs ; aucun SQL ici)
- lecteurs de verlaufListe/Archiv/Nutzung/kvJournalOffen/verlaufModus (521) : 2 rouges hérités (befunde-03 : sonstigeAntraege ;
  sim5-t6u ⑨ : unterkunft/repository.js 2507 lignes ≠ 2480)
- lauf4/liens : 0 (rougi en cours de route par MES décalages de lignes dans verlauf.js et d6Anmelden.js ; corrigé en ne décalant
  aucune ligne citée — le registre n'est pas à moi)
- merkliste (16) : 0 ; wocheErsetzenPlan (22) : 0 ; r6 (2) : 0 ; dispo (10) : 0
- eslint des fichiers touchés : 0 ; `npm run build` : 0

## Migrations
Aucune.

## LOT 4 — D-1 (part schreibfile.js) et D-3 (11.11, après 15:48Z)
Base : merge de origin/coord/train-ecrans-5 (8ec73f855e). Garde de planung.js LUE sur a/l-f19-1111 @430cf931db (49546284d9), non écrite ;
elle n'est pas encore dans le train.
- D-1 FAIT — schreibfile.js : au dernier souffle, le notaire dépose aussi la valeur EN VOL (`imFlug`, retirée de `wartend` avant le
  réseau) ; une frappe plus neuve en attente passe avant. La garde de vormerkenWeek (A.l-f19) s'abstient quand sSet a déjà déposé la
  semaine fusionnée : sans elle, ce dépôt-ci pourrait laisser une copie non fusionnée en file — les deux doivent partir ENSEMBLE au train.
  Banc d1-notar-wert-im-flug (2 → 0) ; lecteurs de schreibfile (14 fichiers) 0.
- D-3 tranché par le Wortlaut / le code :
  · schichtStand.js:26 — CORRIGÉ : « 2026-02-30T… » se reportait au 2 mars, contre « rien n'est inventé » (en-tête du fichier). Banc
    d3-schicht-stand-unmoegliches-datum (1 → 0).
  · versionsWache.js:71 — sans objet : déjà corrigé (VW1, lot 2).
  · verlauf.js:1026/1031 (`liveGrenze()` recalculée) — CONSTAT : la borne de l'archive, lue plus tard, est plus récente que celle de la
    fenêtre vive : RECOUVREMENT (une ligne à la borne des 7 jours peut paraître deux fois), jamais une perte. Une borne partagée
    demanderait de changer l'API des deux lectures et leurs appelants (App.jsx) : non fait.
  · sollBesetzung.js:33 (« 1,5 » tombe) — CONSTAT : les écrans écrivent des nombres entiers (App.jsx:11978 `anzahl:1`) ; aucun appelant
    fautif ; « 1,5 » personne n'a pas de sens à arrondir.
  · stammdaten.js:248 (« 2026-02-31 » gardé) — CONSTAT : la date de sortie vient d'un champ date (toujours valable) ; elle porte la
    dernière paie : toute correction passerait derrière un interrupteur AUS, sans appelant fautif à justifier. Non touché.
- Bancs (codes nus) : l-revue-d-1111 (16 fichiers) 0 ; lauf4/liens 0 ; lecteurs schreibfile + schichtStand 0 ; eslint 0 ; build 0.
  Série large non rejouée à ce RENDU (économie) : les lecteurs des deux fichiers touchés l'ont été.

## POINT D'ARRÊT — FINI (11.11 ~16:10Z)
- Poste l-revue-d fini : lots 1-4 rendus ; candidates 1-7, 050-F4, P040-01, D-1, D-2, D-3 traités ; boîte vide.
- À savoir pour le train : D-1 (schreibfile.js ici) va AVEC la garde de planung.js d'A.l-f19 (a/l-f19-1111 @430cf931db).

## (ancien) POINT D'ARRÊT (relève, 11.11 ~15:30Z)
- EN PAUSE (demande A.chef-lib, 15:08Z) — en attente de D-1 (garde de planung.js, A.l-f19) ou de l'INFO « TRAIN n en prod ».
- Lot 3 vert, poussé, RENDU à A.chef-lib (…-vlpw), relu et relayé. Candidates 1–7 : traitées (C4 non atteignable, C7 voulu). Boîte vide.
- Reste : D-1 part schreibfile.js (attend la garde de planung.js, A.l-f19) ; D-3 douteux (RAPPORT § Défauts) ; à chaque
  « TRAIN n en prod » : `git merge` de la tête.

## (ancien) POINT D'ARRÊT (relève demandée par A.chef-lib, 11.11 ~08:45Z)
- Lots 1 et 2 verts, poussés ; RENDU envoyé à A.chef-lib (bus 20261111T084141Z-A_l-revue-d-A_chef-lib-vmoc). Rien en cours, rien de non committé.
- Boîte : toutes les fautes reçues sont traitées et accusées (aucun id en attente).
- À router par le chef : D-1 (schreibfile.js + planung.js + App.jsx), D-2 (clause 528).
- Reste pour la session qui reprend : revue des fichiers NON lus en entier — dispo/wocheUmschluesseln.js après la l.418,
  dispo/kw41Loeschplan.js, reparatur/r2–r8, umzug/d5–d7 et u8, pflichten/registre.js après la l.700, ui-schrift.js ; D-3
  (douteux) à reprendre si un appelant fautif se trouve ; à chaque « TRAIN n en prod » : `git merge` de la tête du train.
- Limite de V1 à connaître : une ligne « verlauf:offen » gardée sous un autre compte du même appareil est rejouée sous le
  compte courant (refusée par le serveur, elle reste en file, retentée au plus une fois par minute).
