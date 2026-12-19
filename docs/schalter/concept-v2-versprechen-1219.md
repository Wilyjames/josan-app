# concept:v2_versprechen_1219

**Profil** : kein Bildschirm — reiner Motor (`src/modules/v2/versprechen/versprechen.js`); was später daraus gezeigt wird, läuft über den Rechtefilter der V2 (`src/modules/v2/anschluss/sicht.js`). Geschäftsführung und Disposition: die fünf Fragen und die vier Zustände; Mitarbeiter: nichts.

**Clé** : `read_from["concept:v2_versprechen_1219"]` = "an" (AUS par défaut), client seulement. Lue par `src/modules/v2/versprechen/schalter.js` (`v2VersprechenAn`). **Empfehlung: an** (après la pose, par la COORDINATION 1 : sans appelant, l'allumer ne change rien à l'écran ; elle autorise un futur appelant).
**Rückweg** : clé absente ou ≠ "an" → personne n'appelle le moteur ; aucun fichier de `src` ne l'importe (banc `src/modules/v2/versprechen/__tests__/versprechen-1219.test.js`, « AUS = l'app identique à l'octet »). Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** (lot C2-AUDIT-00-01, rapport `docs/plan-1217/audit/AUDIT-00-01.md`) :
- **concept 1.1 · cinq questions** (`fuenfFragen`) : les cinq questions du premier écran dans l'ordre du concept (sicherstellen, zusammen halten, scheitern lassen, Optionen, wirklich passiert), chacune avec la réponse d'un moteur V2 existant ou « nicht gelesen ».
- **concept 1.2 · tenir le service** (`dienstStand`, `dienstZaehlen`) : bereit · fragil · verhindert · zu prüfen, avec le chemin de résolution. Le kern n'a que trois états ; « fragil » (prêt mais point unique) et « zu prüfen » (confirmation ou source manquante) y sont confondus.
- **concept 1.3 · amélioré ou seulement déplacé** (`verbessertOderVerlagert`) : compare deux périodes de même longueur.
- **concept 1.4 · critère directeur** (`belegteEntlastung`) : les vacations qui passent à « bereit », leur heure (Europe/Berlin), les conditions encore ouvertes et les sources ; sinon « Prüfhinweis … erst prüfen ».

**Valeurs par défaut posées (sources)** :
| Valeur | Défaut | Source |
|---|---|---|
| Ordre des questions | 1 sicherstellen → 5 wirklich passiert | concept 1.1 (« dans cet ordre ») |
| Réponse absente | « nicht gelesen » | PROMPT-COMPTE-2 §2 « rien d'inventé » |
| « fragil » | `bereit` ET au moins un point unique (`resilienz/fragilitaet.js` einzelpunkte) | concept 1.2, 8.3 |
| « zu prüfen » | `zu_bestaetigen` du kern (dont source « nicht gelesen ») | concept 1.2 ; kern/verdikt.js règle 1 |
| Preuve « belegt » | ≥ 1 vacation passe à bereit, aucune perdue, toutes sources « gelesen », toutes ressources ajoutées `bestaetigt: true` | concept 1.4 |
| « nur verlagert » | baisse sur les objets traités > 0 et hausse ailleurs ≥ cette baisse | concept 1.3 |
| Comparabilité | même nombre de semaines, sinon « nicht vergleichbar » | concept 6.4 / limite 5 de la synthèse (semaines communes) |

**Signale** : aucun signal créé (moteur sans écran) ; rien à ajouter à `src/modules/signale1216/signalPlan.js`.
**Lohn/Projekte : manuell, auf Wunsch des Chefs** — la sortie est une lecture sur copie (`kopie: true`) ; rien n'est exécuté ; aucun montant de paie, aucun nom, aucun motif d'absence.
