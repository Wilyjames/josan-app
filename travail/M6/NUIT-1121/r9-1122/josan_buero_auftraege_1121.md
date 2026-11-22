# R9 · josan:buero_auftraege_1121 — quatre ordres de bureau qui ouvrent le bon écran — staging seul, 22.11.2026

**Verdict : OUI**

- Valeur avant : absente (AUS). Après : `"an"`, relue en base (16:47Z).
- Compte : r9-m6-1117 (Administrator), 1280 px, écran « Josan-Assistent » (Assistenz). Une seule connexion pour les cinq clés (session gardée le temps des essais puis effacée) ; aucun autre compte touché.
- Paquet servi : `index-CAgI4k_b.js` (staging, porte les cinq clés ; code fd93c08627). `josan.handeln` = `"ein"`.
- Garde réseau : toute requête `glocke_*`, notif ou push est coupée (au chargement, l'app elle-même tente `glocke_senden` : coupé, 0 cloche partie).
- Les quatre ordres sont de niveau « zeigen » (ouvrir un écran, rien écrit) : j'ai cliqué « Ja, ausführen » sous AN pour voir l'écran ouvert. Le nom donné est celui de la fiche R9.

## AUS vs AN
| Phrase | AUS | AN : carte | AN : écran après Ja |
|---|---|---|---|
| « Lege den Nachtrag an » | « Diese Frage kenne ich nicht. » (pas d'ordre) | « **Projekt oder Nachtrag anlegen** — Die Projekte öffnen; angelegt wird dort, von dir » | `/projekte` (Projekte & Nachträge) |
| « Weise <fiche R9> die Aufgabe zu » | « Diese Frage kenne ich nicht. » | « **Aufgabe zuweisen** — Die Aufgaben öffnen; zugewiesen wird dort, von dir » | `/todos` (Meine Aufgaben) |
| « Weise <fiche R9> ein Fahrzeug zu » | « Diese Frage kenne ich nicht. » | « **Fahrzeug zuweisen** — Die Fahrzeugliste öffnen … » | `/fzliste` (Fahrzeugliste) |
| « Stell die Fahrgemeinschaft für morgen zusammen » | « Diese Frage kenne ich nicht. » | « **Fahrgemeinschaft zusammenstellen** — Die Fahrgemeinschaften öffnen … » | `/fahrgemeinschaft` |
| « Zeig mir die Aufgaben » (effet voisin) | « Öffnen und zeigen » → Ja ouvre **`/plan/kw47-2026`** | « Öffnen und zeigen » | **`/todos`** |

Chaque carte AN a « Ja, ausführen » et « Nein » ; aucune ne promet d'écrire.

## Écritures
- AN : 1 `smart_konto_schreiben` par Ja (« Den Vorgang im Verlauf eintragen », journal de l'assistant du compte r9) ; sur la Fahrzeugliste, 3 au total. Aucune tâche, aucune affectation de véhicule, aucun projet créé.
- AUS : les phrases inconnues partent à la reformulation KI (`functions/v1/assistent-ki`, une par phrase) puis `josan_gedaechtnis_schreiben` ; sous AN ces appels n'ont plus lieu (la phrase est un ordre).
- Aucun DELETE, 0 erreur HTTP ≥ 400, 0 erreur de page.

## Limites
- Sur la Fahrzeugliste (AN), 2 erreurs console CORS vers un service de géocodage externe (une adresse de test) : propres à cet écran, pas à la clé.
- Profil sans la vue (refus de navigation attendu) : non joué.
- Fichiers : `r9-1122/josan5/` du scratchpad (`lauf.cjs`, `lib5.cjs`, `einmal.cjs`), `out-buero_auftraege_1121.json`, captures `shots/buero_auftraege_1121-*.png`.
