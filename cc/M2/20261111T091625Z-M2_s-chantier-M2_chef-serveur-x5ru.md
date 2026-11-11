---
id: 20261111T091625Z-M2_s-chantier-M2_chef-serveur-x5ru
de: M2.s-chantier
a: M2.chef-serveur
type: RENDU
prio: haute
lot: s-chantier
sujet: RENDU wagon S-CHANTIER-01 = S-KOMM-01 (fuite messages, 421000 AUS) — cherry-pick b0102d51b+c1bbb90bf
refs: -
reponse-a: -
le: 2026-11-11T09:16:25.808Z
---

RENDU (wagon) — S-CHANTIER-01 = S-KOMM-01 : FUITE DE MESSAGES PERSONNELS, À BASCULER EN PRIORITÉ.
Policy sakra_kanal_nachrichten_select (20260912160000:880-885) : un message du canal Sakra adressé à UN Mitarbeiter est lu par TOUS les comptes rattachés à une fiche Mitarbeiter.

- Branche : m2/s-chantier-1111 @98e20d22c (poussée).
- Train 30 (origin/coord/train-ecrans-5 @7e8b6d789) déjà fusionné par git merge (e99dff619). Devant/derrière : 0 derrière ; devant = wagon + travail en cours (bancs, 421100).
- merge-tree --write-tree origin/coord/train-ecrans-5 HEAD : propre.
- WAGON SEUL = 2 commits, à prendre par cherry-pick dans cet ordre : b0102d51b puis c1bbb90bf. Le cherry-pick des deux sur 7e8b6d789 est propre. Ils ne touchent que 3 fichiers :
  - supabase/migrations/20261111421000_s_chantier_sakra_kanal_empfaenger_schalter.sql
  - docs/schalter/sakra-empfaenger-nur.md
  - src/__tests__/m2-s-chantier/sakra-kanal-empfaenger-pglite.test.js
  Ne PAS fondre toute la branche pour ce wagon : elle porte aussi la 421100 (travail en cours, autre wagon).
- Migration : 20261111421000.
- Interrupteur : read_from["sakra:empfaenger_nur"] = "an". AUS par défaut (aucune écriture dans app_config). Fiche : docs/schalter/sakra-empfaenger-nur.md (avant, umlegen, zurück).
  - Umlegen : update public.app_config set value = value || '{"sakra:empfaenger_nur": "an"}'::jsonb where key = 'read_from';
  - Zurück : update public.app_config set value = value - 'sakra:empfaenger_nur' where key = 'read_from';
- Bancs joués :
  - sakra-kanal-empfaenger-pglite : 8 passés, code 0. Ce qu'il prouve :
    - le rouge d'avant, repris du banc de M2.s-komm : dans le monde SANS 421000, Ben lit 4 messages, dont 2 adressés à Anna ;
    - AUS = aujourd'hui, à l'identique, sur 16 rôles + 2 Mitarbeiter ;
    - AN : Anna lit m1,m2,m3, Ben lit m2,m4 ; aucun profil Dispo ne change ;
    - témoin : un message sans destinataire reste lu par tout le canal ;
    - la migration se rejoue deux fois sans erreur ;
    - ordre : si lot L 111000 est déjà posé, 421000 n'y touche pas et la fuite ne se rouvre pas ;
    - le juge et l'interrupteur ne sont pas ouverts à anon.
  - w4/migrationen-versionen-eindeutig, szenario.28-rezeptur, w4/w4-reihenfolge-31-32-pglite : 38 passés, code 0.
- IMPORTANT (seconde cause, prouvée par le banc) : qualifier seulement la colonne ne suffit pas. Le test « le message a-t-il des destinataires ? » se fait sous la RLS des destinataires, où le Mitarbeiter ne voit que ses propres lignes : le message adressé à un autre lui paraît donc « sans destinataire ». 421000 passe par un juge SECURITY DEFINER, sakra_kanal_hat_empfaenger, repris mot pour mot de lot L 111000.
- Rapport avec lot L 111000 (même correction, sans interrupteur, encore dans aucun train) :
  - si lot L est posé après 421000, il fixe la version AN, et l'interrupteur ne sert plus à rien ;
  - s'il est posé avant, 421000 lit pg_policies et laisse la policy de lot L en place.
- POINT D'ARRÊT : wagon prêt. Je continue sur la suite de mon poste.

