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

## TRAIN 31
`git merge origin/coord/train-ecrans-5` @d39850566 → commit (merge, jamais rebase). Aucun conflit de fichier. **Une vraie rencontre de corrections**, réglée : voir n°31.

## LOT 5 — revue en profondeur des fichiers NON LUS ligne à ligne, et les derniers constats de `ablage.js`

| n° | défaut (ce que la personne voyait) | fichier | commit | banc |
|---|---|---|---|---|
| 31 | Mon n°28 et LOT K 2 du train 31 se croisaient : une saisie REFUSÉE que l'hôte rend au champ (`entwurf`, avec `hatFokus` d'emprunt) était prise pour une frappe → second avertissement en doublon et un Entrée de plus. L'état retient `getippt` : l'avertissement ne retient que ce que la personne a vraiment TAPÉ (ou collé). | `src/lib/geduldigesFeld.js` | l-revue-b 23 (4b612475a) | `pr-dispo-c-13-fremd-waehrend-tippen` (+1 cas qui épingle la coexistence) ; `modules/lohn/__tests__/lot-k2-kollision-wird-benannt` **0** |
| 32 | Après un changement de TAILLE ou de POLICE (Einstellungen → Schriftgröße), le placeholder restait mesuré avec l'ANCIENNE police : le texte long revenait coupé (« Baustelle, Person, Kunde, Nu ») jusqu'au prochain redimensionnement de fenêtre ou F5 — le défaut même que ce fichier corrige. Le cache de police n'était vidé qu'à l'événement `resize`, qu'aucun réglage ne déclenche. | `src/lib/feldPassung.js` | l-revue-b 20 (dce82604c) | `feldpassung-schrift-geaendert` (2 rouges + 2 témoins) ; `perf-0311/rendu-divers` (« la police est lue une fois par classe ») **inchangé et vert** |
| 33 | Lecteur plein écran : un agrandissement au doigt lance plusieurs peintures ; l'annulation ne s'appuyait que sur `laufend`, posé APRÈS deux `await`. Deux demandes qui se croisaient peignaient toutes les deux, et **celle qui finissait la dernière arrivait à l'écran** — la petite échelle, donc une page FLOUE. La promesse du fichier (« seule la dernière échelle demandée arrive à l'écran ») et la clause 475 n'étaient pas tenues. | `src/lib/dokument/geraet.js` | l-revue-b 21 (96b7f5302) | `l-revue-b-leser-nur-die-letzte-skala` (1 rouge + 2 témoins) |
| 34 | LENTEUR — la passerelle du registre normalisait chaque fiche TROIS fois à chaque lecture du Datencenter (`verschmelzeMitRegister` → `alsLeserEintrag` → `aktuelleRegisterVersion`, sur une fiche déjà normalisée deux lignes plus haut). | `src/lib/dokument/register.js` | l-revue-b 22 (34ee6ffd7) | `l-revue-b-register-eine-normalform` (6 cas d'équivalence verts AVANT et après + 1 garde rouge avant) |
| 35 | Le retour du LN au manager était signé du nom TAPÉ par le client : la cloche disait « Zurückgemeldet von HERR BEISPIEL » pour un geste de la MAISON, fait sur l'appareil de la Sakra. L5 §3.5 : « deux personnes restent distinguées ». | `src/lib/dokument/ablage.js` | l-revue-b 24 (836d00ccf) | `l-revue-b-glocke-vor-der-uebernahme` (+1 cas) |
| 36 | Un SECOND envoi (ajouter un destinataire oublié, geste normal de Q-B1 ⑥) refabriquait le PDF et remplaçait l'`ausgabe` d'une pièce déjà distribuée ou signée. jsPDF date chaque fabrication : autre empreinte → une signature prise HORS LIGNE revenait en réexamen (« freigabe_geaendert ») parce que le bureau avait ajouté un lecteur, et l'oublié recevait une AUTRE feuille que ses collègues. | `src/lib/dokument/ablage.js` (`versenden`) | l-revue-b 24 (836d00ccf) | `l-revue-b-zweiter-versand-behaelt-die-feuille` (1 rouge + 2 témoins) |

### Chiffres avant / après (lenteur)
- n°34 `verschmelzeMitRegister`, 3000 fiches de 2 versions × 2 fichiers (node, fil unique, médiane de 9 tours) : **50,8 ms → 36,8 ms** (min 28,4 → 24,0 ; max 70,3 → 57,1).

### Décisions tranchées (PROTOCOLE §5)
- **n°31** : `getippt` distingue une FRAPPE d'une valeur rendue par l'hôte. LOT K 2 nomme déjà la collision à l'écran (`lohnKollisionText`) et exige qu'un seul Entrée renvoie la saisie ; mon n°28 doit avertir quand personne ne l'a fait. Les deux tiennent avec cette distinction, et aucun fichier de LOT K 2 n'a été touché.
- **n°32** : la génération de police du poste (`data-fs-prozent`, `data-schrift`, `data-fs` de `<html>`) entre dans la CLÉ du cache — deux attributs lus par appel, aucune lecture de mise en page, aucun observateur de plus. Le gain de PERF 03.11 (une lecture par classe) est gardé, et revenir à un réglage déjà vu ne coûte rien.
- **n°34** : la RÈGLE du choix de version ne bouge pas — elle reste le corps d'`aktuelleRegisterVersion`, exporté pour ses autres appelants (à qui personne ne garantit une fiche normalisée). Le banc épingle l'équivalence cas par cas (y compris le repli quand le pointeur désigne une version absente), puis garde la porte.
- **n°36** : essayé de faire recevoir à l'oublié la feuille rangée SANS refabriquer du tout — mais la porte rend `datei` et `plan` à l'hôte (il montre la feuille) et le journal les nomme. Le tirage reste donc, comme dans `exportieren` (S050-6) qui fait exactement pareil ; ce qui ne bouge plus, c'est l'`ausgabe` RANGÉE, la cloche de l'oublié (elle porte la feuille des autres) et l'empreinte présentée. Repli nommé : si le binaire de l'`ausgabe` a disparu, le tirage de secours sert — mieux une feuille qu'un lien mort.
- **DEUX ATTENTES DE BANCS DU TRAIN ALIGNÉES, et c'est dit ici parce que ce ne sont pas mes fichiers** : `src/__tests__/k4/quelle-fehlt-recht.test.jsx` et `src/__tests__/k4/quelle-fehlt-lesematrix.test.jsx` épinglaient `expect(html).toContain("notation")` — la CLÉ TECHNIQUE dans le bandeau. Ma correction n°15 (lot 2) donne son nom de maison à sept clés, dont `state:notation` → « Bewertungen ». L'en-tête de ces bancs dit lui-même que le défaut était de voir « Quelle fehlt: state:notation » : l'attente contredisait donc leur propre intention. Elles disent maintenant `toContain("Bewertungen")` **et** `not.toContain("state:notation")` — plus serré qu'avant, pas moins. Aucune borne n'est montée, rien n'est désarmé.

### Fichiers LUS ligne à ligne au lot 5, sans défaut trouvé (et pourquoi je ne touche rien)
- `dokument/korrektur.js` : le lot tout-ou-rien que sa docstring promet est tenu par la PORTE (`korrigieren` travaille en mémoire et rend au premier refus, « rien n'a encore été rangé »), et `objekt.js#zelleSetzen` garde l'index de ligne (`unbekannte_zeile`). Rien à fermer.
- `dokument/empreinte.js`, `fassungInhalt.js`, `fassungStand.js`, `kopfWache.js`, `geraete-schluessel.js`, `huelle.js`, `farbeLesbar.js`, `kastenTexte.js`, `feldEcho.js` : lus, rien à corriger. `fassungStand.js` ne bloque pas quand la fassung ne se calcule pas — c'est la règle ÉCRITE du fichier (« rien n'est bloqué sur une inconnue »), pas un oubli. `geraete-schluessel.js#wirdVomCacheGeleert` ne nomme que ce qui PART : les clés `josan:*` qui sont des copies (`rechte-stand`, `push:inhaber`) restent, et c'est sa règle (« devant une clé inconnue, la bonne réponse d'un effaceur est « non » »).
- `dokument/register.js` : lu en entier (n°34 en est sorti). `dokument/geraet.js` : lu en entier (n°33). `dokument/vertrauen.js` : lu jusqu'à `dokumentDimensionen` inclus.

### CONSTAT HORS DE MA PART, à son propriétaire (`src/components/StabilesFeld.jsx`)
`lib/feldEcho.js#uebernehmen` est MON fichier et il est juste pour ce qu'on lui demande ; mais son appelant `src/components/StabilesFeld.jsx` (pas à moi) a la SŒUR de PR-dispo-c-13, dans l'autre sens : `onChange` part à chaque lettre, et à la SORTIE du champ `uebernehmen({…, hatFokus: false})` fait ADOPTER la valeur du magasin dès qu'elle diffère de la dernière émission. Deux planificateurs sur le même Kasten : celui qui perd la course voit son texte remplacé par celui de l'autre **sans un mot**. Le correctif S01 (« le focus parti, la vérité est celle du magasin ») est juste pour un REFUS de la porte, mais il ne distingue pas « la porte a refusé mon texte » de « un collègue a écrit autre chose » — et `uebernehmen` ne peut pas les distinguer avec ses trois arguments. Wortlaut l.5571 ② : « une collision réelle se résout au niveau du Kasten et SE VOIT ». À router par A.chef-lib au propriétaire de `src/components/**`.

## LOT 6 — `dokument/pdf.js` lu ligne à ligne (n°37, n°38)

| # | Défaut | Fichier | Commit | Banc |
|---|---|---|---|---|
| 37 | La MESURE du bloc des signatures posait une hauteur FIGÉE (`h = 52`) et ne contrôlait que le MOT le plus large (`laengstesWort > zellW`). Le tracé pose le libellé à `y+45` avec `maxWidth` : jsPDF le replie, la 2e ligne tombe à `y+53` — hors du bloc — et `ueberlaeufe` restait VIDE. Classe de BUGS-947/S054-8, restée dans ce bloc-ci. | `src/lib/dokument/pdf.js` | l-revue-b (9ccf0e862) | `l-revue-b-unterschrift-hoehe-folgt-dem-umbruch` (rouge avant 3/4, vert après 4/4) |
| 38 | Le TITRE d'une table restait seul en bas de page, et son EN-TÊTE n'emportait pas sa première ligne : la place réservée était la constante `30`, pas la hauteur réelle de ce qui suit. Le report de ligne RÉPÈTE l'en-tête, donc la page d'avant gardait une bande d'en-tête sans rien dessous ; une table vide (`tabelleLeer`, sans ce report) laissait son « — » seul, sans en-tête. C'est S054-7, réparé pour les champs et les cases, jamais pour les tables. | `src/lib/dokument/pdf.js` | l-revue-b (048e56fc2) | `l-revue-b-tabelle-titel-und-kopf-bleiben-bei-ihrer-zeile` (rouge avant 9/9, vert après 9/9) |

### Chiffres mesurés (n°37, n°38)
- n°37, les deux modèles LNW RÉELS (A4 paysage, 4 cases, `zellW` 178,0 pt, `FS.klein` 7) : « Nr. 12 · Sachlich richtig durch Auftraggeber — Datum, Unterschrift » (InfraGO) et « Firmenintern geprüft; sachlich richtig — Datum, Unterschrift » (FWD) → **2 lignes**, dernière ligne à **y+53,0 pour un bloc de 52**, mot le plus large **40,1** et **39,0 ≤ 178,0** → *débordement signalé : non*. Après : hauteur **60,05**, bloc entier dans la page, un libellé d'UNE ligne garde **exactement 52**.
- n°38, gabarit de 15 colonnes (la forme de la matrice FWD), un rang : paysage **N=60** → titre seul page 2, en-tête page 3, `kopfH=39` ; paysage **N=26, 27, 58, 59** → en-tête seul en bas, 1re ligne page suivante ; portrait **N=41, 42** → les deux ruptures, `kopfH=61`. Dans TOUS les cas de paysage, `ueberlaeufe` était **vide** : la porte de §3.3 ne voyait rien.

### Décisions tranchées (PROTOCOLE §5)
- **n°37, la PORTÉE est dite franchement, parce que je me suis trompé d'abord.** J'ai cru que « la feuille que le client signe sortait avec son libellé dans le pied ». C'est FAUX, et c'est la relecture par pdf.js qui me l'a montré : les cinq gabarits qui portent des signatures (`Baustellen-Checkliste`, `JOS-QM-FB-IBK-001`, `LNW-FWD`, `LNW-FSG`, `LNW-INFRAGO`) ont tous un original (`original/tabelle.js`), donc `dokumentPdfAusgabe` les remplit sur leur formulaire et la feuille annexe est bâtie avec `unterschriften: null`. Le tracé de ce bloc n'est atteint par AUCUN gabarit de la maison aujourd'hui. Le défaut est dans le MOTEUR et il est **latent** : un gabarit sans original — que `dokumentPdfAusgabe` sait sortir (`if (!schluessel)`) — tombe dedans. Je le corrige comme défaut de MESURE, sans lui prêter une gravité qu'il n'a pas. Le commentaire du fichier et l'en-tête du banc portent cette même phrase.
- **n°37, la hauteur ne suit QUE le repli** (`52 + (lignes − 1) × FS.klein × 1,15`) : un libellé d'une ligne garde exactement les 52 pt d'avant, donc aucune feuille existante ne bouge. Le banc épingle ce « rien ne bouge » (② déjà vert avant le correctif).
- **n°38, la règle des cellules n'est PAS recopiée.** Réserver la place du titre demande la hauteur de la 1re ligne, qui vit dans la boucle. La recopier aurait mis deux exemplaires de la règle (case à cocher, cellule `frei`, ligne vide, graisse de `hervorheben`, atténuation d'`entfaellt`) dans le même fichier — « deux copies d'une règle finissent par différer ». Elle est donc extraite en UNE fonction (`tabellenZeileMessen`) appelée deux fois : réserver, puis poser. Ses débordements sont **rendus**, jamais poussés, pour que la passe de réservation ne signale pas la même cellule deux fois. L'extraction est neutre à la mesure : 462 fichiers / 5403 cas verts sans qu'une seule attente bouge.

