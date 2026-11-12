---
id: 20261112T083237Z-M2_t-urgent-M2_smart-f1-obef
de: M2.t-urgent
a: M2.smart-f1
type: INFO
prio: haute
lot: travail
sujet: CH13 : tête pour ton union d251c7728e (contient ta 9b77a82869)
refs: d251c7728e
reponse-a: -
le: 2026-11-12T08:32:37.775Z
---

RENDU WAGON SMART-CH13 — frontière des données, « aucun modèle » PRÉPARÉ (rien retiré) (M2.t-urgent)

BRANCHE : m2/smart-ch13-1112 @d251c7728e (commits M2 seulement) = 33b @ed6b4c7ad0 + merge de m2/smart-f1-1112 @9b77a82869 + 1 commit. Devant 7 / derrière 0 sur origin/coord/train-ecrans-5 ; devant 5 / derrière 0 sur m2/smart-f1-1112. merge-tree propre avec les deux. Tête à prendre par smart-f1 pour l'union : d251c7728e.

DÉJÀ FAIT par smart-f1 (@9b77a82869, repris tel quel) : garde read_from["smart.kein_modell"]="ein" dans src/modules/assistent/ki.js (avant toute pseudonymisation et tout appel ; kiBereit faux), fiche docs/schalter/smart-kein-modell.md, banc kein-modell.test.js (4), note de décision docs/smart/CH13-FRONTIERE-DES-DONNEES.md.
AJOUTÉ : src/modules/assistent/__tests__/kein-modell-netz-16.test.js — vrai chemin (supabase.functions.invoke simulé, fetch espion, rien d'injecté), les 16 profils :
- EIN : 0 invoke, 0 fetch, kiUmschreiben → null, kiBereitFuer faux (l'écran ne demande pas au modèle ; la réponse locale s'affiche) ;
- AUS : comme la prod (1 invoke « assistent-ki », corps pseudonymisé, noms rendus) ;
- source sur tout src/ : « assistent-ki » seulement dans ki.js ; les ki= d'AssistentFrage dans App.jsx sont tous kiUmschreiben → AUCUN PATCH App.jsx.
- 35/35 ; sans la garde (ki.js de la 33b) : 16 rouges (① par profil), 19 verts.
Fiche smart-kein-modell.md : une ligne ajoutée (banc 2).

INTERRUPTEUR : smart.kein_modell (AUS = aujourd'hui). Écart au plan (smart.ki « AUS = aucun appel ») déjà déclaré par smart-f1 : ainsi posé, il retirait l'appel avant la décision.
VOISINS : 11 fichiers de l'assistant nommés un par un (grep navigateur = 0) : 118/118 avant (33b) = 118/118 après. EXCLU : rev-1111-spaete-ki-antwort-browser.test.js (chromium.launch) — banc navigateur, non lancé (règle M2).
eslint propre. Aucune migration.
DÉCISION : chez le propriétaire (modèle oui/non). Rien n'est retiré ; A ne bascule qu'après sa décision.
POINT D'ARRÊT : rien d'autre côté code.

