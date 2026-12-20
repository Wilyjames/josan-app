# I158c · C2-ECHT-13-19 — bancs « vraies données » pour §13.1 → §19.3 (19.12.2026)

Base : `reprise/pose-1218-n-essai` @ 4fc617b767, puis fusion de la tête 9cceb27ef3 (bancs rejoués verts UTC + Berlin). Branche : `reprise/c2-seul-echt-13-19-1219`.
Règle C1 (incident 04:50Z) : un banc vert ne compte que s'il joue les VRAIES données — `concept:v2_echte_daten_1217 = "an"`
(une chaîne) et la valeur réelle simulée DANS LE LECTEUR (jamais dans la Kopie), une scène « source manquante »
(« nicht gelesen », 0 `[data-v2-kopie]`) et une contre-épreuve (Kopie forcée → le juge rougit).

Aucun fichier de `src/` hors tests n'est changé : aucune clé nouvelle, app identique à l'octet. Aucun fichier de paie ouvert.
Bancs : `src/__tests__/c2-echt-13-19-1219/` (jsdom / rendu statique, sans Chromium ; juge commun `_echt.js`).

| Exigence | Banc | Lecteur réel joué | Verdict |
|---|---|---|---|
| §13.1 | `zeit-echt-13-1-13-4-16-6.test.jsx` | l'horloge (Bezugszeit Berlin de chaque vue) | **GETESTET-PRÊT** |
| §13.4 | `zeit-echt-13-1-13-4-16-6.test.jsx` | aucun lecteur des prévisions / de l'Ist : l'écran dit « Prognose: nicht gemessen », « Liste: nicht gelesen » | **BESOIN C1** |
| §14.3 | `vorpruefung-echt-14-3-19-1.test.jsx` | `ECHTE_DIENSTE.lesung` → `appStand` → `echtLesen` (vraies versions fp-…) | **GETESTET-PRÊT** |
| §16.3 | `vertraege-echt-16-3.test.js` | `v2Lage` → `lauf` sur l'état du relais réel | **GETESTET-PRÊT** (lecteur ; aucun écran n'affiche `vertrag`) |
| §16.6 | `zeit-echt-13-1-13-4-16-6.test.jsx` (+ relais refusé clé AUS dans les deux autres bancs) | horloge ; clés AUS → élément de l'hôte lui-même | **GETESTET-PRÊT** |
| §17.1 | `ausfuehrung-echt-17-1-19-3.test.jsx` | `ECHTE_DIENSTE.rpc` → porte A61 `appSupabase()` (client simulé) | **GETESTET-PRÊT** |
| §19.1 | `vorpruefung-echt-14-3-19-1.test.jsx` | Stammdaten réelles avec lieu de vie → jamais à l'écran ni au serveur | **GETESTET-PRÊT** |
| §19.2 | `glossar-echt-19-2.test.jsx` | aucun : le glossaire est une constante du code | **BESOIN C1** |
| §19.3 | `ausfuehrung-echt-17-1-19-3.test.jsx` | `ECHTE_DIENSTE.rpc` → porte A61 (dossiers + mesures G3) | **GETESTET-PRÊT** |

REPLI KOPIE : aucun des écrans joués ne retombe sur la Kopie sous echte_daten « an » (rien pour I159).

## Constats rendus (pas corrigés ici : affichage ou règle hors lot)
1. §13.4 — l'écran Zeit n'a aucun lecteur réel des faits, prévisions, liste et erreurs par horizon : sous données réelles il dit
   honnêtement « nicht gelesen » / « nicht gemessen ». Pour montrer une VRAIE prévision, il faut une source (C1).
2. §19.2 — le glossaire est une constante (aucune source) ; liste vide → aucune mention « nicht gelesen ». C1 : exemption de la
   règle des vraies données, ou clé nouvelle « Begriffe: nicht gelesen ».
3. §19.3 — `ansicht/ausfuehrung/stand.js` `zeitBerlin` affiche « 18.12. 21:05 » SANS l'année (règle TT.MM.JJJJ) ; et une lecture
   des mesures en échec s'affiche « Ergebnis nicht gemessen » (pas « nicht gelesen »). Correctif = clé nouvelle (anzeigeDatum.js).
4. §16.3 — `vertrag` (anschluss/vertragEcht.js) n'est affiché par aucun écran.
5. §19.1 — `dossier/speicher.js` `vorpruefen` appelle `verboteneSchluessel(flach)` sans la carte injectée : G6 suit la carte
   globale, pas `karte` (sans effet dans l'app, où les deux sont la même ; piège de banc seulement).
