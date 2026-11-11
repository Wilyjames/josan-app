# Revue 13 — dokumentation : fautes HORS périmètre (11.11.2026)

Périmètre de la revue : `src/modules/dokumentation` **sauf** `repository.js`,
`buecher/lohn.js`, `buecher/verwaltung.js` (tenus par le lot paie). Les fautes
ci-dessous y sont ; elles ne sont pas corrigées ici. Chaque entrée : fichier:ligne,
obtenu → attendu, correction exacte.

## P018-1 (parcours 018) — REFUSÉE ici : `repository.js` hors périmètre
- `src/modules/dokumentation/repository.js:1024`
- Obtenu : Dokumentation › « 👤 Mitarbeiter-Chronik », aucun nom choisi, « 👁 Inhalt anzeigen » →
  « …bitte im Feld „Fokus“ den Mitarbeiter eintragen. » ; cette Abteilung n'a pas de champ
  « Fokus » (on choisit dans une liste « Mitarbeiter », `DokumentationBereich.jsx:300-305`).
- Attendu / ligne de remplacement (une pour une) :
  `        throw new Error("Für die Mitarbeiter-Chronik fehlt der Name: bitte oben einen Mitarbeiter wählen.");`
- Banc : `src/__tests__/parcours-018-1111/chronik-ohne-person-meldung.rouge.test.js` (branche
  `a/parcours-018-1111`), à reprendre sans `.rouge`.

## Audit n°14 — « 1 Tagen » (lot paie)
- `buecher/lohn.js:156`, `buecher/verwaltung.js:97,103,104,122,131` : `${n} Tagen` → `${tagen(n)}`
  (`tagen` exporté par `buecher/_gemeinsam.js`). « abgelaufen seit 1 Tagen » → « seit 1 Tag ».

## Audit n°15 + revue — point décimal (lot paie)
- `buecher/lohn.js:188` Kennzahl « Büro-Stunden » : `rund2(bueroGesamt) + " h"` → `dez(rund2(bueroGesamt)) + " h"` (« 7.5 h » → « 7,5 h »).
- `buecher/lohn.js:113` colonne Büro : `` `${bueroStd} h` `` → `` `${dez(bueroStd)} h` `` (même faute, non relevée par l'audit).
  (`dez` exporté par `buecher/_gemeinsam.js`, arrondit au centième depuis rev-dokumentation 6.)

## Audit n°16 — doublon de Beleg dans le ZIP (lot paie)
- `repository.js:1484-1490` (`archivMitBelegen`) : deux Anlagen au même `dateiId` entrent deux fois
  dans le ZIP. Garde à ajouter en tête de boucle : `if (a && a.dateiId && vus.has(a.dateiId)) continue; if (a && a.dateiId) vus.add(a.dateiId);`
  (couvert en amont pour la Chronik par mod-dokumentation 1 / `anlagenSammeln`, pas pour un appelant direct).

## Parcours 088-1 — part serveur (lot paie, `repository.js`)
- L'écran refuse désormais « Inhalt anzeigen » quand le navigateur se sait hors ligne
  (rev-dokumentation 14). Reste le cas où le réseau répond mal alors que `navigator.onLine`
  est vrai : `zusammenstellen` (`repository.js:994-1111`) ne lit pas `leseFehler` et bâtit
  une pièce vide « gültig … keine Vorgänge » sur des lectures tombées.
- Correction (lignes remplacées une pour une, proposée et essayée par le parcours 088) :
  l.23 `import { sGet, sSet, sSeriell, KOLLISION_MELDUNG } from "../../lib/storage.js"; import { leseFehlerListe } from "../../lib/leseFehler.js";`
  l.1005 `    if (fehler) throw new Error(fehler); const losAm = Date.now();`
  l.1111 `    const gefallen = leseFehlerListe().filter((f) => f.am >= losAm); if (gefallen.length) throw new Error(\`Nicht gelesen: ${gefallen.map((f) => f.key).join(", ")} — ohne diese Daten wird keine Dokumentation erstellt.\`);   return { dok, …`
  (vérifier les numéros sur la tête du lot paie ; l'interface ne parle plus qu'allemand, aucune traduction à ajouter).
