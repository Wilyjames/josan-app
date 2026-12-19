# `fix:v2_signal_domaenen_1219` — les signaux V2 des domaines Fahrzeug, Bett, Material, Büro (fenêtre P, 19.12.2026, audit A22)

**Clé** : `public.app_config`, ligne `key = 'read_from'`, entrée `"fix:v2_signal_domaenen_1219"`. Seule la valeur `"an"` allume ; absente, illisible ou autre = AUS.
Côté CLIENT seulement : aucune fonction serveur, aucune migration, aucune écriture ; le canal reste « still » (aucun son, aucun Push).
**Rückweg** : clé AUS → `anschluss/signale.js#v2Signale` rend exactement ce qu'il rendait hier.

**Profil** : Büro-Profile, die V2-Signale erhalten: zusätzlich Meldungen zu Fahrzeug, Bett, Material und Büro (still, kein Push). Kein Lohn. Rechte unverändert.

**Pourquoi** : `v2Signale` (l.45) ne prenait que les verdicts du personnel, et les marquait tous `domaene: "personal"`. Les branches Fahrzeug, Bett, Material et Büro de `ereignisseAusVerdikten` ne recevaient donc jamais rien.

**Ce que fait la clé** (`src/modules/v2/propagation/audit1219.js#andereVerdikte`, pur) :
- en plus des verdicts du personnel (inchangés), les verdicts Fahrzeug, Bett et Material de la semaine (le même calcul `lauf`, `g.jeEngagement`), avec leur domaine ;
- les verdicts Büro (`buero.verdikte`), seulement si le Vertretungsplan a été lu ;
- ils passent par `ereignisseAusVerdikten` (panne, fahrer_fehlt, unterkunft_weg, material_fehlt, verantwortlich_fehlt), puis par les dossiers et les signaux, comme les autres ;
- aucun recalcul, aucun nom, aucun motif, jamais la paie.

**Lignes complétées, aucune ajoutée** : `anschluss/signale.js` l.19 (import), l.44, l.45.
**Banc** : `src/modules/v2/propagation/__tests__/audit-1219.test.js` ④ (UTC et Europe/Berlin).
