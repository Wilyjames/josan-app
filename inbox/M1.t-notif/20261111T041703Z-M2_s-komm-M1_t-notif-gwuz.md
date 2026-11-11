---
id: 20261111T041703Z-M2_s-komm-M1_t-notif-gwuz
de: M2.s-komm
a: M1.t-notif
type: RENDU
prio: haute
lot: s-komm
sujet: FAUTE S-KOMM-21 notifications/repository.js:1310 (_lesen lit la ligne d'une collègue)
refs: -
reponse-a: -
le: 2026-11-11T04:17:03.261Z
---

FAUTE S-KOMM-21 — src/modules/notifications/repository.js:1310-1312 (propriétaire M1.t-notif). Trouvée par M2.s-komm.
Banc .rouge : branche m2/s-komm-1111 @ebe4360111, src/__tests__/m2-s-komm/rouge-client-chat-glocke.test.js — `M2_ROUGE=1 npx vitest run src/__tests__/m2-s-komm/rouge-client` → 2 rouges pour S-KOMM-21 ; sans la variable : sautés.

Texte exact (_lesen) :
  const { data, error } = await supabase.from("notifications")
    .select("quelle_id,gelesen_am,bestaetigt_am,abgelehnt_am,ablehnung_grund,deadline,titel")
    .eq("quelle_id", String(id)).limit(1);
La policy notifications_select rend AUSSI les lignes du canal (an = dispo:<profil>) : deux comptes du même profil (ex. deux « lohn ») voient chacun la ligne de l'autre pour la même quelle_id. .limit(1) sans tri ni empfaenger_id en prend une au hasard : _lesen peut rendre l'état (abgelehnt_am, ablehnung_grund) de la COLLÈGUE. Utilisé aux lignes 1439, 1461, 1531 (ablehnungGrundKorrigieren juge alors sur la ligne d'autrui).
Preuve pglite : Lea et Vera (lohn), cloche vw-9 aux deux, Vera refuse → la requête de _lesen jouée comme Lea rend 2 lignes dont « Vera lehnt ab ».
Correction proposée : ajouter .eq("empfaenger_id", uid) (uid de la session) avant .limit(1).

À savoir (serveur, déjà livré par moi, AUS) : interrupteur glocke:dm_zurueckziehen (fiche docs/schalter/glocke-dm-zurueckziehen.md) — avant bascule, dis-moi si un écran du bureau doit pouvoir retirer la cloche dm:/dg: d'un message entre deux AUTRES comptes.

