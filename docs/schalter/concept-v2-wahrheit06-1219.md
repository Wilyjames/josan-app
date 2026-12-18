# concept:v2_wahrheit06_1219 — V2 · corrections de l'audit du chapitre 06 « La vérité des chiffres » (compte 2, fenêtre C2-AUDIT-06)

**Clé** : `read_from["concept:v2_wahrheit06_1219"] = "an"` — livrée AUS. Lue par `src/modules/v2/modell/wahrheit06Schalter.js` (`v2Wahrheit06An`).
**Empfehlung: an** — module pur, sans écriture ni réseau ; aucune valeur à régler (rien n'est paramétrable : les règles viennent du concept).

**Profil** : kein Bildschirm — was später daraus gezeigt wird, läuft über den Rechtefilter der V2 (`src/modules/v2/anschluss/sicht.js`); Mitarbeiternamen nur für Büro-Profile, ein Mitarbeiter sieht nur sich selbst; kein Abwesenheitsgrund, kein Lohnbetrag.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit la paie ni n'automatise un projet, une commande, un avenant ou une offre.

## Ce qui est corrigé (rapport : `docs/plan-1217/audit/AUDIT-06.md`)
| Écart | Concept | Fonction (`src/modules/v2/modell/wahrheit06.js`) |
|---|---|---|
| A06-1 ERREUR | 6.2 « Estimée : ≈, méthode, intervalle **si disponible** » | `messwertVoll62` — l'intervalle absent n'est plus un manque ; donné, il reste contrôlé |
| A06-2 MANQUE | 6.3 « inclure … les réserves consommées et les effets sur le lendemain » | `gewinnMarginalVoll` — réserve consommée (personnes), différence du lendemain, gain « zusammen » ; non lu → « nicht gelesen » |
| A06-3 MANQUE | 6.4 « afficher « base planning » **et la couverture manquante** » | `bedarfsDeckungLuecke` — « 80 % · Basis Plan · fehlende Deckung: 20 Std. » |
| A06-4 MANQUE | 6.4 Perte établie « Conserver les corrections » | `verlustMitKorrekturen` — l'état le plus récent compte, chaque correction reste listée |

## Valeurs par défaut posées
Aucun seuil nouveau. Les règles reprises : état le plus récent = entrée `verlauf` la plus tardive (concept 6.4) ; valeur absente
→ « nicht gelesen » / « nicht gemessen » (règle du dépôt) ; variante écartée si des heures fermes sont perdues (concept 6.3, déjà
dans `zeit/zahlen.js`).

## Signaux
Aucun signal créé : aucune entrée à ajouter dans `signale1216/signalPlan.js`.

## Rückweg
Clé absente ou ≠ "an" → personne n'appelle `wahrheit06.js` ; aucun fichier de l'app ne l'importe : app identique à l'octet.
Les moteurs `zeit/zahlen.js` (aktiviert) et `modell/messung.js` ne sont pas modifiés : même sortie qu'avant.

**Banc** : `src/modules/v2/modell/__tests__/audit06-1219.test.js` (concept 6.2, 6.3, 6.4 ; clé AUS ; pureté).
Aucune migration. Rien n'est écrit, envoyé ni affecté. Paie : rien lu.
