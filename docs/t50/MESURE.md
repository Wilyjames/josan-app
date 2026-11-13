# T50 — MESURE des portes reclassées par l'élargissement de IDIOM.anhaengen

Base : `a/train37-1113` @09ec1b0b4c. Branche : `m3/t50-mesure-37-1113`. Rien n'est fondu ici.
Non touchés : `src/diagnose/gate-sweep.json`, BEWEIS, drehbuch, `scripts/v10/gardes/gate-sweep.mjs` (chef de train seul, au 38).

## Ce qu'on mesure
- L'angle mort (A.chef-lib, 12.11, …1ch8) : `IDIOM.anhaengen` (gate-sweep.mjs l.247) ne voit pas `[...((x) || []), y]` (une parenthèse après les trois points).
- La correction mesurée : `anhaengen` ∪ `anhaengenGeklammert` (`\[\s*\.\.\.\s*\(`).
- Seules deux lectures changent : `haeuftAnGanz` (⑪ R2, l.1616 et l.2195) et `stapel`/`nurRepli` (⑪ R1/R2, l.2253). ⑧ lisait déjà les deux motifs : il ne bouge pas (mesuré : 0 cellule hors RÜCKWEG).
- Outil : `node docs/t50/mesure.mjs` (balayen() deux fois dans le même processus, n'écrit rien). Deux passes : sortie identique (déterministe), 16 s.

## Le résultat
- Portes balayées : 744 avant, 744 après (gate-sweep.json en porte 743 : il date d'avant une porte neuve).
- **18 portes reclassées, 18 cellules, toutes sur ⑪ RÜCKWEG.** Pour les 18, l'« avant » est égal à gate-sweep.json (`ohne R2`).
- 16 passent de `ohne R2` à **vert** (« Symmetrisches Tor »), 2 à **rot R1**.

## md5
| quoi | md5 |
|---|---|
| tableau AVANT (744 portes × contrôles, forme canonique de mesure.mjs) | a795b7753712bf8b0e7ae58d27f275fe |
| tableau APRÈS | 69ce9cdad8a5ce539f3b093e870952d1 |
| liste des changements (18 lignes ci-dessous) | f366947bd0492ab1ed2d66df387df7c8 |
| scripts/v10/gardes/gate-sweep.mjs (mesuré) | 90ad8bb0395e30627ec4274466c651db |
| src/diagnose/gate-sweep.json (non touché) | 851c3144d4be45205ffd44e3e4250a7c |

## Les 18 portes
| porte (fichier:ligne) | avant | après |
|---|---|---|
| `anschlaegeRepository.erstellen@src/modules/anschlaege/repository.js:74` | ohne R2 | gruen (Symmetrisches Tor: lesungZuruecknehmen) |
| `rueckRepository.erfassen@src/modules/bestaetigung/repository.js:641` | ohne R2 | gruen (Symmetrisches Tor: zuruecknehmen) |
| `dispoNachrichtenRepository.aufgabeErledigt@src/modules/dispoteam/nachrichtenRepository.js:204` | ohne R2 | rot R1 |
| `fahrgemeinschaftRepository.einsteigen@src/modules/fahrgemeinschaft/repository.js:281` | ohne R2 | gruen (Symmetrisches Tor: loeschen) |
| `fuhrparkRepository.fahrzeugAnfrageStellen@src/modules/fuhrpark/repository.js:1707` | ohne R2 | gruen (Symmetrisches Tor: fahrzeugDokumentLoeschen) |
| `fuhrparkRepository.fahrzeugDokumentAnlegen@src/modules/fuhrpark/repository.js:1706` | ohne R2 | gruen (Symmetrisches Tor: fahrzeugDokumentLoeschen) |
| `fuhrparkRepository.protokollAnlegen@src/modules/fuhrpark/repository.js:1710` | ohne R2 | gruen (Symmetrisches Tor: protokollWiderrufen) |
| `fuhrparkRepository.versicherungSpeichern@src/modules/fuhrpark/repository.js:1701` | ohne R2 | gruen (Symmetrisches Tor: versicherungLoeschen) |
| `koordinationRepository.todoNachricht@src/modules/koordination/repository.js:2003` | ohne R2 | gruen (Symmetrisches Tor: todoOrganisationZurueckziehen) |
| `koordinationRepository.todoOrganisation@src/modules/koordination/repository.js:1998` | ohne R2 | gruen (Symmetrisches Tor: todoOrganisationZurueckziehen) |
| `kraftstoffRepository.chatSenden@src/modules/kraftstoff/repository.js:2930` | ohne R2 | rot R1 |
| `kraftstoffRepository.lohnabzugVorschlagen@src/modules/kraftstoff/repository.js:2933` | ohne R2 | gruen (Symmetrisches Tor: lohnabzugAblehnen) |
| `kraftstoffRepository.rueckzahlungAnfordern@src/modules/kraftstoff/repository.js:2760` | ohne R2 | gruen (Symmetrisches Tor: rueckzahlungWiederOeffnen) |
| `kraftstoffRepository.rueckzahlungErledigen@src/modules/kraftstoff/repository.js:2802` | ohne R2 | gruen (Symmetrisches Tor: rueckzahlungWiederOeffnen) |
| `notationRepository.stellungnahmeAntworten@src/modules/notation/repository.js:1124` | ohne R2 | gruen (Symmetrisches Tor: stellungnahmeLoeschen) |
| `unterkunftRepository.belegen@src/modules/unterkunft/repository.js:294` | ohne R2 | gruen (Symmetrisches Tor: loeschen) |
| `unterkunftRepository.zahlungErfassen@src/modules/unterkunft/repository.js:606` | ohne R2 | gruen (Symmetrisches Tor: zahlungLoeschen) |
| `unterkunftZahlungRepository.erfassen@src/modules/unterkunft/repository.js:1726` | ohne R2 | gruen (Symmetrisches Tor: korrigieren) |

## Lecture (à trancher par le chef de train, au 38)
- **Les 16 verts sont suspects.** C'est exactement ce que le commentaire de gate-sweep.mjs l.1550-1563 a déjà mesuré le 16.10 (« DIX-SEPT faux verts ») : l'appariement de ⑪ (racine du nom + un champ écrit en commun) donne des sœurs qui ne défont pas la porte. Exemples lisibles dans la table : `anschlaegeRepository.erstellen` → `lesungZuruecknehmen` (défait une quittance de lecture, pas l'annonce) ; `fuhrparkRepository.fahrzeugAnfrageStellen` → `fahrzeugDokumentLoeschen` ; `versicherungSpeichern` → `versicherungLoeschen` est plausible, mais il faut le lire. Chaque vert doit être vérifié porte par porte : une vraie sœur qui défait ce que la porte ajoute.
- **Les 2 rouges sont probablement vrais** : `kraftstoffRepository.chatSenden` et `dispoNachrichtenRepository.aufgabeErledigt` empilent (même cas que `kanalRepository.senden`, déjà `rot R1`), sans porte de retrait.
- Donc la regex seule ne doit PAS être fondue telle quelle : elle ferait 16 verts sans preuve. Deux voies : (a) fondre la regex ET resserrer l'appariement de ⑪ (sœur qui écrit le MÊME champ d'empilement), à mesurer de nouveau avec cet outil ; (b) fondre la regex et marquer `@rueckweg` / `@feststellung` à la main les seules portes vérifiées. Le choix est au chef de train (geste de chaîne), pas à moi.
- Effet dans le balayage : 18 cellules RÜCKWEG, rien d'autre. Les effets sur les bancs qui lisent gate-sweep.json (sceaux-morts ②, kontrollen, BEWEIS) ne sont PAS mesurés ici : ils se mesurent à la fonte, par le chef de train.

## Rejouer
`node docs/t50/mesure.mjs` (texte) ou `node docs/t50/mesure.mjs --json`. Aucun réseau, aucun navigateur, aucune écriture.
