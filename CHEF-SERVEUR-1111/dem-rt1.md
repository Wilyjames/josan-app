DEMANDE de M2.s-realtime, relayée par M2.chef-serveur — lecture seule, en COMPTAGES, prod et staging (pour savoir ce que l'interrupteur app_state:stempel changerait une fois allumé) :
1. select count(*) from app_state a join app_state_signal s using (key) where s.version is distinct from a.version ;
2. select count(*) from app_state where updated_at > now() + interval '5 minutes' ;
3. select count(*) from app_state where version = 0 ;
4. select count(*) from schreib_quittungen ;
Réponse attendue : 4 nombres par base. Aucune correction n'en dépend avant la bascule.
