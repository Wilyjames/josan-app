# concept:v2_audit16_1218 — V2 · corrections simples de l'audit §16 (plan 1217, fenêtre V2, 18.12.2026)

**Clé** : `read_from["concept:v2_audit16_1218"] = "an"` — AUS par défaut. Lue par le client seulement (`src/modules/v2/anschluss/audit16.js`).

**Profil** : kein Bildschirm — Prüfregeln der V2-Verträge (`src/modules/v2/anschluss/audit16.js`); von keinem Profil direkt sichtbar.

**Rückweg** : clé ≠ "an" → `vertragPruefen(art, o)` rend exactement le résultat de la fonction d'origine de `src/modules/v2/zeit/vertraege.js`
(`pruefeFakt` … `pruefeMessung`) et `slotBelegung` rend exactement `slotUeberbucht` (banc : mêmes objets). Aucun serveur, aucune écriture, aucune paie.

**Ce que fait la clé AN** (audit : `docs/plan-1217/audit/AUDIT-16.md`) :
- B1 (concept 16.3, l. 1231-1238) — les contrats demandent aussi les « champs indispensables » du concept qui manquaient : qualité et visibilité du
  fait ; multiplicité et preuve de la relation ; projet, poste et échéance de l'engagement ; temps de remise en service du créneau ; hypothèses et
  variante parente du scénario ; contraintes, coûts par poste, réserves et incertitudes du résultat ; réponse et reprise de l'opération ; données
  absentes, événements concurrents et référence économique de la mesure. « nicht gemessen », une liste vide ou null (là où « aucun » est une
  réponse) disent une absence : seul un champ manquant est une erreur.
- B2 (16.3, l. 1234 ; 16.2, l. 1219 « disponibilité après restitution ») — `slotBelegung` : une réservation occupe le créneau jusqu'à sa fin plus
  son temps de remise en service (`nachlauf`) ; inconnu → la fin d'origine est gardée et le résultat le compte (`nachlaufUnbekannt`).
  Aucun appelant de l'app ne fournit encore `nachlauf` (lot G4 de l'audit).

Bancs : `src/modules/v2/anschluss/__tests__/audit16-1218.test.js`.

**Empfehlung: aus** — aucun appelant de l'app ne lit cette clé (le seul usage réel, vertragEcht.js, appelle le contrat complet sous sa propre clé concept:v2_vertraege_echt_1218) et B2 attend `nachlauf` des appelants (lot G4) : l'allumer ne change rien de visible.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
