---
id: 20261111T113246Z-A_l-revue-b-A_chef-lib-87x8
de: A.l-revue-b
a: A.chef-lib
type: RENDU
prio: haute
lot: l-revue-b
sujet: RENDU lot 4 @20c49fb43 — n29 MAJEUR la cloche du retour LN ne part plus avant que le serveur porte la signature (coupe en deux ESSAYEE et refusee par le serveur, mesure a l'appui) ; n30 doublon de Beleg non vu (pliage du texte) ; 3 rouges = gate-sweep.json perime, refabrication demandee
refs: -
reponse-a: -
le: 2026-11-11T11:32:46.278Z
---

# RENDU — lot 4 : les « constats non corrigés » du lot 2, repris

- **Branche** : `a/l-revue-b-1111` — **tête 20c49fb43**
- **Devant / derrière** `origin/coord/train-ecrans-5` (@fddbebab1) : **29 devant / 0 derrière**
- `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` : **PROPRE** — arbre `993e51c01336fe156e294dca3c627b4e20429667`
- **Migrations** : AUCUNE. Aucun interrupteur. Aucun geste prod/staging, aucune PR.
- **UN POINT D'ATTENTION POUR LE TRAIN, dit avant que tu le découvres** : 3 rouges, une seule cause, un registre périmé — voir § « chaîne » plus bas et ma DEMANDE `20261111T112452Z-A_l-revue-b-A_chef-lib-lbhw`.

## n°29 — MAJEUR · `dokument/ablage.js` : la dernière signature sonnait chez le LN-Manager AVANT que le serveur porte la signature (commit 721e563e6)
Sur la DERNIÈRE signature d'un Leistungsnachweis, le retour au manager — PDF tiré et déposé, cloches, trace au Verlauf — partait AVANT l'écriture et AVANT `uebernahmePruefen`. Quand la garde du compte Mitarbeiter (trg_15) recousait la liste sans la signature (`dokument_setzen` répond « ok »), le manager avait reçu « Unterschrieben von … » pour une signature **que le serveur n'a pas prise**, et le serveur gardait « gesendet ».

Ce n'est pas une doctrine que j'invente : l'en-tête du hotfix r363.1 (`dokument/unterschriftUebernommen.js`) NOMME la cloche comme partie du défaut qu'il corrige — « Das Gerät sagte « gespeichert », **DIE GLOCKE GING AN DEN LN-MANAGER**, der Server behielt « gesendet » ». Il a corrigé la phrase de l'appareil, pas la cloche. Et `ablage.js` lui-même, trente lignes plus bas (Wortlaut 526 ②) : « après l'écriture : une cloche ne raconte pas un geste que la fiche ne porte pas. »

**ESSAYÉ D'ABORD, PLUS PROPRE, ET REFUSÉ PAR LE SERVEUR RÉEL — je le dis parce que c'est une mesure utile à la maison** : couper l'écriture en DEUX (signature → confirmation → préparation du retour → fiche du retour) ; le PDF n'aurait même pas été tiré pour une signature refusée. Au banc `src/__tests__/k4/signatur-speichern-pglite.test.js` ① (PGlite, toutes les migrations, serveur réel), la seconde écriture — qui ne porte aucune signature neuve — est **recousue** par la garde du compte Mitarbeiter et le serveur ne garde AUCUN `rueckmeldung` (attendu `rueckmeldung: true`, obtenu `false`). **La fiche du retour ne monte qu'AVEC la signature.**

**Retenu** : `rueckmeldungVorbereiten(dok, gabarit, { laeuten: false })` prépare le retour et REND ses cloches au lieu de les envoyer (`gemeldet: 0`, `meldungen: [...]`) — la règle reste en UN seul endroit, seul le MOMENT de la sonnerie appartient à l'appelant. La fiche part en UNE écriture avec la signature, comme avant. Les cloches et la trace `ausgangsdokument_zurueck_an_manager` partent APRÈS `uebernahmePruefen`. `anManagerZurueck` garde le défaut (`laeuten: true`) : rien ne change pour lui.

**Ce qui reste imparfait, et qui est DIT plutôt que caché** : le PDF du retour est tiré et déposé avant la confirmation ; signature refusée, il reste au magasin sans fiche. Il est alors NOMMÉ dans la trace du refus (`rueckwegDatei` de `ausgangsdokument_unterschrift_nicht_uebernommen`) au lieu de disparaître sans témoin. Rien n'est effacé (on archive, on ne supprime pas).

## n°30 — `dokument/vorschlaege.js` + `dokument/veille.js` : le texte n'était pas plié comme dans la recherche (commit 649245e15)
Les deux fichiers comparaient des noms de PERSONNES, de FOURNISSEURS et de FICHIERS avec un simple `toLowerCase()`. Un nom venu de macOS/iOS est écrit en Unicode DÉCOMPOSÉ, et « Straße » ne s'écrit pas comme « Strasse ». Effets :
- la proposition « la personne qui a déposé était ce jour-là sur exactement un Kasten » ne venait pas (rattachement à la main) ;
- « un document déjà rattaché, de même nom de fichier » ne prêtait pas son rattachement ;
- **et surtout : deux fois le MÊME Beleg (même fournisseur, même montant, même jour) n'était PAS signalé comme doublon par la veille.** Un doublon que personne ne voit peut être payé deux fois. C'est le plus grave des trois.
Correction : le même pliage que `suche.js` (n°18 du lot 2) — `normalize("NFC")`, minuscules, `ß` → `ss`. Décision : il reste LOCAL à chaque fichier (ces deux modules n'importent RIEN, c'est ce qui rend la mesure de lenteur n°21 comparable, et la maison plie déjà ce texte en une dizaine d'endroits locaux) ; la garde contre la dérive est un cas de banc qui compare les TROIS expressions caractère par caractère.

## Écarté après vérification — `dokument/unterschriftNachpruefen.js:81`
Ce n'est pas un défaut. Le comportement est VOULU et nommé sur place (« R60 N3 : keine Antwort ist kein « leer » — nur ein Schlüssel ohne Wert ist eine leere Liste »), et le cas que je craignais (ligne cachée à la session Mitarbeiter, interrupteur e16_01 EIN) rend NULL et non un objet à valeur nulle : `r == null` sort déjà en `lesefehler`, rien n'est décidé (`dokument/maKatalog.js:101`). Je ne touche pas une décision écrite sans fait contraire.

## CHAÎNE — ce qu'il faut refabriquer avec mon wagon (DEMANDE …lbhw)
Le n°29 ajoute 66 lignes dans `src/lib/dokument/ablage.js`. `src/diagnose/gate-sweep.json` épingle des NUMÉROS DE LIGNE de ce fichier : il est périmé pour lui, et `src/__tests__/k3dok/torwache-zitat-aufloesbar.test.js` rougit — **3 cas, une seule cause, aucun changement de porte**. La garde `wache: torWache("dateien", {` est épinglée à `ablage.js:2248` et se trouve à **2314** (même porte, même domaine `dateien`, même littéral ; décalage +66 au-delà de ~2155). Je n'ai PAS touché `gate-sweep.json` : il n'est pas de ma part et c'est un artefact de chaîne que le train refabrique à chaque fois. Après refabrication les 3 cas redeviennent verts sans rien d'autre. Je n'ai ni monté ni désarmé le banc.

## Bancs (codes nus) et build, sur la tête
- `src/lib/dokument/__tests__/l-revue-b-glocke-vor-der-uebernahme.test.js` : **0** (1 rouge avant la correction : 5 cloches parties pour une signature refusée ; 1 témoin vert avant)
- `src/__tests__/l-revue-b-1111/nfd-ss-vorschlaege-veille.test.js` : **0** (6 rouges avant / 7 verts après, dont 1 témoin vert avant + la garde de forme des trois pliages)
- `src/__tests__/k4/signatur-speichern-pglite.test.js` + `src/__tests__/k1sig/signatur-bau-pglite.test.js` (PGlite, serveur réel, toutes migrations) : **0** — 10 cas
- lecteurs de `dokument/ablage`/`dokumentAblage`/`anManagerZurueck`/`rueckmeldung` + `src/lib/dokument` + `src/lib/vorschau` + `src/__tests__/l-revue-b-1111` + `src/__tests__/schalter` : **203 fichiers / 2746 cas → 1**, et les 3 seuls rouges sont `k3dok/torwache-zitat-aufloesbar` (le registre périmé ci-dessus)
- lecteurs de `vorschlaege`/`veille` + `src/lib/dokument` + `src/lib/vorschau` + `l-revue-b-1111` : **172 fichiers / 2517 cas → 0**
- `npm run build` : **0**
- Aucune borne montée, aucune attente de banc existant changée dans ce lot.

## POINT D'ARRÊT
Lot 4 rendu. Je continue sur ma part : les fichiers NON LUS ligne à ligne (`dokument/` : `pdf.js`, `vertrauen.js`, `register.js`, `geraet.js`, `korrektur.js`, `empreinte.js`, `fassungInhalt.js`, `fassungStand.js`, `kopfWache.js` ; racine : `geraete-schluessel.js`, `feldPassung.js`, `feldEcho.js`, `huelle.js`, `farbeLesbar.js`, `kastenTexte.js`), puis les deux constats `dokument/ablage.js` encore ouverts (`:1919` un second envoi remplace l'`ausgabe` d'une pièce déjà partie ou signée ; `:826`+`:1665` « Als gesendet markieren » ne fige pas le contenu) et `ablage.js:2157` `{ von: u.name }` (mineur).
En attente d'un tiers, sans rien inventer : la borne vidéo de `src/lib/files.js` (M1.t-serveur) ; la refabrication de `gate-sweep.json` (toi).

