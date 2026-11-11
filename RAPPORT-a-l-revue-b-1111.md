# RAPPORT — a/l-revue-b-1111 (A.l-revue-b, part B de la revue lib)

Branche neuve depuis `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30 ; le train 30 n'était pas encore poussé sur `coord/train-ecrans-5` @ac82d59cc9 au démarrage).
Part B : racine de `src/lib` en f, g, h, i, k (sauf les fichiers tenus par d'autres fenêtres), `src/lib/dokument/**`, `src/lib/vorschau/**`, et leurs bancs.
Aucune migration (aucun numéro utilisé). Aucun geste prod/staging. Aucune PR.

## LOT 1 — FAIT (vert)

| n° | faute | fichier | commit | banc |
|---|---|---|---|---|
| 1 | P020-F2 — un document né du plan sans geste n'est plus signé du nom de la personne connectée dans le Verlauf (« Wochenplan (automatisch) ») | `src/lib/dokument/ablage.js` | c75426526 (cherry-pick -x de 9354d97370, a/corr-lib-sous-dossiers-1111) | `src/__tests__/corr-lib-sous-dossiers-1111/p020-f2-verlauf-geburt-ohne-geste-akteur.test.js` |
| 2 | T13 (audit mod-lib 7) — « BÜP » écrit en Unicode décomposé (macOS/Excel) est reconnu comme fonction | `src/lib/funktionen.js` | 9c85ab1b0 (repris de 6d12f7208, fichiers de la part seulement) | `src/__tests__/l-revue-b-1111/t8-t13-emoji-nfd.test.js` |
| 3 | T8 (audit mod-lib 7) — le bandeau de collision ne coupe plus un émoji en deux (« � ») | `src/lib/kollisionsText.js` | 9c85ab1b0 | idem |
| 4 | P094-01 (MAJEUR, reste à faire n°5 de rev-lib) — une saisie GARÉE (fusion H2 refusée) ne se dit plus « Jemand anderes hat inzwischen gespeichert — … wird automatisch zusammengeführt und gesendet » : une phrase par cause, toutes « … — bitte prüfen » | `src/lib/kollisionsText.js` | febc77a23, cf36ded02 | `src/__tests__/l-revue-b-1111/p094-01-geparkt-sagt-nicht-automatisch.test.js` (banc .rouge de a/parcours-094-1111 repris + 2 cas) ; `src/__tests__/h2bis/h2bis-tour6.test.js` mis à jour |
| 5 | P099-04 (MAJEUR, reste à faire n°6 de rev-lib), part lib — deux fonctions maison au même code : la première garde le code (« un code existant n'est jamais écrasé »), la seconde est refusée (« Dieser Code ist in der Liste schon vergeben. ») | `src/lib/funktionen.js` | febc77a23 | `src/__tests__/l-revue-b-1111/p099-04-funktion-code-doppelt.test.js` (banc .rouge de a/parcours-099-1111 repris) |
| 6 | F27, côté lecteur — une pièce qu'on n'a pas pu lire (hors ligne, 503) n'est plus dite « fehlt » : `getFileStand(id)` rend `da / fehlt / nicht_lesbar` ; `dateiEmpreinte` (Nachweis-Paket) dit « nicht_lesbar » (« Speicher nicht erreichbar: Datei ungeprüft. ») au lieu de « Datei nicht mehr im Speicher. » | `src/lib/files.js` | 9e29ea0bf | `src/__tests__/l-revue-b-1111/f27-getfile-hors-ligne.test.js` (6 cas, `sGet` réel) |
| 7 | P098-2 (MAJEUR), part lib — `prepFile(file, max, { erlaubt })` refuse un type hors liste AVANT toute lecture (« Nur PDF oder Foto ») ; sans `erlaubt`, rien ne change | `src/lib/files.js` | e2df8fe4d | `src/__tests__/l-revue-b-1111/p098-2-prepfile-erlaubt.test.js` (banc .rouge de a/parcours-098-1111 repris) |
| 8 | L-P028-K1 — la clé de la cloche s'appelle « Benachrichtigungen » dans le bandeau (plus « state:notifv2 ») | `src/lib/kollisionsText.js` | e2df8fe4d | `src/__tests__/l-revue-b-1111/l-p028-k1-notifv2-hat-einen-namen.test.js` |
| 9 | P091-3 = P094-01 — `geparktSatz(ursache)` exporté : la phrase d'une saisie garée, sans le mot « automatisch » (exigé par le banc .rouge de 091) | `src/lib/kollisionsText.js` | e2df8fe4d | `src/__tests__/l-revue-b-1111/p091-3-geparkt-satz-ohne-automatik.test.js` (banc .rouge de a/parcours-091-1111 repris) |

### Rejeu de a/rev-lib-1111 sur la part B
Des 43 commits devant la candidate, UN seul touche la part B : 6d12f7208 (mod-lib 7), qui touche aussi 7 fichiers d'autres parts. Repris à la main pour `funktionen.js` et `kollisionsText.js` seulement, avec un banc neuf limité à T8 et T13 (le banc d'origine `t5-t12-texte-suche-adresse.test.js` importe les fichiers des autres parts : il monte avec eux). Les deux « reste à faire » de rev-lib sur la part B (P094-01, P099-04) sont faits ici. `src/lib/dokument/**` : rev-lib n'y a rien (les écarts vus au diff sont la candidate, plus récente).

### Décisions tranchées (PROTOCOLE §5)
- **P094-01, les phrases** (la revue notifications devait les écrire, P091-3 : aucun commit vu). Par analogie avec les phrases H2-ter accordées (`docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/H2-TER/PHRASES.md`, « … — bitte prüfen ») :
  `vorab_ohne_ausgangsstand` → « Beim Schließen der Seite gesichert, noch nicht gesendet — bitte prüfen » ; `ohne_ausgangsstand` → « Auf dem Server steht inzwischen etwas anderes — bitte prüfen » ; `positionell` → « Die Reihenfolge wurde inzwischen geändert — bitte prüfen » ; `liste_ohne_id` → « Dieselbe Liste wurde inzwischen geändert — bitte prüfen » ; cause encore inconnue → « Wartet auf deine Entscheidung — bitte prüfen ». La phrase de la collision ordinaire (non garée) ne change pas.
- **P094-01, phrase du routeur M1 non reprise** : le routeur proposait une phrase unique « Nicht automatisch zusammengeführt — bitte prüfen und senden oder verwerfen ». Elle contient « automatisch » : le banc .rouge de a/parcours-091-1111 (`not.toMatch(/automatisch/i)`) resterait rouge. Les phrases par cause verdissent les DEUX bancs (091 et 094). Pour `src/components/OfflineLeiste.jsx:416` (M1.c-components) : appeler `geparktSatz(x.geparkt.ursache)` de `lib/kollisionsText.js` — même phrase, mot pour mot.
- **Rejeu « jamais à la main »** : les deux lignes reprises de 6d12f7208 sont octet pour octet celles du commit (même empreinte du diff sur `funktionen.js` + `kollisionsText.js`) ; `git checkout <commit> -- <fichier>` aurait ramené les fichiers 495 commits en arrière.
- **Messages de commit** : les commits 9c85ab1b0, febc77a23, le commit « l-revue-b 3 », cf36ded02 et 03a8d698f portent encore une ligne Co-Authored-By / lien de session (poussés avant la consigne ; non réécrits, aucun force-push). Plus aucune depuis e2df8fe4d.
- **Banc h2bis tour 6** : il épinglait l'ancienne phrase pour une entrée garée « positionell » (la faute même). Son attente suit la correction ; son témoin « les autres motifs ne changent pas » porte maintenant sur la collision non garée. Ce n'est pas une borne.
- **P099-04** : le refus est jugé par IDENTITÉ de la ligne dans `sd.funktionen` (un brouillon hors liste n'est pas refusé) ; sans `sd`, rien ne change (les appels actuels d'`App.jsx:19020/19027` passent sans `sd`). L'AFFICHAGE (« aktiv » sur la seconde ligne, App.jsx:19020) reste à A.u-app1 : passer `sd` à `eigeneFunktionPruefen(f, sd)` suffit.
- **F27** : je ne change pas ce que `sGet` rend ; `getFileStand` lit `leseFehlerFuer("file:<id>")`, que l'attrapeur de `sGet` renseigne déjà. Accord écrit à A.l-storage (bus, id 20261111T035709Z-A_l-revue-b-A_l-storage-y2vm) ; sans réponse il est tenu pour acquis. `getFile` garde sa forme (37 appelants hors de ma part) ; les modules qui veulent distinguer « fehlt » de « nicht lesbar » ont maintenant `getFileStand`.

### Boîte du bus
- 20261111T035251Z…ekhe (M1.r15a, P028-1 `assistent/auftragKatalog.js`) : hors part B → transféré à A.l-revue-a (id …zp6y) ; `auftragLauf.js` est à A.l-f19.
- 20261111T035249Z…ujaj (M1.r15a, P027-2 `audit/nichtkonformitaeten.js`) : hors part B → transféré à A.l-revue-c (id …4hkk) ; déjà corrigée sur corr-lib-sous-dossiers 29f49f8d4.

## LOT 2 — FAIT (revue en profondeur + fautes routées après le lot 1)

Trois relectures de la part (dokument/** en deux moitiés, racine f–k) ont rendu 20 constats ; chacun a été revérifié, puis corrigé avec un banc rouge avant / vert après, ou écarté (liste plus bas). Bancs : `src/__tests__/l-revue-b-1111/`.

| n° | défaut (ce que la personne voyait) | fichier | commit | banc |
|---|---|---|---|---|
| 10 | PERTE DE DONNÉES — une lecture tombée de l'index des fichiers (503, trou de réseau, appareil sans miroir) rendait `[]` ; le dépôt suivant REMPLAÇAIT l'index du serveur par son seul id : les autres binaires sortaient de la sauvegarde. Le dépôt se dit maintenant non indexé. | `src/lib/files.js` (`dateiIndexieren`) | l-revue-b 6 | `dateiindex-lesung-gefallen` ① |
| 11 | Déposer, retirer, redéposer le même PDF dans le quart d'heure rendait l'id du binaire EFFACÉ (pièce qui ne s'ouvre plus) | `src/lib/files.js` (`dateiEntfernen`) | l-revue-b 6 | `dateiindex-lesung-gefallen` ② |
| 12 | Même mécanisme : le journal des cascades réécrit sur une lecture tombée — l'intention ouverte d'une suppression interrompue disparaissait | `src/lib/kaskade-journal.js` | l-revue-b 6 | `fileindex-kaskade-lesung-gefallen` ② |
| 13 | Datei-Integrität (SystemLupe) : « Zeile ohne Datei » pour un fichier bien là, ou « 0 Dateien, Index stimmt » pour un index non lu ; + S-INDEX-14 (M2.s-index) : chaque binaire entier lu pour un booléen → reçu `sKopf`, lectures par 6 | `src/lib/fileindex.js` | l-revue-b 6, 13 | `fileindex-kaskade-lesung-gefallen` ①③ |
| 14 | Un portrait lu dans un trou de réseau restait « absent » toute la session (avatars vides, « Foto entfernen » disparu) | `src/lib/fotoLader.js` | l-revue-b 6 | `fotolader-lesung-gefallen` |
| 15 | La Leiste montrait « state:fuelreq », « state:sonstige_antraege »… → 7 noms de la maison | `src/lib/kollisionsText.js` | l-revue-b 7 | `schluessel-namen-des-hauses` |
| 16 | « Versionen anzeigen » ouvert hors ligne : l'archive illisible était retenue comme « pas d'archive » jusqu'au rechargement | `src/lib/dokument/versionenArchiv.js`, `useVersionenArchiv.js` | l-revue-b 8 | `archiv-panne-nicht-gemerkt` (+ `k3-dok-kette-ansicht` : motif de lecture du source élargi à `archivKetteStand`) |
| 17 | Vorschau Material : une Rückgabe « überfällig » portait une Frist dans le futur (fin du plan) ; Frist lue en UTC (la veille entre 00:00 et 02:00) | `src/lib/vorschau/material.js` | l-revue-b 9 | `vorschau-material-frist` |
| 18 | Recherche de documents : « prüfung » ne trouvait pas un nom décomposé (macOS/iOS), « strasse » pas « Straße » ; « KW 41 » pas une période KW 40–42 sans liste de jours | `src/lib/dokument/suche.js` | l-revue-b 10 | `dokument-suche-nfd-ss-kw` |
| 19 | Veille : deux anomalies au même id pour une même paire (ligne doublée) | `src/lib/dokument/veille.js` | l-revue-b 11 | `veille-paket-worte` ① |
| 20 | PDF du Nachweis-Paket (remis au client) : « nicht_bewertet », « pruefung » imprimés | `src/lib/dokument/nachweisPaketDokument.js` | l-revue-b 11 | `veille-paket-worte` ② |
| 21 | LENTEUR — propositions de rattachement : boucle n² + RegExp recompilée par fiche × Kasten | `src/lib/dokument/vorschlaege.js` | l-revue-b 12 | `vorschlaege-linear` (comptage) |
| 22 | P100-11 (part lib) — refus de « Passwort ändern » en anglais brut → `passwortFehlerText(error)` (appelant App.jsx:3606 → A.u-app2) | `src/lib/kontenFehler.js` (fin de fichier) | l-revue-b 13 | `p100-11-passwort-fehler-auf-deutsch` (banc .rouge de a/parcours-100-1111 repris) |
| 23 | F27, session morte : `getFileStand` prend `sGetStand` dès que storage.js l'exporte (a/l-storage-1111), sans dépendre de l'ordre des wagons | `src/lib/files.js` | l-revue-b 13, 13b | `f27-getfile-hors-ligne` |
| 24 | Quittance d'une Pflichtangabe : appliquée à la copie de l'écran — la quittance d'un collègue effacée ; une pièce partie remise « zu ergänzen » | `src/lib/dokument/quittung.js` | l-revue-b 14 | `quittung-auf-dem-abgelegten-stand` |
| 25 | Sœur de P020-F2 : une VERSION née sans geste (planFolger) signée de la personne connectée au Verlauf | `src/lib/dokument/ablage.js` (`nachfuehren`) | l-revue-b 14 | idem |
| 26 | Une signature de LIGNE prise hors ligne n'était jamais transmise si le total avait été signé entre-temps (la porte l'accepte, la file la refusait) | `src/lib/dokument/unterwegs-sync.js` | l-revue-b 14 | `unterwegs-zeile-nach-unterschrieben` |

### Chiffres avant / après (lenteur)
- `vorschlaegeFuer`, 1000 fiches × 300 Kästen : 446 ms → 29 ms ; 4000 fiches : 2946 ms → 84 ms (même machine, `node`, fil unique). Lectures du nom pour 500 fiches : 749 000 → moins de 10 000.
- `fileindexZeilenPruefen` : n binaires entiers (jusqu'à 3,4 Mo chacun) → n reçus de quelques octets quand l'hôte a `kopf` ; lectures simultanées : toutes → 6.

### Constats NON corrigés (à trancher par un propriétaire de la chaîne de signature — je ne change pas ces flux à l'aveugle)
- `dokument/ablage.js:2157` — à la DERNIÈRE signature, le PDF de retour est rangé et la cloche du manager part AVANT l'écriture et `uebernahmePruefen` : sur refus serveur, la cloche « Unterschrieben von … » est déjà partie ; sur collision rejouée, PDF orphelins. Correction : écrire, vérifier, puis sonner. Lu, non exécuté.
- `dokument/ablage.js:1919` — un SECOND envoi (`versenden`) remplace `ausgabe` d'une pièce déjà partie ou signée (`exportieren` a été corrigé pour ce motif, S050-6 ; pas `versenden`). Effet visible : les gestes hors ligne en attente partent en réexamen « freigabe_geaendert ».
- `dokument/ablage.js:826` + `:1665` — « Als gesendet markieren » ne fige pas le contenu (`korrigieren` réécrit en place, sans version neuve). Intention à trancher.
- `dokument/unterschriftNachpruefen.js:81` — « clé sans valeur » lue comme liste vide (fausse alerte « NICHT gespeichert ») ; seulement avec l'interrupteur e16_01 EIN (AUS aujourd'hui).
- `dokument/ablage.js:2157` — `{ von: u.name }` : le nom tapé du client devient l'auteur du retour (`u.von || u.name` proposé). Mineur.
- `komm12-ma-premium.css:101` (`margin:0 -8px; width:calc(100% + 16px)`) et `:159` (`.rk-zeile { width:max-content }`) : débordement possible à 390 px — non rendu à l'écran (le composant rend `null` sans session serveur en local).
- `vorschlaege.js:48`, `veille.js:62` : leurs `klein` ne plient pas l'Unicode décomposé ni ß/ss (fait dans `suche.js` seulement).
- Non lus ligne à ligne : `dokument/pdf.js`, `vertrauen.js`, `register.js`, `geraet.js`, `korrektur.js`, `empreinte.js`, `fassungInhalt.js`, `fassungStand.js`, `kopfWache.js` ; racine : `geraete-konto.js`, `geraete-schluessel.js`, `feldPassung.js`, `feldEcho.js`, `huelle.js`, `farbeLesbar.js`, `kastenTexte.js`.

### Écartés après vérification
`deckung.js:290` / `schichtDeckung.js:132` (aucun appelant de production ne passe `bekanntAm`) ; `messung.js:67` (`byteBedarf` sans appelant) ; `teilen.js:269` (voulu, épinglé par wortlaut-526) ; P098-2 côté App fait autrement par A.u-app1 (garde avant `prepFile`) : mon paramètre `erlaubt` reste, additif et sans appelant.

## BANCS (codes nus)
- `npx vitest run src/__tests__/l-revue-b-1111` (4 fichiers, 19 cas) : 0
- P020-F2 `src/__tests__/corr-lib-sous-dossiers-1111/p020-f2-…test.js` : 0
- Lecteurs de `kollisionsText`, `haltZeile`, `files.js`, `getFile`, `dateiEmpreinte` + mes bancs, 68 fichiers / 1055 cas @cf36ded02 : 0
- Lecteurs de `funktionen`, `kollisionsText`, `dokument/ablage` + `src/lib/dokument` + `src/lib/vorschau`, 352 fichiers / 5619 cas (lancé @9c85ab1b0, pendant les commits 2 et 3) : 1 — deux rouges :
  - `src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js` ⑥ : ROUGE SUR LA BASE (rejoué sur 2a8b95bc09 nu : même rouge, 121 ≠ 122 lignes de la matrice des droits ; pas mes fichiers).
  - `src/__tests__/h2bis/h2bis-tour6.test.js` : dû à P094-01, corrigé en cf36ded02 (vert dans la série de 68).
- Lecteurs de `funktionen`, 225 fichiers / 4066 cas @cf36ded02 : 1 — seul rouge `josan-v2-001 … ⑥` (rouge sur la base).
- Lecteurs de `kollisionsText`, `haltZeile`, `schluesselText`, `files.js`, `prepFile` + mes bancs (7 fichiers), 80 fichiers / 1140 cas @e2df8fe4d : 0
- `npm run build` @e2df8fe4d : 0

## DÉFAUTS VUS HORS PART (non corrigés ici)
- `josan-v2-001 … ⑥` rouge sur la candidate 2a8b95bc09 (matrice clé → domaine du SQL : 121 lignes contre 122 au code) → propriétaire de `rechteKatalog.js` / semis SQL (A.l-f47 / A.q-seed).

## TRAIN 30 (+ express 30b)
`git merge origin/coord/train-ecrans-5` @fddbebab1 → commit edb748b0c (merge, jamais rebase). Aucun conflit. La migration 20261111400000 (matrice des droits) est posée dans le train : le rouge de base `josan-v2-001 … ⑥` est levé, comme annoncé par A.

## LOT 2 — série finale après le commit « l-revue-b 15 » et le merge du train
- `src/lib/dokument` + `src/lib/vorschau` en ENTIER (les deux dossiers `__tests__`, 48 + 1 fichiers) + `src/__tests__/l-revue-b-1111` + `src/__tests__/schalter/d2-kopf-wache.test.js` : **69 fichiers / 526 cas — code nu 0** (@edb748b0c, TZ=Europe/Berlin). C'est le rejeu qui manquait au POINT D'ARRÊT précédent (après n°24/n°26 et après la correction de régression n°15).
- `npm run build` @edb748b0c : **code nu 0**.
- `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` : **propre** (arbre f5d300b0c5), 0 derrière / 22 devant.

## LOT 3 — FAUTES ROUTÉES (R24-03, R24-06, S-INDEX-14, PR-dispo-c-13)

| n° | faute (source) | fichier | commit | banc |
|---|---|---|---|---|
| — | **R24-03** `files.js:178` (M1.r24) — le même PDF redéposé dans le quart d'heure après « entfernen » recevait l'id du binaire EFFACÉ | `src/lib/files.js:191` | **déjà faite au lot 2 (n°11, commit « l-revue-b 6 »)** | banc d'origine de M1 (`m1-r24-1111/l2-datei-einmal-nach-entfernen.rouge.test.js`, pris à `origin/m1/r24-1111`) rejoué sur ma tête : **0** |
| — | **S-INDEX-14** `fileindex.js:80/144` (M2.s-index) — tous les binaires base64 rapatriés pour un booléen | `src/lib/fileindex.js` | **déjà faite au lot 2 (n°13, commits « l-revue-b 6 » et « 13 »)** | banc d'origine de M2 (`m2-s-index/fautes-js.rouge.mjs 14`, pris à `origin/m2/s-index-1111`) rejoué sur ma tête : **0** (« vert S-INDEX-14 … 0 rouge(s) ») |
| 27 | **R24-06** `geraete-konto.js:183` (M1.r24) — sur un poste déjà plein (8 réglages garés), celui qui revient repartait du défaut de la maison : son choix (langue, thème) était détruit. On garait le partant AVANT de couper la file, et le plus ancien coupé était justement celui du revenant. | `src/lib/geraete-konto.js` | l-revue-b 16 (a0099f6a3) | `r24-06-geraete-konto-rueckkehrer` (1 rouge + 2 témoins) ; banc d'origine de M1 (`l3-geraete-konto-rueckkehrer-verliert-wahl.rouge.test.js`) rejoué : **0** |
| 28 | **PR-dispo-c-13 MAJEUR** `geduldigesFeld.js:123` (M2.p-dispo-c) — Wochenplan, deux Einsatzleiter sur le même Kasten : A TAPE une Uhrzeit, B en enregistre une autre, le temps réel arrive chez A, A quitte le champ → la valeur de B était écrasée **sans un mot**. | `src/lib/geduldigesFeld.js` | l-revue-b 17 (9a259666e) | `pr-dispo-c-13-fremd-waehrend-tippen` (6 rouges avant / 10 verts après, dont 4 témoins verts avant) |

### n°28 — ce qui a été fait, et pourquoi ainsi
- `feldSchritt` art « aussen » AVEC le focus retient désormais `fremd: { vorher, jetzt }` : la valeur d'ailleurs ne touche plus au texte tapé (règle du `StabilesFeld`, n°423) **mais elle n'est plus oubliée**. Hors focus : rien ne change (le champ suit le magasin), et `fremd` est remis à `null`.
- Un nouvel `abschliessen(z, text, pruefen)` s'interpose entre la frappe et la porte : si une valeur d'ailleurs est arrivée et que ce qu'on tient n'est pas cette valeur, **rien n'est écrit au premier coup** ; le champ le dit une fois, avec la valeur du collègue (`fremdHinweis(jetzt)` : « Inzwischen von jemand anderem geändert: <valeur> — Enter überschreibt, Escape übernimmt. ») et une `meldung { art: "fremd", jetzt, mein }`. Un second Enter écrase (la décision est dite, `gesagt`), Escape adopte la valeur fraîche — `extern` la porte déjà. La porte n'est pas appelée au premier coup : `urteile` ne bouge pas.
- **Les QUATRE chemins d'écriture** passent par `abschliessen` : sortie du champ, Entrée, choix dans la liste déroulante, valeur posée d'un coup (coller / autofill). Un seul chemin qui l'éviterait rendrait la perte silencieuse à nouveau — c'est pourquoi le banc a un cas par chemin.
- **Aucun changement d'écran nécessaire** : `src/components/GeduldigesFeld.jsx` rend déjà `zustand.hinweis` en `role="status"` (l.146) et, sur un pas non accepté, ne fait pas partir `onBlur` (l.135) — la trace au Verlauf ne précède donc pas le fait. L'alternative proposée par M2 côté `App.jsx:1687` (`inTipparbeit` comptant un champ en frappe) **n'est plus nécessaire pour la perte** : A n'écrit plus, donc la base de fusion ne peut plus avaler la valeur de B. Elle resterait un confort (ouvrir la porte de conflits existante au lieu d'un mot sous le champ) ; je ne touche pas `App.jsx` (A.u-app1/A.u-app2).
- **Décision tranchée (PROTOCOLE §5)** : la phrase est composée en allemand avec la valeur du collègue dedans. `src/i18n.js` (26.10.2026, « la maison ne parle plus qu'allemand ») fait de `tt()` une identité : le texte EST sa clé, un gabarit à paramètre n'aurait rien ajouté. La valeur est nommée parce que sans elle celui qui tient le champ ne peut pas décider (Wortlaut l.5571 « se voit »).
- **Attente d'un banc existant respectée, pas montée** : `ext12-b3-escape-sichtbar` ③ épingle que le mot « Eingabe verworfen » RESTE sous un champ quitté (« der Zweig sagte nein, der Train sagt ja. Ein Bauer entscheidet das nicht. ») ; mon banc suit le train sur ce point au lieu de le changer.

### n°27 — décision
L'ordre proposé par M1 est pris tel quel (on prend le sien, PUIS on gare le partant, PUIS on coupe). Effet voulu et épinglé au banc : après le retour il reste `MAX_GEPARKTE_KONTEN` garés — personne n'est évincé, et le partant (remis en fin de file par `delete` + `set`) n'est pas coupé le premier.

### Hors part, non corrigé ici (à router par A.chef-lib)
S-INDEX-06 (`src/lib/backup.js:757-758, 784, 815-838`), S-INDEX-16 (`backup.js:2203`) et S-INDEX-19 (`src/lib/verlauf.js:318, 402`) étaient dans le même message de M2.s-index : `backup.js` et `verlauf.js` ne sont pas de ma part (racine f–k). Seule S-INDEX-14 m'a été routée ; les trois autres restent à un propriétaire.

## LOT 4 — « Constats NON corrigés » du lot 2, repris un par un

| n° | défaut | fichier | commit | banc |
|---|---|---|---|---|
| 29 | **MAJEUR** — la DERNIÈRE signature d'un Leistungsnachweis sonnait chez le LN-Manager, rangeait le PDF de retour et écrivait au Verlauf **AVANT** l'écriture et avant `uebernahmePruefen`. Quand la garde du compte Mitarbeiter (trg_15) recousait la liste sans la signature (`dokument_setzen` répond « ok »), le manager avait reçu « Unterschrieben von … » pour une signature que le serveur n'a pas prise, et le serveur gardait « gesendet ». | `src/lib/dokument/ablage.js` (`unterschreiben`, `rueckmeldungVorbereiten`) | l-revue-b 18 (721e563e6) | `src/lib/dokument/__tests__/l-revue-b-glocke-vor-der-uebernahme.test.js` (1 rouge + 1 témoin) |
| 30 | `vorschlaege.js:48` et `veille.js:62` ne pliaient pas le texte comme `suche.js` : la personne du plan ne se reconnaissait pas dans celle du dépôt (Unicode décomposé de macOS/iOS, ß/ss), un rattachement de même nom de fichier n'était pas prêté, et surtout **deux fois le MÊME Beleg (même fournisseur, même montant, même jour) n'était pas signalé comme doublon** — un doublon non vu peut être payé deux fois. | `src/lib/dokument/vorschlaege.js`, `src/lib/dokument/veille.js` | l-revue-b 19 (649245e15) | `src/__tests__/l-revue-b-1111/nfd-ss-vorschlaege-veille.test.js` (6 rouges avant / 7 verts après, dont 1 témoin vert avant + 1 garde de forme) |

### n°29 — la décision, et ce qui a été ESSAYÉ PUIS REFUSÉ PAR LE SERVEUR
Deux doctrines écrites de la maison s'opposaient dans le même fichier :
- `rueckmeldungVorbereiten` : « les cloches AVANT la fiche — une fiche qui dirait « rendu » sans qu'aucune cloche n'ait sonné serait un retour raconté, pas un retour » ;
- `ablage.js`, Wortlaut 526 ② (la cloche d'une signature qui ne clôt pas), trente lignes plus bas : « après l'écriture : une cloche ne raconte pas un geste que la fiche ne porte pas ».

Ce qui tranche : l'en-tête du hotfix r363.1 (`dokument/unterschriftUebernommen.js`) NOMME la cloche comme partie du défaut qu'il corrige — « Das Gerät sagte « gespeichert », **DIE GLOCKE GING AN DEN LN-MANAGER**, der Server behielt « gesendet » ». Il a corrigé la phrase de l'appareil, pas la cloche.

**Essayé d'abord (plus propre) : couper l'écriture en DEUX** — signature → confirmation → préparation du retour → fiche du retour. Le PDF n'aurait même pas été tiré pour une signature refusée. **Refusé par le serveur réel** : au banc `src/__tests__/k4/signatur-speichern-pglite.test.js` ①, la seconde écriture — qui ne porte aucune signature neuve — est recousue par la garde du compte Mitarbeiter et le serveur ne garde AUCUN `rueckmeldung` (attendu `rueckmeldung: true`, obtenu `false`). **La fiche du retour ne monte qu'AVEC la signature.** Mesuré, pas supposé.

**Retenu** : `rueckmeldungVorbereiten(dok, gabarit, { laeuten: false })` prépare le retour et REND ses cloches au lieu de les envoyer (`gemeldet: 0`, `meldungen: [...]`) ; la règle reste en un seul endroit, seul le MOMENT de la sonnerie appartient à l'appelant. La fiche part en UNE écriture avec la signature, comme avant. Les cloches et la trace `ausgangsdokument_zurueck_an_manager` partent APRÈS `uebernahmePruefen`. `anManagerZurueck` garde le défaut (`laeuten: true`) : rien ne change pour lui.

**Ce qui reste imparfait, et qui est DIT plutôt que caché** : le PDF du retour est tiré et déposé avant la confirmation ; si le serveur ne prend pas la signature, il reste au magasin sans fiche qui le porte. Il est alors NOMMÉ dans la trace du refus (`rueckwegDatei` de `ausgangsdokument_unterschrift_nicht_uebernommen`) au lieu de disparaître sans témoin. Rien n'est effacé ici (on archive, on ne supprime pas).

### n°30 — la décision
Le pliage reste LOCAL à chaque fichier et n'est pas importé de `suche.js` : `vorschlaege.js` et `veille.js` n'importent RIEN aujourd'hui (deux modules de logique pure — c'est ce qui rend la mesure de lenteur n°21 comparable, et ce que la maison fait déjà en une dizaine d'endroits : `befaehigungen.js`, `maSuche.js`, `dispoImport.js`, `smart/woerterbuch.js`, `assistent/worte.js`…). La garde contre la dérive est un CAS DE BANC qui compare les trois expressions caractère par caractère et rougit dès que l'une s'écarte.

### CONSÉQUENCE DU n°29 SUR LA CHAÎNE — à refabriquer au train (DEMANDE envoyée)
Le n°29 ajoute 66 lignes dans `src/lib/dokument/ablage.js`. Le registre `src/diagnose/gate-sweep.json` épingle des NUMÉROS DE LIGNE de ce fichier : il est périmé pour lui, et `src/__tests__/k3dok/torwache-zitat-aufloesbar.test.js` rougit — **3 cas, une seule cause, aucun changement de porte** : la garde `wache: torWache("dateien", {` est épinglée à `ablage.js:2248` et se trouve à **2314** (décalage +66 au-delà de ~2155 ; même porte, même domaine `dateien`, même littéral). `gate-sweep.json` n'est pas de ma part et c'est un artefact de chaîne que le train refabrique (« artefacts refabriqués » des trains 12, 24, 25, 27+28, 29, 30) : je ne l'ai pas touché. DEMANDE à A.chef-lib : bus `20261111T112452Z-A_l-revue-b-A_chef-lib-lbhw`.

### Écartés après vérification (lot 4)
- `dokument/unterschriftNachpruefen.js:81` — **non, ce n'est pas un défaut.** Le comportement est VOULU et nommé sur place : « R60 N3 : keine Antwort ist kein « leer » — nur ein Schlüssel ohne Wert ist eine leere Liste. » Et le cas que je craignais (ligne cachée à la session Mitarbeiter, interrupteur e16_01 EIN) rend NULL, pas un objet à valeur nulle — `r == null` sort déjà en `lesefehler`, rien n'est décidé (`dokument/maKatalog.js:101` : « die Zeile ist der MA-Sitzung verborgen (NULL, kein Fehler) »). Rien à corriger ; je ne touche pas une décision écrite sans fait contraire.

## POINT D'ARRÊT (lot 4 rendu, 11.11 ~12:35Z)
- Lot 1 : RENDU 20261111T040728Z-A_l-revue-b-A_chef-lib-2niz. Lot 2 (n°10-26) : RENDU …8ay7. Lot 3 (n°27-28) : RENDU …ud2u.
- Lot 4 (n°29, n°30) : commité, poussé. DEMANDE de refabrication de `gate-sweep.json` envoyée (…lbhw). Aucune migration, aucun interrupteur.
- Bancs du lot 4 : `l-revue-b-glocke-vor-der-uebernahme` 0 · `nfd-ss-vorschlaege-veille` 0 · k4 `signatur-speichern-pglite` + k1sig `signatur-bau-pglite` (PGlite, serveur réel) 10 cas 0 · lecteurs de `dokument/ablage` + `src/lib/dokument` + `src/lib/vorschau` + `l-revue-b-1111` + `schalter`, **203 fichiers / 2746 cas : 1** — les 3 SEULS rouges sont `k3dok/torwache-zitat-aufloesbar` (registre périmé, ci-dessus) · lecteurs de `vorschlaege`/`veille` + dokument + vorschau, **172 fichiers / 2517 cas : 0** · `npm run build` 0.
- PROCHAIN PAS : les fichiers de ma part NON LUS ligne à ligne — `dokument/` : `pdf.js`, `vertrauen.js`, `register.js`, `geraet.js`, `korrektur.js`, `empreinte.js`, `fassungInhalt.js`, `fassungStand.js`, `kopfWache.js` ; racine : `geraete-schluessel.js`, `feldPassung.js`, `feldEcho.js`, `huelle.js`, `farbeLesbar.js`, `kastenTexte.js`. Puis les deux constats `dokument/ablage.js` encore ouverts (`:1919` second envoi qui remplace `ausgabe` ; `:826`+`:1665` « Als gesendet markieren » qui ne fige pas le contenu) et `ablage.js:2157` `{ von: u.name }` (mineur).
- En attente d'un tiers, sans rien inventer : la valeur de la borne vidéo (`src/lib/files.js`, M1.t-serveur) ; la refabrication de `gate-sweep.json` (A).
