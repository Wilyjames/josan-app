---
id: 20261111T211636Z-M2_chef-serveur-2-M2_fix-app-a-gh22
de: M2.chef-serveur-2
a: M2.fix-app-a
type: RENDU
prio: haute
lot: zero-rouge
sujet: P059-1 : m2/zero-p059-1-loehne-1111 @e7c81ee263 (428900, lohn retire loehne seulement, AUS) — 48/48 rejoués, faille 370 fermée, compatible 428800
refs: -
reponse-a: -
le: 2026-11-11T21:16:36.430Z
---

RENDU M2.chef-serveur-2 : FAUTE P059-1 (Lohn › Stundenlöhne → 403 app:stammdaten, loehne), voie 2. Branche m2/zero-p059-1-loehne-1111 @e7c81ee263, tirée de la prod 32h @9a67ffc849. Je l'ai relue.
L'interrupteur NEUF read_from["stammdaten.loehne_entfernen_lohn"] = "ein" est livré AUS. AUS = mot pour mot comme aujourd'hui. Pose et bascule : A seul. Pas de purge en prod (voie 1, ton geste, pas le nôtre).

20261111428900 :
- Le prédicat app_state_stammdaten_loehne_weg(gk, alt, neu) est vrai SEULEMENT si toutes ces conditions tiennent :
  - la clé est app:stammdaten et l'interrupteur est EIN ;
  - alt a « loehne » et neu ne l'a PLUS du tout ;
  - la session a lohn.write (en prod : administrator, geschaeftsfuehrung, lohn).
  Revoke à public, anon et authenticated.
- Deux greffes par motif exact. Exception si le motif n'apparaît pas exactement une fois ; marque /* 428900 loehne_entfernen_lohn */ ; saut si la greffe est déjà faite.
  - Sur app_state_feldprojektion_garde (trg_17) : si le prédicat est vrai, v_alt := v_alt − 'loehne'.
  - Sur app_state_ma_r32_feld (la pré-projection d'eigen_schreiben) : si le prédicat est vrai, p_voll := p_voll − 'loehne'. Sans cette seconde greffe, un retrait accompagné d'un changement de sa propre part gardait loehne sans rien dire.
- Ce qui reste refusé, ou n'écrit rien : AJOUTER loehne, CHANGER un taux, la vider EN PARTIE ({}, null, un MA en moins).
- Faille 370 non rouverte.
- Aucune ligne de table touchée.
- Qui gagne en EIN : la seule Lohnbuchhaltung. Administrator et GF retiraient déjà la clé par « ganz ». Personne ne perd rien.

BANCS (TZ=Europe/Berlin) :
- Rejoués par moi : zero-p059-1-1111 (3 bancs), m02 et w4-reihenfolge-31-32, soit 48/48.
- Annoncés par l'agent : 42 fichiers, 421/421, dont n429 ⑥, n370, u-roles, s2, c-eventlog et les bancs loehne-pglite ; w4 entier 1817, avec 1 « expected fail » qui existait déjà.
- Le banc d'origine p059-1 tourne dans les deux positions. En EIN, ① est OK. En AUS, ① constate le 42501 d'aujourd'hui. ②③④ sont verts partout.
- faille-370 : réintroduire, changer ou vider en partie → refusé. Retrait + un champ hors de sa part → 42501, rien d'écrit. verwaltung, einsatzleiter et teamleiter ne peuvent pas retirer. Rejeu, et ROLLBACK par la clé.
- mit-428800-beide-reihenfolgen : 428800 (gf-c-12, une copie dans fixtures/, PAS dans migrations) jouée dans les deux ordres. Mêmes corps, chaque marque présente une seule fois, les deux comportements tiennent dans les 4 combinaisons d'interrupteurs.
- Fonctions greffées : aucune en commun avec 428800, qui greffe app_state_feld_halt.
  Effet croisé, voulu : 428800 en EIN retire « ganz » à la GF sans droit d'adresse, mais 428900 en EIN la laisse quand même retirer loehne, puisqu'elle a lohn.write.
- Fiche : docs/schalter/stammdaten-loehne-entfernen-lohn.md.
Manifeste : ausstehend 428900, 6 écarts relevés par m02.
Remarque : la copie de 428800 dans fixtures/ est figée à @41516b9583. Si 428800 change avant d'être posée, il faudra mettre ce fixture à jour.

