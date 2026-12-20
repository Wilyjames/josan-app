# fix:v2_rot_datum_1220 — V2 · Lage · « überfällig » mit Datum, Rot nur mit Verantwortlichem (compte 3, ordre n°70/72, 20.12.2026)

**Clé** : `read_from["fix:v2_rot_datum_1220"] = "an"` (`schalterAn`, `src/lib/schalterKarte.js`) — **livrée AUS** (absente).
Clé client, sans lecture serveur, sans migration, sans écriture. Lue par `src/modules/v2/ansicht/lage/UeberfaelligMarke.jsx` (`rotDatumAn()`).

**Profil** : Geschäftsführung und Disposition, also jedes Profil, das die vollständige Lage V2 sieht (`concept:v2_ecran_lage_voll_1218`).
Die Clé ändert nicht, wer die Lage sieht.

**Retour** : le constat « pas codé » de `audit/RESTE-CONCEPT-1220.tsv`, partie A §06 l.432 (concept `JOSAN-Jumeau-numerique-V2.md` 6.5,
l.430-434) : « Rouge seulement pour une échéance dépassée avec une date ET un responsable ». Hôte : la liste « noch zu klären » de la Lage.

## Pourquoi (concept §6.5, l.432)

« Le rouge signale une obligation menacée ou une échéance réellement dépassée, avec une date et un responsable. » Avant cette clé, la liste
« noch zu klären » (`V2LageVoll.jsx`) marquait une Schicht en retard par `<b>überfällig</b>`, sans date ni responsable. Le moteur pur
`modell/audit54.js` `fristStandMitDatum` écrit déjà la date dans « überfällig » et ne rend « gefahr » (rouge) qu'avec un responsable ; il
n'avait pas d'appelant dans la Lage (patch compte 2 `docs/plan-1217/compte2/besoins/a54/01-a06-5-lage.patch`, jamais appliqué, repris ici).

## Ce que fait la clé AN

- La marque d'une Schicht überfällig devient `<b data-ton="warnung">überfällig seit TT.MM.JJJJ · zuständig unbekannt</b>`.
- **Quelle date** : celle que la Lage utilise vraiment pour décider. `modell.js` `offeneSchichten` dit « überfällig » quand le jour de la Schicht est
  avant `heute` (jours de Berlin, `iso < heute`). La Schicht est donc due à la fin de SON jour, c'est-à-dire à minuit Berlin du jour suivant.
  La marque passe cette échéance (`berlinMinuten(plusTage(iso, 1), "00:00")`) et « jetzt » = minuit Berlin de `heute` au moteur : il dit
  « überfällig » exactement quand la Lage le dit (banc ②, 256 couples, changements d'heure compris), et la date écrite est **le premier jour où la Lage
  le dit** (Schicht du 14.12.2026 → « seit 15.12.2026 »). Le jour de la Schicht reste écrit à gauche de la ligne, comme avant.
- **Responsable** : les lignes de la Lage (id, jour, Baustelle, Stunden) n'en portent aucun. Il n'est donc pas lu : « zuständig unbekannt »,
  ton « warnung », **jamais rouge**, aucun nom deviné. La composante accepte un responsable seulement s'il est lu dans la ligne (alors « gefahr ») ;
  l'hôte n'en passe aucun.
- Jour illisible (Schicht ou `heute`) : la marque d'avant, `<b>überfällig</b>`.
- Aucun CSS neuf (`data-ton` seulement), styles.js inchangé. Aucune écriture.

**Empfehlung: an** (avec `concept:v2_ecran_lage_voll_1218`). Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot n'y touche pas).

## Rückweg

Remettre la clé à « aus » (ou la retirer), avec effet immédiat : la marque d'avant revient. L'écran est identique, à l'octet, à
`V2LageVoll.jsx` de la tête PRÊT des trois lots Lage (ddbdf4860e), banc ④ (clé absente = référence, dans le même processus).
Retrait complet : supprimer `lage/UeberfaelligMarke.jsx` et cette fiche, remettre `<b>{tt("überfällig")}</b>` à la place de la composante dans
`V2LageVoll.jsx` (ligne 82) et retirer l'import (ligne 17), retirer le fichier de la liste de `modell/__tests__/audit54.test.js`.

## À allumer avec

`concept:v2_ecran_lage_1217` + `concept:v2_ecran_lage_voll_1218` (l'hôte), `concept:v2_echte_daten_1217` (données réelles).
**Ne pas** allumer `concept:v2_audit54_1219` pour ce lot : il est déjà AN en prod et appelle d'autres chemins ; cette clé-ci appelle le moteur pur seul.

## Fichiers

- `src/modules/v2/ansicht/lage/UeberfaelligMarke.jsx` (neuf) : `UeberfaelligMarke`, `marke` (pur), la clé.
- `src/modules/v2/ansicht/lage/V2LageVoll.jsx` : **deux lignes changent sur place, le fichier garde 157 lignes** — ligne 17 (import ajouté au bout de la ligne
  d'import `anschluss/schalter.js`), ligne 82 (`<b>{tt("überfällig")}</b>` → `<UeberfaelligMarke iso={s.iso} heute={heute} />`).
- `src/modules/v2/modell/__tests__/audit54.test.js` : la liste EXACTE des importeurs de `audit54.js` gagne `UeberfaelligMarke.jsx` (et la vérification
  de la forme d'import l'accepte, comme `tafelWelt.js`). La liste reste exacte : aucun filtre, aucun élargissement.
- Non touchés : `zeit/zahlen.js`, `modell/audit54.js`, `audit54Tor.js`, fichiers épinglés, styles.js. fichenIndex et schalterManifest sont à régénérer au
  train (scripts C). Une clé `fix:` n'a pas de ligne dans `plan.js`.

## Bancs

`src/modules/v2/ansicht/lage/__tests__/lage-rot-datum-1220.test.jsx` :
- ① AN : deux marques datées (« seit 15.12.2026 », « seit 18.12.2026 »), « warnung », aucun rouge ; aujourd'hui, demain et la Schicht confirmée sans marque ; Lage non lue sans liste ;
- ② 256 couples (iso, heute) autour des deux changements d'heure, de la fin d'année et de février : la marque dit « überfällig » ⇔ `offeneSchichten` ⇔ `iso < heute`, date = lendemain ;
- ③ le moteur : responsable lu → rouge ; absent, vide, espaces → « warnung » ; jour illisible → marque d'avant ;
- ④ AUS (absente, « aus », « AN », « », lecteur qui lève, clé qui lève) : la Lage entière, liste ouverte, = la référence (clé ABSENTE, même processus), 45 comparaisons à l'octet ; identité de la composante ; contre-épreuves.
Liste ouverte en posant l'état « alle » (le rendu statique ne clique pas). Aussi : `audit54.test.js`.

## Standardwerte

- Responsable : « zuständig unbekannt » (jamais un nom deviné). Jour non lu : « überfällig » seul.
- Date : TT.MM.JJJJ, jour de Berlin.
