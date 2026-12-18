# concept:v2_audit_reste_1219 — V2 · écarts restés ouverts dans les audits du compte 2 (fenêtre C2-AUDIT-RESTE, lot I8)

**Profil** : Vergleich (Zeile „Neu berechnet“: Geschäftsführung, Disposition, Einsatzleitung — wer den Vergleich sieht); sonst kein Bildschirm, reiner Motor (`src/modules/v2/auditreste/reste.js`). Was gezeigt wird, läuft über den Rechtefilter der V2 (`src/modules/v2/anschluss/sicht.js`); Mitarbeiternamen nur für Büro-Profile, ein Mitarbeiter sieht nur sich selbst; kein Abwesenheitsgrund, kein Lohnbetrag.

**Clé** : `read_from["concept:v2_audit_reste_1219"] = "an"` — livrée AUS, client seulement. Lue par `src/modules/v2/auditreste/schalter.js` (`v2AuditResteAn`).
**Empfehlung: an** — après la pose, par la COORDINATION 1 : module pur, sans écriture ni réseau ; la seule chose visible est la ligne « Neu berechnet » du Vergleich.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit la paie ni n'automatise un projet, une commande, un avenant ou une offre.

## Ce qui est corrigé (rapport : `docs/plan-1217/audit/AUDIT-RESTE-C2.md`)
| Écart | Concept | Fonction |
|---|---|---|
| AUDIT-06 A06-5 | 6.5 rouge « avec une date et un responsable » | `fristStandDatiert` — « überfällig seit 14.12. 22:00 · zuständig: … » (Europe/Berlin) |
| AUDIT-06 A06-6 | 6.6 geste 2 « même périmètre » | `umfangAbgleich` — Baustellen, Stornostände, Planversion, letztes messbares Glied ; absent → « nicht gelesen » |
| AUDIT-02-03 2.3b | 2.3 « gemeinsame Besetzung noch offen » | `machbarkeitMitPaar` — dit seulement si le contrôle commun n'a pas tourné |
| AUDIT-07 7.6 n° 2 | 7.6 priorité contractuelle | `nachPrioritaet` — champ `prioritaet` lu s'il existe ; sinon « nicht gelesen », ordre d'entrée |
| AUDIT-07 7.3 n° 9 | 7.3 préférences | `praeferenzenStand` — sept préférences, toutes « nicht gelesen » aujourd'hui, rangées en dernier |
| AUDIT-04-05 5.3 | 5.3 un seul vocabulaire | `bindungEinheitlich` — pflicht · alternativ · fakultativ · provisorisch |
| AUDIT-02-03 2.4c | 2.4 objets recalculés / inchangés / sources non lues | `variantenBericht` + ligne « Neu berechnet » du Vergleich (`ansicht/berichtZeile.jsx`, hôte `ansicht/V2Vergleich.jsx`) |

Sous la clé du chapitre (déjà existante) `concept:v2_audit_04_05_1219` : la marque « Arbeitsstand » (5.5) est aussi posée sur
`ansicht/terrain/V2TerrainLeitung.jsx` et `V2TerrainMa.jsx` (copie → « kopie », données réelles → « real »).

## Valeurs par défaut posées (sources)
| Valeur | Défaut | Source |
|---|---|---|
| Date du rouge | échéance écrite « TT.MM. HH:MM », Europe/Berlin | concept 6.5 ; règle du dépôt (Berlin explicite) |
| Champs du « même périmètre » | Baustellen, Stornostände, Planversion, letztes messbares Glied | concept 6.6 geste 2 (liste du concept) |
| Priorité | entier ≥ 1, 1 = la plus haute ; puis engagements protégés ; puis ordre d'entrée | concept 7.6 ; `kern/vertrag.js` `geschuetzt` (lu) |
| Préférences | sept, toutes « nicht gelesen » (aucune source dans l'app) | concept 7.3 ; PROMPT §2 « rien d'inventé » |
| Vocabulaire | celui de `dossier/beziehung.js` BINDUNGEN | concept 5.3 (« un seul vocabulaire ») |

## Signaux
Aucun signal créé : aucune entrée à ajouter dans `signale1216/signalPlan.js`.

**Rückweg** : clé absente ou ≠ "an" → `mitBerichtZeile` rend les mêmes lignes (même référence) : Vergleich identique à l'octet ;
aucun autre fichier de `src` n'appelle `reste.js`. Clé `concept:v2_audit_04_05_1219` AUS → `ArbeitsstandMarke` rend null : écrans terrain
identiques. Les moteurs aktiviert `zeit/zahlen.js`, `zeit/lage.js`, `zeit/vertraege.js`, `dossier/beziehung.js` et le contrat
`kern/vertrag.js` ne sont pas modifiés (banc « même sortie »).

**Banc** : `src/modules/v2/auditreste/__tests__/audit-reste-1219.test.jsx` (concept 6.5, 6.6, 2.3, 7.6, 7.3, 5.3, 2.4, 5.5).
Aucune migration. Rien n'est écrit, envoyé ni affecté. Paie : rien lu.
