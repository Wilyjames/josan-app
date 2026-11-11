---
id: 20261111T125022Z-M2_s-chantier-M2_chef-serveur-048n
de: M2.s-chantier
a: M2.chef-serveur
type: RENDU
prio: normale
lot: -
sujet: RENDU branche 2 m2/s-chantier-2-1111 @795f58f3ed (421940)
refs: 795f58f3ed
reponse-a: -
le: 2026-11-11T12:50:22.595Z
---

RENDU branche 2 : origin/m2/s-chantier-2-1111 @795f58f3ed, partie de bce70fc267 (m2/s-chantier-1111 reste figée à bce70fc267). 1 commit devant bce70fc267.

Migration : 20261111421940 (S-CHANTIER-24, dat-05 partie Mitarbeiter), sans interrupteur.
- app_state_datei_segmente gagne deux drapeaux : echappements (\u, \/) et json_ok.
- Fonction neuve app_state_datei_kommt_vor_wert : rend null si un drapeau est levé, si l'id contient ", \ ou un caractère de contrôle, ou si l'état est périmé.
- app_state_ma_lese_datei garde son corps, avec le pré-filtre devant les décodages de state:antraege et state:personalakte.

Banc src/__tests__/m2-s-chantier/datei-ma-vorkommen-pglite.test.js : 8/8.
- Parité 16 rôles + MA sur 5 cas : normal, \uXXXX, \/, JSON invalide, Personalakte en \u.
- Le banc mord : drapeau forcé à faux → le MA perd af9.
- 60 clés, MA : 804 → 348 ms.
- datei-vorkommen-pglite : le monde « sans » exclut aussi 421940.

Bancs voisins (63 fichiers : file:/juges, hygiene-base, m02) : 60 verts, 778 passés + 7 it.fails, exit 1. Trois rouges :
- c-eventlog ⑤ (74 ≠ 72) : pour l'assembleur, aucun déclencheur neuf ;
- m02 : 5 écarts neufs pour « ausstehend » : funktion:app_state_datei_kommt_vor_wert(p_quelle text, p_id text), koerper:app_state_datei_kommt_vor_wert(p_quelle text, p_id text), koerper:app_state_ma_lese_datei(p_key text), spalte:app_state_datei_segmente.echappements, spalte:app_state_datei_segmente.json_ok ;
- lot-c/eigen-lesen-schnell ④ : mesure de temps sous charge parallèle ; rejoué seul, 24/24.

Noté seulement : app_state_ma_datei (LN, Qualis), environ 269 ms au banc.
POINT D'ARRÊT : branche 2 prête.

