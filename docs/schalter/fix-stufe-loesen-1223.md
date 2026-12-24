# fix:stufe_loesen_1223 — « Rückgängig » rend la Stufe héritée (C2-EINSTELLEN, 23.12.2026)

**Clé** : `read_from["fix:stufe_loesen_1223"] = "an"` — **livrée AUS** (absente). Demande la migration `20261223150800`.
**Recommandation : AN**, après la pose. **Profil** : Geschäftsführung seule, comme pour poser une Stufe.

**Retour / Rückweg** : « aus » ou absente → le chemin d'hier. Inverse SQL : `supabase/rollback/20261223150800_stufe_loesen_1223_inverse.sql`.

## Le défaut (mesuré)

Un Ablauf (ou une ligne du catalogue) suit la Stufe de son Bereich. La direction change sa Stufe, puis touche « Rückgängig ».
Hier, l'ancienne valeur était réécrite comme Stufe **propre** : l'écran montrait la bonne valeur, mais la ligne ne suivait plus son Bereich.

## Clé AN

« Rückgängig » retire la Stufe propre quand la valeur d'avant était héritée. La ligne suit de nouveau son Bereich, ou sa Kette avec la Stufe de la Kette.
Une valeur posée par la direction avant le geste est remise telle quelle, comme hier. Chaque retour est écrit dans le Verlauf.

Preuve : `src/__tests__/c2-einstellen-1223/stufe-loesen-pglite.test.js`.

## Ajout du 24.12.2026 (A4) : aussi sur la page « Zwilling-Steuerung »

La page a son propre « Rückgängig » (dernier geste et « Zuletzt umgestellt »). Il réécrivait encore l'ancienne valeur comme Stufe propre, tout en disant
« Es gilt wieder der Stand von vorher ». Clé AN, il passe par la même fonction du serveur ; sous « Zuletzt umgestellt », une Stufe qui venait du Bereich
se reprend maintenant aussi. Le Steuerpult (`PultRegler`) suit la même règle. Demande la migration `20261224004100` : le serveur accepte l’Administrator (il refusait le seul profil qui règle). Preuve : `src/modules/zwillingNeu/steuerung/__tests__/stufe-rueck-1224.test.js`.
