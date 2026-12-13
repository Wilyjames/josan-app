# fix:glocke_prioritaet_zusage_au_1213 — « Zusage aufgehoben » et 1er rappel AU comptent (Z1, lot N3, 13.12.2026)

**Constat (audit app-BUSINESS-1213, MOYEN)** :
- le MA recevait « Deine Zusage ist aufgehoben — du musst diese Schicht nicht antreten » en priorité `normal`, rangée « info », non comptée : il risquait de se présenter quand même ;
- le premier rappel AU (J+3) au MA partait en `normal` ; l'étage `wichtig` n'arrivait qu'à J+7.

- **AN** : les deux cloches partent en `wichtig` (comptées au badge tant que non lues). Le rappel AU suit la même règle au serveur (`_au_fehlt_soll`, migration `20261213200300`). Aucun texte, id, destinataire ni délai ne bouge.
- **AUS** : `normal` comme hier (la table `AU_MAHN_STUFEN` n'est pas modifiée).
- **Paie** : aucun calcul touché (lecture des dates seulement).
- **Retour** : `read_from["fix:glocke_prioritaet_zusage_au_1213"]` ≠ « an » ; inverse `supabase/rollback/20261213200300_n3_au_prioritaet_inverse.sql`.

Fichiers : `src/modules/bestaetigung/absenz.js#abwesenheitMaNotif`, `src/modules/abwesenheit/logic.js#krankOhneAU`.
Bancs : `src/__tests__/n3-circuits-1213/b-abwesenheit-vertretung.test.js`, `src/__tests__/n3-circuits-1213/b-abwesenheit-vertretung-pglite.test.js`.
