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
