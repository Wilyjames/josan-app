# nav:zwilling_modul_1224 — le module « Mein digitaler Zwilling » à trois onglets (compte 2, 24.12.2026)

**Clé** : `read_from["nav:zwilling_modul_1224"] = "an"`. Lue par `src/lib/zwillingModul1224.js` (`zwillingModulAn()`), nulle part ailleurs ; elle ne vaut qu'avec `zwilling:nach_planspiel_1223`.
**Profil** : les 15 profils du bureau, chacun avec ses droits d'aujourd'hui. Aucun droit élargi : régler reste jugé par le serveur (`planspiel.tief`, `planspiel.einstellen`, arrêt : Geschäftsführung et Administrator).
**Retour / Rückweg** : clé absente ou ≠ "an" → l'écran d'hier. SQL : `update public.app_config set value = value - 'nav:zwilling_modul_1224' where key = 'read_from';`

## Les ordres du Chef
- 24.12.2026, 00:05 : « ça doit avoir un module ressort avec Mein Digital zwilling … une ligne horizontale avec les 3 onglets … tous les 3 seront sur l'entête (ligne) horizontale comme les autres modules ».
- 00:09 : « tu adaptes les accès en fonction de chaque profil ».
- 00:31 (la page Steuerung) : « plus raffiné, moins gros, moins grand ».

## Ce qu'elle change
- La ligne sombre des modules (`gemeinsam/ZentraleBand.jsx`) porte « Mein Überblick », « Digitaler Zwilling » (la ville) et « Zwilling-Steuerung ». Dans la ville, la même ligne reste en haut, la ville commence dessous.
- Le menu de gauche a une seule entrée pour les trois écrans, « Mein digitaler Zwilling », à la même place ; « Zwilling-Steuerung » n'y est plus en double. Tout le reste du menu et la barre du bas du téléphone : inchangés (banc).
- « Zwilling-Steuerung » s'ouvre pour chaque profil du bureau qui a le droit `planspiel.lesen`. Chacun n'y voit que ses Bereiche et ses Abläufe (`zwillingNeu/steuerung/fuerWen.js`) ; la Geschäftsführung peut arrêter, l'Administrator règle.
- « Bisherige Ansicht » (l'ancienne ville) passe tout en bas de « Mein Überblick ».

**Empfehlung: an.**

Banc : `src/__tests__/zwilling-modul-1224.test.jsx`.
