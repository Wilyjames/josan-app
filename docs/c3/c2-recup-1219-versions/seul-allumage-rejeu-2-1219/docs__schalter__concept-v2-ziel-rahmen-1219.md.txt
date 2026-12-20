# concept:v2_ziel_rahmen_1219

**Profil** : Geschäftsführung (drole `chefin`) und Administrator (`master`) sehen die Beträge; Disposition und alle anderen Büro-Profile sehen dieselben Varianten ohne Beträge. Kein Mitarbeiter-Profil.

**Clé** : `read_from["concept:v2_ziel_rahmen_1219"]` = "an" (AUS par défaut), client seulement. **Empfehlung: an** (après la pose, par la COORDINATION 1).
**Rückweg** : clé absente ou ≠ "an" → l'app est identique à l'octet : la clé n'est lue par aucun fichier de src. `src/modules/v2/ziel/rahmen.js` est importé
seulement par Ziel suchen auf dem echten Plan (`inverse/reelSchalter.js`, `inverse/reelWelt.js`, sous la clé inverse_reel du n° 33 de l’ordre) (banc `src/modules/v2/ziel/__tests__/rahmen-audit08-1219.test.js`). Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** (lot C2-AUDIT-08, rapport `docs/plan-1217/audit/AUDIT-08.md`) — moteur seulement, à côté de `zielSuche` qui ne change pas :
- **8.1 · Empfänger** : `betraegeFuer` — wer laut Auftrag die Beträge sehen darf, sieht sie; alle anderen bekommen eine Kopie ohne jeden Betrag (« Betrag verborgen »).
- **8.2 ④ · Reserve-Vorgabe** : `reserveSollPruefen` — jede Variante wird gegen die von der Geschäftsführung festgelegte Reserve geprüft; die Reihenfolge 8.2 bleibt.
- **8.2 ⑥ · Belastung** : `aenderungsLast` — zu benachrichtigende Personen je Variante; Kilometer « nicht gemessen » (keine Entfernung im Zustand).
- **8.3 · Wirkung einer Anschaffung** : `erwerbWirkung` — zusätzliche Std. Dienst (gewinnRechnen) und die noch zu prüfenden Kosten; Betrag nur mit Quelle, sonst « nicht gemessen ».

**Valeurs par défaut posées (sources)** :
| Valeur | Défaut | Source |
|---|---|---|
| Beträge sichtbar für | chefin, master | concept 8.1 (« personnes autorisées à voir les montants ») ; même règle que `concept:v2_inverse_1219` |
| Reserve-Vorgabe | 1 (eine Rückfalllösung) | concept 8.1, Beispiel « conserver une solution de repli » |
| Kilometer | « nicht gemessen » | aucune distance dans l'état de référence (rien d'inventé) |
| Kosten einer Anschaffung | « nicht gemessen, noch zu prüfen » | aucune source de prix ; montant seulement avec `kosten.quelle` |

**Signale** : aucun signal créé (calcul à la demande, pas d'événement).
**Lohn/Projekte : manuell, auf Wunsch des Chefs** — ce lot ne touche ni la paie ni les projets ; aucun montant de paie, aucun nom, aucune ville.

## Sichtbar (Simulation C2-ALLUMAGE-REJEU, I133, 19.12.2026)

- **Bildschirm** : Zwilling-Steuerung › Vergleich › „Ziel suchen auf dem echten Plan“ — **über `concept:v2_inverse_reel_1219`**, nicht über diese Clé.
  Die Funktionen dieser Fiche (`betraegeFuer`, Reserve, Belastung) wirken dort, sobald `concept:v2_inverse_reel_1219` an ist; diese Clé allein ändert
  nichts (Simulation: Vergleich unverändert, an = AUS = Oktett, alle 7 Profile).
- **Beträge** : nur Geschäftsführung (`chefin`) und Administrator (`master`); die Simulation prüft, dass kein anderes Profil einen Betrag in € neu sieht.
- Korrektur des Bancs (Importeure) : `reprise/c2-seul-rahmen-audit08-1219` (même commit que la fiche).
