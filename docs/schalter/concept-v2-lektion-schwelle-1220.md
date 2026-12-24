# `concept:v2_lektion_schwelle_1220` — l'adoption d'un ajustement de seuil suit les niveaux, l'ancienne valeur reste (concept 15.2, l. 1157, compte 3)

**Profil** : kein Bildschirm — reiner Motor (`src/modules/v2/gedaechtnis/lektion.js`, `lektionSchalter.js`). Was später daraus gezeigt wird, läuft über den Rechtefilter der V2 (Geschäftsführung und Master entscheiden über eine Übernahme); Mitarbeiter: nichts.

**Clé** : `read_from["concept:v2_lektion_schwelle_1220"] = "an"` — AUS par défaut (absente). Lue par `lektionSchalter.js#v2LektionSchwelleAn` (« an » strict), jamais par `lektion.js`.
Aucune migration, aucune écriture, aucun réseau, aucune horloge.

**Retour** : clé absente, ≠ "an" ou illisible → `schwelleMitSchalter` rend EXACTEMENT ce que rend `schwelleAnpassen` (valeur pour valeur, banc : les deux sont calculés
à l'exécution sur les mêmes entrées). `lektion.js` et `lektionSchalter.js` sont la prod 437ee538df + un bloc ajouté EN FIN (banc : `git show` à l'exécution, `startsWith`).
Aucun fichier de l'app n'appelle encore la porte : clé AUS = app identique à l'octet.

**Pourquoi** : concept 15.2 : *un ajustement de seuil est d'abord rejoué sur l'historique puis observé sur de nouvelles situations ; son adoption respecte les niveaux de la
maison ; conserver l'ancienne valeur et les résultats qui ont motivé le changement.* `schwelleAnpassen` posait les deux étapes mais `autonomErlaubt` y était toujours `false` et rien
ne le reliait aux niveaux (Stufen) ni au minimum de cas du §15.1 (« quatre paires ne justifient aucun changement autonome de seuil »).

**Ce que fait la clé AN** (`schwelleAdoption`, pur ; l'appelant lui passe le `modus` de `autonomie/zulaessigkeit.js#effektiveStufe`)
- Pas encore rejoué ET observé → « noch_nicht » ; aucun avantage dans les DEUX mesures (plus de cas meilleurs que pires, l'égalité ne compte pas) → « kein_vorteil » ; une mesure illisible → « mensch ».
- Stufe 1–2 → « vorschlag » (un humain décide) ; Stufe 3 → « wartet_auf_ja », puis « ja » avec le Ja d'un humain ; Stufe 4–5 → « allein_moeglich » (`autonomErlaubt: true`, « du kannst widersprechen »)
  SEULEMENT avec au moins **5 cas rejoués ET 5 observés** et l'avantage dans les deux mesures, sinon « mensch » (« Zu wenige Fälle »). Niveau non lu → « Stufe nicht gelesen · ein Mensch entscheidet ».
- Un « Nein » humain l'emporte à tout niveau (« abgelehnt »). `ausgefuehrt` est toujours `false` : rien n'est jamais exécuté ici.
- `behalten` rend toujours l'ancienne valeur ET les résultats (rejoués, observés) qui motivent le changement ; l'entrée n'est jamais modifiée.

**Empfehlung: an** — sans appelant, l'allumer ne change rien à l'écran ; elle autorise le futur appelant (Lektion / Rücklauf, qui lira le niveau de son domaine).
**Rückweg** : retirer la clé → `schwelleAnpassen`, comme hier.

**À allumer avec** : rien d'obligatoire (moteur). Pour un écran futur : `concept:v2_echte_daten_1217` (déjà AN) et le niveau réel du domaine (`zwilling_selbststaendigkeit_lesen`).

**Fichiers** : `src/modules/v2/gedaechtnis/lektion.js` (bloc ajouté : `schwelleAdoption`, `SCHWELLE_MINDEST_FAELLE`), `lektionSchalter.js` (clé, lecteur, `schwelleMitSchalter`), `src/modules/v2/pilot/plan.js` (1 ligne).
`lernen1219.js` : inchangé (il traite les leçons d'engagements, pas les seuils).

**Bancs** : `src/modules/v2/gedaechtnis/__tests__/lektion-schwelle-1220.test.js` (23 tests : niveaux, plancher de 5 cas, ancienne valeur gardée, AUS = `schwelleAnpassen`, prod + bloc, aucun appelant).
Plus `register-profil.test.js`, `reinheit.test.js`, `lektion-libelle-1219.test.js`. UTC et Europe/Berlin, sous la wache.

**Standardwerte** : plancher de 5 cas rejoués et 5 cas observés (`SCHWELLE_MINDEST_FAELLE`, tiré du §15.1 : quatre ne suffisent pas ; l'appelant peut l'élever, jamais l'abaisser) ;
**24.12.2026 (JUMEAU-3, ordre du Chef de 07:18 : toutes les règles enlevées)** : le plancher de 5 cas est enlevé (`SCHWELLE_MINDEST_FAELLE = 1`) ; une mesure rejouée et une mesure observée avec avantage suffisent, seul l'appelant demande plus (`mindestFaelle`). Rien n'est jamais exécuté ici, aucun écran n'appelle cette fonction.
modus : 1–2 vorschlag · 3 nach_ja · 4–5 allein (le contrat commun `vertragsModus`) ; niveau 5 indisponible = plafonné à 4 par `effektiveStufe`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune paie, aucun Projekt, aucun motif d'absence, aucun nom de personne.
