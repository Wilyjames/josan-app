# concept:v2_variante_neu_1220 — V2 · Zeit: Variante, ursprünglich und neu berechnet (compte 3, lot 5 n°105, 20.12.2026)

**Clé** : `read_from["concept:v2_variante_neu_1220"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN et l'écran Zeit (`concept:v2_ecran_zeit_1219` ET `concept:v2_zeit_genau_1219`).
**Profil** : jedes Profil mit dem Recht „Plan“ (`L.darf.plan`) — Wochenplan V2, Bildschirm „Zeit“. Ohne Recht: „Variante: kein Zugriff“.
**Rückweg** : clé absente, illisible ou différente de "an" → `varianteDazu` rend `null` : aucun hook, aucun nœud ; l'écran Zeit est celui d'hier, à l'octet (banc ①, monde echt et fiktiv × 4 valeurs de clé, comparé à la capture de la prod af681c95c5 faite avant le lot).

**Pourquoi** : concept V2 §13.6 « Après reprise : variante d'origine gardée + variante recalculée avec postes touchés » ; lot 5 de `docs/plan-1217/compte3/CONCEPT-LOTS-1220.md` (ordre n°105). `zeit/zeitachse.js#varianteNeuBerechnen` existait sans appelant.

**Ce que fait la clé** :
- `anschluss/neuberechnen.js` : `postenAusWoche` (un poste = un Kasten × un jour actif ; les personnes ne servent qu'à comparer) et `varianteNachReprise`, qui appelle `varianteNeuBerechnen` et ne rend que des comptes.
- `ansicht/zeitluecken1220/variante.js` + `Variante.jsx` : la carte « Variante · ursprünglich und neu berechnet » de l'écran Zeit. La variante d'origine = la première lecture de la semaine montrée vue dans la session (mémoire du module, notée par un effet, jamais persistée). Nouvelle version du Wochenplan déposée par le relais → « Ursprüngliche Variante (bleibt erhalten) · Woche ab TT.MM.JJJJ · Stand TT.MM.JJJJ hh:mm · n Posten », « Neu berechnete Variante · Stand … · n Posten », « Betroffene Posten: n (x geändert, y entfallen, z neu) ». Même version → « Seit dieser Lesung keine neue Version des Wochenplans ».
- Montée par `zeitluecken1220/dazu.js` (`varianteDazu`) dans `ansicht/zeit/V2ZeitBand.jsx` (1 import complété, 1 appel), comme les autres cartes du dossier.

**Ce que la clé ne fait PAS** : aucune lecture réseau, aucune écriture, aucune migration ; aucun nom, aucun id, aucun lieu, aucun montant à l'écran (banc ③) ; rien n'est appliqué ni annulé ; aucun fichier épinglé ; styles.js intact.

**Écart** : `zeit/zeitachse.js` n'est pas modifié par ce lot (le moteur `varianteNeuBerechnen` suffit ; zeitachse.js est modifié par le lot 4, sur lequel ce lot est EMPILÉ : branche c3/v2-variante-neu-1220 sur c3/v2-antwort-woche-1220).

**Empfehlung: an** — après relecture. Lecture seule.
**À allumer avec** : `concept:v2_echte_daten_1217`, `concept:v2_ecran_zeit_1219`, `concept:v2_zeit_genau_1219` (déjà « an » en prod).
**Rückweg** : `update public.app_config set value = value - 'concept:v2_variante_neu_1220' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune paie (abgerechnet, funktion jamais lus), aucun projet.

**Fichiers** :
- `src/modules/v2/anschluss/neuberechnen.js` (1 import, 2 fonctions ajoutées).
- `src/modules/v2/ansicht/zeitluecken1220/variante.js`, `Variante.jsx` (nouveaux), `dazu.js` (+ `varianteDazu`).
- `src/modules/v2/ansicht/zeit/V2ZeitBand.jsx` (montage).
- `src/modules/v2/pilot/plan.js` (1 ligne : phase vorbereitung, sieht PLAN).
- Banc : `src/modules/v2/zeit/__tests__/variante-neu-1220.test.js` et sa capture `fixtures/variante-neu-1220.vorher.json` (prod af681c95c5).

**Bancs** : ① AUS octet ; ② AN : originale puis recalculée, comptes justes, même version → rien ; ③ ni nom, ni id, ni lieu, dates TT.MM.JJJJ, sans droit « kein Zugriff » ; ④ moteur `varianteNachReprise` → `varianteNeuBerechnen`. TZ=UTC et TZ=Europe/Berlin.

**Standardwerte** : clé absente = AUS ; aucune ligne dans `app_config` tant que la clé n'est pas allumée.
