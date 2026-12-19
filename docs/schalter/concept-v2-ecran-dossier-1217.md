# concept:v2_ecran_dossier_1217 — V2 · Dossier « Zwei Baustellen, ein Mitarbeiter » (concept 17.2 ; plan 1217, fenêtre V2)

**Clé** : `read_from["concept:v2_ecran_dossier_1217"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/schalter.js` (`v2DossierAn`). S'ouvre depuis la Lage (`concept:v2_ecran_lage_1217`) et
le Wochenplan (`concept:v2_ecran_wochenplan_1217`) : il faut la clé de l'hôte ET celle-ci.

**Profil** : wie seine Hosts: Lage (Geschäftsführung, Administrator) und Wochenplan (Profile mit der Ansicht „plan“) — nur auf der Kopie, schreibt nichts.

**Rückweg** : clé absente ou ≠ "an" → aucun bouton « Dossier », `V2Dossier` rend `null`. Rien n'est écrit, rien à défaire.

## Ce que fait la clé (concept 17.2 points 1 à 7 ; maquette `#dossier`)
Sur COPIE (bandeau « Kopie · nichts wird gespeichert, niemand wird benachrichtigt · alle Daten erfunden ») :
1. Bedarf : A (Team R + SI) et B (Team R + SA), même nuit, engagements fermes protégés.
2. Kandidaten : Mitarbeiter X (SI et SA). 3. « einzeln : machbar mit X » contre « zusammen : niemand frei ».
4. Ergebnis : le poste manquant, l'équipe empêchée (16 Std.) ; « Verstärkung auf der Kopie hinzufügen » (Y, fictif, SI
   seul) → Y sur A, X sur B, tableau ohne / mit Y ; coût de la Verstärkung « nicht gemessen » (aucun prix dans l'app).
   Jamais « bereit » : Fahrzeuge et Betten « nicht gelesen » (« nur Personal geprüft »).
5. Gegenproben : Baustellen tauschen (même résultat), Sonntagabend, eine Pflichtquelle fehlt (« Daten fehlen »).
Calcul : `src/modules/v2/ansicht/tranche172.js` → moteur `v2/personal` (`koennenTeilen`, `mitVerstaerkung`), en prod.
L'état (Y, contre-épreuve) ne vit que dans le composant : aucun message, aucune affectation réelle, aucune écriture.

Paie : rien lu, rien écrit.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Liste ALLUMER Nr. 6 (0 Befund); Tranche 17.2 mit Lage und Wochenplan.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
