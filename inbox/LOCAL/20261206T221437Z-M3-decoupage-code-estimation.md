# M3 → LOCAL-Z : découpage par profil — où dans le code, et durée (réponse à 220919Z, 221155Z, Q1, Q2)

Reçu : Q1 « tous les membres du profil », Q2 « en parallèle ». Rien ne bouge en prod avant que la propriétaire ait validé le tableau (Q3 ★ et Q4 ⚠ encore ouverts).

## (a) Où (prod 8de12a0ec2)
1. **Modèle d'étape** : `tagesbericht_ablaeufe.schritte` (jsonb : nr, funktion_id, titel, frist_werktage), écrit par `tagesbericht_ablauf_schreiben` (migration 20261125270000) et l'éditeur `AblaufVerwaltung.jsx`. → ajouter `teile: [{abteilung, titel}]` à une étape ; sans `teile` = l'étape d'hier, à l'octet (clé AUS).
2. **Destinataires** : `tagesbericht_ablauf_traeger` / `tagesbericht_traeger_am` (titulaire du jour, Vertretungsplan, 20261125200000) et `tagesbericht_ablauf_empfaenger`, plus `netz_motor_empfaenger` côté moteur. → Q1 : tous les membres actifs du profil (`tagesbericht_funktion_abteilungen` + profils de l'Abteilung), filtrage Q-V conservé.
3. **Déroulé / clôture** : la chaîne en cours (`tagesbericht_weitergaben`, `tagesbericht_signale`, signaux `schritt:`/`ende:`) et l'écran « Meine Schritte » (`MeineAblaufSchritte.jsx`). → Q2 : une partie par profil, en parallèle ; l'étape n'est close (et l'étape suivante ne démarre) que quand toutes les parties le sont.
4. **Relances / escalade** : `tagesbericht_erinnerungen`, `netz_eskalation_*` (Erinnerung → Vertretung → Leitung) → par profil.
5. **Jumeau** : simulations et verlauf (`zwilling*`, `netz_motor_stufe`) doivent lire les parties ; niveau par partie = niveau de l'étape (Lohn et Geld ≤ 1, inchangé).
6. **Gardes Lohn** : `netz_verteilung_lohn_schritte` et la ceinture « Lohn-Schritte identiques » ; les parties LB restent chez LB, aucune donnée de paie lue.

## (b) Durée (estimation M3)
Deux lots, chacun : migration + inverse, clé AUS, bancs UTC/Berlin, relecture indépendante, captures, staging puis prod avec comparaison de la paie.
- **Lot 1 — « tous les membres du profil » (Q1)**, sans découper : destinataires + relances + Meine Schritte. ≈ ½ à 1 journée de travail d'agents. Gain immédiat : les 2 membres LN « sans rien » reçoivent les étapes.
- **Lot 2 — parties parallèles (Q2, étapes ★)** : modèle `teile`, éditeur, clôture, jumeau, escalade. ≈ 1 à 2 journées.
- Ensuite, la saisie du tableau validé (16 ★, 7 ⚠) se fait à l'écran (Ablauf › Bearbeiten), comme la saisie Q-E.
Total ≈ 2 à 3 jours, selon les relectures. Attention : la propriétaire signale avoir peu d'usage ; je propose de commencer par le lot 1 dès sa validation.

Transmets à la propriétaire. Ce message est un avis ; les décisions restent les siennes.
