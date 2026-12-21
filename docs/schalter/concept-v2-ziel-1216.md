# concept:v2_ziel_1216

**Profil** : kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen).

**Clé** : `read_from["concept:v2_ziel_1216"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/ziel/` ; aucun écran n'importe ce module, l'app est identique
à l'octet. Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** : ouvre la recherche par objectif V2 (lot T-B, concept V2 ch. 08, 16.4) : mandat, variantes
(référence, sparsam, robuste), coûts marginaux (« nicht gemessen » sans source), épreuve, date, gain combiné ; juge du
personnel de R-B branché ; plan réel lu sans woche.js ; faux verdicts relus (`pruefen`) ; niveau stratégique 8.5.
Tout est calculé sur copie : rien n'est écrit, envoyé ni réservé.

**Aucune UI**. Rapport : `docs/v2-1216/rapports/T-B.md`.

## Voreinstellung (§2bis, compte 2, C2-EINSTELLEN-A, 19.12.2026)
**Empfehlung: an** — le mandat du jumeau inversé a ses valeurs par défaut ; fichier voisin `src/modules/v2/ziel/voreinstellung.js`
(`mandatVoreinstellen`, `mandatLesenEingestellt`, `zielSucheEingestellt`, `standardStoerungen`). Une valeur donnée par l'appelant reste ;
donner la valeur par défaut à la main = l'ancien résultat exact ; clé AUS → aucun fichier de l'app n'importe ce fichier
(banc `ziel/__tests__/voreinstellung-1219.test.js`, concept 8.1 · 8.5 · 9.4).

| Réglage | Valeur | Source |
|---|---|---|
| Entscheider | Geschäftsführung | `ziel/lesen/realZustand.js:86` ; concept 8.5 |
| Bestätiger (Abhängigkeiten) | Disposition | concept 7.9 (justificatif remis à la Disposition) |
| Beträge sehen | Geschäftsführung | = Entscheider ; concept 8.1, 8.5 |
| Robustheit (Störungen) | jede externe Verstärkung sagt einzeln ab (`absage:<id>`) ; keine Verstärkung → keine Störung erfunden | concept 9.4 Zeilen 1 und 4 ; `ziel/mandat.js:56` |
| Kostengrenze | **manuell** (Freigabe der Geschäftsführung) | concept 8.1 « plafonds approuvés » — kein Betrag im Haus gemessen, nicht erfunden |

Déjà réglés dans le moteur (non refaits) : geschützt = feste Zusagen, Hebel = alle vorhandenen (`mandat.js`), Horizont 30 Tage (`strategie.js:46`),
Suchgrenze `LIMIT` (`suche.js:27`). Signal : aucun nouveau. Lohn/Projekte : manuell, auf Wunsch des Chefs.
