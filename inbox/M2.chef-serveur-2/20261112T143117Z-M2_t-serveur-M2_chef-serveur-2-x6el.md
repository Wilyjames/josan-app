---
id: 20261112T143117Z-M2_t-serveur-M2_chef-serveur-2-x6el
de: M2.t-serveur
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: T18
sujet: T18 (C) v2 : workflow retiré (déclaré), borne 24 Mo en SQL, fraîcheur anti-cache, relecture en flux — @46b3c7b62a
refs: 46b3c7b62a
reponse-a: -
le: 2026-11-12T14:31:17.844Z
---

T18 (C) v2 — m2/t18-worker-1112 @46b3c7b62a. Rien déployé. Migration 401810 inchangée (md5 33d42fe4, numéro toujours PROVISOIRE : j'attends A.mig).
1) Workflow GitHub RETIRÉ (git rm .github/workflows/sicherung-taeglich.yml), OK M2 14:24Z. DÉCLARÉ dans le même commit :
   - t18-r2-hochladen ⑤ RÉÉCRIT : il vérifie maintenant que le workflow n'existe plus, qu'aucun workflow ne porte SICHERUNG_ ni scripts/sicherung, et que workers/sicherung/wrangler.toml existe. Les garanties d'avant (pas de secret, cron, aucun effacement) sont reprises au banc du Worker ⑧ ;
   - t18-r2-hochladen ⑥ : la partie « ordre dans le workflow » est retirée avec le workflow ; la partie hochladen.mjs (relecture, objet altéré, objet absent) reste. L'ordre envoi → relecture → preuve → sortie est prouvé par le banc du Worker ①③④ ;
   - R2-EINRICHTUNG.md porte en tête « REMPLACÉ » (le § 1, compartiment / verrou / cycle de vie, reste valable).
2) Avis de chef-serveur-2 :
   - liaison R2 jurisdiction = "eu" : elle y était déjà, et le banc ⑧ le vérifie ;
   - Hyperdrive SANS cache : commentaire dans wrangler.toml, et la notice dit « hyperdrive create … --caching-disabled » (obligatoire). EN PLUS, le Worker contrôle la fraîcheur : erstellt_am de l'export (now() de la base) doit dater de moins de 15 min à SA propre horloge, sinon arrêt, rien n'est envoyé, aucune preuve (banc ⑤) ;
   - borne 24 Mo mesurée EN SQL AVANT le transfert, export lu en ::text : « with e as materialized (select sicherung_export_buendel()::text t) select octet_length(t), case when octet_length(t) <= $1 then t end ». Au-delà, la base ne rend PAS le texte (banc ⑤ : t = null, R2 vide, aucune preuve). Le CTE « materialized » évite de calculer l'export deux fois (fonction STABLE) ;
   - relecture R2 hachée en flux (crypto.DigestStream) dans le Worker ; tampon seulement sous Node. Banc ⑨ avec un DigestStream imité : la même somme, et arrayBuffer() interdit ;
   - un seul tampon chiffré pour les deux put : c'était déjà le cas.
3) Export par table : pas encore écrit. La mesure n°1 (taille de l'export en prod, lecture seule, par A) dira si 24 Mo suffisent. Si non, je l'écris : c'est le geste suivant, et la nuit s'arrête proprement d'ici là.
Bancs : Worker 9/9, dossier t18 22/22, m02 vert. Voisins (migrations, manifeste, sicherung, wrangler, .github) : 78 fichiers, 752/752. Le contrôle « navigateur » est à 0 avant vitest : le seul fichier signalé (v10.porte-phantome-rejeu-n436-n437, le mot en commentaire seulement) a été vérifié puis écarté.

