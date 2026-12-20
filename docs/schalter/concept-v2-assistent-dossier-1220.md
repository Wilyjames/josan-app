# concept:v2_assistent_dossier_1220 — V2 · Assistent : « Was ist nach meiner Entscheidung passiert? » aus dem Dossier (concept 15.3, l. 1168)

**Clé** : `read_from["concept:v2_assistent_dossier_1220"] = "an"` — AUS par défaut (absente), client seulement. Il faut AUSSI `concept:v2_assistent_1218` (le domaine V2 de Josan, déjà an en prod)
et `josan:wissen_voll_1213` (la porte des domaines). Lue par `src/modules/v2/gedaechtnis/nachDossier1220.js` (`nachDossierAn`).

**Profil** : Büro mit der Ansicht „plan“ und dem Recht `ansicht.entscheidungen` (Geschäftsführung, Disposition). Ein Mitarbeiter hat die Ansicht nicht: « gehört nicht zu deinem Bereich », nichts wird gelesen.

**Retour (Rückweg)** : clé absente, illisible ou ≠ "an" → `nachDossierDomaenen()` rend `[]` et `dossierQuelleDazu` rend la liste reçue (même objet) : les domaines de Josan, leur routage et les sources lues à l'ouverture sont ceux d'hier.
Le banc CALCULE la référence à l'exécution (`anschluss/assistent.js` de la base a119ce6601, tête du lot 2,; mêmes domaines, même routage pour 7 questions). Aucune migration, aucune écriture.

**Pourquoi** : le concept 15.3 attend qu'après une décision, Josan réponde à « Que s'est-il passé après ma décision ? » : exécution, résultat, incertitude, suites.
`nachEntscheidungAntworten` (`gedaechtnis/assistent.js`) n'avait aucun appelant et la phrase tombait sur la réponse de la semaine.

## Ce que fait la clé
- Un domaine de plus pour Josan (`nachDossier1220.js`, au contrat de `wissen/vertrag.js`), reconnu seulement par « nach/seit meiner/der Entscheidung » ; les autres questions vont où elles allaient.
- Une source de plus à l'ouverture de l'Assistent (`nachDossierQuelle1220.js` → `welt.wissen.v2_dossiers`) : lecture seule des dossiers stockés (R6) et, si `v2audit:g3_messung_1218` est an, des mesures des dossiers décidés. Seul le bureau avec le droit lit ; sinon rien n'est appelé.
- La réponse, sur le **dernier dossier décidé** : « Entscheidung » (objet, option, date TT.MM.JJJJ) · « Ausführung » (état de l'ordre, date) · « Ergebnis » (la dernière mesure G3 ; « nicht gemessen » si lue et absente ; « nicht gelesen » sans G3) · « Unsicherheit » (source de diagnose non lue, ordre en échec ou en attente, effet hors dossier « nicht gelesen ») · « Suite — … » (la ligne du lot `concept:v2_dossier_folge_1220`). Le cadre 15.3 (date, périmètre, source, calcul, données manquantes, action) suit la clé existante `concept:v2_audit_14_15_1219`.
- Josan n'exécute rien (`ausgefuehrt: false`) ; un montant écrit dans le texte libre d'un dossier est remplacé par « Betrag nicht freigegeben ».

## Empfehlung
**an** — lecture seule, droits du bureau, rien d'inventé.

## À allumer avec
`concept:v2_assistent_1218` (an) + `josan:wissen_voll_1213` + `concept:v2_dossier_1218` (an). Pour le résultat : `v2audit:g3_messung_1218` (an) ; pour la ligne « Suite » rien de plus.

## Ce que la clé ne fait PAS
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom, aucun motif d'absence, aucun id technique, aucune ville.
- Elle ne choisit pas un autre dossier que le dernier décidé (« ma décision » = la dernière) et ne lit que les 200 derniers dossiers que le serveur rend. Incidents résiduels et leçon : « nicht gelesen » (non stockés ; les stocker demande une migration, non écrite).
- `AssistentFrage.jsx` (épinglé) : 0 ligne. `nachEntscheidungAntworten` reste tel quel (il attend la forme du dossier pur, pas la forme stockée).

## Fichiers
`src/modules/v2/gedaechtnis/nachDossier1220.js` (neu, pur) · `nachDossierQuelle1220.js` (neu, la source) · `src/modules/v2/anschluss/assistent.js` (1 import + 1 expression dans `v2DomaeneDazu`) · `src/modules/assistent/wissen/useWissenQuellen.js` (1 import + 1 appel) · `src/modules/v2/pilot/plan.js` (1 ligne).
`gedaechtnis/assistent.js`, `dossier/speicher.js` : 0 ligne.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/gedaechtnis/__tests__/assistent-dossier-1220.test.js` (13) : pur, AUS = domaines et routage de la base (référence calculée), AN = la question va au nouveau domaine, la source (bureau seulement, lecture seule).
Voisins relancés : `domaenen-alle-1219`, `einstellen-1218`, `lot5-signale-assistent-1218`, `lot6-konvergenz-1218`, `register-profil`, `gruppe-zwilling-1213`, `j2-kette-formulierung`.

## Standardwerte
Heures en Europe/Berlin, TT.MM.JJJJ ; aucune valeur figée.
