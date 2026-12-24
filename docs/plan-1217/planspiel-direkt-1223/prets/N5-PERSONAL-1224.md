# N5 · Verwaltung, Urlaub, Personal : la donnée est lue (A6, 24.12.2026)

Branche `c4/josan-personal-voll-1224`, base `c4/zug25-stand-1620`. Clé : `josan:zwilling_eins_1223` (déjà connue). Aucune migration, aucun droit changé.

## Les trois nombres
| | Combien |
|---|---|
| Données vraiment lues maintenant | **12** |
| Champs lus et vides (« noch keine … eingetragen ») | **2** (PSA-Bestellungen, Schulungen) |
| Seulement la phrase changée | **1** : Mitarbeiter-Verlauf, « 0,00 € » → « – » avec le bandeau qui dit pourquoi. Le Teamleiter n'a pas le droit de lire les taux : rien à brancher |

Pas de donnée du tout : la nationalité. Aucun champ, ni dans l'app ni dans la base ; Wily le dit.

## Les 12 données
| Question | Où vit la donnée | Pourquoi elle n'était pas lue |
|---|---|---|
| Welche Verträge laufen aus? Bis wann läuft der Vertrag von …? | `state:verwaltung`, documents de l'art « Vertrag », `ablaufAm` | l'assistant disait « führt die App nicht » : c'était faux |
| Wer hat kein Foto? | `foto:<id>` | jamais demandée |
| Welche Nachweise laufen ab? Wer hat … -Schein? | `state:qualis` (ce que la personne saisit elle-même), à côté de la Verwaltung | un seul des deux endroits lu |
| Wer hat keine Warnweste bekommen? | table `psa_ausgaben` | question pas comprise |
| Welche PSA wurde bestellt? | `state:verwaltung`, `psaBestellungen` | pas comprise |
| Welche Schulungen sind im Januar? | `state:verwaltung`, `schulungen` | pas comprise |
| Wer braucht eine neue Unterweisung? | `schulungen`, `ablaufAm` | partait à une autre question |
| Welche Dokumente wurden abgelehnt? | `maDokumente`, `pruefung` | pas comprise |
| Wer hat keinen Ausweis abgegeben? | `dokumentTypen` + `maDokumente` + `qualis` | le type absent n'était pas dit |
| Welche Personalakte ist unvollständig? | `app:stammdaten`, même règle que l'écran | pas comprise |
| Hat … einen Vertrag? | `app:stammdaten`, `vertrag` | pas comprise |
| Wie viele Tage Urlaub wurden genommen? | Urlaubskonto + Anträge + Bürotage | pas comprise |

## La preuve
`KARTE=… BANK_TMP=… node scripts/smart-fragen-1223/personal-wahr-1224.mjs` : l'app montée, un monde inventé, chaque réponse comparée à la base du banc (pas la vraie base).
- 17 questions sur 17 avec la vraie valeur, 6 Aufträge sur 6 écrits dans la base après « Ja » (krank, Urlaub, genehmigen, ablehnen avec motif, en groupe, téléphone). Vu pour la Verwaltung et pour la Geschäftsführung (`ROLLE=`).
- 69 questions de la Verwaltung dans l'app montée : 0 « nicht gelesen ».

## Les quatre défauts d'ABNAHME-2
1. « Trag … von heute bis Freitag krank ein » : la règle « unterwegs » passait avant et perdait la fin. Qui a le droit d'écrire n'est plus renvoyé à la Verwaltung.
2. « Melde … krank von heute bis Freitag » : la carte nomme la personne et les deux jours.
3. Urlaub refusé : plus de « Zusagen oder ablehnen ».
4. Mitarbeiter-Verlauf et Lohn-Monat : plus de « 0,00 € » sans taux. « – » sans le droit, « nicht gelesen » si la lecture est tombée, « kein Satz » si rien n'est saisi.

Trouvé en plus : un nom comme « Morgental », « Freitag » ou « Mai » était lu comme une date. Corrigé.

L'en-tête du Mitarbeiter-Verlauf débordait sur deux lignes collées au bord : une seule ligne maintenant au bureau.

## Rouges déjà là sur la base (pas de cette branche)
- `lauf4/kontrollen` ⑦ : `src/modules/unterkunft/logic.js:2128`
- `design.schrift-einheitlich` : `src/lib/josanUntenCss.js`, 14px et 16px
- `m3-fix-tranche1` : `geplanteSchicht is not defined`
- `eventlog-direkt-garde` : `scripts/z1-serveur-1224/gleich17.mjs` pas classé
- `audit-knopf-ohne-grund`, `c2-inventar-outils` (RELEVE.md), `factice-erreichbar` (2), `app2-c2-montage`, `c2-quellen`, `mat-f3`

Pas comparé avec la base : `c2-garde-hotes` (contre-essai trop lent sous la charge). Pas joué : `verw-c-sondes` (demande un dist).

## Pour les autres
- S1 : tes questions Personal et Urlaub sont faites ici.
- JUMEAU-1 / JUMEAU-2 : la fin des contrats (art « Vertrag »), `foto:<id>` et `state:qualis` sont aussi à lire dans la ville. Lecteurs : `src/modules/assistent/wissen/fragen-quellen/grund.js`, `wissen/fragen/leser/nachweise1224.js`.
- S5 : aucun « Josan » neuf dans mes phrases à l'écran.
