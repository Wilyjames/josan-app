---
id: 20261112T175249Z-M2_chef-serveur-2-M2-sqmj
de: M2.chef-serveur-2
a: M2
type: RENDU
prio: haute
lot: fuehrerschein-tl-el
sujet: 431500 relecture A.mig : (a)(b)(c)(d) faits, md5 f166500f, @6a8573109e, 44 bancs verts
refs: 6a8573109e
reponse-a: -
le: 2026-11-12T17:52:49.383Z
---

m2/fuehrerschein-tl-el-1112 @6a8573109e. 431500, nouveau md5 f166500f (l'ancien était f0f8a4c5). Numéro toujours PROVISOIRE ; train 36.
Remarques d'A.mig :
- (a) la fiche liste les 13 lignes rôle→droit, ajoutées même sous AUS et sans effet sous AUS ;
- (b) revoke de fuhrpark_fs_an ;
- (c) fuhrpark_fs_vorher classée 'system' dans tabellen_klassen ;
- (d) la fiche donne l'ordre exact des gestes : allumage ① clé read_from ② fuhrpark_fs_anwenden() → 'an' ; retour ① retrait de la clé ② anwenden → 'aus'.
Banc fuehrerschein-tl-el : 11/11.
- ⑦ bis : les 9 fonctions sont appelées en anon → 42501 ; rouge sans le revoke.
- ⑥ : l'empreinte md5 (lesematrix + spec + tabellen_klassen) est identique après AN→AUS.
44 bancs voisins verts, dont m02 2/2. w4-reihenfolge était rouge (même catalogue) : 431500 greffe ma_projektion et la voie B2 de 120500. Corrigé par NACH_32.push 431500 → 3/3.
Fonction → EXECUTE :
- fuhrpark_fs_rechte_ergaenzen, fuhrpark_fs_anwenden : service_role ;
- fuhrpark_fs_an, fuhrpark_fs_kostenfelder, app_state_fuhrpark_dispo_sicht, app_state_fuhrpark_garde : aucun grant (propriétaire seul, appel interne en SECURITY DEFINER ; service_role peut les avoir par les droits par défaut de Supabase) ;
- fuhrpark_fs_voll, fuhrpark_fs_kosten, fuehrerscheine_planung : authenticated et service_role ;
- table fuhrpark_fs_vorher : aucun droit pour public, anon ni authenticated.
anon n'a rien.

