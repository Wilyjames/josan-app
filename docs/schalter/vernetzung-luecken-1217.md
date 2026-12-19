# vernetzung:luecken_<domaine>_1217

**Profil** : Kein Bildschirm: zusätzliche Folgen je Bereich, sichtbar nur über „Aufträge des Zwillings“ (Büro mit Zwilling-Regler). Kein Lohn, Rechte unverändert.

**Clés** : une par domaine : `vernetzung:luecken_verw_1217`, `vernetzung:luecken_plan_1217`, `vernetzung:luecken_terrain_1217`, `vernetzung:luecken_ln_1217`, `vernetzung:luecken_projekte_1217`, `vernetzung:luecken_res_1217`, `vernetzung:luecken_komm_1217`, `vernetzung:luecken_netz_1217`, `vernetzung:luecken_geld_1217`, `vernetzung:luecken_notation_1217`. Chacune vaut "an" **avec** `vernetzung:ereignis_1217` (V7), `vernetzung:ausfuehrer_1217` et la maîtresse. Toutes AUS par défaut. Lots V8 de la VERNETZUNG (`docs/ablaeufe-1217/VERNETZUNG.md` ⑤). La paie n'a pas de clé ici (V11).

**Ce que fait la clé d'un domaine (socle de V8)** : les trous de ce domaine qui sont des données.

- **E1 avec cible** : une suite de plus au registre de V7 (A → B), 18 en tout.
  - Écartés, raison dite dans `docs/ablaeufe-1217/V8-LUECKEN.md` : suite déjà au catalogue, A = B, paie (V11), échange de service (`TAUSCH_AUTO_FREIGEGEBEN = false`, décision de la propriétaire), et toute paire qui refermerait une boucle.
- **E4** : la fin de chaîne confirmée (134 Abläufe sans suite au catalogue) ; `ereignis.js#kettenende`.
- Généré par `scripts/vernetzung/luecken-bauen.mjs` (`--check`) : `src/lib/vernetzung/luecken.gen.js`, la migration, son inverse et `docs/ablaeufe-1217/V8-LUECKEN.md` (ce qui reste, trou par trou).
- **Serveur** : migration ÉCRITE `20261217120700_vernetzung_luecken.sql`, à appliquer **après** 20261217120600 ; pas appliquée.
  - Colonne `vernetzung_folgen.luecke` et les 18 suites ;
  - table `vernetzung_kettenende` ;
  - `vernetzung_luecken_an(domaine)` ;
  - colonne `kreis` : 54 suites du catalogue qui reviennent vers leur déclencheur, plafonnées à 3 ;
  - `vernetzung_ereignis_melden` redéfinie : une suite V8 ne compte que sous la clé de son domaine ; une suite « kreis » ne part jamais seule.

**Indépendant de ces clés (V7, déjà sous `vernetzung:ereignis_1217`)** : côté client, une suite « kreis » est plafonnée à 3 (`ereignis.js#KREIS_DECKEL`). Sans ce plafond, un niveau 4 avec exécuteurs tournerait sans fin dans les 20 boucles du catalogue.

**Ce que ces clés ne font PAS** : les trous E1 sans cible, E2 (tic serveur) et E3 (cloche) : ce sont des lots de code, un par domaine (liste dans `V8-LUECKEN.md`).

**Retour en arrière** : clé absente → rien de V8 pour ce domaine. L'inverse rend le corps de V7 avec la seule garde « luecke is null » ; tables et colonnes restent.

**Bancs** (UTC et Europe/Berlin) : `src/lib/vernetzung/__tests__/luecken-v8.test.js` (3), `luecken-v8-pglite.test.js` ; plafond « kreis » côté client : `ereignis-v7.test.js` ③bis.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Tabelle der Vernetzungs-Clés: « an » für jeden Bereich (Bank luecken-aus-1219-pglite).
- **Rückweg** : Clé auf « aus » setzen oder entfernen — die App von vorher; siehe Abschnitt Retour/Rollback dieser Fiche.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
