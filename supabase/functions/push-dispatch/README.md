# push-dispatch — fan-out Web Push VAPID (PLAN-V2 §5, P2)

Lit les `notifications` réclamées par l'horloge (`push_faellige_beanspruchen`),
envoie un Web Push à chaque `push_subscription` du destinataire, purge les
endpoints morts (404/410) et rend son verdict à la base
(`push_ergebnis_melden`). Idempotente : deux tours ne prennent jamais la même
ligne (réservation `push_beansprucht_bis`), et un appareil déjà servi n'est pas
servi deux fois (`push_rest`).

Payload envoyé (aligné sur `public/sw.js` et `src/modules/notifications/push.js`) :

```json
{ "titel": "…", "text": "…", "url": "/?notif=<id>", "id": "<id>", "prioritaet": "wichtig", "tag": "josan-<uuid>" }
```

`id` et `url` portent la `quelle_id` de l'avis quand elle existe — c'est la
seule clé que la cloche en mode KV sait retrouver ; `tag` garde l'id de la
ligne, parce que l'idempotence porte sur la ligne.

## 0. Ce qui tient la chaîne (24.09.2026)

Trois pièces, et seulement elles :

1. **Les clés VAPID**, posées dans les deux mondes par un seul geste.
2. **Les deux migrations** `20260925090000_push_kette_zustellung.sql` (la
   livraison) et `20260925090100_push_kette_die_uhr.sql` (l'horloge).
3. **L'interrupteur**, levé par `push-uhr-stellen.mjs`.

**Il n'y a AUCUN secret d'appel à poser.** L'horloge n'envoie jamais de secret :
elle signe un horodatage (HMAC-SHA256) avec un secret né dans Vault par
`gen_random_bytes` et qui ne quitte pas la base ; cette fonction PRÉSENTE la
signature reçue à `push_dispatch_tor`, et la base répond oui ou non. La fenêtre
est de deux minutes. `PUSH_DISPATCH_SECRET` n'existe plus nulle part — ni dans
les secrets de la fonction, ni dans Vault, ni dans un en-tête.

## 1. Les clés VAPID (un seul geste, les deux mondes)

```bash
node scripts/v10/balayage/push-schluessel-setzen.mjs beide              # lecture : ce qu'il ferait
node scripts/v10/balayage/push-schluessel-setzen.mjs beide --anwenden   # pose
```

La paire naît dans le processus. La clé privée part dans les secrets Supabase
(`VAPID_PRIVATE_KEY`) et ne s'imprime jamais ; la relecture compare les
empreintes sha256 que rend l'API. La clé publique remplace la seule ligne
`VITE_VAPID_PUBLIC_KEY` de `.env` (sauvegarde `.env.bak-<date>` d'abord). Un
monde qui porte déjà une paire n'est pas écrasé sans `--ersetzen`. Le sujet par
défaut est le contact de l'Impressum.

**UNE SEULE PAIRE vaut pour les deux mondes** : le build est unique et ne porte
qu'une clé publique. Ne pas la régénérer ensuite — tous les abonnements déjà
pris deviendraient invalides.

La clé publique posée dans `.env` part dans TOUT déploiement fait depuis ce
fichier, production comprise : la carte Profil › Benachrichtigungen des salariés
offre alors l'abonnement. L'appareil s'enregistre au serveur dans tous les cas
(`push_geraet_eintragen`), quel que soit le backend de LECTURE de la cloche —
les no-op « kv » sont partis le 24.09. Mais la carte ne dit « aktiv » que si
`push_kette_bereit()` dit vrai dans CE monde.

## 2. Les deux migrations

```bash
# lecture d'abord : sans --anwenden, l'outil dit ce qu'il ferait et s'arrête
node scripts/v10/balayage/migration-anwenden.mjs <monde> \
  supabase/migrations/20260925090000_push_kette_zustellung.sql
node scripts/v10/balayage/migration-anwenden.mjs <monde> \
  supabase/migrations/20260925090000_push_kette_zustellung.sql --anwenden

node scripts/v10/balayage/migration-anwenden.mjs <monde> \
  supabase/migrations/20260925090100_push_kette_die_uhr.sql --anwenden
```

La première referme les portes d'écriture, ajoute l'état de livraison, crée
`push_uhr` (éteinte), les deux portes d'appareil, le secret dans Vault et
`push_kette_bereit()`. Appliquée seule, **elle ne pousse rien** : ni pg_net ni
horloge. Elle solde aussi l'arriéré une fois, à la première application.

La seconde crée `pg_cron` et `pg_net`, retire `usage`/`execute` du schéma `net`
à `anon` et `authenticated`, et planifie deux tâches : `push-uhr` (chaque
minute) et `push-uhr-kehraus` (3h17). L'interrupteur reste bas.

## 3. Déployer les fonctions de bord

```bash
node scripts/v10/balayage/rz-fonction-deployer.mjs <monde> push-dispatch --no-verify-jwt
node scripts/v10/balayage/rz-fonction-deployer.mjs <monde> notify
node scripts/v10/balayage/rz-fonction-deployer.mjs <monde> backfill
```

`--no-verify-jwt` est nécessaire pour `push-dispatch` : l'horloge appelle depuis
la base et ne présente **aucun** JWT — elle présente `x-push-zeit` et
`x-push-sig`. `notify` garde sa porte JWT (elle est appelée par le navigateur
d'un salarié connecté).

`backfill` doit être redéployé **après** la migration `…_zustellung` et
**avant** toute nouvelle reprise : sa phase 3 arme désormais `p_vor_start`, sans
quoi une reprise du KV ferait vibrer tous les téléphones abonnés pour l'historique.

**Il n'y a pas de test manuel par `curl`** : la signature est horodatée et ne
vaut que deux minutes, et la fabriquer à la main demanderait de sortir le secret
de Vault. La sonde est le geste du §4.

## 4. Allumer, et le prouver

```bash
node scripts/v10/balayage/push-uhr-stellen.mjs <monde>              # lecture : il NOMME ce qui manque
node scripts/v10/balayage/push-uhr-stellen.mjs <monde> --anwenden   # pose l'adresse, lève l'interrupteur
```

Il pose `push_uhr.dispatch_url`, lève `aktiv`, et tire une **sonde** qui éprouve
le trajet de bout en bout — porte, clés, base — **sans livrer un seul avis**.
L'horloge en retire une toutes les quinze minutes : c'est ce qui permet à la
carte de dire « aktiv » sans mentir, même quand personne n'écrit.

Surveillance :

```sql
select public.push_kette_bereit();
select * from cron.job_run_details order by start_time desc limit 20;
select id, aktiv, letzter_tick, letzter_aufruf, letzter_lauf, letzter_erfolg,
       letzter_lauf_ok, letzter_grund from public.push_uhr;
```

**Éteindre**, à n'importe quelle étape : `update public.push_uhr set aktiv = false
where id = 1;`. Aucun appel ne part, la cloche de l'app continue de tout montrer,
et la carte redevient honnêtement « nicht_bereit ». C'est un geste de DONNÉE, pas
de schéma : rien à défaire.

## 5. Chaîne complète (rappel)

1. Un avis naît — côté client (`notify`, miroir push) ou côté serveur
   (`benachrichtige_*` sous trigger) : ligne `notifications`,
   `push_gesendet_am` null.
2. `cron` → `push_uhr_ticken()` chaque minute : ménage en SQL (avis sans
   destinataire, retirés, périmés au-delà de six heures, sans abonnement), puis
   `net.http_post` signé **seulement** s'il y a quelque chose à livrer ou pour
   la sonde des quinze minutes.
3. Cette fonction → `push_faellige_beanspruchen` → Web Push chiffré vers les
   endpoints du destinataire → `push_ergebnis_melden`.
4. `public/sw.js` handler `push` → notification système ; `notificationclick` →
   focus/ouvre `data.url` (`/?notif=<id>`, lue par `tieflinkLesen`).

## Dépannage

- `401 Nicht autorisiert` : signature absente, mal formée ou hors fenêtre
  (deux minutes) — ou le secret de Vault a changé sans que la base le sache.
  `push_uhr.letzter_grund` le nomme (`geheimnis_fehlt`, `http_401`).
- `VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY fehlen` : secrets non posés (§1).
- `push_kette_bereit()` rend `eingerichtet: false` : lire les booléens qu'elle
  rend — interrupteur, adresse, horloge planifiée, secret présent.
- `url_fehlt` / `pg_net_fehlt` dans `push_uhr.letzter_grund` : §4 pas joué, ou
  migration de l'horloge pas appliquée.
- Poussé mais rien ne s'affiche : la subscription du navigateur date d'une
  autre clé VAPID (`abgelehnt_am` posé — l'appareil se réabonne au prochain
  chargement), ou iOS sans installation écran d'accueil (le push iOS exige la
  PWA installée, §4.5).
- Beaucoup de `geloescht` : normal après un changement de clés — les
  subscriptions mortes se purgent toutes seules.

## 11.11.2026 · M2.s-edge — un abonnement mort est archivé (S-EDGE-01), le tour a une montre (S-EDGE-02)

- ⑤ ne supprime plus : la fonction appelle `public.push_abos_archivieren(p_ids, 'tot')` (migration
  `20261111427000_s_edge_push_abos_archiv.sql`). La ligne quitte `push_subscriptions` et entre dans
  `push_subscriptions_archiv`, sans ses clés. Migration absente : la fonction marque `abgelehnt_am` et ne supprime rien.
- Ordre de pose : la migration d'abord, la fonction ensuite (`--no-verify-jwt`, comme avant).
- Chaque envoi a un délai de 10 s ; le tour s'arrête d'envoyer après 100 s (les lignes restantes gardent leur
  réservation de trois minutes et sont reprises au tour suivant ; compteur `aufgeschoben` dans le pouls).
- Bancs : `src/__tests__/m2-s-edge/push-dispatch.test.js`, `…/push-dispatch-archiv-pglite.test.js`.
