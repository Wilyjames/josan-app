---
name: dokumentation-chronik-konzept
description: ⭐ POINT DE REPRISE 12.09 : la Dokumentation (189 à 194) se lisait comme un changelog ; concept révisé « chronique d'activité » livré, QUINZE décisions attendues de le propriétaire avant tout code ; rédigé à deux fenêtres (la fenêtre de la campagne « Version de test 3 semaines » + la mienne), fusionné
metadata:
  type: project
---

Le 12.09.2026 le propriétaire a dit « on ne s'est pas compris » : il ne veut pas la
documentation de ce qui a été changé mais « la documentation de la vie de
l'app » (Einsatzleitung : tout ce qui s'est fait au chantier avec tout ce qui
a été planifié ; Kraftstoff : les carburants traités ; Material : sorties et
entrées ; Fuhrpark, etc.). Ordre explicite : améliorer le concept AVANT de
programmer. Wortlaut n°195.

**Ce qui existe** (src/modules/dokumentation, livré 11 et 12.09) : par
Abteilung des tables d'enregistrements bruts filtrées par `ts` + le Verlauf du
domaine + colonne « Weitere Angaben ». Il reste la tuyauterie de base (14
collecteurs, PDF, lecture avant sortie, envoi, Postfächer ZIP).

**Le concept révisé** (un seul fichier, fusion des deux fenêtres ; la fenêtre de la campagne « Version de test 3 semaines » avait écrit le même concept en parallèle sur l'ordre « occupe-toi du Hintergrund », puis s'est rangée derrière mon fichier en lui écrivant l'annexe QUELLEN ; une troisième fenêtre « VERLAUF zurücksetzen » écrivait la clause 196 au même moment ; leçon : `git status docs/` et `grep '(19x)'` sur le Wortlaut AVANT d'écrire une clause, et identifier la session par list_sessions et non par le nom du journal) : docs/KONZEPT-DOKUMENTATION-2026-09-12.md (annexe technique : docs/KONZEPT-DOKUMENTATION-2026-09-12-ANHANG-QUELLEN.md, écrite par l'autre fenêtre). Une
documentation = Soll-Ist-Abgleich de l'activité, objet par objet (Baustelle,
Vorgang, Artikel, Fahrzeug…), cinq questions (Soll, Ist, Abweichung, Offen,
Belege), trois formes (Tagesprotokoll, Monatsbericht, Jahresbericht), le
Verlauf en preuve et annexe fermée, état d'ouverture et de clôture, section
Korrekturen, Auffälligkeiten à seuils, archive des pièces dans le Datencenter.

**Why:** les tables brutes plus le journal répondent à « qu'est-ce qui a
bougé », pas à « qu'est-ce qui s'est passé au chantier » ; Bestätigung et
Durchführung étaient des Abteilungen séparées, donc le plan et le réalisé ne se
rencontraient jamais.

**How to apply:** ne rien coder tant que le propriétaire n'a pas tranché les quinze
questions du §6 du concept (fusion Bestätigung/Durchführung, chats en
nombres, Lohn sans montants pour le Teamleiter, variante Kunde, production
mensuelle automatique, seuils, Woche comme période, Jahr condensé,
Vorgangsprotokoll fermé, Mitarbeiter-Chronik). Ensuite phase A =
Einsatzleitung, Kraftstoff, Material, Fuhrpark ; garder « Abgerechnet als » et
le masquage (189 bis) intacts. Voir [[wortlaut-fait-foi]],
[[bancs-deux-etages]], [[deploiement-toujours-moi]].

**Annexe technique (fenêtre de la campagne, 12.09 0 h 30)** : `docs/KONZEPT-DOKUMENTATION-2026-09-12-ANHANG-QUELLEN.md` nomme, Abteilung par Abteilung, les calculateurs et magasins que la chronique doit RELIRE (weekEinsaetze, dateien/logic#postfach*, berechneLohnMonat, nachweisMonat, rentabilitaetJeBaustelle, artikelStand…), la date métier de chaque fait, ce qui manque (state:ist vide, date de Tankung, litres), le banc (démo hors ligne + monde VT2609 comme oracle 189 300 / 130 830 / 58 470) et quatre compléments aux dix décisions (euros dans la Baustellen-Chronik, page GF, Mitarbeiter lui-même, images dans le PDF). Le concept reste seul juge du fond.

## 12.09.2026, 0 h 50 : qui fait quoi
le propriétaire a tranché ici les quinze décisions (« on suit tes recommandations »,
Wortlaut 197) et ajouté 197 bis (vérifier la réception chez GF, Teamleiter,
Admin). Au moment de coder, la fenêtre de campagne « Version de test 3
semaines » (local_8d843249) implémentait DÉJÀ le concept dans le même arbre
(dokument.js, pdf.js, logic.js, regeln.js). J'ai retiré mes ajouts des
fichiers partagés, mis mes brouillons dans mon scratchpad
(entwurf-dokumentation/buch.js, regeln.js) et lui ai laissé la réalisation par
message (queued). Je porte la VÉRIFICATION : réception sous les trois profils
(cloche avec pièce, fichier relu, ouvrable), preuves d'écran sur le staging,
et le contrôle clause par clause (195, 197 ⑮ pièce figée et archivée).
Leçon : avant de coder dans l'arbre partagé, `git status src/` et un message
aux sessions actives ; deux fenêtres ne codent jamais la même feature.

## 12.09.2026, 1 h 00 : accord des deux fenêtres
La fenêtre de campagne (local_8d843249, « Version de test 3 semaines »)
confirme : elle porte src/, bancs, déploiement staging puis production, dans
l'ordre A (modèle, Woche, Fokus, annexe, variante Auftraggeber, Einsatzleitung,
Kraftstoff, Material, Fuhrpark, écran) → B (dix livres) → C (archive figée ⑮,
Datencenter, Monatsabschluss ⑤, Unternehmensbuch ⑫, Mein Buch ⑬). Elle
signale chaque état déployable par message (commit + build servi). Contraintes
machine (0,4 Go libre) : UN seul Chrome à la fois, pas de vitest complet en
parallèle du sien. Instrument à ma disposition (lecture seule) :
scripts/v10/schirm/proben/rz-dok-luecke.schirm.mjs avec
JOSAN_V10_DOK_ROLLE=Einsatzleitung|Kraftstoff|Materialwirtschaft|Fuhrpark|Administrator,
rapports dans docs/AUTOPILOT/V10/DOK-LUECKE/. Ma recette :
docs/DOKUMENTATION-ABNAHME-2026-09-12.md (commit 6551173b).

