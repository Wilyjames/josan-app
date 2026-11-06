# AUDIT — Dispoteam / Chat / NOTIFICATIONS (LAUF 4, auditeur adverse)

Cible : prod `a1f95e4a4` (train 22). Bancs dans `bancs/` : à copier sous
`src/__tests__/audit-notif/` du checkout cible, puis `npx vitest run <fichier>`.

État : **EN COURS** (1er dépôt — chaîne serveur push lue, client à suivre).

## Tableau des constats

| # | Gravité | Fichier:ligne | Constat | Banc |
|---|---|---|---|---|
| A1 | **Majeur (droits)** | supabase/migrations/20261106140200_anrufen_glocke_melder_vom_server.sql:135-145 | Un salarié écrit une cloche **de sa plume** (typ, titre, texte, `kritisch`, `ziel` libres) à n'importe quel collègue `ma:<clé>`, poussée sur son téléphone — seuls `mitteilung`/`anschlag` sont refusés. | `bancs/a1-glocke-ma-an-kollegen-pglite.test.js` ROUGE |

## A1 — glocke_senden : salarié → collègue, contenu libre

- **Wortlaut** : QCM 30.10 E1 « Salarié seulement vers la Dispo et vers lui-même ; pas d'écrasement entre expéditeurs » (+ exception nommée `ma_notfall` → Sakra).
- **Code** : la garde ne refuse que `konto:%`, une adresse non `ma:`, ou `typ in ('mitteilung','anschlag')`. Tout autre `typ` vers `ma:<autre>` passe. Le commentaire de la migration E1 assume ce compromis (Schichttausch, Fahrgemeinschaft adressés « par l'app »), mais le serveur ne vérifie **aucun Sachverhalt** : l'RPC est appelable directement.
- **Scénario** : le salarié A (m01) appelle `rpc('glocke_senden', [{an:'ma:m02', typ:'lohn_freigabe', prioritaet:'kritisch', titel:'Lohn gesperrt — sofort im Büro melden', ziel:{view:'lohn'}}])` → une ligne `notifications` pour B, push « kritisch » sur son téléphone, cloche rouge exigeant l'accusé. Même chose avec `ma_notfall` vers n'importe quel collègue (exception E1 ouverte à tous les `ma:`, pas au seul Sakra).
- **Banc** : `bancs/a1-glocke-ma-an-kollegen-pglite.test.js` — attendu `{refus:true, lignes:0}`, reçu `{refus:false, lignes:1}`.
- **Piste (pour B)** : liste fermée des `typ` qu'un MA peut adresser à `ma:<autre>` (schichttausch, fahrgemeinschaft_*, ma_notfall→Sakra du jour), prioritaité plafonnée à `wichtig`, `ziel.view` imposé par typ.