### Fichiers LUS ligne à ligne au lot 6
- `dokument/pdf.js` : **lu en entier** (n°37 et n°38 en sortent).
- `dokument/vertrauen.js` : **fini** (`naechsteAktion`, `NAECHSTE_AKTION*`, les deux témoins de fin). L'ordre des branches de `naechsteAktion` est celui que ses commentaires promettent, y compris « un document non mesuré reçoit `pruefen`, jamais « rien à faire » ». Rien à corriger.
- Le CADRE de `pdf.js` (`zeichneRahmen`) : mesuré plutôt que supposé. Le pied `FIRMA.fuss` fait 241,3 pt pour 349,3 (portrait) et 595,9 (paysage) → **1 ligne**, il ne descend pas dans la marge ; les cinq titres de gabarit font 134,3 à 171,3 pt et commencent à x ≥ 385 (portrait), loin du logo et du nom de la firme → pas de recouvrement. Non-défauts, et je ne touche rien.
- `kundenBlockschrift` : avec `felder = ["organisation","name"]` et le seul `name` déclaré, le nom part dans la ligne de la FIRME. Ce n'est pas un défaut : le seul appelant réel (`original/lnw.js:214`) joint `[firma, name]` en UNE cellule, et un banc du train l'épingle (`wortlaut-263` : « sans donnée déclarée de l'organisation, seule la ligne du nom sort »). Écarté.

### Constat NON corrigé (même chemin latent que n°37)
- `pdf.js`, tracé du bloc des signatures : `s.geraet` est posé à `y+26` avec `maxWidth: u.zellW` et se replie lui aussi. `geraet` vaut « auf dem Gerät des Sakra » + le NOM d'une personne — une donnée variable, contrairement aux libellés. **Mesuré** (paysage, `zellW` 178,0, FS 6,5) : « … Anna M. » 98,1 pt → 1 ligne ; « … Hans-Peter Baumgartner » 145,7 → 1 ligne ; « … Maximilian Schwarzenbacher-Hofmann » **186,3 → 2 lignes**, dont la seconde à **y+34,05**, c'est-à-dire SUR le trait de signature tracé à `y+34` et par-dessus `s.zeile` (y+31,5). Je ne le corrige pas : c'est le même chemin de tracé qu'aucun gabarit de la maison n'atteint (tous ont un original, qui a son propre ajustement `size`/`min` dans `original/lnw.js`), et empiler un troisième correctif de mise en page dans du code que personne n'exécute serait de la dépense sans preuve. À reprendre le jour où un gabarit SANS original porte des signatures.

### Constat `ablage.js:826` + `:1665` — TRANCHÉ (et c'est un vrai défaut, à confirmer par un banc)
Je l'avais laissé ouvert « jusqu'à avoir lu `pdf.js` ». Lu, et la lecture de `korrigieren` le précise : la porte branche sur `istVerteilt(dok)` — distribué → version NEUVE chaînée (§3.3/§6.1, garde `schon_nachfolger`) ; non distribué → réécriture EN PLACE avec retrait de la libération. Or **« Als gesendet markieren » (`zustand(id, Z_GESENDET)`) ne pose aucune marque `verteilt`** : `zustandSetzen` ne la touche pas. Et le bouton dit en toutes lettres ce qu'il est — `title` : « Für ein Dokument, das außerhalb der App verschickt wurde (E-Mail, Papier) ». C'est exactement « la pièce a quitté la maison », le critère que la maison écrit elle-même en `ablage.js:1222` (« `versenden` et `teilen` figent, eux »). Le manager déclare donc la feuille partie, puis corrige une cellule, et la feuille du destinataire et la version rangée diffèrent **sous le même numéro de version** — ce que §6.1 interdit. **Interrompu avant le banc par l'ordre HOTFIX-FLOTTE ; c'est le premier point à reprendre au retour.**

## LOT 7 — le constat `ablage.js` tranché, puis l'inventaire honnête de ce qui reste

| # | Défaut | Fichier | Commit | Banc |
|---|---|---|---|---|
| 39 | « Als gesendet markieren » ne figeait pas le contenu. `korrigieren` branchait sur la seule marque de distribution, mais ce geste passe par `zustand(id, Z_GESENDET)` et `zustandSetzen` ne pose AUCUN `verteilt` : la correction se posait EN PLACE sur une pièce que le manager venait de déclarer partie (infobulle : « für ein Dokument, das außerhalb der App verschickt wurde (E-Mail, Papier) »). La feuille du destinataire et la version rangée différaient **sous le même numéro de version** — §6.1 l'interdit mot pour mot. | `src/lib/dokument/ablage.js` (`korrigieren`) | l-revue-b (1cbe102a0) | `l-revue-b-als-gesendet-friert-den-inhalt-ein` (rouge avant 2/3, ③ déjà vert ; vert après 3/3) |

### Décision tranchée (PROTOCOLE §5)
- **n°39** : le critère n'est pas la marque, c'est le FAIT — « la pièce a quitté la maison », que la maison écrit elle-même en `ablage.js:1222` (« `versenden` et `teilen` figent, eux »). J'ajoute donc les quatre états qui le disent (`gesendet`, `zurück`, `unterschrieben`, `abgelehnt` — les trois derniers ne s'atteignent que depuis « gesendet »), sous le nom que `versenden` emploie déjà depuis n°36 : `schonUnterwegs`. **Un seul nom pour un seul fait**, pas une seconde règle.
- **CONSÉQUENCE DITE PLUTÔT QUE TAIE** : après une première correction, une SECONDE sur la même version partie est désormais refusée NOMMÉE (`schon_nachfolger`, la garde S051-2), et le manager corrige la version suivante. C'est exactement le régime d'une pièce distribuée et le refus nomme son successeur. Ce n'est **ni un droit retiré ni un calcul de paie changé** → pas d'interrupteur AUS. Si le chef juge autrement, le basculement tient en une ligne.
- Le témoin ③ garde l'autre moitié : **un brouillon se corrige toujours en place**, avec le retrait de la libération. Ce qui n'est pas parti n'est pas figé.

### INVENTAIRE — CE QUI N'EST PAS LU LIGNE À LIGNE DANS MA PART
Compté, pas estimé : ma part est de **116 fichiers** (45 à la racine `src/lib` f–k hors exclusions, 60 dans `dokument/`, 8 dans `dokument/original/`, 3 dans `vorschau/`). Les sept lots en ont nommé une partie ; voici **exactement** ceux qu'aucun lot ne nomme, donc que je ne déclare PAS lus. La liste est produite par diff entre l'inventaire et ce RAPPORT, pour que la fenêtre suivante n'ait pas à la refaire.

- **Racine `src/lib` (30)** : `fehlerInSicht.js` · `feiertagListe.js` · `feldVorschlaege.js` · `funktionsliste.js` · `geld.js` · `gleissicherung.js` · `herkunft.js` · `imFlug.js` · `impakt.js` · `indexDifferenz.js` · `kanalstatus.js` · `kartenlink.js` · `kartenpunkt.js` · `kaskadeNachholen.js` · `kollisionSpur.js` · `komm12MaPremium.js` · `kompass.js` · `kontakt.js` · `kontenCache.js` · `kontrolle.js` · `kontrolleErfassung.js` · `kopieTuer.js` · `kunden.js` · `kundenmodus-gastgeber.js` · `kundenmodus-sperre.js` · `kvEigenEintrag.js` · `kvEigenZeile.js` · `kvEintraege.js` · `kvLeseRecht.js` · `kvSperre.js`
- **`dokument/` (33)** : `abgeleitet.js` · `aktionsplan.js` · `bauueberwacher.js` · `dokumentKetten.js` · `dokumenteFrisch.js` · `eigeneGeste.js` · `einDokument.js` · `einmalJeTab.js` · `gabarite.js` · `impakt.js` · `katalog.js` · `koepfe.js` · `kontrolleErfassenTuer.js` · `kopfStand.js` · `kundenmodus.js` · `leser.js` · `listenLeser.js` · `lnAktualisierung.js` · `loeschGeste.js` · `maKatalogSeit.js` · `maPlanSig.js` · `nachfuehrung.js` · `nachweisPaket.js` · `nurOriginal.js` · `nurPdf.js` · `planFolger.js` · `serverZaehler.js` · `textIndex.js` · `unterschrift.js` · `unterschriftKennung.js` · `unterschriftSpeichern.js` · `useEinDokument.js` · `zeilenTuer.js` · `zeitraumKette.js`
- **`dokument/original/` (5)** : `checkliste.js` · `kontrolle.js` · `laden.js` · `unterschriftFelder.js` · `werkzeug.js`
- **`vorschau/` (2)** : `fuhrpark.js` · `lohn.js`

**L'ORDRE QUE JE ME DONNE**, du plus coûteux-si-faux au moins : ① `geld.js` (650 lignes — Rechnungen, Ausgaben, Marge, Kostenmodell : c'est de l'argent) ; ② `kontrolle.js` + `kontrolleErfassung.js` + `dokument/kontrolleErfassenTuer.js` ; ③ `dokument/unterschrift.js` + `unterschriftKennung.js` + `unterschriftSpeichern.js` (le cœur des signatures) ; ④ `kvEintraege.js` + `kvSperre.js` + `kvLeseRecht.js` + `kvEigenEintrag.js` + `kvEigenZeile.js` ; ⑤ `dokument/nachweisPaket.js` + `dokumentKetten.js` + `zeitraumKette.js` ; ⑥ le reste.

## LOT 8 — `lib/geld.js` lu en entier (n°40)

| # | Défaut | Fichier | Commit | Banc |
|---|---|---|---|---|
| 40 | **Trois endroits** où le registre des factures était lu BRUT et la saisie manuelle NETTOYÉE. ① `registerNummern` rangeait le numéro brut, ses TROIS consommateurs comparent `clean()` → la garde « une saisie manuelle qui porte le numéro d'une facture vivante ne compte pas deux fois » (n°280) ne reconnaissait plus la facture. ② `basisVon` cherchait le Kasten par le numéro brut, alors que l'index est bâti sur `clean(b.rechnr)` → l'affectation EXPLICITE que le fichier promet « greift IMMER » ne s'appliquait pas. ③ la boucle MANUELLE cherchait le chantier par son titre EXACT quand celle du registre le compare normalisé — la règle est de la maison (n°278). | `src/lib/geld.js` | l-revue-b (5201426c4) | `l-revue-b-register-nummer-mit-leerzeichen` (rouge avant 5/5, vert après 5/5) |

### Chiffres mesurés (n°40)
- ① registre «   26001   » + la même facture saisie à la main à 500,00 € → **Erlös 1000,00 € pour 500,00 € encaissés**, et la ligne manuelle sortait **EN PLUS** dans le Buchungsstapel DATEV. C'est la famille de **S063-4**, déjà payée une fois sur ce même garde-fou (« le CA remis au Steuerberater était double sur cette ligne »).
- ② registre «   26001   », 26001 posé sur le Kasten → **Erlös 0,00 € au lieu de 500,00 €**, facture « non rattachée ».
- ③ saisie « mannheim hbf » pour un Kasten « Mannheim Hbf » → **Erlös 0,00 €**, et le motif rendu était `baustelle_ohne_schichten` : il envoyait corriger les **DATES**, alors que la période était juste.

### Décisions tranchées (PROTOCOLE §5)
- **n°40 ②** : les cartes `regZeit` / `reglinks` sont ÉCRITES par les écrans avec le numéro qu'ils avaient. On essaie donc le brut PUIS le nettoyé : cela n'ajoute que des correspondances et n'en perd aucune. Le changer en une seule lecture risquerait de perdre des données déjà rangées.
- **n°40 ③** : le motif du refus se décide désormais sur la MÊME lecture que le rapprochement — sinon il dirait « introuvable » d'un chantier que la ligne d'au-dessus vient de trouver.
- **MON ERREUR, corrigée** : j'avais écrit dans le banc que le motif rendu était `kein_ziel`. Faux : `kein_ziel` est réservé à une saisie SANS nom du tout. Le code avait raison, mon attente non ; le banc et le commentaire disent maintenant le vrai motif, et le banc épingle les deux cas.

### Constats NON corrigés dans `geld.js`, et POURQUOI
- **`anrOffen` (l.554) prend `r.anr` ENTIER** alors que ce fichier a `splitAnrs` précisément pour les Sammelrechnungen (« on matche CHAQUE A-Nummer, pas la chaîne entière », Wortlaut 18.07) : une facture « A-2270, A-2280 » laisse donc ses DEUX A-Nummern dans l'alarme « sans facture ». Je n'y touche pas pour deux raisons : **aucun écran ne lit `anrOffen`** (seul `src/lib/__tests__/geld.test.js` le fait), et ce banc épingle déjà la lecture voisine comme une **BIZARRERIE assumée** (« une A-Nummer réglée via Rechnungs-Nr reste listée dans anrOffen ») — en changer la sémantique est une décision du propriétaire, pas une correction. À trancher par le chef.
- **`kostenmodellRechnen` répartit un coût `€/Einsatztag` (et `€/Monat je MA`, `€/Jahr je MA`) au prorata des MINUTES**, comme tout le reste du fichier. Le TOTAL est juste ; seule sa répartition entre Einsätze suit la clé universelle de la maison. Pour `tag` on pourrait soutenir qu'un jour est un jour. **C'est une INTENTION sur de l'argent, pas un défaut démontré** : elle déplacerait des coûts entre chantiers, et ce n'est pas à moi de la trancher.

## LOT 9 — les contrôles (n°41)

| # | Défaut | Fichier | Commit | Banc |
|---|---|---|---|---|
| 41 | La saisie de la Baustellenkontrolle réécrivait un Bogen DÉJÀ PARTI. `kontrolleErfassenTuer` refusait le Bogen signé et le Bogen clos — son en-tête promet « es braucht eine neue Version » — mais ne regardait ni `verteilt` ni l'état `gesendet`. Un Bogen envoyé au client et pas encore signé voyait sa saisie réécrite EN PLACE, sous le même numéro de version. Même faute que n°39, **par une autre porte**. | `src/lib/dokument/kontrolleErfassenTuer.js` (+ `vertrauen.js`, `objekt.js`, `ablage.js`) | l-revue-b (597f7baf5) | `l-revue-b-kontrolle-erfassen-nach-dem-versand` (rouge avant 2/3, vert après 3/3) |

