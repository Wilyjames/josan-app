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
  « une seule fiche proche → reliée » est la clause 528 tranchée par Wilfrid le 09.10 ; la resserrer (exiger tous les mots,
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

## POINT D'ARRÊT (relève demandée par A.chef-lib, 11.11 ~08:45Z)
- Lots 1 et 2 verts, poussés ; RENDU envoyé à A.chef-lib (bus 20261111T084141Z-A_l-revue-d-A_chef-lib-vmoc). Rien en cours, rien de non committé.
- Boîte : toutes les fautes reçues sont traitées et accusées (aucun id en attente).
- À router par le chef : D-1 (schreibfile.js + planung.js + App.jsx), D-2 (clause 528).
- Reste pour la session qui reprend : revue des fichiers NON lus en entier — dispo/wocheUmschluesseln.js après la l.418,
  dispo/kw41Loeschplan.js, reparatur/r2–r8, umzug/d5–d7 et u8, pflichten/registre.js après la l.700, ui-schrift.js ; D-3
  (douteux) à reprendre si un appelant fautif se trouve ; à chaque « TRAIN n en prod » : `git merge` de la tête du train.
- Limite de V1 à connaître : une ligne « verlauf:offen » gardée sous un autre compte du même appareil est rejouée sous le
  compte courant (refusée par le serveur, elle reste en file, retentée au plus une fois par minute).
