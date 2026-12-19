# concept:v2_szenario_1216

**Profil** : kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen).

**Clé** : `read_from["concept:v2_szenario_1216"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → les 21 entrées de `src/modules/v2/szenario/index.js` rendent `null` ; aucun écran
n'importe ce module, l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** : ouvre le banc scénario V2 (lot R-B, vague 2) — concept §7.7 (nouveau chantier, dates,
comparaison A/B sur le moteur personnel ET les ressources de R-C, même calendrier), §7.9 (justificatif de faisabilité
pour la Disposition, en données, avec empreinte qui le périme), §9.1–9.6 (crise : compréhension, trois plans, épreuve
de résistance, chronologie, données de l'écran 16 h 40), §11.1–11.3 (responsabilité par PROFIL, jumeau du bureau,
passation et retour). Tout est calculé sur copie : rien n'est écrit, envoyé, réservé ni confirmé.

**Aucune UI** tant que la Chefin n'a pas validé la maquette. Rapport : `docs/v2-1216/rapports/R-B.md` (vague 2).

## Voreinstellung (§2bis, compte 2, C2-EINSTELLEN-A, 19.12.2026)
**Empfehlung: an** — tous les réglages de ce moteur ont une valeur par défaut réelle ; fichier voisin `src/modules/v2/szenario/voreinstellung.js`
(enveloppe `planeVergleichenEingestellt`). Une valeur donnée par l'appelant garde l'ancien résultat exact ; clé AUS → aucun fichier de l'app
n'importe ce fichier (banc `szenario/__tests__/voreinstellung-1219.test.js`, concept 9.3).

| Réglage | Valeur | Source |
|---|---|---|
| Référence des plans (`planeVergleichen`) | P0 | `szenario/krise.js:123` (stresstest) ; concept 9.3 « P0 · Maintenir A et B » |
| Première échéance à risque du justificatif | début de la vacation | `szenario/nachweis.js:64` (déjà réglé) ; concept 7.9 |
| Week-end dans `termineAusFenster` | non | `szenario/neueBaustelle.js:23` (déjà réglé) |

Signal : aucun nouveau (le « Nachweis neu prüfen » est le lot C2-SIGNALE). Lohn/Projekte : manuell, auf Wunsch des Chefs.
