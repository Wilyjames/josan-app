# `fix:neuladen_nur_fehlende_datei_1222` — Die App lädt nur neu, wenn wirklich eine Datei fehlt

Empfehlung: an (C2-KONZEPT-RECHTE, 22.12.2026). Aucune migration. **À allumer avec les intérieurs du Planspiel** (`planspiel:innen_modell_1222`).

**Clé** : `read_from["fix:neuladen_nur_fehlende_datei_1222"] = "an"` — livrée **AUS**. AUS : comme hier.

## Le défaut
Mesuré sur la version de contrôle h94 (e501a72ff2c), toutes les clés de la ville AN : pour Teamleiter, Statistiker, Fuhrpark, Kraftstoff, Lohn,
Verwaltung, Material, LN-Management, Projektmanager, Unterkunft, Fahrgemeinschaft et QM, le premier clic sur un bâtiment **rechargeait toute
l'app** et quittait la ville. Une lecture refusée (« Nicht freigegeben. ») dans `import("…").then((m) => m.….liste())` passe par
`vite:preloadError`, que l'app prenait pour un fichier disparu après un déploiement.

## Ce que fait la clé AN
Une erreur de **lecture** (avec un code, ou qui n'est pas une erreur de module) ne recharge plus la page : elle va à celui qui lit, qui dit
« nicht gelesen ». Un fichier vraiment manquant recharge comme avant, avec les mêmes gardes (une fois par minute, saisie, hors ligne).

## Rückweg
« aus » : comme hier, effet immédiat.

## Fichiers
`src/lib/neuladung.js`. Banc : `src/lib/__tests__/neuladen-nur-datei-1222.test.js` ; app montée : `scripts/planspiel-rechte-1222/matrix.mjs`.
