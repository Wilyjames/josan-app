# C2-KONZEPT-RECHTE : EN PAUSE (22.12.2026, ordre du Chef)

Branche `c2/konzept-rechte-audit-1222`, base h94 50f7da4be46. Aucune migration. Pas PRÊT.

**Fait** : AU-6.2/6.22, AU-8.3, AU-8.9 ; import de la paie coupé dans `host/engagement1221.js` (rechte-matrix-1215 vert) ;
compte restreint : `host/plan1222/rechte/ortMaske1222.js` (bancs verts, pas encore revu sur la ville montée).

**Reste**
1. Rejouer sur la version construite : `scripts/planspiel-rechte-1222/matrix.mjs --beschraenkt --rollen einsatzleiter,lnb`, puis la matrice
   entière à 1440 et à 390, `nachweis.mjs`, `team.mjs` (arrêtés à la pause, aucun résultat sur ce code).
2. Bancs voisins à Berlin (arrêtés avant la fin) et bancs navigateur ; UTC à refaire sur le dernier commit.
3. AU-8.8 : dire d'où viennent les écritures vues dans la ville (`zwilling_auftrag_anlegen`, `zwilling_vorwarnung_melden`,
   `netz_zwilling_verlauf`, `verlauf_anhaengen`, `client_fehler_zaehlen`) ; `v2_erinnerungen_zurueckgezogen` n'est dans aucune migration.
4. Question pour le Chef (montants des factures par Bilanz, Monat, Quartal) : relevé commencé, rien de changé.
5. Feuilles de preuve, lot_fini, ligne PRÊT.

**Sans lien avec le Planspiel** : `src/lib/neuladung.js`, clé `fix:neuladen_nur_fehlende_datei_1222` (AUS), sa fiche et son banc : l'app ne se
recharge plus quand une simple lecture est refusée. À extraire sur une branche à part si elle doit partir seule.
