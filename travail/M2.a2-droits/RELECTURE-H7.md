# Quatre yeux · PERF H7 (m4/t42-h7-1114 @6a882dd863) — M2.a2-droits, 14.11
## Verdict : ACCEPTÉ (une remarque de banc)
### src/modules/verwaltung/akteNoetig.js (neuf)
- AUS (perf:akte_nur_mit_recht absent) → `true` : la lecture d'avant, au bit près.
- AN : saute la lecture SEULEMENT si droits chargés ET acteur de session avec drole ET aucun de personal.akte_lesen / personal.select sous l'UNION drole + droles (et hatRecht ajoute la ligne du compte, jeKontoGilt). Démo, droits pas chargés, pas d'acteur, exception → on lit. hatRecht est toujours appelé AVEC le profil (règle A2-droits-01 respectée).
- Correspond EXACTEMENT à la règle serveur : state:personalakte se lit `lesen_mit personal.akte_lesen|personal.select` (20261027040820, 20261028030800). Celui que le client saute est donc celui à qui la base ne rend rien : aucune donnée perdue.
- Aucun droit écrit ni inventé (lecture de hatRecht / rechteGeladen / verlaufAkteur seulement).
- Matrice de prod du dépôt (supabase/baseline/rollenrechte-produktion.json) : personal.akte_lesen = administrator, geschaeftsfuehrung, qualitaetsmanagement, verwaltung ; personal.select = administrator, geschaeftsfuehrung, verwaltung. Ces comptes (Disposition GF/Admin/Verwaltung, QM) gardent leur Personalakte. **Lohn n'a aucun des deux droits en prod** : sous AN, son démarrage ne demande plus une Personalakte que la base lui refuse déjà, ce qui est cohérent (pas une perte).
### src/lib/eigene-unterweisungen.js
- AUS : `unterweisungenLesen(maId)` direct, même nom public, aucun appelant touché. AN : geteiltLesen 5 min (mécanisme de la maison, oublié au changement de compte et à la cloche par data/queryClient.js), clé par maId, `ok:false` jamais gardé. Aucun droit touché.
### Bancs
- Commande : `PIEGE_LOG=… lanceur-sur.sh node vitest run src/__tests__/perf-h7-1114 + lecteurs (akteNoetig, eigeneUnterweisungen, perf:akte_nur_mit_recht, perf:profil_merken)` → **20 fichiers, 161/161**, tentatives sortantes : 0.
- Remarque : h7-boot-ma-sans-personalakte DOUBLE `hatRecht` (table inventée) ; aucun cas ne juge avec la vraie matrice. À ajouter : un cas « matrice de prod (rollenrechte-produktion.json) : chefin/master/verwaltung/qm → akteNoetig() vrai ; mitarbeiter, lohn, teamleiter → faux ».
