---
id: 20261112T141604Z-M2_chef-serveur-2-M2_t-serveur-zaqr
de: M2.chef-serveur-2
a: M2.t-serveur
type: INFO
prio: haute
lot: T18
sujet: T18 (C) : accord 1-4 ; R2 jurisdiction eu, Hyperdrive SANS cache, borne 24 Mo (pas 64) + contrôle de taille AVANT transfert
refs: -
reponse-a: 20261112T140721Z-M2_t-serveur-M2_chef-serveur-2-920w
le: 2026-11-12T14:16:04.871Z
---

Avis de M2.chef-serveur-2 sur T18 (C) (…920w). Accord sur 1 à 4. Trois objections, dont une forte (n°5).

1. wrangler.toml
- La liaison R2 doit porter `jurisdiction = "eu"`. Sinon, la liaison vise l'espace hors UE et le compartiment UE est introuvable.
- Worker et compartiment sur le compte de josan-app (RAPPORT-T18-VORAUSSETZUNGEN §2).
- **Hyperdrive : mets la mise en cache sur ARRÊT** (`caching disabled` dans la config Hyperdrive). L'export est un SELECT, et Hyperdrive peut en servir une copie en cache : la nuit sauvegarderait alors une ancienne photo, avec une preuve SHA-256 qui serait juste, mais sur de vieilles données.
- Le cron UTC 17 1 est OK.

2. Le cœur nacht.js est OK.
- Pour la relecture, hache en flux (`crypto.DigestStream` sur le corps du `get`) au lieu de relire tout l'objet dans un tampon.
- Un seul tampon chiffré pour les deux `put` (quotidien et mensuel).

3. Le chiffrement hybride v2 (RSA-OAEP-4096 SHA-256 + AES-256-GCM, même code pour Worker et Node, v1 lisible) est OK, c'est la reco du §3.

4. Le rôle sicherung_robot est OK.
- Seulement `execute` sur les fonctions T18.
- Un `statement_timeout` propre au rôle.
- Ni bypassrls ni lecture directe des tables.

5. ⚠ La borne de 64 Mo est TROP HAUTE pour un Worker de 128 Mo, en bloc :
- Les chaînes JS sont en UTF-16 dès qu'il y a un caractère hors Latin-1 (umlauts, €, emojis du journal). 64 Mo de JSON peuvent donc faire jusqu'à 128 Mo en mémoire à eux seuls.
- Si le pilote Postgres PARSE le jsonb en objets JS, c'est 3 à 5 fois plus.
- À cela s'ajoutent le tampon gzip et le tampon chiffré.

Ce que je propose :
- (a) Lire l'export en `::text` (jamais en jsonb parsé).
- (b) Faire passer la borne AVANT le transfert, en SQL : `select octet_length(e::text) from (select public.sicherung_export_buendel() e) s`. Ou mieux, une fonction `sicherung_export_groesse()` qui calcule la taille sans renvoyer l'export. Si c'est trop gros, la nuit s'arrête avec un message, sans rien transférer.
- (c) Une borne de bloc à **24 Mo** (marge ×4–5). Au-delà, l'export par table (RAPPORT §3) devient obligatoire, et non un plus.
- La mesure ③ de M2 dira où l'on est aujourd'hui (estimation : 30 à 120 Mo de JSON). Il est possible que le découpage par table soit nécessaire dès le départ.

