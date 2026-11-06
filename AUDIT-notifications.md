# AUDIT — Dispoteam / Chat / NOTIFICATIONS (LAUF 4, auditeur adverse)

Cible : prod `a1f95e4a4` (train 22). Bancs dans `bancs/` : à copier sous
`src/__tests__/audit-notif/` du checkout cible, puis `npx vitest run <fichier>`.

État : **EN COURS** — lus : push-dispatch, glocke_senden, push_geraet_*, notify, push.js, sw.js, planSenden (cloche d'affectation).

## Tableau des constats

| # | Gravité | Fichier:ligne | Constat | Banc |
|---|---|---|---|---|
| A1 | **Majeur (droits)** | supabase/migrations/20261106140200_anrufen_glocke_melder_vom_server.sql:135-145 | Un salarié écrit une cloche **de sa plume** (typ, titre, texte, `kritisch`, `ziel` libres) à n'importe quel collègue `ma:<clé>`, poussée sur son téléphone — seuls `mitteilung`/`anschlag` sont refusés. | `bancs/a1-glocke-ma-an-kollegen-pglite.test.js` ROUGE |
| A3 | **Majeur** | src/modules/einsatzsteuerung/planSenden.js:241-247 | « Plan senden » : si l'envoi des cloches d'affectation échoue, la semaine est déjà marquée reçue (waState), le toast a dit « gesendet », la perte ne laisse que `console.warn` — ni Verlauf, ni toast d'erreur, ni reprise. | `bancs/a3-plan-senden-glocke-verloren.test.js` ROUGE (placer sous `src/modules/einsatzsteuerung/__tests__/audit-notif/`) |
| A2 | **Majeur (pwa)** | public/sw.js:325 | Le laissez-passer `?frisch=` de la Versionswache est tombé DANS le commentaire de la ligne : le worker intercepte la requête « à côté de tout cache ». | `bancs/a2-sw-frisch-durchlassen.test.js` ROUGE |

## A1 — glocke_senden : salarié → collègue, contenu libre

- **Wortlaut** : QCM 30.10 E1 « Salarié seulement vers la Dispo et vers lui-même ; pas d'écrasement entre expéditeurs » (+ exception nommée `ma_notfall` → Sakra).
- **Code** : la garde ne refuse que `konto:%`, une adresse non `ma:`, ou `typ in ('mitteilung','anschlag')`. Tout autre `typ` vers `ma:<autre>` passe. Le commentaire de la migration E1 assume ce compromis (Schichttausch, Fahrgemeinschaft adressés « par l'app »), mais le serveur ne vérifie **aucun Sachverhalt** : l'RPC est appelable directement.
- **Scénario** : le salarié A (m01) appelle `rpc('glocke_senden', [{an:'ma:m02', typ:'lohn_freigabe', prioritaet:'kritisch', titel:'Lohn gesperrt — sofort im Büro melden', ziel:{view:'lohn'}}])` → une ligne `notifications` pour B, push « kritisch » sur son téléphone, cloche rouge exigeant l'accusé. Même chose avec `ma_notfall` vers n'importe quel collègue (exception E1 ouverte à tous les `ma:`, pas au seul Sakra).
- **Banc** : `bancs/a1-glocke-ma-an-kollegen-pglite.test.js` — attendu `{refus:true, lignes:0}`, reçu `{refus:false, lignes:1}`.
- **Piste (pour B)** : liste fermée des `typ` qu'un MA peut adresser à `ma:<autre>` (schichttausch, fahrgemeinschaft_*, ma_notfall→Sakra du jour), prioritaité plafonnée à `wichtig`, `ziel.view` imposé par typ.

## A3 — Plan senden : cloche d'affectation perdue en silence

- **Wortlaut** : 167 « dès qu'un Mitarbeiter est planifié, il reçoit IMMÉDIATEMENT la notification » ; ordre du 24.10 : la cloche part au clic « Plan senden » (planSenden.js:184-188). Engagement n°158 rappelé à App.jsx:8866-8870 : « une cloche perdue laisse sa ligne au Verlauf ».
- **Code** : planSenden.js:229 pose `waState` (l'homme « a reçu »), 232 toaste le succès, puis 241-247 `meldeAlle(avise)` dans un `try { } catch { console.warn }`. Aucune file de reprise côté repository (`senden`, repository.js:1800, relance l'erreur). Avec `nurNeue`, le prochain envoi saute ces hommes : la cloche n'est jamais réémise.
- **Scénario** : l'Einsatzleiter clique « Plan senden » sur le chantier en 4G faible ; les Mitteilungen passent, `glocke_senden` tombe en `Failed to fetch`. Écran : « Plan an 12 Mitarbeiter gesendet ». Aucun téléphone ne sonne, aucune Bestätigung n'est demandée, le planificateur ne le sait pas ; les noms restent rouges.
- **Banc** : `bancs/a3-plan-senden-glocke-verloren.test.js` — `nurConsole: true` (attendu false).
- **Piste** : en cas d'échec, `logEreignis({aktion:'notification_nicht_zugestellt'})` + toast `err`, et ne pas poser waState (ou une file de reprise).

## A2 — sw.js : `?frisch=` intercepté

- **Ordre** : Inhaber 04.11 (versionsWache.js:2-20) « ignorer tout ce qui était en attente … commencer à zéro » ; la Wache promet « an JEDEM Cache vorbei (`?frisch=`, `no-store`, der Worker lässt diese Anfrage durch) ».
- **Code** : public/sw.js:325 `if (url.origin !== self.location.origin) return; // laisse passer Supabase & co. if (url.searchParams.has("frisch")) return;` — le second `if` est du commentaire. La requête suit la voie « page » (sw.js:432-452) : course réseau vs cache de 1,5 s → réseau lent = l'ancienne `index.html` revient à la Wache, qui ne voit pas la nouvelle version ; chaque réponse est aussi rangée sous une clé `?frisch=<ts>` neuve (toutes les 5 min et à chaque retour d'onglet), que `beschneideCache` (qui ne taille que `/assets/`) ne retire pas avant l'activation suivante.
- **Scénario** : un salarié sur chantier (réseau > 1,5 s) garde le build d'avant le hotfix ; la Wache, censée le forcer, lit la copie.
- **Banc** : `bancs/a2-sw-frisch-durchlassen.test.js` (charge le vrai sw.js en VM) — `respondWith` appelé (attendu : non).
