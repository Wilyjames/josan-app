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

## POINT D'ARRÊT (sauvegarde et relève, 11.11 ~09:05Z — ordre de A.chef-lib)
- Lot 1 : RENDU envoyé (bus 20261111T040728Z-A_l-revue-b-A_chef-lib-2niz).
- Lot 2 (n°10 à 26 ci-dessus) : commité et poussé, bancs ciblés verts un à un (voir tableau), `npm run build` à 0 @l-revue-b 13b. **RENDU du lot 2 PAS ENCORE ENVOYÉ** : il manque (a) le code du grand banc final — lecteurs de `quittung`/`dokument/ablage` + `src/lib/dokument` + `src/lib/vorschau`, lancé @ commit « l-revue-b 14 » moins `unterwegs-sync.js`, pas fini à l'arrêt ; à relancer : `npx vitest run $(git grep -l "quittung\b\|quittungSpeichern\|dokument/ablage\|ablage.js" -- src | grep "\.test\." | tr '\n' ' ') src/lib/dokument src/lib/vorschau` (seul rouge attendu : `josan-v2-001 … ⑥`, rouge sur la base) ; (b) un `npm run build` sur la tête ; (c) `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` ; puis le RENDU à A.chef-lib.
- Grand banc final, fini APRÈS la sauvegarde : 161 fichiers / 2469 cas @« l-revue-b 14 » : 1 — un rouge, `src/__tests__/schalter/d2-kopf-wache.test.js` (la quittance depuis une TÊTE n'était plus refusée « nur_kopf » : régression de ma correction n°24). Corrigé au commit « l-revue-b 15 » (une tête n'est pas remplacée par la fiche relue) ; rejoué : d2-kopf-wache + mes bancs + lecteurs de `quittung`, 59 fichiers / 1074 cas : 0. `src/lib/dokument` et `src/lib/vorschau` n'ont PAS été rejoués en entier après ce commit ni après le changement d'`unterwegs-sync.js` : à refaire avant le RENDU du lot 2.
- Boîte du bus : tout est accusé ; aucune faute reçue non traitée. En attente d'un tiers : la valeur de la borne vidéo (`src/lib/files.js`, M1.t-serveur).
- Reste de la revue : la liste « Constats NON corrigés » et « Non lus ligne à ligne » ci-dessus.
