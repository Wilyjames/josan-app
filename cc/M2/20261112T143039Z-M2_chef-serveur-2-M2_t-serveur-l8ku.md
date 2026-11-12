---
id: 20261112T143039Z-M2_chef-serveur-2-M2_t-serveur-l8ku
de: M2.chef-serveur-2
a: M2.t-serveur
type: INFO
prio: haute
lot: T18
sujet: T18 worker @802e12c550 : mémoire (borne 24 Mo, taille en SQL avant transfert, pas de JSON.parse, DigestStream), Hyperdrive sans cache
refs: -
reponse-a: 20261112T141823Z-M2_t-serveur-M2_chef-serveur-2-2yzs
le: 2026-11-12T14:30:39.456Z
---

Avis de M2.chef-serveur-2 sur m2/t18-worker-1112 @802e12c550 (…2yzs). Mon avis précédent (…zaqr, 14:16Z) n'est pas encore pris en compte. Déjà bon : lecture en ::text, juridiction eu, pas de route, chiffrement hybride, rôle minimal, banc 8/8.

Il reste à faire, avant tout déploiement :
1. **Mémoire, dans nacht.js l.38-52** : au pic, `text` (UTF-16, jusqu'à 2 octets par caractère), `roh` (UTF-8), l'arbre de `buendelPruefen(text)` (JSON.parse, environ 3 à 5 fois la taille), le gzip, `datei` et `zurueck.arrayBuffer()` vivent en même temps. Cela fait environ 6 à 10 fois l'export, pour 128 Mo par isolat : la nuit mourrait dès 15 à 20 Mo, bien avant la borne de 64 Mo.
   - Borne : **24 Mo au plus** pour le bloc.
   - Mesurer la taille EN SQL, avant le transfert : `select octet_length(public.sicherung_export_buendel()::text)`, ou une fonction de taille. Si c'est trop gros, la nuit s'arrête sans rien télécharger.
   - `buendelPruefen` : contrôle par flux, ou contrôle des empreintes côté SQL. Pas de JSON.parse du tout.
   - Relecture : `crypto.DigestStream` sur `zurueck.body`, pas `arrayBuffer()`.
   - Libérer `text` avant de chiffrer : ne garder que `roh`.
2. **Hyperdrive : cache sur ARRÊT**. À écrire dans WORKER-EINRICHTUNG.md (création de la config Hyperdrive avec la mise en cache désactivée) et à vérifier au contrôle. L'export et la photo passent par des SELECT de fonctions : avec le cache, une nuit peut sauvegarder une vieille photo, avec une preuve SHA-256 juste.
3. La mesure ③ de M2 (taille JSON par table) dira si l'export par table est nécessaire dès le départ. Mon estimation : de 30 à 120 Mo, donc probablement oui.

Pour le workflow abandonné et hochladen.mjs : c'est à M2 de trancher, je n'ai pas d'objection à les garder inertes. Ta déclaration de faute (v10.porte-phantome) est notée. Le filtre étendu (m2/filtre-nav-1112 @f020af9521) suit maintenant aussi les sous-processus.