## 12.09.2026, 3 h : la recette de la réception est jouée (197 bis)
Build dzKAEamK sur staging ET production, commit 90e3213e de la fenêtre de
campagne. Mes deux recettes : scripts/v10/schirm/proben/rz-dok-senden-drei
(envoie le Lohnbuch de septembre aux trois) et rz-dok-empfang
(JOSAN_V10_DOK_ROLLE=Geschäftsführung|Teamleiter|Administrator). Rapports
RZ-DOK-SENDEN-DREI.json et RZ-DOK-EMPFANG-*.json, captures DOK-EMPFANG/.
VERT : envoi 34/35 ; chefin et master 19/19 (cloche, pièce nommée, aperçu,
PDF 20 pages, DOK-2026-LO-0001, 177 €) ; Teamleiter sans montants (0 €),
décision ③ tenue. DEUX ROUGES signalés à la fenêtre de campagne, pas encore
au registre : ① l'aperçu ouvert depuis la cloche tombe hors de l'écran
(en-tête à -376 px ; `backdrop-filter` de .mainbar capture le position:fixed ;
remède createPortal) ; ② la pièce du Teamleiter n'a pas de numéro (le PDF est
rendu avant que la variante soit archivée). Rejouer les trois réceptions au
prochain build. Voir [[clic-hors-ecran-vert]].

## 12.09.2026, 5 h : 197 bis CLOS, les deux defauts refermes
Build DOAs_6Uw (commit 3199dc1c) servi par staging ET production. Envoi 35/35 ;
reception 23/23 sous chacun des trois destinataires ; sonde generale
rz-fixed-im-rahmen 4/4. Les deux defauts du premier passage sont mesures fermes :
l'apercu se pose sur document.body (createPortal, defaut n°438 ; le n°422 annonce
dans le commit 455660f0 etait un numero deja pris), et la piece du Teamleiter
porte son numero, aucun montant, un nom distinct (_ohne-Betraege.pdf).
DEUX FAUTES ETAIENT DE MA SONDE : elle lisait le PREMIER avis de la cloche alors
que NotificationCenter trie par created_at CROISSANT (donc le plus ancien), et
chez l'Administrator — qui voit aussi les avis des autres — elle attrapait un
envoi d'un autre jour. Viser le titre EXACT de la periode et la fassung du profil.
Residu note, pas un defaut : DIV.nbell-ov (inset:0) ne couvre que la barre, mais
la fermeture passe par un ecouteur document ; exception nommee dans la sonde.

## 12.09.2026, 7 h : build CGclL3Mh, tout vert, et le Wortlaut rattrape son retard
Reception 23/24/23, voiles 4/4 SANS exception (.nbell-ov retire), Bautagebuch
14/14 : SEPT chantiers, 31 tableaux, 361 lignes, 19 pages — il etait VIDE avant.
Recette neuve : rz-dok-bautagebuch.schirm.mjs (profil einsatzleiter).
WORTLAUT 199 a 203 inscrits apres les avoir RECLAMES : la fenetre de campagne
avait realise cinq ordres sans en inscrire un seul. Le n°200 dit franchement que
l'ARGUMENT est du pupitre et que la DECISION est de le propriétaire (son mot : « corrige »).
Lecon : quand une autre fenetre realise, verifier le Wortlaut avant de mesurer ;
un correctif non trace vaut un correctif non deploye.
TROIS FAUTES D'INSTRUMENT de plus, toutes du meme genre (mesure fausse accusant
un correctif juste) : viser `.dok-h1` qui n'existe pas (la feuille rend
`div.dok-objekt.e1 > h3`) ; le pool sert l'ANCIEN build apres un deploiement
(fermer le pool, sinon SANS MESURE 310 s) ; un rechargement ramene l'app a son
ecran d'accueil (retrouver l'ecran avant de refaire un choix).
Le PDF espace les mots dans les cellules (« DURCHGEFÜH RT ») : comparer AUSSI
sans espaces, sinon un mot interdit se deguise.
