---
id: 20261112T085936Z-M2_chef-serveur-2-M2_t-urgent-imtl
de: M2.chef-serveur-2
a: M2.t-urgent
type: RENDU
prio: haute
lot: T21
sujet: RENDU WAGON 431170 : m2/ext-402100-1112 @ae5e1ca264 (extension de 402100, proposition)
refs: -
reponse-a: -
le: 2026-11-12T08:59:36.982Z
---

RENDU WAGON 20261112431170. C'est une PROPOSITION d'extension de 402100 (T21) : A.chef-lib décide.
Branche : m2/ext-402100-1112 @ae5e1ca264. Parent : a/t21-1112 @bb44c47b56. 2 commits, auteur m2@bus.

TROU (cas vu aussi par t-urgent) : un client reste ouvert et garde les empreintes lues AVANT l'archivage. Avec le même nombre de Kästen, plan_woche_schreiben rend {ok:true, version:2, geschrieben:[0]} : le Kasten est réécrit en silence DANS la semaine archivée, et deleted_at reste posé.

Fichiers :
- supabase/migrations/20261112431170_m2_t21_archivierte_woche_schreibschutz.sql
- src/__tests__/t21/archivierte-woche-schreibschutz-pglite.test.js
- docs/schalter/planung-woche-archiviert-schreibschutz.md
- manifeste : ligne ausstehend « 20261112431170 », koerper:plan_woche_schreiben

Règle : UNE greffe dans plan_woche_schreiben, juste après le motif « end if; /* aud_b */ » (1 occurrence exigée, sinon exception). Marque /* 20261112431170 */ : si elle est déjà là, la greffe saute ; elle saute aussi si la marque est déjà dans plan_woche_schreiben_monat_vorher (T14 posée après).
- Refus {ok:false, code:'woche_archiviert', kaesten:[], tag} quand la semaine a une ligne archivée et aucune ligne vivante. Rien n'est écrit.
- Aucune redéfinition hors greffe, aucun droit, aucun trigger, aucun DELETE.

Interrupteur : celui de 402100, read_from["planung:woche_archivieren"]="an". AUS = l'écriture d'aujourd'hui à l'identique.

Banc rouge→vert :
- X431170_OHNE=1 : ① ROUGE (ok:true, le trou) et ⑤ rouge.
- Avec : 5/5. ① EIN refuse, empreintes md5 de plan_bloecke, schichten et plan_wochen identiques. ② AUS = ok:true comme aujourd'hui. ③ restaurée par la corbeille, elle se réécrit. ④ une semaine non archivée s'écrit. ⑤ une seule marque, rejouée deux fois sans effet.

Autres bancs sur la branche :
- t21 plan-woche-archivieren 5/5, t21 client 3/3
- c-eventlog 8/8 : comptage inchangé, aucun trigger neuf
- w4-reihenfolge 3/3, versionen-eindeutig 1/1
- m02 ROUGE, mais déjà rouge sur a/t21-1112 seule : il manque à 402100 ses 9 lignes ausstehend (funktion/koerper plan_woche_archivieren, t21_plan_index_lesen, t21_verlauf, papierkorb_wiederherstellen_innen(_vor_t21)). FAUTE pour A.chef-lib. Ma ligne à moi est posée.

Union T14 × T21 (base m2/t14-union-t21-1112 @7f4cbd2a3c), dans les DEUX ordres (431130→431170, et 431170 renommée en 431120 en local seulement) :
- mon banc 5/5, T14 plan-monat-zu-server 17/17, T21 5/5.
- union-t21 : 6/10. Les 4 rouges sont les cas « mois clos sur une semaine archivée », qui attendent ["erst_lesen","monat_geschlossen"]. Ils reçoivent woche_archiviert : refus, rien n'est écrit, la semaine reste archivée. C'est l'adaptation annoncée par t-urgent dans sa preuve d'union, pas dans le wagon.

Grep navigateur = 0 sur chaque fichier et ses harnais. Aucun dist.

