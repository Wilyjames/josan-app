# `zwilling:dossier_1225` — un dossier, du problème à la preuve

**État livré : AUS** (ordre du Chef du 25.12.2026, 01:48 et 01:56 ; concept : `docs/plan-1217/compte4/reprise-1224/DOSSIER-SMART-1225.md`). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : tout reste comme avant, dans la ville comme dans l'app.
- **AN, dans la ville** (`host/buehne.js` envoie `ZUSATZ.dossier1225` avec chaque lecture, la dernière gardée comprise ; `seite/ruhe-grund.js`, `DOS.an`) :
  - la bande des neuf moteurs garde sa place et sa hauteur, en trois groupes repliables : Verstehen, Entscheiden, Kontrollieren (`seite/motoren-vorn.js`) ;
  - chaque moteur dit d'abord ce qu'il pense du cas ouvert ; sans réponse, il ne dit rien ;
  - « Jetzt | Danach » : la même carte, une touche, les lieux qui changent s'allument (`seite/dossier-stadt.js`) ; jaune tant qu'une Zusage manque, vert seulement quand rien ne manque ;
  - rien ne bouge sans événement ; mouvement réduit = état final.

**Retour** : `aus`. **Bancs** : `src/modules/planspielFassung/direkt/__tests__/dossier-schalter-1225.test.js`, `src/modules/planspielFassung/host/__tests__/host.test.js`.

**AN, « Ein Ziel, drei Pläne »** (`src/modules/zielPlan1224/nachJa.js`) : « Was passiert nach dem Ja? » en cinq lignes (Wochenplan, Material, Unterkunft, Fahrten, Team informieren) ; « Einsetzen und alles mitregeln » fait les cinq en un appui, message au Team compris ; un seul « Rückgängig ». Plan changé entre-temps : rien n'est écrit, la semaine se relit et les trois plans se refont. Essai : `src/modules/zielPlan1224/__tests__/nach-ja-1225.test.js`.

**Ne change pas** : les droits, le calcul, les portes d'écriture, l'envoi (celui de « Plan senden »).

## Côté ville (LOTS-VILLE)
- AN : `zielLegen({ dossier })` ouvre dans la ville le panneau du dossier : lieu, jour, mode ; Ausgangslage · Prüfen · Ergebnis ; les choses cochées ou non ; Machbarkeit ; le bouton qui règle et ses voisins ; Wily. Naviguer ailleurs ne le perd pas : « Dein Fall wartet hier · Fall wiederfinden ».
- Le but ne s'éteint plus en silence après 90 s : après dix minutes la ville ouvre la vue entière et propose de le retrouver.
- Retour : le dossier va dans la mémoire partagée (`src/lib/zwilling/dossierSpeicher1225.js`), puis événement `josan-dossier-zurueck` (detail = le dossier avec les choix faits dans la ville) ; `preventDefault()` par l'écran qui le reprend, sinon l'app va à `zurueck.view`.
- AUS : `zielLegen({ dossier })` rend false, rien ne part vers la ville.

Code : `src/modules/planspielFassung/josan/dossierPost.js`, page `seite/dossier.js`. Rien n'est écrit en base par le panneau ; les boutons sont ceux de `src/lib/zwilling/loesen`.