### Décisions tranchées (PROTOCOLE §5)
- **LA RÈGLE A MAINTENANT UN CORPS.** La question « la pièce a-t-elle quitté la maison ? » était écrite DEUX fois et les deux copies **avaient déjà divergé** : `versenden` listait trois états, `korrigieren` quatre. Elle vit désormais dans `vertrauen.js#istUnterwegs`, à côté d'`istVerteilt` qu'elle appelle.
- **CE QUI N'EST PAS UNIFIÉ, ET C'EST VOLONTAIRE** : `ablage.js` l.1833 et l.1984 gardent leur propre lecture. Elles demandent AUTRE CHOSE — « faut-il GARDER la feuille déjà rangée plutôt que la refabriquer ? » — et pour cela `archiviert` compte aussi. `istUnterwegs` exclut `archiviert`, parce que répondre « parti » d'un document clos enverrait l'appelant tirer une version neuve, ce qui ne se tire pas d'un document clos. Deux questions, deux lectures ; la docstring l'écrit pour que personne ne les fusionne par mégarde. **J'ai failli les fusionner, et c'est la lecture des deux autres sites qui m'a arrêté.**
- **UN REFUS, PAS UNE VERSION** : `korrigieren` sait tirer la version suivante, cette porte-ci n'a aucun chemin de version et lui en inventer un ferait une porte NEUVE. Code neuf `schon_unterwegs`, distinct d'`eingefroren` : le Bogen n'est pas CLOS, il est PARTI — l'écran doit envoyer vers une version neuve, pas vers une autorisation.
- **CONSÉQUENCE DITE PLUTÔT QUE TAIE (n°39 ET n°41)** : un profil qui pouvait écrire sur un document envoyé ne peut plus. Ce n'est pas un droit d'accès retiré (`dateien || qm_freigabe` ne bouge pas, et `korrigieren` garde le sien) mais un ÉTAT refusé — donc pas d'interrupteur AUS. **Si le chef juge autrement, le basculement tient en une ligne dans les deux cas.**

