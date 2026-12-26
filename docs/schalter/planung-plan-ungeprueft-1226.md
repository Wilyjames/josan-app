# `planung:plan_ungeprueft_1226` : le même meilleur plan pour tous les profils, et ce qui n'est pas vérifié est dit

**Clé** : `read_from["planung:plan_ungeprueft_1226"] = "an"`. Livrée AUS (ZWILLING-SMART-2, 26.12.2026). Seulement là où `planung:bester_plan_vor_senden_1224` montre déjà un plan.
**Retour / Rückweg** : clé absente ou autre valeur → les cartes d'avant, sans la phrase.

- **Pourquoi** : pour la même semaine, le Fuhrpark lisait « 157,5 Std. bleiben offen » et l'Einsatzleitung « 225 Std. ». Le serveur envoie pourtant au Fuhrpark les documents non médicaux des Mitarbeiter ; l'app les retenait tous, parce que ce profil ne peut pas demander le oui / non médical. Et l'Einsatzleitung calculait sans la part médicale, sans que l'écran le dise.
- **AN** : les documents que le serveur donne déjà au profil comptent dans le meilleur plan. Qui a le droit de demander le oui / non médical (Einsatzleitung …) le demande, et le calcul le reçoit : même nombre que la Chefin. Qui ne l'a pas lit : « Medizinische Nachweise sind nicht geprüft. Es können mehr Stunden offen sein. » Si aucun document n'est lu : « Ohne Nachweise gerechnet. … »
- **Où** : la carte au-dessus de « Plan senden », l'onglet « Smart », la réponse de Wily ; depuis le lot 75 aussi les Ersatzpläne (bandeau de la Lage et carte d'une panne) et les suites d'un geste : mêmes documents, même phrase.
- **Pas changé** : les droits, ce que le serveur envoie, la question médicale et ses réponses. Aucune migration.
- **Décidé (COORD, 26.12.)** : le serveur ne répond pas au Fuhrpark sur la part médicale, même par oui ou non : un « non » laisserait deviner la santé. L'écran dit seulement que cette part manque.
- **La page du Zwilling** (lot 76) : son moteur reçoit les mêmes documents. Mesuré pour le Fuhrpark, « Ohne Verwaltung » : 247,5 Std. avant, 405 Std. maintenant, comme la Chefin.
- **À décider** : avec `planspiel:alles_lesen_1223` (an), le serveur répond déjà au Fuhrpark par oui ou non sur la part médicale, mais seulement au moteur de cette page (20261223149100). Il y lit donc 382,5 Std. comme la Chefin, et 225 Std. avec la phrase dans « Smart ».
- **Pas fait** : le nombre du calcul de nuit du serveur (`zwilling-nacht`, `zwilling-ersatz`) n'a pas été comparé à celui de la Chefin ; ses paquets régénérés ne valent en ligne qu'une fois déployés. « Machbarkeit » dit encore au Fuhrpark « Mitarbeiter-Dokumente : nicht gelesen ».

**Essais** : `src/modules/einsatzsteuerung/besterPlan/__tests__/nachweise-1226.test.js`, `ungeprueft-1226.test.jsx` ; dans l'app construite : `scripts/wily-team-1226/plan-eingang.mjs` (`--medizin 1` : un certificat expiré ; à la fin, GLEICH ou ANDERS pour chaque calcul fait par plusieurs profils), `nacht-satz.mjs` (le bandeau des Ersatzpläne), `seite-zahl.mjs` (ce que la page du Zwilling reçoit).
