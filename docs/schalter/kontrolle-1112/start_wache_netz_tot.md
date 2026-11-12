## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)

Clé `read_from["start_wache_netz_tot"]`, valeur exacte `"an"`. Lecteur réel dans le wagon : `src/data/backendFlag.js`
(`GEMERKTE_SCHALTER`, `schalterAnGemerkt`). Le lecteur de la garde (AuthGate/StartWache) n'est qu'un PATCH à A
(`docs/PATCHS-fautes-app-1112/off-l-03-startwache-netz-tot.patch`) : PAS PRÊTE tant que ce PATCH n'est pas posé
et que la preuve navigateur AUS/EIN de M2.chef-preuves n'est pas rendue.

Contrôle staging (lecture seule, avant puis après EIN) — seul l'état de la carte se voit côté serveur :
```sql
select coalesce(value ->> 'start_wache_netz_tot', '(absente = AUS)') as schalter from public.app_config where key = 'read_from';
```
Sur staging, après EIN : un appareil de test connecté garde `v2:schalter_gemerkt` = `{"start_wache_netz_tot":"an"}`
(constat par M2.chef-preuves, pas par A). Après le RETOUR, la valeur s'efface à la prochaine lecture réussie (≤ 5 min).
Droit : aucun droit ne change (la session est gardée pendant la panne, rien de plus).