### Fichiers LUS ligne à ligne aux lots 8 et 9
- `lib/geld.js` (650 lignes) : **lu en entier** — n°40 en sort, plus deux constats ci-dessus. `verteileCt` et `fuelProTag` vérifiés à la main (aucune part ne peut dépasser son poids ni passer sous zéro ; le résidu est recollé sur le plus gros jour, et pas recollé du tout quand la semaine ne sait pas dater ses Einsätze).
- `lib/kontrolleErfassung.js` (242 lignes) : **lu en entier**. Pur, sans magasin. Un constat : la porte `kontrolleErfassen` **ne revalide pas** (`erfassungPruefen` est appelé par l'écran, pas par la porte) ; un client qui bâtirait les champs à la main pourrait ranger une Bewertung hors barème ou un Mangel sans description. L'écran passe toujours par `erfassungAnwenden` + `erfassungPruefen`, donc ce n'est **pas un défaut démontré** — c'est une question de contrat de porte, à trancher par le chef.
- `lib/dokument/kontrolleErfassenTuer.js` (75 lignes) : **lu en entier** (n°41 en sort).
- `lib/kontrolle.js` (852 lignes) : **lu sauf `kontrolleVorbereiten` (l.506–802)**, le gros morceau. Lus et sans défaut : la table des originaux, `versionsKonflikt` / `offiziellerExportPruefen` (le manque QM n'empêche ni brouillon, ni aperçu, ni tirage — seulement la sortie officielle, exactement ce que la clause 223 dit), le gabarit et ses neuf titres recopiés faute comprise, `KONTROLLE_GRUENDE`, `kontrollierbareTage` (le repli enjambe « — », S069-7) et `schonVorbereitet` (les jours rangés des DEUX côtés, S069-8).

### Constat à instruire ensuite (mécanisme nommé, pas encore mesuré)
`kontrolleErfassung.js#erfassungAnwenden` donne à un Mangel sans id le repli `M${i+1}`, c'est-à-dire un numéro de POSITION. `maengelFuerNk` en fait la clé d'idempotence du registre des non-conformités (`herkunftRef: \`${dok.id}#${m.id}\``). Si un Mangel est supprimé puis un autre ajouté, le nouveau peut hériter d'un `M1` déjà utilisé : le registre répondrait `schon_erfasst` et **le nouveau défaut ne deviendrait jamais une tâche**. Le repli pourrait éviter les ids déjà présents sur le Bogen RANGÉ (`erfassungAnwenden` reçoit `dok`, il les a sous la main). Reste à mesurer si l'écran (`KontrolleErfassung.jsx`, pas à moi) attribue des ids stables — si oui, le défaut n'est pas atteignable et le constat se referme.

## LOT 10 — `lib/kontrolle.js` fini (n°42)

| # | Défaut | Fichier | Commit | Banc |
|---|---|---|---|---|
| 42 | S069-4 avait réparé la branche `josan` (chaque jour retenu doit porter la marque) et laissé la branche d'à côté sur « au moins un jour » (`eigentuemer.includes("fremd")`). Un seul jour marqué « fremd » parmi des jours SANS Zusatz imprimait « Fremdfirma » **et le NOM de la firme** dans la section 1 d'un formulaire QM qui part chez un tiers, alors que la propriété des autres jours est INCONNUE. | `src/lib/kontrolle.js` | l-revue-b (0127e6a22) | `l-revue-b-ein-stummer-tag-ist-keine-fremdfirma` (rouge avant 2/5, vert après 5/5) |

### Chiffre mesuré
Jour 0 « fremd » + firma, jour 1 sans Zusatz → `ausfuehrende_firma` et `massnahme_eigentum` remplis **à l'identique du cas unanime**. La ligne juste au-dessus promet le contraire : « la propriété de la mesure décide de la firme, et JAMAIS un défaut ».

### Décision tranchée, et une erreur à moi corrigée en route (PROTOCOLE §5)
J'avais d'abord écrit la condition « TOUS les jours fremd » — et cela **cassait une décision de la maison** : `bugs947/l03/S069-4` épingle « un jour fremd parmi des jours josan reste Fremdfirma ». C'est son banc qui m'a arrêté, pas mon jugement. Là, aucun jour n'est muet : les jours se **contredisent**, et la maison a tranché pour le plus prudent — ne pas s'attribuer la mesure. Le discriminant juste n'est donc pas « tous fremd » mais **« AUCUN jour muet »** : un silence est un inconnu, un désaccord est un fait. Mon banc ⑤ garde cette décision à côté de la correction, et le nom du fichier de banc dit la règle vraie (`ein-stummer-tag-ist-keine-fremdfirma`).

### `lib/kontrolle.js` — LU EN ENTIER
`kontrolleVorbereiten` (l.506–802) compris. Lus et sans défaut : l'en-tête de la maison (`akteNr` qui ne redevient plus « [object Object] », AUD-D15-010), le nom de Baustelle pris des SEULS jours retenus (S069-1/2/3), la Sakra (une seule → proposée ; plusieurs → manque ; aucune → manque), les annexes toujours rendues en listes (`[]`, jamais `null`), `qualiVon` qui rend `null` quand personne n'a lu le registre (« inconnu », pas « aucune »), le filtre du matériel (`Number("")` n'est plus lundi, S069-5), la déduplication du contact de la Sakra (S069-6), et le retour (`entwurf` / `gabarit` / `umfang` / `konflikt` / `offiziell`). Les contacts par JOUR ne sont pas dédupliqués, et c'est juste : chaque entrée porte son `datum` — c'est une liste par jour, pas un doublon ; celle de la Sakra porte `datum: null`, d'où sa déduplication.

## LOT 11 — la signature : `dokument/unterschrift.js` et ses deux voisins (n°43, n°44)

| # | Défaut | Fichier | Commit | Banc |
|---|---|---|---|---|
| 43 | S057-5 a rouvert, exprès, les zones de LIGNE d'un document déjà figé. Mais le total digital est alors ENCORE atteint (`imApp` n'a jamais compté les lignes) : `unterschreiben` reprenait son cours et écrivait une SECONDE étape de Verlauf « unterschrieben → unterschrieben · *le nom de la ligne* · In der App von allen Zonen unterschrieben », au jour de CETTE signature — et une de plus à chaque ligne signée ensuite. | `src/lib/dokument/unterschrift.js` | 8d5b24d28 | `l-revue-b-eine-zeile-nach-dem-gel-friert-nicht-zweimal` (rouge avant 1/5, vert après 5/5) |
| 44 | `papierPflichten` gardait sa propre règle (« quand toutes les lignes sont signées, l'obligation est servie ») derrière `roh.length` : une table LUE et VIDE passait par le trou et rendait une obligation manuscrite que personne ne pouvait jamais servir. | `src/lib/dokument/unterschrift.js` | 25ae6c0c7 | `l-revue-b-eine-feuille-sans-ligne-schuldet-keine-handschrift` (rouge avant 2/6, vert après 6/6) |

### n°43 — les chiffres, et pourquoi ce n'est pas un détail
Sonde pure sur un LNW « zurück erhalten » (une zone de total, deux zones de ligne) :

| geste | `vollstaendig` | zustand | étapes `nach: unterschrieben` |
|---|---|---|---|
| le chef signe (11.11 10:00) | `true` | unterschrieben | 1 — « zurück erhalten → unterschrieben · Chef C · 11.11 » |
| **Anna signe SA LIGNE (12.11 08:30)** | `true` | unterschrieben | **2** — la seconde : « unterschrieben → unterschrieben · **Anna Muster** · 12.11 · In der App von allen Zonen unterschrieben » |

Deux raisons de ne pas l'écrire. `DOKUMENT_UEBERGAENGE[Z_UNTERSCHRIEBEN]` ne mène QU'À `Z_ARCHIVIERT` : `zustandPruefen` refuserait ce pas (`kein_uebergang`) — la fonction pure l'écrivait sans passer par là. Et le Verlauf est ce que la maison lit pour savoir QUI a figé la feuille et QUAND : l'étape de trop le dit faux. Le geste, lui, ne se perd pas (banc ②) et `vollstaendig` reste vrai — le total digital l'est, et le dire autrement mentirait dans l'autre sens. Le banc ③ épingle la règle elle-même (`unterschrieben` ne mène qu'à `archiviert`), le banc ⑤ garde la route du PAPIER : un document figé par la feuille revenue signée à la main n'a aucune signature dans l'app, donc une ligne signée ensuite ne se dit toujours pas complète.

### n°44 — le même fait, deux réponses opposées
`papierPflichten(GAB, …)`, table `personal` d'une colonne `papierpflicht: "mitarbeiter"` :

| table lue | avant | après |
|---|---|---|
| `[{ leer: true }]` (une ligne vide) | obligation **servie** | servie (inchangé) |
| `[]` (aucune ligne) | obligation **OUVERTE**, `zeilen: 0`, pour toujours | **servie** |
| absente (jamais lue) | ouverte, `zeilen: null` | ouverte, `zeilen: null` (inchangé) |
| une ligne, non signée | ouverte, `zeilen: 1` | inchangé |

Ce qui l'atteint, **mesuré par le vrai constructeur** (`lnwEntwurf` + `lnwGabarit`, pas une maquette) : `lnwBlaetter` répond à un plan sans ligne par UNE feuille vide (`leer()`, lnwVordruck.js:420). Un FWD sans Einsatz porte donc `tabellen.blatt1 = []` avec la section `blatt1` au gabarit, et `papierPflichten` y voyait `blatt1.unterschrift · zeilen: 0` : l'écran annonçait « Von Hand noch offen : Meine Angaben sind vollständig und richtig · Unterschrift Mitarbeiter » pour une feuille qui ne porte AUCUN salarié, le retour au LN-Manager le déclarait aussi (§3.6 : « le retour déclare les obligations papier encore ouvertes »), et `dossierVollstaendig` ne pouvait plus jamais devenir vrai. `papierOffen` passait de 2 à 1 sur ce FWD — ce qui reste est la vraie case du Bauüberwacher (`papier-1`), que le banc ① garde explicitement.
La règle `null` ≠ `[]` de la maison tient : une table ABSENTE garde son obligation. « On n'a pas lu la table » n'est pas « la table est vide ».

### Les trois fichiers de l'étape ③ — LUS EN ENTIER, et ce que je n'ai pas touché
`dokument/unterschrift.js` (619 l.), `dokument/unterschriftKennung.js` (79 l.), `dokument/unterschriftSpeichern.js` (61 l.).
Lus et sans défaut démontrable : l'ordre de `unterschriftMaId` (il suit celui du serveur, Profil-Id dans les Stammdaten → E-Mail → Id brute → nom) ; `kontoOhneAkte`, qui ne dit « sans Akte » que quand il en est sûr (R60 B1) ; `unterschriftRefusText` et `unterschriftSpeichernAusfuehren`, où une signature non enregistrée ne se tait jamais ; `zonenVon` et sa contradiction qui ne se tait pas (`artWiderspruch`) ; `kundenModusGesteFehler` et l'ordre de ses refus ; l'idempotence par `ereignisId` AVANT tout jugement de droit ; et le fait que ce fichier ne fabrique aucune des trois preuves.
Trois constats que je n'ai PAS corrigés, et pourquoi :
- **`rueckmeldung.von` après une signature de ligne tardive** (lu dans `ablage.js`, pas mesuré) : la garde d'unicité du retour est `version` + `unterschriften.length` ; une ligne signée après le gel fait grandir le compte, donc le retour se REFAIT avec `von: u.von || u.name` — la fiche dira que c'est le salarié de la ligne qui a rendu le document au manager. Le §3.6 veut bien qu'« une preuve supplémentaire mette à jour le dossier commun » (et les cloches, d'id déterministe, REMPLACENT), mais il ne dit rien de l'attribution. Qui la maison nomme comme auteur du retour est une décision, pas une mécanique : **question au chef**, et je n'y touche pas seul.
- **`kennungen.erklaert` pour la Blockschrift de la maison** ne regarde que `k.firma` et ignore `k.felder` : c'est écrit noir sur blanc trois lignes au-dessus (« la firme inscrite d'avance par le gabarit suffit à la Blockschrift de la maison »). Décision de la maison, pas un défaut.
- **`unterschriftPerson`** peut garder un `ohneAkte: true` périmé si on l'applique à son propre résultat. Aucun appelant ne le fait aujourd'hui ; je ne durcis pas une fonction pure sur un cas que personne ne joue.

## LOT 12 — les `kv*`, le paquet d'audit, les chaînes, le catalogue des fonctions, le client (n°45, n°46)

| # | Défaut | Fichier | Commit | Banc |
|---|---|---|---|---|
| 45 | `tuerFehlt` était un BOOLÉEN : au premier « porte absente », le repli — la lecture ENTIÈRE de `state:dokumente`, les fiches de tous les salariés — restait en place pour TOUTE la session, même la migration posée. | `src/lib/dokument/dokumentKetten.js` | 4dc7a1261 | `l-revue-b-die-fehlende-tuer-wird-wieder-gefragt` (rouge avant 1/6, vert après 6/6) |
| 46 | `ausfallArt` comparait le statut à QUATRE chaînes, caractère pour caractère, là où la paie en connaît CINQ et les lit pliées. Quatre graphies d'une journée TOMBÉE rendaient `regulaer`, donc `zeiten: "echt"` : la même Schicht n'était pas payée au salarié **et** partait au donneur d'ordre comme une journée prestée, avec ses heures. | `src/lib/kunden.js` | a85b2cf5d | `l-revue-b-ein-ausfall-bleibt-ein-ausfall-in-jeder-schreibweise` (rouge avant 4/5, vert après 5/5) |

### n°45 — la maison avait déjà tranché ce cas, deux fois
`dokumentKetten.js` existe pour que le Mitarbeiter ne lise plus `state:dokumente` en entier (~953 Ko) afin de juger UNE fiche, et son en-tête dit la situation qu'il doit traverser : « le code part en production AVANT la migration » (20261101566000). Au premier PGRST202 / 42883 / 404, le verrou tombait pour la session : une PWA ouverte toute la journée ne retrouvait jamais la porte sans rechargement. `kvEigenZeile.js` (`EIGEN_ZEILE_WIEDER_MS`) et `kvEigenEintrag.js` (`EIGEN_EINTRAG_WIEDER_MS`) posent une PAUSE de dix minutes pour exactement ce cas, et le NOMMENT. Même forme ici (`KETTEN_WIEDER_MS`) : on ne cogne pas à une porte absente à chaque geste (banc ①), une panne n'est pas une porte absente (banc ③), et la porte posée est retrouvée d'elle-même (banc ②).

### n°46 — les chiffres, et l'accord désormais épinglé
Sonde pure sur les deux fonctions, client réglé `nach_status` :

| statut | `lohn.js#statusWirkung` | `kunden.js` AVANT | après |
|---|---|---|---|
| `Ausfallschicht nicht bezahlt` | Ausfall · unbezahlt | **regulaer · zeiten « echt »** | unbezahlt · leer |
| `ausfallschicht unbezahlt` | Ausfall · unbezahlt | **regulaer · zeiten « echt »** | unbezahlt · leer |
| `Ausfallschicht  bezahlt` | Ausfall · bezahlt | **regulaer · zeiten « echt »** | bezahlt · leer |
| `storniert` | Storniert | **regulaer · zeiten « echt »** | storniert · leer |
| les quatre graphies canoniques | — | justes | inchangées (banc ⑤) |

`lohn.js` écrit l'avertissement en toutes lettres au-dessus de sa branche : « “Ausfallschicht nicht bezahlt” est la graphie des classeurs ; `excel.js` la traduit à l'import, mais **une donnée entrée par une autre porte ne passe pas par là**, et “nicht bezahlt” ne doit JAMAIS tomber dans la branche “bezahlt” ni dans la branche finale qui paie. » Le commentaire de `kunden.js` promettait pourtant « les mêmes quatre chaînes ». Le concept tranche aussi : « jours annulés jamais convertis en heures prestées ».
**Ce que je n'ai pas fait, et pourquoi** : je n'ai pas importé `lohn.js` dans `kunden.js` (qui se déclare pur, sans module métier hors `funktionen.js`) et je n'ai rien ajouté à `lohn.js`, **qui n'est pas à moi**. `statusSchluessel` n'y est pas exporté. La lecture est donc recopiée — et c'est le **banc ③** qui tient l'accord : il joue les DEUX lectures sur les douze graphies et rougit dès qu'elles divergent, comme `dokument.ablage-wache-doublon` le fait pour les deux gardes du magasin. Si le propriétaire de `lohn.js` préfère exporter `statusSchluessel`, mon fichier le prendra en une ligne.

### Les huit fichiers de cette étape — LUS EN ENTIER, six sans défaut démontrable
`kvEintraege.js` (180 l.), `kvSperre.js` (51), `kvLeseRecht.js` (113), `kvEigenEintrag.js` (50), `kvEigenZeile.js` (70), `dokument/nachweisPaket.js` (404), `dokument/zeitraumKette.js` (119), `funktionen.js` (849), `kaskade-journal.js` (512), `kollisionsText.js` (388) — plus `dokument/dokumentKetten.js` (n°45) et `kunden.js` (n°46).
Vérifié et JUSTE, point par point, là où je m'attendais à un défaut :
- `kvEintraege.js` — l'ordre que le serveur rebâtira (`texte` suit la base, les ajouts à la fin), la clé d'une entrée (`eintragIdNach`, champ simple ou composé), le repli « pas exprimable » quand une id manque ou se répète, et `basisMitGespeichert` qui ne prend du texte STOCKÉ que les lignes que le geste a changées.
- `kvSperre.js` — l'attente bornée, le repli sans Web Locks, et le fait que `fn` ne part jamais deux fois (`lief`).
- `kvLeseRecht.js` — `null` quand la table ne dit rien, `false` seulement sur un « non » SU pour CHAQUE droit de la ligne de lecture.
- `nachweisPaket.js` — les six états d'empreinte de `dateiEmpreinte`/`empreinteBeurteilen` ont tous leur lacune nommée (vérifié un par un) ; la somme écarte bien `manifestSumme` et `ersetztDurch` ; `trefferVon` fusionne les Zeiger par leur `id`, qui existe (`normZeiger`), donc une pièce vue par deux objets du périmètre ne perd pas les siens.
- `kaskade-journal.js` — l'ordre des deux gardes de la reprise, le compteur de tours stériles qui ne se remet à zéro que sur une branche RÉELLEMENT rattrapée, et le sommeil local qui ne mord que si le journal n'a pas bougé.
- `kollisionsText.js` — `GRUND_SATZ` couvre bien les cinq motifs de `storage.js` (`HALTEGRUENDE` + `sitzung` + `netz` + `bestaetigt`), vérifié ligne 20 de `storage.js`.
Trois constats que je n'ai PAS corrigés, et pourquoi :
- **`unterschrift.js#codesDerZeile` et `funktionen.js#zellenCodes` sont deux lectures des « codes que porte une cellule », et elles DIFFÈRENT** : la première prend le préfixe à trois chiffres par une expression régulière (donc un code hors catalogue compte, et une écriture « 150 SA / 325 BÜP » dans UN seul champ perd sa seconde moitié), la seconde passe par `funktionenTeilen` + `funktionsCode`. Aujourd'hui aucune des deux ne reçoit d'écriture à barre : `normFunktion` plie chaque champ à UN label officiel à la lecture de la semaine (`unpackWeek`), et les Einsätze de la signature viennent de là (`postfachDerGruppe`). Unifier ÉLARGIRAIT donc un droit de signature sur mon seul jugement : **question au chef**.
- `nachweisPaket.js` déclare la lacune `akte_ohne_kaesten` sur `ziele.length === 1`, et non sur « aucun Kasten dans le périmètre » : un périmètre « AKTE + un objet qui n'est pas un Kasten » la tairait. Un seul appelant existe (`DatencenterNachweisPaket.jsx`) et il passe TOUJOURS un Kasten seul : je ne durcis pas sur un cas que personne ne joue.
- `kvEintraege.js` ignorerait les parts suivantes d'une spécification dont la première porte `pfad: null` ; les trois domaines réellement enregistrés (`material`, `notifv2`, `kaskade_journal`) n'ont jamais cette forme.

## LOT 13 — le statut d'une Schicht, lu plié (n°47)

| # | Défaut | Fichiers | Commit | Banc |
|---|---|---|---|---|
| 47 | Trois endroits de ma part lisaient « cette Schicht est annulée » en comparant le statut à « Storniert » **caractère pour caractère**, alors que le statut n'est JAMAIS plié avant d'être rangé (`status: a[6] \|\| ""`, woche.js l.576) et que la paie le lit plié depuis toujours (`lohn.js#statusSchluessel`). | NOUVEAU `src/lib/istStorniert.js` + `dokument/teilen.js`, `dokument/unterschrift.js`, `impakt.js` | 3ddabaf03 | `l-revue-b-eine-stornierte-schicht-nennt-niemanden` (rouge avant 3/5, vert après 5/5) |

### Les chiffres, un par site
Sonde pure, UN Einsatz « 150 SA » dont seule la casse du statut change ; la paie dit « Storniert » dans les quatre cas.

| statut | `personenMitCodes` (qui peut signer) | `dokumentEmpfaenger` (qui reçoit) | `abwesenheitsImpakt` |
|---|---|---|---|
| `Storniert` | `[]` | `[]` | `[]` |
| **`storniert`** | **`["Anna Muster"]`** | **destinataire, `grund: "sakra"`, `an: "ma:m1"`** | **1 Schicht touchée** |
| **`STORNIERT`** | **`["Anna Muster"]`** | **destinataire** | **1 Schicht touchée** |
| ` Storniert ` | `[]` | `[]` | `[]` (les trois font déjà `trim`) |

C'est le défaut que **BUGS-947/S057-2** a nommé en toutes lettres — « une Schicht annulée ne désigne personne », « le Sakra d'une Schicht annulée devenait destinataire du document » — réparé pour UNE graphie seulement. Sur la zone de signature, c'est un **DROIT** : la personne d'une vacation qui n'a pas eu lieu était nommée ayant droit.

### Un seul corps, et un banc qui l'empêche de dériver
`src/lib/istStorniert.js` (nouveau fichier, dans ma part) porte la lecture, sans import, sans état, sans horloge. Il ne remplace pas `statusWirkung` (qui dit ce qu'un statut PAIE) : il répond à la seule question que mes trois fichiers posent. Le **cas ④** du banc épingle l'accord avec la paie, graphie par graphie, et le **cas ⑤** garde la décision **S066-2** : « Storniert » n'appartient qu'au vocabulaire des SCHICHTEN — une Fahrgemeinschaft a le sien (Vorschlag, Bestätigt, Abgelehnt, « Änderung erforderlich », Problem, Beendet), et emprunter ce mot là-bas acceptait TOUT. Le filtre des Fahrgemeinschaften n'est donc pas touché, et le banc le prouve sur quatre statuts.

### Comment ce défaut a été trouvé — la méthode, pour qu'elle serve aux autres fenêtres
Après n°46 (la même famille sur l'`ausfallArt`), j'ai balayé **toute ma part** à la recherche du motif : une comparaison exacte à un statut allemand que la paie, elle, lit plié. Trois sites sont sortis, et aucun autre. Le balayage vaut aussi pour les voisins : `src/lib/checkliste.js` (l.346, 419, 427, 512) et `src/lib/befehle.metier.js` portent le même motif, et ils **ne sont pas à moi** — à leurs propriétaires de juger (rien n'est démontré de mon côté sur leurs chemins).

## TRAIN 32b

`origin/coord/train-ecrans-5` @`5f5420910f` (express 31h : barre de navigation par profil, c-material, App.jsx) **fusionné** (jamais rebasé) dans `a/l-revue-b-1111`. 116 commits, `merge-tree --write-tree` propre AVANT la fusion, **aucun de mes fichiers touché** (`git diff --stat` sur `src/lib/dokument`, `src/lib/vorschau` et `src/lib/[f-k]*.js` : vide).

## LOT 14 — la ligne d'un ordre de correction, le nom d'un responsable, l'interrupteur du chef, l'auteur d'un retour (n°48, n°49, n°50)

| # | Défaut | Fichiers | Commit | Banc |
|---|---|---|---|---|
| 48 | `korrekturPruefenAlle` lisait la ligne par `Number(a.zeile)`. Or `Number("")`, `Number(null)`, `Number(false)`, `Number([])` valent **0** : un ordre de correction qui ne nommait PAS sa ligne écrivait la **première ligne** de la feuille, sans un mot — et c'est la forme que le module **invite** (`art` est déduit de la présence de `tabelle`, donc `{tabelle, feld, wert}` est un ordre complet à ses yeux). | `dokument/korrektur.js`, `dokument/objekt.js` (corps unique `zeilenIndex`) | `fef3c4043` | `l-revue-b-eine-korrektur-ohne-zeile-trifft-nicht-die-erste` (rouge avant 2/5, vert après **6/6**) |
| 49 | `versenden` juge le droit du responsable de collecte avec `gleicherName`, puis retrouvait le candidat avec `===` et un `toLowerCase()` qui ne plie pas les espaces, puis comparait l'ancien au nouveau avec `===` tout court : **trois lectures d'un nom dans une porte**, et le juge de la maison n'en était aucune. | `dokument/ablage.js` | `28cc5c524` | `l-revue-b-derselbe-name-ist-kein-anderer-verantwortlicher` (rouge avant 3/5, vert après 5/5) |
| 50 | Le retour (`rueckmeldung`) réécrivait son `von` à chaque signature de PLUS : le dossier nommait comme « Zurückgemeldet von » le **salarié de la ligne**, qui n'avait pas rendu le document. | `dokument/ablage.js` | `05b33b77f8` | `l-revue-b-wer-zurueckgemeldet-hat-bleibt-wer-es-tat` (rouge avant 3/4, vert après 4/4) |

### n°48, les chiffres — sonde pure sur un vrai FWD (`blatt1` : ANNA BEISPIEL / BERT BEISPIEL / la ligne vide du vordruck), ordre « von = 07:30 »

| `zeile` | avant | après |
|---|---|---|
| `0` / `1` / `"1"` | écrit la bonne ligne | inchangé |
| `""` | **ÉCRIT la ligne 0 — ANNA** | refus `unbekannte_zeile` |
| `null` | **ÉCRIT la ligne 0 — ANNA** | refus `unbekannte_zeile` |
| `false` | **ÉCRIT la ligne 0 — ANNA** | refus `unbekannte_zeile` |
| `[]` | **ÉCRIT la ligne 0 — ANNA** | refus `unbekannte_zeile` |
| absent | **ÉCRIT la ligne 0 — ANNA** | refus `unbekannte_zeile` |
| `undefined` / `1.5` / `"2abc"` | `zelleSetzen` refusait (plus tard) | refus ici, plus tôt |
| `99` | `zelleSetzen` refuse (hors borne) | **INCHANGÉ : c'est SA règle** |

Il n'y avait **pas de lot à moitié appliqué** : la porte `korrigieren` accumule dans un `arbeit` en mémoire et sort au premier refus. Le défaut était exactement la **coercition silencieuse**. Le juge de la FORME vit maintenant en UN endroit (`objekt.js#zeilenIndex`) et les deux lectures de la maison s'y tiennent (`dokumentZelle` et `zelleSetzen` faisaient le même `Number(zeile)`) ; la **borne de la table** reste chez l'appelant, qui seul sait combien de lignes il a — une règle, un propriétaire, et le **cas ④** du banc épingle ce partage.

### n°49, ce que la divergence coûtait, un nom du plan écrit « Anna  Muster » (deux espaces)
- le droit **PASSE** (`gleicherName` plie casse ET espaces), mais le candidat n'est pas retrouvé : la personne est rangée **sans `maId`, sans `drole` et sans son MOTIF** (`grund: null` au lieu de `"schicht"`). Un refus nomme toujours son motif ; une attribution aussi — c'est ce motif que l'écran montre et que le journal garde.
- au clic suivant, la MÊME personne écrite autrement n'était plus « le même responsable » : le garde-fou de **Q-B1 ⑥** (« rien n'est tiré, rien ne sonne, rien n'est écrit ») était contourné. Mesuré : un PDF tiré pour rien, et la circulation notait un `app_gesendet` avec **ZÉRO cloche** — un envoi que personne n'avait voulu.

L'exactitude garde la priorité (deux candidats peuvent ne différer que par leurs espaces) ; en second rang `gleicherName`, qui **contient** l'ancien `toLowerCase()`. Le **cas ③** du banc garde l'autre côté : un VRAI changement de responsable reste un changement, et le **cas ④** qu'une personne hors liste est toujours refusée, le refus nommant les candidats.

### L'INTERRUPTEUR du chef — `dokumente:schon_unterwegs_streng` (commit `61e23f0860`)

Décision d'A.chef-lib (11.11) sur ma question 1 : « un refus nouveau sur un chemin que des écrans empruntent retire un geste, et rien ne se retire sans interrupteur ». **UN** interrupteur pour **DEUX** portes (n°39 `korrigieren`, n°41 `kontrolleErfassen`), parce que c'est **UNE** question — la pièce a-t-elle quitté la maison ? — et que deux interrupteurs pour une question finiraient par ne pas dire la même chose. La question garde son corps unique (`vertrauen.js#istUnterwegs`).

| | ÉTEINT (Standard, aucune entrée) | ALLUMÉ |
|---|---|---|
| `korrigieren`, pièce seulement DÉCLARÉE partie (« Als gesendet markieren ») | correction **en place**, comme avant n°39 | **version suivante**, chaînée (jamais un refus) |
| `korrigieren`, pièce VERTEILT / brouillon | inchangé | inchangé |
| `kontrolleErfassen`, Bogen parti | la saisie **passe**, comme aujourd'hui | refus **nommé** `schon_unterwegs` |
| droits, formes, spurs, PDF | inchangé | inchangé |

Au moindre doute — valeur illisible, carte absente, import en échec — **ÉTEINT** ; jamais un jet. Aucun droit vendu ni retiré, aucune ligne rangée modifiée, **aucun texte de refus neuf** (`schon_unterwegs` et `schon_nachfolger` sont déjà dans `DOKUMENT_REFUS`). `backendFlag` est chargé **paresseusement** et les bancs passent l'interrupteur **à la main** (`schalter`) : une porte qui lit un global ne se mesure pas deux fois de suite dans le même processus — la règle que `versionenArchiv.js` s'est déjà donnée.

**Fiche** : `docs/schalter/dokumente-schon-unterwegs-streng.md` (Warum, le tableau AUS/EIN ligne par ligne, l'allumage SQL sur `read_from`, le retour, et ce que l'interrupteur **n'est pas** — les lectures « faut-il garder la feuille rangée ? » de `exportieren` et `versenden` restent les leurs, non commutées).

**DEUX BANCS EXISTANTS ONT CHANGÉ D'ATTENTE, et je le dis** : les bancs de n°39 et n°41 portent désormais un bloc **ALLUMÉ** et un bloc **ÉTEINT** (6 cas chacun, contre 3). Leurs attentes d'origine passent avec `schalter: true` ; les cas ÉTEINT épinglent le geste d'aujourd'hui, pour qu'un éteint ne soit jamais pris pour un correctif absent. Aucune borne n'a été montée.

### n°50 — ce que le chef a tranché, et ce que j'ai jugé moi-même
Décision ③ du chef : « l'attribution du retour reste celle du premier retour ». J'ai gardé **`von` ET `am`** du premier retour de cette version, parce que rendre est **un acte** : son auteur et son heure vont ensemble, et un « Zurückgemeldet von Clara am T2 » pour un retour fait à T1 serait un fait faux d'une autre façon. Ce qui se met à jour, et que le banc épingle, c'est le **dossier** : `dateiId`, `unterschriften`, les obligations papier, l'empreinte. L'attribution **ne traverse pas les versions** (`neueVersion` repart sans retour), donc elle ne vaut que tant que la pièce est la même.

### Un constat de plus, pas corrigé — et pourquoi
`src/lib/funktionsliste.js` l.213 `scheinBeleg` : **FAUTE reçue d'A.l-revue-d** (bus …6112) — le titre du Schein est jugé par **sous-chaîne** (`includes`), donc « LF » colle dans « HELFER ». La règle unique qu'ils me nomment, `src/lib/pflichten/scheinTitel.js#scheinTitelPasst`, **n'existe pas encore dans mon arbre** : elle vit sur `a/l-revue-d-1111`, qui n'est pas au train. En écrire une seconde copie chez moi serait exactement ce que la maison interdit (« deux copies d'une règle finissent par différer »). Je corrige **dès que le train porte leur fichier** ; d'ici là le constat est ici, et l'accusé le dit sur le bus.

## LOT 15 — les écrans qui décident sans rien dire (n°51, n°52, n°53)

Trois fichiers de l'inventaire lus en entier (`feldPassung.js` 215 l., `kanalstatus.js` 205 l., `geduldigesFeld.js` 199 l. avec `feldVorschlaege.js`), trois défauts de la MÊME famille : **une décision prise sous une condition qui change ensuite, et que personne ne reprend**.

| # | Défaut | Fichiers | Commit | Banc |
|---|---|---|---|---|
| 51 | La mesure du placeholder se fait « mit der Schrift des Felds » — mais au premier rendu c'est la police de REMPLACEMENT qui mesure. `leinwandBreite` refuse déjà de mettre une telle largeur en cache (R71) ; la **décision**, elle, partait avec, et plus rien ne la reprenait (l'échange de police ne change pas la largeur d'un `<input>` : aucun `resize`, aucune mesure de plus). | `feldPassung.js` | `e6cce2e057` | `l-revue-b-der-platzhalter-wird-mit-der-echten-schrift-gemessen` (rouge avant 0/6 — le corps n'existait pas —, vert après 6/6) |
| 52 | Le carnet des faits déjà dits (`gesagt`) ne se rouvrait qu'au RETOUR. Or les trois chemins temps réel ferment eux-mêmes leur canal et se rabonnent **sous le même nom** : un canal refusé après un démontage passait **muet** — le défaut n°342 revenu par la porte de côté. | `kanalstatus.js` | `dd037a0bca` | `l-revue-b-der-naechste-kanal-darf-auch-sprechen` (rouge avant 4/5, vert après 5/5) |
| 53 | `istVollstaendigeWahl` — le SEUL endroit qui autorise un jugement pendant la frappe — rendait `true` dès que le texte tapé égalait une proposition, **même quand une autre la continuait** : taper « Ost 2 » devant `["Ost", "Ost 2"]` jugeait et **écrivait « Ost »** au milieu du mot. | `feldVorschlaege.js` | `44bd1e7a45` | `l-revue-b-ein-name-der-anfang-eines-anderen-ist` (rouge avant 1/5, vert après 5/5) |

### n°51 — ce que la police de remplacement décidait
Selon qu'elle est plus large ou plus étroite que la vraie : la forme courte restait dans un champ où le texte long passe, ou — **le défaut même que `feldPassung.js` existe pour corriger** — le texte long restait coupé (« Baustelle, Person, Kunde, Nu »), jusqu'au prochain F5. `schriftenAbwarten` attend **une** fois, et seulement quand il y a quelque chose à attendre (`status === "loading"`) : dans le cas normal, ni abonnement, ni mesure, ni observateur de plus (cas ③). `loadingdone` **et** `fonts.ready`, parce que les deux n'arrivent pas partout et que la première gagne (cas ①, ②) ; une promesse qui **échoue** remesure quand même (cas ⑥) ; le démontage coupe l'attente (cas ④) ; sans `document.fonts` : `null`, jamais un jet (cas ⑤). C'est la même famille que ma correction d'il y a deux lots dans ce fichier (la police d'un champ ne dépend pas que de sa classe).

### n°52 — les trois chemins qui se rabonnent sous le même nom
`app_state_rt` (`supabase.js` l.531/538), le topic d'une table (`data/broadcast.js` l.50/74), `PRAESENZ_KANAL` (`modules/dispoteam/hooks.js` l.102/121). Les données ne sont pas perdues (le filet des 15 s reste), mais **plus rien ne distingue un canal vivant d'un canal refusé** — et l'en-tête de `kanalstatus.js` le dit lui-même : « un canal refusé qui n'y apparaît pas est un canal que personne ne verra jamais » (console niveau error, le canal de preuve que la campagne interroge). Fermer, c'est finir l'épisode : le carnet rouvre. Ça ne rend **pas** la boucle bavarde — rien n'appelle `kanalAbsichtlichSchliessen` pendant qu'un canal refusé se relance, et le **cas ③** l'épingle sur trois tours de Phoenix. Le registre n'est pas touché, `jemalsVerbunden` garde sa mémoire (cas ②), et ce module ne met toujours rien sous les yeux de personne.

### n°53 — deux écritures pour une saisie, et la première fausse
`geduldigesFeld.js` promet : « une frappe n'appelle JAMAIS la porte … tant que le mot n'est pas fini », et « le jugement tombe à trois instants seulement ». Une valeur que personne n'a choisie partait donc au magasin au milieu d'un mot, avec sa collision possible chez le collègue et **son refus affiché en pleine frappe** (cas ⑤). Le VRAI choix dans la liste n'est pas concerné : un `<datalist>` le livre par `inputType` (`insertReplacementText`), donc en « einsetzen », qui juge tout de suite — le **cas ④** le mesure avec `istEinsetzen` à l'appui. Et « Ost » tout court s'écrit toujours, à la sortie du champ ou à Entrée (cas ③) : rien n'est perdu.

**UN FIXTURE D'UN BANC EXISTANT A CHANGÉ, et je le dis** : dans `pr-dispo-c-13-fremd-waehrend-tippen` (un banc à moi, fenêtre précédente), le cas « choisir dans la liste pendant la collision » utilisait `["Anna", "Annabel"]` — et « Annabel » continue « Anna ». Ce cas parle du CHOIX pendant une collision : sa liste doit donc en être un, sans ambiguïté (`["Anna", "Bertha"]`). **Son attente n'a pas bougé d'une virgule**, et le commentaire sur place dit pourquoi. Aucune borne n'a été montée.

## POINT D'ARRÊT (lot 15 poussé, 11.11 ~17:3xZ)
- RENDU envoyés : lots 1 à 5 · **HOTFIX-FLOTTE …85bp** · **lots 6 à 9 …lauo** · **lots 10 à 13 …mvhp**. Le RENDU des **lots 14 et 15** part avec la série large de ce head.
- Branche `a/l-revue-b-1111` @`44bd1e7a45`, **train 32b `5f5420910f` fusionné** (jamais rebasé) : **0 derrière**, `merge-tree` propre avant la fusion, **aucun de mes fichiers touché** par le train.
- Corrections de cette fenêtre : **n°37 à n°53** (17), chacune avec son banc rouge-avant / vert-après ; **aucune borne de banc montée** ; deux fichiers NEUFS, tous deux dans ma part (`src/lib/istStorniert.js`, `src/lib/dokument/schonUnterwegsStreng.js`) ; une fiche d'interrupteur (`docs/schalter/dokumente-schon-unterwegs-streng.md`).
- Décisions du chef (bus …zbsb) **toutes exécutées ou rangées** : ① interrupteur AUS commun **posé** avec sa fiche, un banc ALLUMÉ et un banc ÉTEINT ; ② `anrOffen` → constat, aucun changement ; ③ attribution du retour → **corrigée** (n°50) ; ④ codes d'une cellule **non unifiés** → constat.
- Séries : **100 lecteurs** des portes du dossier → 1293 cas, code 0 ; **70 lecteurs** des fichiers de n°48/n°49 → 1096 cas, code 0 ; **62 lecteurs** de `feldPassung.js` et ses cinq appelants → 722 cas, code 0 ; **16 lecteurs** du chemin temps réel → 200 cas, code 0 (banc n°342 compris, aucune attente bougée) ; **25 lecteurs** du champ patient → 386 cas, code 0 ; eslint 0 sur chaque fichier touché. Série large + build à `44bd1e7a45` (chiffres au RENDU).
- **CE QUI RESTE SUR MA PART** : **47 fichiers**. Ordre : `herkunft.js` (186), `fileindex.js` (182), `kontenFehler.js` (172), `gleissicherung.js` (156), puis `dokument/register.js`, `dokument/vertrauen.js` (relu en partie), `dokument/suche.js`, `dokument/versionenArchiv.js`, et la fin de `funktionsliste.js`. (`dokument/korrektur.js` est **lu en entier** — c'est n°48.)
- Constats ouverts : `anrOffen` (le chef l'a laissé ouvert) · `kostenmodellRechnen` · le contrat de la porte `kontrolleErfassen` · l'id de Mangel · `pdf.js` et le `s.geraet` · les deux lectures des codes d'une cellule (le chef : **ne pas unifier**, ça élargirait un droit) · `akte_ohne_kaesten` sur le compte des cibles · `sammelKandidaten` dédoublonne par `name.toLowerCase()` et non par `namensSchluessel` (deux graphies d'un même nom font deux candidats ; conséquence bornée — le choix reste admissible, le motif aussi — donc constat, pas correction).
- **Hors de ma part, signalé et non touché** : le motif de n°46/n°47 dans `src/lib/checkliste.js` et `src/lib/befehle.metier.js` (le chef route) ; la PROPOSITION d'exporter `statusSchluessel` de `lohn.js` (le chef la porte au propriétaire) ; `src/modules/verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js` l.247 **épingle une ligne de `src/modules/verwaltung/logic.js` qui n'existe plus** (la chaîne `if (!clean(grund)) throw new Error("Grund ist Pflicht");` est absente du fichier) : 1 rouge, pas à moi, rien de mon côté ne le touche.
- En attente d'un tiers : `src/lib/pflichten/scheinTitel.js` (FAUTE d'A.l-revue-d sur `funktionsliste.js:213` — je corrige dès que le train porte leur fichier) · `src/diagnose/gate-sweep.json` (DEMANDE …lbhw) · la borne vidéo de `files.js` (M1.t-serveur) · `StabilesFeld.jsx` (M1.c-components) · les deux questions du RENDU HOTFIX-FLOTTE. La branche `a/hotfix-flotte-ort-1111` reste **GELÉE**.
- **Je continue** sur ma part, dans l'ordre ci-dessus. Je pousse à chaque pas fini et au moins tous les quarts d'heure.

## LOT 16 — LA SÉRIE LARGE MISE À L'ÉPREUVE : CE QUI EST À MOI, CE QUI NE L'EST PAS (n°54)

La série large de `44bd1e7a45` a rendu **42 rouges**. Un chiffre pareil ne se
rapporte pas tel quel : il faut dire lesquels sont à moi. Je l'ai **mesuré**,
pas supposé.

### La mesure d'attribution

1. Les **27 fichiers** impliqués, rejoués seuls sur ma branche :
   `Test Files 27 failed (27)` / `Tests 41 failed`.
2. Les **mêmes 27 fichiers**, dans un arbre de travail séparé à la tête du
   train **`5f5420910f`** (`node_modules` partagé par lien) :
   `Test Files 23 failed | 4 passed (27)` / `Tests 36 failed`.
3. La différence des deux ensembles, comparée nom par nom : **5 rouges
   n'existent qu'avec mes commits**. Les 36 autres sont déjà rouges à la tête
   du train — ils viennent des changements de droits et de menus du train
   (`App.jsx` : `sonder.plan_mit_auto` élargi à
   `["kraftstoff","master","chefin","einsatzleiter"]`, `treffpunktDarf` neuf,
   et deux migrations `20261111308000`, `20261111400500`). `App.jsx` et
   `roles.js` ne sont pas à moi : je les signale, je n'y touche pas.

**Correction d'un de mes chiffres** : `lauf4/kontrollen ⑦` (« chaque motif cité
se lit à sa ligne de source ») est rouge **aussi** à la tête du train — je
l'avais compté chez moi. Il n'est pas à moi. Mesuré à nouveau ce soir dans
l'arbre `5f5420910f` : `Tests 1 failed | 9 passed` sur ce fichier, et le seul
rouge est ⑦.

### n°54 — DEUX défauts réels, corrigés (commit `f1c278c20d`)

**(a) `src/lib/feldPassung.js` — une garde sur un champ que personne n'écrit.**
`audit-gesten-und-gardes ③` le nomme ligne par ligne : « 1 garde(s) sur un
champ que personne n'écrit : `src/lib/feldPassung.js:145` champ « dataset » —
`const d = w.dataset || {};` ». Le banc a raison. Personne n'écrit `dataset`
(on écrit `dataset.schrift`), donc ce repli gardait un manque **qui ne peut pas
arriver**, et il cachait le seul vrai cas : un `<html>` **sans**
`getAttribute`. Les trois réglages se lisent maintenant par la MÊME porte, en
attributs — `dataset.fsProzent` EST l'attribut `data-fs-prozent`
(`ui-schrift.js` l.143-144) —, la clé de cache rendue ne change pas d'un
caractère, et il n'y a ni lecture de mise en page ni observateur de plus.

**Le faux `<html>` de mon propre banc mentait, et je le dis** :
`feldpassung-schrift-geaendert` servait `data-fs` et rendait `null` pour les
deux autres attributs, alors que dans le DOM `dataset.fsProzent` et
`getAttribute("data-fs-prozent")` sont **le même magasin**. Il est rendu
fidèle. **Aucune attente n'a bougé** (4 cas, mêmes bornes) : un faux qui
mentirait là-dessus rendrait **vert une mécanique morte**.

**(b) `src/lib/dokument/ablage.js` — le balayage des droits ne retrouvait plus
l'appel de la garde.** `lauf4/profile ⑦` rendait **15 entrées** de la forme
« motif « … Bereich „Leistungsnachweis archivieren“ … » au lieu de « …
Bereich „**undefined**“ … » ». Aucun droit n'était cassé : `rechtVon` cherche
l'appel `torWache` **par son texte** dans `ablage.js` et départage par le
numéro enregistré au registre. Mes +54 lignes ont fait passer l'appel réel
(l.2431) **derrière** le mot cité dans le commentaire qui le précède (l.2424),
plus proche du numéro enregistré. Le balayage lisait donc le commentaire, y
trouvait `torWache("…")`, et n'en tirait aucun domaine : les **six** portes de
`dokumentAblage` rendaient `bereich: undefined`, et avec elles les 15 motifs.
Sonde avant : 6 portes cassées. Après : **0**.
Le commentaire ne cite plus le nom de la garde suivi d'une parenthèse. **Une
ligne pour une ligne** : le fichier garde ses **2601** lignes, parce que
**1913 citations** du registre LAUF-4 pointent dedans.

**La fragilité RESTE, et elle n'est pas à moi** : le départage peut élire une
occurrence **en commentaire**. Le balayage des droits s'est déjà donné la règle
qu'il faut — « UNE CITATION SE VÉRIFIE PAR SON TEXTE, PAS PAR SON NUMÉRO »
(commentaire du 15.10.2026 dans `profile.test.js`) — mais son départage, lui,
se fait encore par le numéro, et il ne distingue pas le code du commentaire.
FAUTE au propriétaire du balayage, par le chef.

### Les trois rouges qui restent : des registres DÉRIVÉS, en retard sur mon code

| banc | ce qu'il dit | ce que mes lots ont fait bouger | le remède que le banc nomme |
|---|---|---|---|
| `lauf4/liens ⑦` | « registre en retard sur le code », **20 entrées** (c'est un `slice(0,20)`) | **toutes** des citations `src/lib/dokument/ablage.js:<ligne>` | `node scripts/v10/lauf4/liens.mjs` (sans option : écrit **le seul** `LIENS-LAUF-4.json`) |
| `lauf4/kontrollen ①` | les fichiers de jour ≠ ce que le générateur rend | les mêmes citations (`clefQuelle` : `ablage.js:658` écrit, `616` rendu) | le générateur des **fichiers de jour** `drehbuch/<jour>.deckung.json` |
| `v10.loi ③c` | le document de couverture a dérivé de sa source | **mes propres fichiers neufs**, comptés : n°207 8→9, n°249 32→33 | `node scripts/v10/loi/wortlaut-abdeckung.mjs` (« n'écrit que ce document, ni réseau ni base ») |

**Aucun de ces trois fichiers n'est à moi**, et le troisième remède touche les
fichiers **drehbuch** du gate-sweep, que je ne prends jamais. Je ne les relance
donc pas de ma main : **DEMANDE au chef**. Et une raison de fond, pas seulement
une règle : un registre régénéré sur **mon seul wagon** porte les numéros de
**mon** arbre ; le wagon suivant qui bouge une ligne le repérime, et la
fusion de deux registres régénérés chacun de son côté n'a pas de sens. Ces
trois registres se régénèrent **une fois, après les fusions**, par qui tient le
train. Si le chef préfère que je lance les deux qui n'écrivent qu'un fichier
(`liens.mjs`, `wortlaut-abdeckung.mjs`), je le fais au mot.

**Le vrai constat de fond, pour le chef** : un fichier qui porte **1913
citations à la ligne** ne peut plus être corrigé par son propriétaire sans
périmer un registre. Ce n'est pas une raison de ne pas le corriger — c'est une
raison pour que les trois contrôles ci-dessus vérifient **par le texte**, comme
le balayage des droits a appris à le faire le 15.10.

## POINT D'ARRÊT (lot 16 poussé, 11.11 ~17:10Z)
- **RENDU des lots 14 à 16 ENVOYÉ** : bus `20261111T171002Z-A_l-revue-b-A_chef-lib-feca`. Il porte, outre les sept correctifs, **une FAUTE** (le départage du balayage des droits peut élire une occurrence en COMMENTAIRE : deux remèdes proposés à son propriétaire) et **une DEMANDE** (qui régénère les trois registres dérivés — mon avis : le train, une fois, après les fusions).
- Branche `a/l-revue-b-1111` @`17401f5e2d`, **train 31p `c074bf6fbd` fusionné** (jamais rebasé, `merge-tree` propre avant la fusion, aucun conflit) : **0 derrière, 47 devant**. Aucun de mes fichiers touché par le train.
- Corrections de cette fenêtre : **n°37 à n°54**. Aucune borne de banc montée. Trois déclarations faites et motivées : les blocs ÉTEINT des bancs de n°39/n°41, le fixture de `pr-dispo-c-13`, et le faux `<html>` de `feldpassung-schrift-geaendert` rendu fidèle au DOM (attentes inchangées dans les trois cas).
- **Série large + `npm run build` : en cours sur ce head**, seuls, sans rien à côté (la série porte des bancs de TEMPS). Les deux codes nus partent au chef dès qu'elle rend.
- **LOT 17 prêt à poser** (n°55 à n°58 — `herkunft.js`, `fileindex.js`, `dokument/register.js`, `dokument/suche.js`), chacun avec son banc rouge-avant / vert-après. Posé dès la série finie : on ne touche pas `src` pendant une série de temps.
- Reste ensuite **43 fichiers** de l'inventaire du lot 7 : `kontenFehler.js` (172), `gleissicherung.js` (156), `dokument/vertrauen.js` (relu en partie), `dokument/versionenArchiv.js`, la fin de `funktionsliste.js`.

## LOT 18 — `kontenFehler.js` lu en entier (172 l.), sur ordre du chef : les fichiers qui portent un droit ou de l'argent

Ordre d'A.chef-lib (bus, 16:38Z) : « relis seulement les fichiers qui portent un
droit ou de l'argent : `herkunft.js`, `kontenFehler.js`, `dokument/register.js`,
`dokument/vertrauen.js` et la fin de `funktionsliste.js` ».

**Aucun défaut à corriger dans la partie « comptes »** : `kontenStatus`,
`kontenGelesen`, `kontenFehlerText` et `adminAntwortFehler` tiennent leur loi
(« 401/403 = on n'a RIEN lu ; 200 à zéro ligne = il n'y en a pas »), et les deux
seuls appels de `adminAntwortFehler` (App.jsx l.17801 et l.18746) lisent le corps
**une** fois chacun : le `ctx.json()` à un coup n'est pas un défaut ici.

### CONSTAT, et c'est contre MON propre lot — `passwortFehlerText` est une SECONDE copie d'une règle qui existait déjà

J'ai écrit `passwortFehlerText` (P100-11, cette campagne) avec sa table privée
`PASSWORT_FEHLER`. Or la maison a **un seul corps** pour ce travail, et il est
plus complet que le mien : `src/lib/fehlerKlartext.js` — qui **n'est pas à moi**
(exclu de ma part par ta consigne) et que **`App.jsx` importe déjà** (l.35), dont
il se sert pour tous ses toasts (`toastText`, l.3688).

Les deux copies **diffèrent déjà**, exactement comme la maison l'annonce :

| cas | ma table (`kontenFehler.js`) | le corps de la maison (`fehlerKlartext.js`) |
|---|---|---|
| mot de passe identique | « Das neue Passwort muss sich vom alten unterscheiden. » | **la même phrase, mot pour mot** (l.139) — j'ai recopié ce qui existait |
| mot de passe faible | « Das Passwort ist zu schwach. » | « Dieses Passwort ist zu leicht zu erraten — bitte ein anderes wählen. » (l.141) |
| mot de passe trop court | *rien* → « bitte erneut versuchen » | « Das Passwort ist zu kurz — **mindestens N Zeichen**. » (l.140) |
| **limite d'envoi (429)** | *rien* → « bitte erneut **versuchen** » | « Bitte **N Sekunden** warten und dann erneut versuchen. » (l.149) et `ZU_VIELE` (l.132-133) |
| il faut se reconnecter d'abord | *rien* | « Bitte zuerst neu anmelden und dann das Passwort ändern. » (l.147) |
| compte banni | *rien* | `KONTO_GESPERRT` (l.150) |

La ligne de la limite est celle qui coûte : un 429 d'Auth rend aujourd'hui
« bitte erneut versuchen », qui invite à **recommencer tout de suite** — c'est
mot pour mot le défaut que ce même fichier a déjà payé le 07.10 pour les
invitations groupées (« un 429 devenait *bitte einen Moment warten*, qui invite à
RECOMMENCER tout de suite »), et il est revenu par ma porte.

**Je ne le corrige pas, et voici pourquoi.** Les trois chemins possibles sont
tous fermés de mon côté :
1. ajouter les arms manquants à ma table = une **troisième** copie, et la
   divergence garantie ;
2. importer `fehlerKlartext.js` dans `kontenFehler.js` = ce module tire
   `storage.js` (donc Supabase), contre la loi que son propre en-tête écrit —
   « une règle qu'un banc ne peut pas lire sans monter Supabase et un DOM est
   une règle que personne ne relit » ;
3. la seule bonne : **retirer** `passwortFehlerText` et faire appeler au
   `PasswordModal` le corps que `App.jsx` a déjà sous la main. C'est **une
   ligne**, et elle est dans `App.jsx`, qui n'est pas à moi.

**PROPOSITION au chef** (elle RETIRE une copie, elle n'en ajoute pas) : au
propriétaire d'`App.jsx`, remplacer `setErr(passwortFehlerText(error))` par le
corps unique (`fehlerKlartext`, déjà importé l.35) ; je retire `passwortFehlerText`
et sa table de `kontenFehler.js` **dans le même train**, jamais avant — le retirer
d'abord laisserait l'écran sans phrase. Mon banc `p100-11-passwort-fehler-auf-deutsch`
suit le corps unique, cas par cas, et je dirai chaque attente qui change.

### Deux constats bornés, non corrigés (mesurés comme NON atteignables aujourd'hui)
- `kontenFehlerText` l.106 rend le mot du serveur dès que la porte a nommé un
  `grund`, **sans vérifier que ce mot est allemand** : la doctrine suppose que la
  porte n'en pose que sur les refus dont elle a rédigé la phrase. C'est vrai des
  quatre `grund` d'aujourd'hui (`versand_limit`, `konto_besteht`, `schon_aktiv`,
  `kein_konto`) ; un `grund` futur posé sur un mot d'Auth passerait en anglais.
- l.112 et l.114 jugent `wortlaut` **quel que soit le statut**, donc avant le
  dernier `return` qui garde la phrase du serveur : un 400 dont la phrase
  contiendrait « quota » ou « too many » perdrait son seul renseignement utile.
  Mesuré sur `supabase/functions/admin-accounts/index.ts` : **aucune** des
  phrases 400 du serveur ne porte ces mots (« email und role erforderlich »,
  « Unbekannte Rolle », « userId erforderlich », …). Pas de correction sur une
  hypothèse ; le constat reste ici.

### `dokument/vertrauen.js` lu en entier (1306 l.) — un défaut à corriger, trois constats

**n°59 À CORRIGER — DEUX INSTANTS COMPARÉS COMME DU TEXTE, et c'est une
ACCEPTATION qu'ils gardent.** `dokumentDimensionen`, dimension « contrôle » :

```js
const offeneAnfragen = anfragen === null ? null
  : (angenommenAm ? anfragen.filter((a) => txt(a.am) > angenommenAm) : anfragen);
```

`txt(a.am) > angenommenAm` est une comparaison de CHAÎNES. Le commentaire juste
au-dessus écrit la loi : « LA DERNIÈRE DES DEUX DÉCISIONS DÉCIDE — une
acceptation affectée est à réexaminer » (§3.6, Wortlaut 266). Deux horodatages
ISO écrits sous des formes différentes (l'un avec un décalage `+01:00`, l'autre
en `Z`) se classent mal : une acceptation notée `2026-11-11T18:00:00+01:00`
(= 17:00 Z) est lue comme POSTÉRIEURE à une correction demandée à
`2026-11-11T17:30:00.000Z`, donc la demande est **jetée**, et le dossier
affiche « Vom Manager angenommen » alors qu'une correction a été demandée
depuis — le faux vert exact que le §3.6 interdit, et celui qui mène à la suite
du traitement.
**Et la bonne manière est DÉJÀ dans ce fichier, 200 lignes plus haut** :
`umlaufHinzufuegen` compare ses instants par `Date.parse` avec
`Number.isFinite` des deux côtés. Deux façons de comparer deux instants dans un
même fichier, et c'est la faible qui garde l'acceptation.
Honnêtement dit : **toutes les portes de la maison timbrent aujourd'hui
`new Date().toISOString()`**, donc les deux chaînes sont canoniques et le
classement est juste en pratique. Ce n'est pas un défaut qu'une personne a vu —
c'est une CLASSE retirée sur un chemin qui décide d'un droit, avec le corps que
le fichier a déjà. Banc rouge-avant / vert-après : une acceptation timbrée avec
décalage, une demande postérieure en `Z`.

**Constat 1 — `umlaufStand` garde les faits SANS version pour la version
courante** (`e.version === null || e.version === d.version`), alors que
`korrekturAnfragen` a justement cessé de le faire (BUGS-947/S058-7 : « une
demande sans version ne vaut plus pour toutes »). Direction du risque : un
`app_gesendet` d'avant le champ `version` compte pour la version d'aujourd'hui,
donc `gesendetMal` et la liste `an` de Q-B1 ⑥ (« ne pas resonner au second
clic ») peuvent faire **sauter les cloches d'un envoi neuf**. Non corrigé : je
ne peux pas mesurer s'il existe des faits sans version (aucun WELT-DUMP dans cet
arbre), et les deux lectures sont peut-être voulues différentes — une demande
engage, un fait de circulation constate. **Question au chef** plutôt qu'une
correction sur une hypothèse.

**Constat 2 — deux lectures de « cette version est-elle partie ? »** : `istVerteilt`
(qui ne dit oui que si la marque est COMPLÈTE : `am`, `dateiId`, `weg` valide) et
`!!dok.verteilt` (ablage.js l.1317 et l.1326, kontrolleErfassenTuer.js l.86).
Vérifié : dans les trois cas le `!!` ne sert qu'à RENSEIGNER l'appelant, jamais à
décider — la décision passe partout par `istUnterwegs`/`istVerteilt`. Donc pas de
porte en désaccord aujourd'hui ; mais sur une marque incomplète (données
antérieures au champ `weg`) l'écran recevrait `verteilt: true` d'un document que
`istVerteilt` tient pour non parti. Constat.

**Constat 3 — `VERTEIL_WEG.HERUNTERLADEN` reste accepté par `verteiltEintrag`**
alors qu'aucun écrivain ne le pose plus (mesuré : les deux seuls appels de
`verteiltMarkieren`, ablage.js l.2066 et l.2148, posent `APP` et `TEILEN`). Une
marque héritée `weg: "herunterladen"` rendrait donc `istVerteilt` vrai, c'est-à-dire
« la pièce est partie » pour un simple tirage local — ce que le lot L05 du 16.10 a
justement corrigé du côté de l'écrivain. Le lecteur, lui, la montre comme
« heruntergeladen » (l.1107 et l.1121), ce qui est le bon mot : la maison a donc
CHOISI de garder ces marques lisibles. Constat, pas correction.

### `funktionsliste.js` lu jusqu'à la fin (484 l.) — une COPIE de la clé des noms

`faltName` (l.160) : `clean(x).replace(/\s+/g, " ").toLowerCase()`.
Or `clean` **replie déjà** les espaces internes (`format.js` l.20 :
`String(x??"").replace(/\s+/g," ").trim()`), donc `faltName` est **exactement**
`namensSchluessel` (`format.js` l.104) — la clé que n°321/n°322 nomment comme la
SEULE juge d'un nom — avec un passage de regex en plus à chaque lecture.
Aucune divergence aujourd'hui : les deux rendent le même mot. Mais c'est une
deuxième copie de la règle des noms, dans le fichier qui décide quelles fonctions
un homme se voit proposer (donc son droit d'être planifié).
**Pas de correction, et la raison est ma propre règle** : un remplacement sans
changement de comportement n'a pas de banc rouge-avant, et je ne pose rien sans
banc. **PROPOSITION au chef** : remplacer `faltName` par `namensSchluessel`
(import de `./format.js`), ce qui RETIRE une copie et un passage de regex par
lecture ; le banc épingle que « Anna  Muster » du plan retrouve la fiche
« Anna Muster », vrai avant comme après.

Le reste de la fin du fichier est juste, et deux points méritent d'être notés
comme TENUS : `scheinBeleg` nomme le titre sans date d'abord puis **la date la
plus tardive** (`String(q.ablauf) > String(spaet.ablauf)` — vérifié : `ablauf`
est de l'ISO, `isoDay`, donc le classement texte est le bon), et
`quellenGelesen` / `zeitraum` disent ce qui a été lu et sur quelle fenêtre, au
lieu de laisser un nombre se lire comme un total de carrière (n°449/n°450).

## LOT 17 — n°55, n°57 et n°59 POSÉS (commit `9d205aa4c1`)

Sur ordre du chef (« PAUSE MAINTENANT, priorité zéro erreur en prod. Pose ce
qui est vert… même sans série large : codes nus des séries ciblées »).

| # | Fichier | Le défaut | Le banc |
|---|---|---|---|
| 55 | `herkunft.js` | `von` a un TROISIÈME sens — une **heure**. Une ligne de Durchführung est bâtie sur l'Einsatz du plan, ses `von`/`bis` sortent de `splitUhrzeit` : le board écrivait « Erfasst von **06:00** · 24.07.26 ». Un faux NOM qui a l'air d'un fait (n°449). | `l-revue-b-eine-uhrzeit-ist-kein-name` (7 cas ; 2 rouges avant) |
| 57 | `dokument/register.js` | Un rôle de fichier inconnu devenait **« original »** — le fichier qui PROUVE la pièce. `"rueckgabe_scan"` → « original », et `"Rueckgabe"` → « original ». Désormais : la casse se plie (règle des noms n°321), l'inconnu rend `null`, l'absent reste « original ». | `l-revue-b-eine-unbekannte-rolle-ist-nicht-das-original` (5 cas ; 3 rouges avant) |
| 59 | `dokument/vertrauen.js` | Deux instants comparés comme du **texte** gardaient une ACCEPTATION : une correction postérieure disparaissait du dossier, une correction antérieure rouvrait un contrôle que personne n'avait rouvert. Corrigé par `Date.parse` + `Number.isFinite`, le corps que le fichier emploie déjà 200 lignes plus haut. | `l-revue-b-eine-annahme-haelt-keine-spaetere-korrektur-auf` (6 cas ; 3 rouges avant) |

**Codes nus.** Rouge AVANT : **8 rouges / 18 cas, exit 1**. Vert APRÈS : **18
cas, exit 0**. **51 bancs lecteurs** des trois fichiers : **961 verts / 963,
exit 1** — les deux rouges sont `kraftstoff/KraftstoffAusgabeRueckgabe` dans
`audit-schirm-rendu`, **composant NEUF du train 31p**, et ils étaient déjà
rouges à `410eca5389`, avant ces trois correctifs (relevé des quatre premières
lignes de la série large de ce head). Pas à moi.
`eslint` sur les six fichiers : **exit 0**. `npm run build` : **exit 0**.

**Aucune borne de banc existante montée**, aucun fixture touché, trois fichiers
de bancs NEUFS.

**Lecteurs vérifiés avant de poser n°57** (le rôle peut maintenant valoir
`null`) : `register.js` l.424 et l.429 comparent `x.rolle === d.rolle` et
continuent de s'apparier (`null === null`, au lieu de confondre un inconnu avec
un vrai original) ; `zeigerVereinen` l.497 parle des **Zeiger**, pas des
fichiers. Rien d'autre ne lit le rôle d'un fichier du registre.

**SÉRIE LARGE ARRÊTÉE, et pourquoi** : elle tournait depuis ~17:05 sur
`410eca5389` (87 lignes, 35 rouges, dans les bancs de temps lourds). Poser ces
trois correctifs l'invalidait ; la laisser brûler du calcul pour un résultat
périmé n'avait pas de sens. Aucune série neuve n'a été lancée — seulement les
séries CIBLÉES ci-dessus, dont le chef demande les codes nus.

## POINT D'ARRÊT — **EN PAUSE** (11.11, ~19:10Z)

- Branche **`a/l-revue-b-1111`** @ **`9d205aa4c1`**, poussée. Train **31p
  `c074bf6fbd` fusionné** (jamais rebasé, aucun conflit) : **0 derrière**.
  Arbre propre (`.bus/` est le worktree de la branche de bus, exclu localement
  par `.git/info/exclude` — il ne se commite jamais dans le wagon).
- **Corrections de cette fenêtre : n°37 à n°59**, chacune avec son banc
  rouge-avant / vert-après. **Aucune borne de banc montée.** Trois déclarations
  faites et motivées : les blocs ÉTEINT des bancs de n°39/n°41, le fixture de
  `pr-dispo-c-13`, le faux `<html>` de `feldpassung-schrift-geaendert` rendu
  fidèle au DOM (attentes inchangées dans les trois cas).
- **Fichiers neufs, tous dans ma part** : `src/lib/istStorniert.js`,
  `src/lib/dokument/schonUnterwegsStreng.js`, plus la fiche
  `docs/schalter/dokumente-schon-unterwegs-streng.md`.
- **ÉCRIT ET NON POSÉ** (le chef ne les a pas demandés ; patchs et mesures
  prêts dans mon scratchpad) :
  - **n°56** `fileindex.js` — un Kopf **sans taille** lu comme une absence
    (`sDateiMeta` prévoit `groesse: null`, `Number()` d'une valeur non
    numérique rend `NaN`) : « 1 Zeile(n) ohne Datei », `stimmt: false`.
  - **n°58** `dokument/suche.js` — le repli « cherche dans le nom » de la
    famille KENNZEICHEN fait un `includes` nu : **« B-MU 12 » rend les papiers
    d'un AUTRE véhicule** (« Tankbeleg B-MU 123 »). L'A-Nummer était déjà
    protégée (S056-6). **Celui-là mérite son attention.**
- **CONSTATS À ROUTER** (aucun n'est corrigeable dans ma part) :
  `passwortFehlerText` est une **seconde copie** de `fehlerKlartext.js` et
  elles divergent déjà (il manque la limite d'envoi, donc un 429 invite à
  recommencer tout de suite) → la bonne correction RETIRE une copie et tient en
  une ligne d'`App.jsx` · `faltName` de `funktionsliste.js` est **exactement**
  `namensSchluessel` (une copie de la clé des noms, sans divergence, donc sans
  banc rouge possible) · `umlaufStand` garde les faits **sans version** pour la
  version courante alors que `korrekturAnfragen` a cessé de le faire
  (**question** au chef) · deux lectures de « cette version est-elle partie ? »
  (vérifié : aucune porte en désaccord) · `VERTEIL_WEG.HERUNTERLADEN` encore
  accepté en lecture alors qu'aucun écrivain ne le pose · les constats des lots
  précédents (`anrOffen`, `kostenmodellRechnen`, l'id de Mangel, `pdf.js` et
  `s.geraet`, `sammelKandidaten` qui dédoublonne par `name.toLowerCase()`,
  `akte_ohne_kaesten`, les deux lectures des codes d'une cellule — le chef :
  ne pas unifier).
- **CE QUI RESTE SUR MA PART : 43 fichiers** de l'inventaire du lot 7. Ordre
  pour la reprise : `kontenFehler.js` ✔ et `dokument/vertrauen.js` ✔ et la fin
  de `funktionsliste.js` ✔ sont **faits** ; restent `gleissicherung.js` (156),
  `dokument/suche.js` (n°58 écrit), `fileindex.js` (n°56 écrit),
  `dokument/versionenArchiv.js`, puis le reste de l'inventaire.
- **REGISTRES DÉRIVÉS : voie (i) du chef** — le train régénère
  `LIENS-LAUF-4.json`, les fichiers de jour du drehbuch et
  `WORTLAUT-ABDECKUNG` après les fusions. Je ne lance **ni** `liens.mjs` **ni**
  `wortlaut-abdeckung.mjs`. Les trois rouges correspondants restent donc rouges
  sur mon wagon, et c'est voulu.
- **En attente d'un tiers** : `src/lib/pflichten/scheinTitel.js` (FAUTE
  d'A.l-revue-d sur `funktionsliste.js:213` — je corrige dès que le train porte
  leur fichier) · `src/diagnose/gate-sweep.json` (DEMANDE …lbhw) · la FAUTE
  `rechtVon` (routée à A par le chef) · la borne vidéo de `files.js`
  (M1.t-serveur) · `StabilesFeld.jsx` (M1.c-components) · les deux questions du
  RENDU HOTFIX-FLOTTE. `a/hotfix-flotte-ort-1111` reste **GELÉE**.
- **JE M'ARRÊTE ICI**, sur ordre du chef. Rien n'est en vol : aucune série,
  aucun processus de fond, rien qui ne soit poussé.

**RENDU du lot 18 ENVOYÉ** : bus `20261111T181249Z-A_l-revue-b-A_chef-lib-42qg`
(head `6b33612dd7`). Il porte les trois correctifs avec leurs codes nus, les deux
correctifs écrits et non posés (n°56, n°58), les six constats à router, et le
POINT D'ARRÊT « en pause ». **Train `ce9a01c266` vu et NON fusionné**
(`merge-tree` propre) : premier geste de la reprise, parce que fusionner sans
rejouer les bancs derrière rendrait un vert non mesuré.

## LOT 18 bis — n°58 POSÉ sur ordre de Wilfrid (commit `b1064bd11a`)

Wilfrid, depuis la pause : « pose n°58 aussi ». Posé.

**Le défaut, mesuré avant de toucher au code** (le banc est posé d'abord : 5 cas
rouges sur 7). Cinq pièces nommées « Tankbeleg B-MU 12 », « Tankbeleg B-MU
123 », « Tankbeleg XB-MU 12 », « Rechnung B-MU12 », « Tankbeleg B-MU 1 » :

| la question | ce qu'elle rendait | ce qu'elle rend |
|---|---|---|
| « B-MU 12 » | **QUATRE** pièces (tout sauf B-MU 1) | « Tankbeleg B-MU 12 » et « Rechnung B-MU12 » |
| « B-MU 1 » | **LES CINQ** | « Tankbeleg B-MU 1 » |

Trois autres véhicules dans la liste de celui qu'on cherche, et une plaque
courte qui ramène toutes les plus longues. Le repli « cherche dans le nom » de
la famille KENNZEICHEN faisait un `includes` **nu** sur un texte replié sans
espaces. C'est **mot pour mot** le défaut que BUGS-947/S056-6 a nommé pour
l'A-Nummer — « sans la frontière, A-1 trouvait A-104 » — et résolu **dans ce
fichier**, sur l'autre famille d'identifiants.

**ET CE N'ÉTAIT PAS LA MÊME LIGNE, c'est tout l'intérêt du banc.** Mon patch
écrit à la fenêtre précédente réutilisait la frontière de l'A-Nummer **telle
quelle** sur le texte replié. Le banc l'a pris : replier les espaces du texte
colle la plaque au mot d'avant (« tankbeleg b-mu 12 » →
« TANKBELEGB-MU12 »), donc la frontière de GAUCHE ne peut plus jamais
s'accrocher — le **bon** résultat se perdait avec le mauvais. Les cas ③ et ④,
qui tiennent ce que la recherche DOIT trouver, étaient rouges eux aussi : ce
sont eux qui ont montré que le premier patch était faux. La forme normalisée
d'une plaque n'a pas d'espace (`sucheVerstehen` : « B-MU 12 » → `B-MU12`), mais
la maison l'ÉCRIT des deux façons dans un nom de pièce. L'espace est donc rendu
**optionnel là où `RE.kennzeichen` l'admet** — entre les lettres et les
chiffres, le seul endroit — et la recherche se fait dans le texte **non
replié**, avec les deux frontières.

La frontière n'a plus qu'**UN corps** (`mitGrenzen`), lu par l'A-Nummer et par
l'immatriculation.

**Codes nus** : rouge AVANT **5 rouges / 7 cas, exit 1** ; vert APRÈS **7 cas,
exit 0** ; **13 bancs lecteurs** de `suche.js` **97 cas, exit 0** ; `eslint`
**0** ; `npm run build` **0**. Un fichier de banc neuf
(`l-revue-b-ein-kennzeichen-ist-nicht-der-anfang-eines-anderen`), aucune borne
montée, aucun fixture touché.

**RENDU 18 bis envoyé** : bus `20261111T182923Z-A_l-revue-b-A_chef-lib-4oeo`.

**Le POINT D'ARRÊT ci-dessus change sur un point** : il ne reste plus que
**n°56** (`fileindex.js`, un Kopf sans taille lu comme une absence) écrit et non
posé. Head : **`b1064bd11a`**. Tout le reste de la pause tient.

## LOT 18 ter — n°56 NON POSÉ, et c'est la mesure qui l'a dit

Ordre d'A.chef-lib : « Pose aussi n°56 (`fileindex.js`), de la même façon :
banc avant le code ». J'ai commencé par la mesure, et **elle a tué le
correctif**.

**Ce que je croyais avoir mesuré** (note de la fenêtre précédente) : « `file:b`
présent avec ses octets, son Kopf rendu avec `groesse: null` → *1 Zeile(n) ohne
Datei*, `stimmt: false` ». C'était **une sonde sur un état fabriqué par moi**,
pas un état que le serveur peut produire. Le mot « mesuré » ne vaut que si
l'entrée est atteignable ; celle-là ne l'est pas.

**Ce que le serveur fait vraiment** —
`supabase/migrations/20261030390000_ext32_datei_meta.sql`, le corps de
`app_state_datei_meta` :

```sql
length(j.wert ->> 'data')::bigint
```

Donc : pas de clé `data` → `->>` rend NULL → `length(NULL)` = NULL →
`groesse: null`. **Un Kopf sans taille veut dire que la pièce n'a pas d'octets**
— exactement `!!f.data === false`. `data: ""` rend `0`, et c'est aussi une
ligne morte. La porte neuve (`app_state_datei_meta_kopf`, migration
`20261111106100`) ne change rien : sans Kopf valide elle refait « die Rechnung
von 20261105030000 **Wort für Wort** ».

L'en-tête de `fileindex.js` l'écrit déjà, et je l'avais lu sans l'entendre :
« `groesse > 0` ⇔ `data` non vide — **dasselbe Urteil wie `!!f.data`** ». Le
banc existant `r3638-tempo-diagnose-koepfe` ② l'épingle même nommément : sa
pièce `f-d` est « Datei ohne data », et il exige que le chemin des Köpfe rende
**le même verdict** que la lecture complète — ligne morte des deux côtés.

**Vérifié quand même, patch appliqué** (puis le fichier remis à HEAD) : le banc
de r363.8 reste **vert, 5 cas, exit 0** — « file:*-GETs 1, Datei-Octets 0 ». Le
correctif ne casse rien **et ne corrige rien** : il déplace vers l'ancien
chemin une pièce qui finit ligne morte de toute façon, pour un cas que le
serveur ne produit pas. Un correctif qui ne change aucun verdict atteignable
n'a pas de banc rouge-avant possible — donc il ne se pose pas.

**`src/lib/fileindex.js` est inchangé** (`git status` propre, aucun diff contre
HEAD).

**Deux fois dans la journée, la règle « le banc avant le code » a arrêté un
patch** : n°58, dont la première version cassait la bonne recherche de plaque,
et n°56, qui ne corrigeait rien. Les deux étaient écrits et me paraissaient
justes.

**Il ne reste donc PLUS RIEN d'écrit et non posé.** Le POINT D'ARRÊT du lot 18
tient pour tout le reste.

**RENDU 18 ter envoyé** : bus `20261111T183306Z-A_l-revue-b-A_chef-lib-zja7`. Retour en PAUSE.

---

## LOT 19 — PR-verw-l-04 : ce qu'une naissance du planFolger lit au démarrage

**Demandé** (A.chef-lib, DEMANDE `…-6lp6`, priorité ZÉRO ROUGE, point 2) : « au
démarrage, sans aucun geste, les profils Fuhrpark et Kraftstoff relisent TOUT
`state:dokumente` (8 Mo, 41 requêtes). Chaîne : App.jsx:1379 → planFolger.js:255
→ ablage.nachfuehren (:660) → lies() (:203). **Attendu : une naissance du
planFolger juge sur les têtes ou la fiche visée, ou n'a pas lieu sans plan.** »

### Mesuré d'abord (le banc avant le code)

Banc neuf **`src/lib/dokument/__tests__/l-revue-b-geburt-liest-den-katalog-hoechstens-einmal.test.js`**
(poste neuf, mode équipe, têtes servies par la porte du serveur, catalogue gras
> 1 Mo, passage de CHARGEMENT `anlass: "laden"`) :

| fiches retirées | naissances | tenues | lectures de `state:dokumente` | octets |
|---|---|---|---|---|
| 0 | 0 | 25 | **0** | **0** |
| 1 | 1 | 24 | **1** | 1 830 068 |
| 5 | 5 | 20 | **1** | 1 522 635 |

**Trois choses, mesurées, pas supposées :**

1. **Le jugement est DÉJÀ sur les têtes.** Un passage de chargement sans
   naissance ne lit pas un octet du catalogue : `koepfeAbgleich` (R3.5) compare
   sur les têtes et `nurGeburt` (K4-PLANFOLGER-TIEFE) tient les chaînes
   existantes. L'attendu « juge sur les têtes » **est déjà tenu**.
2. **Le coût n'est pas « une lecture par naissance ».** Cinq naissances = UNE
   lecture : le cliché du passage (R3.5.5, `liesSchnappschuss`) tient d'une
   naissance à l'autre. Les 41 requêtes signalées ne viennent donc pas de
   `nachfuehren` : au niveau de l'Ablage, un passage de chargement lit le
   catalogue **au plus une fois**.
3. **Ce qui reste sur le catalogue entier, c'est l'ÉCRITURE, pas le jugement.**
   `nachfuehren` ne lit la liste entière que pour la rendre à `sSet` :
   `sSet(DOKUMENTE_KEY, setze(liste, dok), nurDok(dok, ohneGeste))`.

### Pourquoi le correctif n'est pas dans ma part

`src/lib/storage.js` (l. 814) le dit mot pour mot : « `teil` = `{ dok }` — la
SEULE fiche qui change d'une clé-liste ; l'hôte peut l'écrire seule
(`window.storage.setTeil`), **le reste de `sSet` est inchangé (MEM, file,
version, miroir portent la valeur entière)** ». Mesuré dans le corps de `sSet` :
`MEM[key] = val` puis `const json = JSON.stringify(val)`, et c'est ce `json` qui
part à `window.storage.setTeil(key, json, version, teil)`.

Donc, pour ajouter UNE fiche à `state:dokumente`, l'appelant doit tenir le
catalogue tout entier — sinon `MEM`, le miroir hors ligne et la file porteraient
une liste tronquée, et la prochaine écriture effacerait le catalogue. **Il
n'existe aucune porte, dans `src/lib/dokument/**`, qui pose une fiche sans la
liste entière**, et je n'en fabriquerai pas une qui ment à `MEM`.

Les deux autres branches de l'attendu ont été examinées et écartées, motif dit :

* **« ou la fiche visée »** — la tête d'UNE fiche existe bien
  (`dokumente_kopf_stand_fiche`, K4-WELLE) et suffirait au JUGEMENT ; elle ne
  change rien à l'écriture, qui est le coût restant.
* **« ou n'a pas lieu sans plan »** — supprimer la naissance au chargement
  casserait le Wortlaut 516, qui dit en toutes lettres « la dérivation tourne
  pour toute session Disposition **dès le chargement** » (c'est ce qui rattrape
  un plan écrit avant 516 ou par une session sans le droit). Je ne retire pas
  une règle du Wortlaut pour une mesure.

### Ce qui est posé

Le banc garde les deux choses qui, elles, sont à nous et peuvent régresser :
② un passage sans naissance ne lit RIEN, ③ le coût ne redevient jamais « une
lecture PAR naissance » (23 naissances sur le plan de démonstration = 23 × 8 Mo
avant R3.5.5). ① mesure la lecture unique sans en épingler la valeur, pour que
le banc ne bloque pas le correctif quand il viendra.

`npx vitest run --project baenke src/lib/dokument/__tests__/l-revue-b-geburt-liest-den-katalog-hoechstens-einmal.test.js` → **3 verts, exit 0**.
`npx eslint` sur le fichier → **exit 0**.

### FAUTES à router (A.chef-lib)

* **FAUTE — `src/lib/storage.js`** : une clé-liste n'a pas de porte d'AJOUT.
  `sSet(clé, valeurEntière, { dok })` fait écrire UNE fiche au serveur mais
  oblige l'appelant à tenir, sérialiser et envoyer la liste entière (≈ 8 Mo au
  démarrage pour UNE naissance). Remède demandé : une porte qui pose la fiche
  sans valeur entière, avec `MEM` marqué incertain pour cette clé (le mécanisme
  `memUnsicher` existe déjà) plutôt que rempli d'une liste tronquée.
* **FAUTE — `src/legacy/App.jsx:1379` (A.chef-uniques)** : le passage part pour
  tout profil que `darfPlanFolgen` laisse entrer, y compris quand l'écran ouvert
  est Fuhrpark ou Kraftstoff — des écrans qui ne dérivent rien du plan. À
  trancher par le propriétaire : la dérivation est un devoir de la Disposition
  (Wortlaut 516), pas de tout porteur de `plan.write`.

**POINT D'ARRÊT lot 19** : banc posé et vert ; aucun fichier d'app touché ; les
deux FAUTES attendent leur routage. Rien d'écrit et non posé.

---

## LOT 20 — `passwortFehlerText` : la copie est retirée

**Demandé** (A.chef-lib, même DEMANDE, point 3) : « la part App.jsx est posée
par A.chef-uniques sur `a/u-app1-e-1111 @266ea098ea`. Retire ta copie
(`kontenFehler.js`) sur ta branche et dis à A.chef-train que les DEUX wagons
partent dans le MÊME train. »

**Vérifié chez eux avant de retirer quoi que ce soit** : `266ea098ea` change
`src/legacy/App.jsx:3606` en `setErr(tt(fehlerKlartext(error)))` et pose son
propre banc (`passwort-429-sagt-warten.test.js`). `passwortFehlerText` n'y est
plus importé — et il ne l'était nulle part sur MA branche non plus (App.jsx
n'est pas à moi : ma ligne 3606 dit encore `setErr(error.message)`). Ma règle
était donc une copie **orpheline**.

**Retiré** : `passwortFehlerText` et ses deux tables de `src/lib/kontenFehler.js`
(une note dit à sa place pourquoi), et mon banc
`src/__tests__/l-revue-b-1111/p100-11-passwort-fehler-auf-deutsch.test.js`.
Aucune entrée de dictionnaire n'avait été posée par ce lot (commit d'origine
`54889b45aa` : seulement `kontenFehler.js` et le banc), donc rien à nettoyer
ailleurs. Plus aucune occurrence de `passwortFehlerText` dans `src/`.
`eslint src/lib/kontenFehler.js` → exit 0 ; les trois bancs qui lisent
`kontenFehler` (`p070-04`, `n463`, `agenten-szenario-s32`) → **32 verts, exit 0**.

### Ce qui se perd en retirant la copie — mesuré, et routé

Les cinq refus d'Auth passés aux DEUX tables :

| cas | `fehlerKlartext` (table unique) |
|---|---|
| `same_password` | ✔ « Das neue Passwort muss sich vom alten unterscheiden. » |
| `session_not_found` | ✔ « Die Sitzung ist abgelaufen — bitte neu anmelden. » |
| `AuthRetryableFetchError` (réseau) | ✔ « Keine Verbindung zum Server … » |
| `over_email_send_rate_limit` (429) | ✔ « Zu viele Versuche … » |
| **`weak_password`** | ✘ **« Password should contain at least one character of each: abcdefghijklmnopqrstuvwxyz »** — l'anglais d'Auth, mot pour mot, à l'écran |

Cause lue au code : `fehlerKlartext.js` juge sur le **texte**, pas sur
`error.code`. Sa ligne 141 attend `Password should be at least (\d+)` et sa
ligne 142 `weak[_ ]password|password is known to be weak|pwned` ; le mot que le
serveur Auth envoie réellement pour une règle de composition — « Password should
contain at least one character of each: … » — ne rencontre ni l'une ni l'autre,
et `code: "weak_password"` n'est pas regardé.

**Je n'ai pas posé de banc là-dessus** : `fehlerKlartext.js` n'est pas à moi, et
un banc rouge sur ma branche rendrait le train rouge. C'est une **FAUTE**, avec
sa reproduction, pour A.chef-uniques.

**POINT D'ARRÊT lot 20** : copie retirée, bancs verts, FAUTE routée. Les deux
wagons (le mien, qui retire, et `a/u-app1-e-1111 @266ea098ea`, qui pose) doivent
partir dans le MÊME train — dit à A.chef-train.
