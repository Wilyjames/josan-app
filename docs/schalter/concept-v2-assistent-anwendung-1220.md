# concept:v2_assistent_anwendung_1220 — V2 · Assistent : avant tout geste réel, le même contrôle que l'écran métier ; rien n'est exécuté (compte 3, 20.12.2026, concept 15.3 l. 1172, 15-26)

**Clé** : `read_from["concept:v2_assistent_anwendung_1220"] = "an"` — AUS par défaut (absente). Lue par `src/modules/v2/anschluss/assistentAnwendung1220.js` (`anwendungAn`). Aucune migration, aucune écriture, aucun appel réseau, aucune porte d'exécution.

**Retour** : clé absente, illisible ou ≠ "an" → `mitAnwendung` rend la réponse reçue, le MÊME objet, sans lire la carte : l'Assistent est identique à l'octet.

**Profil** : jedes Profil, das die Ansicht „plan“ hat. Ein Profil ohne diese Ansicht (z. B. MA) erhält dieselbe Ablehnung wie vorher ; kein Planspiel.

## Pourquoi
15.3 : « Une question, un exercice et une demande d'application sont trois intentions distinctes. Avant tout geste réel, le même circuit d'autorisation que dans l'écran métier s'applique. » (15-26). Avant : `anwendungPruefen` n'était cité qu'en commentaire, et une demande d'application recevait toujours « Ausführen kann ich das nicht », sans contrôle.

## Ce que fait la clé
- SEULEMENT pour une demande d'application (« mach … », « trag … ein », « jetzt ausführen ») dans le domaine V2 de l'Assistent : le geste demandé (domaine `plan`, le Wochenplan ; jamais Projekte) passe par `anwendungPruefen` → `gesteZulaessig` (§14.6, points 1 à 6), le MÊME contrôle que l'écran métier.
- La lage du contrôle est faite UNIQUEMENT de ce que le client a déjà lu : la carte des clés (`readFromKarte` ; vide = « Schalter nicht gelesen »), les droits du profil courant (vue « plan »), les sources que les verdicts n'ont pas lues, et les réglages Selbstständigkeit seulement si l'hôte les fournit (`welt.selbst`). Aucun « Ja », aucune opposition, aucune annonce inventés. Accepter un chantier engage le client : `kunde: true` (annonce + 24 Std. d'opposition exigées, plus strict).
- La réponse dit le résultat : « Prüfung wie im Fachbildschirm: freigegeben » ou « nicht freigegeben » avec chaque « Grund: … », puis renvoie au Wochenplan, où une personne exécute. `ausgefuehrt: false` partout. Rien n'est débloqué ni contourné.
- Aucun nom de clé, numéro de migration ou fichier à l'écran : les blocages de clé sont dits « Der Zwilling darf in diesem Bereich nicht von allein handeln (Schalter aus) ».
- « Personal einstellen? » (décision humaine, pas un geste) : inchangé.

## Ce qui reste « nicht gelesen »
L'hôte de l'Assistent (AssistentFrage, épinglé) ne fournit pas les réglages Selbstständigkeit (zwilling_selbststaendigkeit_lesen) : en réel, le contrôle dit « Stufe nicht gelesen » → « nicht freigegeben ». BESOIN : que l'hôte passe `welt.selbst` (lecture déjà faite par l'écran Selbst), hors fichier épinglé.

## Empfehlung
**Empfehlung: an** (Lesen ohne Schreiben), avec `concept:v2_assistent_1218`.

## Rückweg
Clé retirée → même réponse qu'avant.

## À allumer avec
`concept:v2_assistent_1218`, `concept:v2_echte_daten_1217`.

## Fichiers
`src/modules/v2/anschluss/assistentAnwendung1220.js` (neuf), `src/modules/v2/anschluss/assistent.js` (1 import, 1 enveloppe dans `v2Antworten`), `src/modules/v2/pilot/plan.js` (1 ligne), `src/modules/v2/anschluss/__tests__/c3-assistent-anwendung-1220.test.js`. `autonomie/zulaessigkeit.js` : lu, inchangé (0 ligne).

## Bancs
`c3-assistent-anwendung-1220.test.js` : AUS = JSON identique à la référence clé absente calculée à l'exécution (7 questions × 2 mondes × 2 cartes, « aus », « AN », lecteur illisible, lecteur du domaine) et IDENTITÉ (`toBe`) de `mitAnwendung` sans lecture de carte ; AN = résultat égal à `anwendungPruefen` sur la même lage (4 cartes × 2 mondes × 3 demandes), « nicht freigegeben » + « Stufe nicht gelesen » en réel, « freigegeben » seulement quand tout est lu, chantier = annonce exigée, aucun nom de clé à l'écran, rien exécuté, module pur.

## Standardwerte
Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.**
