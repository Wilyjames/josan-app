---
name: zweitfunktion-eine-person-zwei-funktionen
description: "Zweitfunktion puis Doppelfunktionen (17.09.2026) : une personne, deux fonctions le même jour — b9252c25 (champ) puis 610d3444 (paires « SA/BE » réglées dans les Stammdaten, menu unique), EN LIGNE 13 h 22 ; la première compte pour le Lohn, la porte juge les deux"
metadata: 
  node_type: memory
  type: project
  originSessionId: d1678267-1496-49d3-9ff0-e83c928c7f91
  modified: 2026-09-17T06:53:01.594Z
---

Décision de le propriétaire du 17.09.2026, en réponse à ma proposition, mot pour mot :
« ein Feld „Zweitfunktion" an der Planzeile. Wochenplan und Nachweis zeigen dann
„300 SAS / 250 BE". Für den Lohn zählt nur die erste » ; « genau so wie dein
Vorschlag ». Contexte : la Dispo écrivait « SAS/BAE » (une personne, deux
qualifications tenues en même temps, dit le 16.09) ; l'app ne connaissait qu'une
fonction par cellule.

CE QUI EST CÂBLÉ (commit b9252c25 sur v2-socle, poussé le 17.09 vers 08 h 45) :
la cellule `pd.zweitfunktion` à côté de `pd.funktion` ; `leereZelle` la connaît ;
stockage à l'index 6 du tableau de cellule (packWeek + sidecar tables), posé
seulement s'il existe, relu normalisé ; `weekEinsaetze` le porte ; la porte
`darfEingeplantWerden` juge les papiers des DEUX fonctions ; `zellenEntscheidung`
fait passer par la porte la fonction d'une cellule OCCUPÉE (nouveau : avant, seul
un nom était jugé), vide la seconde avec la première, refuse la même deux fois ;
Nachweis « als » = « 300 SAS / 250 BE », heures et Zusatz sous la première seule ;
`funktionAnzeige` / `funktionenTeilen` (lib/funktionen.js, ré-exportés par woche.js)
pour l'écran, le Baukasten Excel (lecture « A / B » et écriture), Team vom Vortag,
Sakra (`isSakraEinsatz`) et PSA (`psaFuer`/`safeFuer`). Kasten : second menu
`select.k2-in.cell.zf` replié derrière `<details class="zf-details">` tant qu'il est
vide. Banc : src/__tests__/zweitfunktion-eine-person-zwei-funktionen.test.js (30).

**Why:** la paie et les Sperren lisent la fonction ; une seconde fonction cachée
dans une note aurait échappé à la porte. le propriétaire a tranché « la première pour le
Lohn » : ne jamais compter des heures sous la seconde.

**How to apply:** tout affichage d'une fonction de cellule passe par
`funktionAnzeige(e.funktion, e.zweitfunktion)` ; toute porte reçoit la paire ;
aucun compteur d'argent ne lit `zweitfunktion`. Le pas `zweitfunktion` de
demo-sperren.mjs (scratchpad db-anlage, chaîne kette-9.json + kartenLoeschen)
prouve la chose à l'écran en production sur un poste ouvert de KW 53.
Piège rencontré : les fichiers du dépôt mélangent CRLF et LF ; un patch par ancre
doit apparier `\r?\n` (zf-patch-rest.py) et le release se commite dans un worktree
propre de origin (l'arbre partagé porte des fichiers sales d'autres fenêtres).
Voir [[db-anlage-cockpit-reprise]] et [[deploiement-arbre-propre]].

ÉTAT DU 17.09 à 10 h 45 : EN LIGNE. Staging 10 h 37 min 08 et production 10 h 40 min 00
servent index-CvgSCSZC.js (b9252c25), déployés depuis Temp/josan-deploy-wt ; premier
essai de 09 h 14 tombé sur une panne réseau (wrangler : « Unable to resolve
api.cloudflare.com »), rien n'était parti. Preuve à l'écran en production (kette-9) :
poste ouvert KW 53, « ＋ Zweitfunktion » replié, 300 SAS non proposé en seconde, ligne
300 SAS / 250 BE, carte « (offen) / 300 SAS / 250 BE », survit au rechargement ;
Baustelle de test supprimée ensuite (0 carte). Clichés 50-52 dans db-anlage/bilder/.
Suite complète sur b9252c25 : 20 736 verts, 5 rouges étrangers (manifest R24 ⑭ = commit
icônes, serveur déjà sur 45995, deux timeouts sous charge). La fenêtre Repair a basculé
1d23b2f2 (b9252c25 + manifeste marine) à 11 h 08 : JS inchangé (CvgSCSZC), seuls le
manifeste et les icônes ont bougé ; la Zweitfunktion reste celle de 10 h 40.

SECOND GESTE, 12 h 55 : le propriétaire, « le fait de choisir la deuxième fonction en bas ne me
plaît pas trop.. ça sort SA/BE ? » puis « fais selon ton Vorschlag ». Commit 610d3444
(+ 62bcbad6, gate-sweep.json régénéré) : les PAIRES se règlent dans les Stammdaten,
section « DOPPELFUNKTIONEN — PAARE FÜR DAS PLANMENÜ » (clé `sd.doppelfunktionen`,
absente = les six paires de la Dispo `DOPPELFUNKTIONEN_STANDARD` : SA/BE, SAS/BE, SI/BE,
HIB/SI, SA/ATWS B, ARB/BE ; vidée = aucune) ; le menu Funktion du Kasten est UNIQUE,
les paires y entrent en optgroup, valeur longue « 150 SA / 250 BE » (la cellule la
découpe), libellé court « SA/BE » ; un choix simple efface la seconde ; court dans la
carte (`funktionKurz`), long au Nachweis. Le sous-menu « ＋ Zweitfunktion » n'existe plus.
EN LIGNE : staging 13 h 20 min 18, production 13 h 22 min 10, paquet index-CXVp1X-O.js,
suite complète 20 763 verts / 0 rouge. Témoin dans App-*.js : « DOPPELFUNKTIONEN — PAARE
FÜR DAS PLANMENÜ ». Nachbarn (Repair, Seitenabdeckung) prévenus avant et après.

LOHN PROUVÉ (14 h 20, ordre « regarde avec un test à l'écran ») : banc ⑬ (48a85cfe,
quatre cas : SA/BE = SA seul 126 €, BE/SA paie le BE 141 €, taux fixe seulement en
première, 450 min une fois) ET écran en production : Testperson « ZZ Testperson Lohn »
(taux fixes SA 20, ARB 15, BE 30), Bestätigung en Vertretung (Rückmeldung erfassen ->
Validieren), Lohn-Monat Dezember 2026 : « 150 SA / 250 BE » 20 €/h = 150,00 €,
« 200 ARB / 250 BE » 15 €/h = 112,50 €, jamais 30 €. Tout retiré ensuite (Baustelle,
taux, personne). Chaîne : kette-13/15 (pas lohnSatz, bestaetigen, lohnShot) + kette-14.
Pièges de sonde : le Kasten n'affiche que le jour de l'onglet et EMPILE les jours actifs
(bs[0] = premier bloc, pas le jour voulu) ; nurBestaetigt=true, sans Bestätigung le
Lohn-Monat ne paie rien ; un « backslash n » écrit par heredoc Python devient un vrai saut de ligne (écrire chr(92)+'n').

