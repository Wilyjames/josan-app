# BESOIN COMPTE 1 — audit final §12–§20, reste (compte 2, lot I120 C2-BESOINS-AUDIT-FINAL, 19.12.2026)

Source : `docs/plan-1217/compte2/audit/AUDIT-FINAL-RESTE.md` (I99, `reprise/c2-audit-final-reste-1219` @ eb48733dba), § « BESOIN COMPTE 1 ».
Les patchs touchent la zone `v2/anschluss/**` (compte 1). Ils ont été appliqués et **prouvés dans un arbre jetable** :
tête `reprise/pose-1218-n-essai` **436faa2846**, plus la branche `reprise/c2-seul-zyklus-traeger-1219` @ 668b3b989c (pour le patch 01 seulement).
Chaque patch est sous clé **AUS** ; AUS = sortie identique à l'octet, prouvée par des empreintes sha256 calculées sur la tête avant le patch.
Paie : jamais ouverte ; aucun montant, aucun motif, aucun nom. Aucune migration. Pas de `<select>`, pas de px, pas de lookbehind.

| # | Patch | Ligne d'audit | Clé | Banc (UTC / Berlin) | Rouge → vert |
|---|---|---|---|---|---|
| 01 | `01-signale-audit12-zyklus.patch` — `anschluss/signale.js` : `ereignisseRejeu` avant `dossiersBilden`, `signaleNachAudit12` à la place de `signaleBilden`, `abschluss` (= `abschlussStand`) dans le retour ; `markenAusSpuren(marken, dossiers, spuren, { karte, signale })` si l'appelant passe `spuren` et `concept:v2_signal_zyklus_1219` AN (les marques dérivées reviennent en `abgeleitet` : l'écriture reste au compte 1) | 12-02, 12-24, 12-X2, 12-31 | `concept:v2_audit_12_1219` (fiche existante) ; `concept:v2_signal_zyklus_1219` + `fix:v2_zyklus_traeger_1219` (fiches existantes) | `anschluss/__tests__/besoin-i120-signale-audit12-1219.test.js` 3/3 et 3/3 ; voisins `lot5-signale-assistent-1218` 17/17, `l1-1218` 8/8, `signal-zustaende-1218` 15/15, `lot6-konvergenz-1218` 10/10 | 1/3 → 3/3 (① AUS = 8 empreintes de la tête : objet `v2Signale` et lignes « Meine Signale » de 3 profils, 2 moments × 2 semaines) |
| 02 | `02-quellenband-zustaendig.patch` — `anschluss/QuellenBand.jsx` : ligne « Zuständig für den Wochenplan: Einsatzleitung » (`zeit/voreinstellung.js` VOREINSTELLUNG, un profil, jamais une personne) sous la dernière tentative (R3) | 13-44 | `fix:v2_quellen_zustaendig_1219` (**fiche à écrire par le compte 1** si accepté : Profil Einsatzleitung, Empfehlung: an, Rückweg = clé aus, bandeau identique) | `anschluss/__tests__/besoin-i120-quellen-zustaendig-1219.test.jsx` 3/3 et 3/3 ; voisin `quellen-zeit-1218` 14/14 | 2/3 → 3/3 (AUS = empreintes du bandeau de la tête, R3 AN et R3 AUS) |
| 03 | DOSSIER : monter `ausfuehrung/konfliktAlternative.js` et `dossier/variantenVerlauf.js` depuis l'écran A2 / `dossier/entscheidung.js:101-104` | 14-13, 14-18 | — | **pas encore préparé** (RECYCLE de la fenêtre I120 : repris par une fenêtre neuve) | — |
| 04 | TERRAIN : L3 `20261218520000` (réponse sur une version dépassée côté serveur, A15 ②③) — migration éventuelle dans la plage c2 20261219506300–506399 | 12-33 | — | **pas encore préparé** (idem) | — |

**Appliquer** : `git apply docs/plan-1217/compte2/besoins/audit-final-reste/02-quellenband-zustaendig.patch` sur la tête ;
pour 01, d'abord fusionner `reprise/c2-seul-zyklus-traeger-1219` (le 4ᵉ argument de `markenAusSpuren` y naît), puis `git apply 01-…patch`.

**Préexistants, identiques avec et sans les patchs** : `v2/__tests__/keine-paie.test.js` 1 rouge / 421 (`ansicht/zweiter/zweiterStand.js` → I100) ;
`v2/architektur/__tests__/architektur-16-1-2.test.js` 2 rouges (« propagation/zyklus.js → ausfuehrung/wirkung.js », règle 4 et §1b — déjà
signalé par RECETTE 61dce844ca : à trancher par COORD, exception nommée ou déplacement de `aktionUndErgebnis`).
