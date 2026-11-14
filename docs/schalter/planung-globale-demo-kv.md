# Interrupteur `planung:globale_demo_kv` (G13, 12.11.2026)

Décision M2 (12.11 14:30Z) : G13 (c). (b) sans AUS, (a) derrière cet interrupteur.

- Où : `app_config.read_from["planung:globale_demo_kv"]`. Valeur `"an"` = allumé. Absent, autre valeur, carte illisible : AUS.
- Code : `src/data/repositories/planung.js` ligne 95 (`g13DemoImKv()`, fin de fichier).
- AUS (défaut) : le chemin d'aujourd'hui. En mode équipe, le plan de la Globale Demo irait aux tables ;
  la garde d'activation (b) refuse donc d'allumer la démo tant que la carte n'a pas `planung = kv`.
- AN : sous Globale Demo, le plan reste au KV, préfixé `demo:` (comme la démo locale). La garde laisse alors passer la démo
  pour le plan (les autres domaines restent comptés).
- Garde (b), sans interrupteur : `src/modules/demo/global.js` ligne 1009 (`g13PlanungKarte`, fin de fichier) : en mode équipe,
  une carte sans valeur valide pour `planung` compte comme `planung = tables`.
- Ce qui ne change pas : une démo DÉJÀ allumée n'est pas revérifiée (étape 2 de la garde, inchangée).
  Aucune semaine déjà écrite dans `plan_woche` n'est effacée.
- Banc : `src/__tests__/g13-1112/g13-globale-demo-plan.test.js` (7/7 ; ② et ③ rouges sans le patch).
- Retour arrière : retirer la valeur (le cache se relit toutes les 5 minutes).
- Allumage : M2 seul, staging d'abord.

---

## `planung:globale_demo_sperre` — la garde d'activation de la Globale Demo (AUS)

Décision M5 du 14.11.2026 12:32Z (voie b), au titre de la règle du propriétaire : tout
comportement neuf part derrière un AUS.

| valeur | effet |
|---|---|
| **AUS (défaut, clé absente, autre valeur)** | la garde se tait. La Globale Demo s'allume comme aujourd'hui. La garde d'origine, elle, ne bouge pas : une carte qui dit `planung = tables` en clair reste refusée, comme avant G13. |
| **AN** | en mode équipe, une carte `read_from` SANS valeur de plan valide compte comme `planung = tables`, et la garde refuse d'allumer la démo — sauf si `planung:globale_demo_kv` est AN, auquel cas le plan de la démo reste au KV et il n'y a rien à refuser. Hors mode équipe, rien ne change. Carte absente (`null`) : comme avant. |

**Pourquoi une clé à part.** `planung:globale_demo_kv` dit où la démo écrit son plan ; cette
clé-ci dit si la garde compte le défaut d'équipe. Les mettre sur la même clé ne marchait pas :
sous AN, le plan de la démo est déjà au KV, donc la garde n'aurait jamais rien à refuser.

**Allumage.** `planung:globale_demo_sperre = an`, après contrôle de l'écran
Diagnose › Globale Demo (activation). Code : `src/modules/demo/global.js`,
`g13PlanungKarte` et `G13_SPERRE_SCHALTER`. Banc : `src/__tests__/g13-1112/g13-globale-demo-plan.test.js`
(cas ③ ④ ⑤ sous AN, cas ⑥ sous AUS).
