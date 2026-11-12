# Relecture 20261111429950 — Plansperre, chemins restés ouverts (A.mig, 12.11 09:25Z)

Branche m2/zero-plansperre-reste-1111 @db5bffda98 (RENDU …o4ji, d05b25ca90 = parent de fusion).
md5 429950 = a71f0977512e37508b08b18664705b85 ; 429900 = 4c3f45757beb8ad8ed5296b314e314d6.

## Verdict : OUI — à poser APRÈS 20261111429900 (dépendance dure)
- 429950 appelle plan_sperre_serveur_ein, plan_sperre_pruefen, plan_sperre_ma_gesperrt (créées par 429900).
  Sans 429900, l'appel échoue à l'exécution. Ni 429900 ni 429950 ne sont dans FILE-34 : les deux entrent ensemble ou aucun des deux.
- Interrupteur : app_config.read_from["plan.sperre_serveur"] = 'ein'. Sous AUS, chaque greffe et le trigger neuf rendent la main avant tout effet. Aucune donnée n'est réécrite. Une réduction de droits sous AUS respecte le §5.
- Droits :
  - aucune fonction neuve n'est exécutable par anon ;
  - plan_sperre_zeile_person est réservée à service_role ;
  - tabelle_pruefen et zeile_pruefen sont exécutables par authenticated, mais rendent la main sauf pour plan.anlegen, plan.write ou la personne elle-même. Il n'y a donc pas d'oracle sur la Sperre d'autrui.
- Trigger zuweisungen SECURITY INVOKER : il ne juge que current_user in (authenticated, anon), hors josan.intern. Le backfill service_role est exempté.

## Preuves (PG16 local)
- Base tt (prod 33a + FILE-34 jusqu'à 402130), puis 429900 → 429950 : rc 0 pour chacune.
- Rejeu ×1 des deux : rc 0, notices « déjà posée », diff du catalogue 0.
- plan_sperre_serveur_ein() = f sur la base : AUS par défaut.
- Banc de la branche src/__tests__/zero-plansperre-1111/ : 45/45 (AUS = mesure, EIN ferme chaque chemin, retour AUS = mesure, rejouable).
- Croisement : dans FILE-34, aucune autre migration ne touche audit_g6_plan_tabellen_wache ni plan_week_kopie_pruefen. 429970 (sortie) ne les cite qu'en commentaire.
