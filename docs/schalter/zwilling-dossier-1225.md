# `zwilling:dossier_1225` — un dossier, du problème à la preuve

**État livré : AUS** (ordre du Chef du 25.12.2026, 01:48 et 01:56 ; concept : `docs/plan-1217/compte4/reprise-1224/DOSSIER-SMART-1225.md`). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : tout reste comme avant, dans la ville comme dans l'app.
- **AN, dans la ville** (`host/buehne.js` envoie `ZUSATZ.dossier1225` avec chaque lecture, la dernière gardée comprise ; `seite/ruhe-grund.js`, `DOS.an`) :
  - la bande des neuf moteurs garde sa place et sa hauteur, en trois groupes repliables : Verstehen, Entscheiden, Kontrollieren (`seite/motoren-vorn.js`) ;
  - chaque moteur dit d'abord ce qu'il pense du cas ouvert ; sans réponse, il ne dit rien ;
  - « Jetzt | Danach » : la même carte, une touche, les lieux qui changent s'allument (`seite/dossier-stadt.js`) ; jaune tant qu'une Zusage manque, vert seulement quand rien ne manque ;
  - rien ne bouge sans événement ; mouvement réduit = état final.
- **AN, « Ein Ziel, drei Pläne »** (`src/modules/zielPlan1224/dossierZiel.js`) : les Schichten cochées du dossier sont le but ; lieu, heure et places ouvertes se relisent dans le Wochenplan ; la variante choisie et la preuve (« eingetragen », « gesendet », jamais « geprüft ») retournent dans le dossier ; une Probe n'écrit rien. Un seul « Ja » règle Wochenplan, Material, Unterkunft, Fahrten et le message au Team ; un seul « Rückgängig ».
- D'autres fenêtres lisent la même clé pour leur part (voir le concept).

**Retour** : `aus`. **Bancs** : `src/modules/planspielFassung/direkt/__tests__/dossier-schalter-1225.test.js`, `src/modules/planspielFassung/host/__tests__/host.test.js`.
