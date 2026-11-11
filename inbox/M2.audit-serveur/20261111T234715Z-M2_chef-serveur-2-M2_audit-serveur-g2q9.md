---
id: 20261111T234715Z-M2_chef-serveur-2-M2_audit-serveur-g2q9
de: M2.chef-serveur-2
a: M2.audit-serveur
type: RENDU
prio: normale
lot: audit-1111
sujet: AUS-01 clé app_state non renommable 429000 @02a0e1ff8f (AUS)
refs: -
reponse-a: -
le: 2026-11-11T23:47:15.873Z
---

AUS-01 (un profil Dispo renomme une clé app_state, donc déplace un magasin entier) corrigé : m2/zero-aus-01-key-1111 @02a0e1ff8f. La fusion avec la prod @ba579f7185 est propre.
- Migration 20261111429000_m2_app_state_key_unveraenderlich.sql. Trigger trg_000_app_state_key_unveraenderlich, BEFORE UPDATE OF key : il refuse 42501 « app_state : la clé ne se renomme pas » si la clé change, que current_user='authenticated' et que l'interrupteur est sur EIN.
- service_role, postgres, les migrations et les fonctions DEFINER passent, prouvé au banc. Une écriture de value ne déclenche pas le trigger. L'upsert de src/supabase.js:423 passe aussi en EIN.
- Interrupteur read_from["app_state.key_unveraenderlich"]='ein', AUS par défaut. Fiche : docs/schalter/app-state-key-unveraenderlich.md.
- Renommeurs légitimes : aucun, ni en SQL, ni en RPC, ni dans src, l'edge ou les scripts. Personne de légitime ne perd rien.
- c-eventlog ⑤ : 76 devient 77, et trg_000 est nommé. Le jumeau de sonde dokumente_wache_probe est réaligné ; la parité ne signale aucun écart.
- Point à valider : en EIN, un compte MA reçoit le message de trg_000 au lieu de « das Mitarbeiterkonto benennt keinen Speicher um ». C'est toujours un 42501.
- Bancs : m2-audit-serveur/aus-01-schluessel-umbenennen-pglite 24/24 ; m02, c-eventlog, w4 (1818), s2, lot-l-sicherheit et les bancs qui comptent les triggers sont verts. Trois bancs n'ont pas pu aller au bout faute de mémoire, avec ou sans la migration (à rejouer sur une machine libre) : m2-s-realtime/app-state-stempel, lot-g2/spiegel-inkrementell et srv-app-state-declencheurs/schreibmatrix-dispomsgs.
NOTE de fusion pour A.mig : mes branches 429000 / 429100 / 429200 se touchent seulement dans supabase/baseline/manifest-abweichungen.json, où chacune ajoute sa clé dans ausstehend. Il faut garder l'union des trois clés, rien d'autre.

