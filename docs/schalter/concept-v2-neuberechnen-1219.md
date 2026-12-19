# concept:v2_neuberechnen_1219 — V2 · un seul moteur 16.8 « quand recalculer, quand redemander un accord » (compte 2, lot F29 C2-168-APPELANT)

**Clé** : `read_from["concept:v2_neuberechnen_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/zeit/neuBewertung168.js` (`neuberechnenAn`).

**Empfehlung: an** — après la pose ET le branchement d'une ligne dans `anschluss/echt.js` (compte 1, voir plus bas). Sans ce branchement, la clé AN ne change rien à l'écran.

**Profil** : kein eigener Bildschirm. Das Ergebnis (neu rechnen / Freigabe neu prüfen) steht allen Büro-Profilen zur Verfügung, die das V2-Dossier sehen, über den Rechtefilter der V2 (`src/modules/v2/anschluss/sicht.js`). Mitarbeiter-Konten: nichts.

**Rückweg** : clé absente, « aus » ou tout sauf « an » → `neuBewerten168` rend exactement l'objet de `zeit/vertraege.js#neuBewerten` (moteur aktiviert, fichier non modifié : empreinte vérifiée par le banc) ; `neuBewertungLauf`, `neuBewertungMerken` et `letzteNeuBewertung` rendent `null` et ne gardent rien. Aucun serveur, aucune écriture, aucune migration. App identisch (unverändert).

## Ce que l'audit a trouvé (docs/plan-1217/audit/AUDIT-16.md §16.8, branche reprise/audit-16-1218)
- Le moteur complet `anschluss/neuberechnen.js` (ZEILEN_168, `aenderungenErkennen`, `invalidierung`, `freigabePruefen`) n'avait **aucun appelant**.
- `zeit/vertraege.js#neuBewerten` en était un **doublon divergent** (noms `zeit_oder_quali`, `bett_oder_bestand`… ; ses propres textes).

## Ce que fait la clé AN
- **Un seul tableau** : `neuBewerten168` garde les mêmes invalidations et la même décision que l'ancien moteur, mais prend la ligne, le libellé et le texte de décision dans `ZEILEN_168` (correspondance `ZEILE_VON_ALT` : zeit_oder_quali→zeit_quali, bett_oder_bestand→bestand, nachweis_korrigiert→befund, recht_oder_mandat→recht, nur_bezeichnung→bezeichnung).
- **L'appel par la lecture réelle** : `neuBewertungLauf(alt, neu, { dossier })` prend deux résultats de `lauf`/`echtLesen` (ou d'`anschlussLesen`) et rend : faut-il recalculer (16.4), ce qui a changé objet par objet, l'invalidation minimale (à recalculer / stable / disparu), la ligne 16.8, « Gesten aussetzen » si un droit a changé, et — si un dossier de décision est ouvert — `freigabePruefen` (l'accord tient-il encore ?).
- `neuBewertungMerken(wert)` garde la lecture précédente (une seule) ; `letzteNeuBewertung()` donne la dernière comparaison.

## Valeurs par défaut (posées, aucune à régler)
- Repos légal entre deux vacations : **660 min (11 Std.)**, celui de la lecture (`personal/lesen/quellen.js` `RUHE_MINUTEN`, repris par `anschluss/lesen.js`, ArbZG §5) — sert à trouver les vacations voisines à invalider.
- Mémoire : **1 lecture** précédente (la comparaison se fait toujours avec la lecture d'avant ; rien ne s'accumule).
- Sans lecture précédente : tout est « à recalculer » (`grund` = « keine frühere Lesung »).
- Une source non lue des deux côtés n'est jamais comparée (on ne déduit rien d'une absence) — règle du moteur anschluss.

## Signal
Ce lot ne crée pas de signal. Proposé au compte 1 (`signale1216/signalPlan.js`, zone interdite) : `v2_freigabe_neu_pruefen` « Freigabe neu prüfen », destinataires chefin + einsatzleiter, `sofort`, quand `freigabe` rend une opération invalidée.

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot ne lit ni la paie ni les projets).

## Branchement (BESOIN COMPTE 1, zone anschluss)
Dans `src/modules/v2/anschluss/echt.js`, fonction `lauf`, juste après `CACHE.length = Math.min(CACHE.length, 4);` :
`neuBewertungMerken(wert);` avec `import { neuBewertungMerken } from "../zeit/neuBewertung168.js";`.
Clé AUS → la fonction rend null sans rien garder : sortie de `lauf` identique.
**Posé** (K-RACCORDS-C1, compte 3, branche `c3/raccords-c1-1219`) : `echt.js` importe aussi `neuberechnenEinrichten`, le moteur `./neuberechnen.js` et `schalterAn`, et pose à son chargement `neuberechnenEinrichten({ an: () => schalterAn(V2_NEUBERECHNEN) === true, motor })` (sans cette pose, `neuBewertung168.js`, rendu pur, resterait AUS même clé AN). Banc AUS à l'octet : `anschluss/__tests__/raccords-c1-aus-octet-1219.test.js` (l'« avant » est calculé : echt.js moins une liste fermée de blocs) ; effet AN : `anschluss/__tests__/raccord-neuberechnen-1219.test.js`.
Quand la clé sera AN pour de bon, l'ancien `neuBewerten` de `vertraege.js` pourra être retiré (aucun appelant hors banc).

Bancs : `src/modules/v2/zeit/__tests__/neuberechnen-1219.test.js` (13 tests ; AUS : 8 cas réels + 600 tirés au hasard, 5 valeurs de clé ; mutants « clé ignorée » et « AN par défaut » rouges).
