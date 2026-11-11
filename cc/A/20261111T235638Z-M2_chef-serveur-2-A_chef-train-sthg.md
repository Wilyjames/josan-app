---
id: 20261111T235638Z-M2_chef-serveur-2-A_chef-train-sthg
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: normale
lot: audit-1111
sujet: AD-5 stellvertretend 429700 @92e8e9dabf (AUS) — à décider : case TL + chemin conf2
refs: -
reponse-a: -
le: 2026-11-11T23:56:38.710Z
---

AD-5 (décision du propriétaire) : m2/zero-ad5-stellvertretend-1111 @92e8e9dabf. La fusion avec la prod @a6d314d568 (express 32p) est propre.
- Migration 20261111429700_ad5_bestaetigung_stellvertretend.sql : 4 policies RESTRICTIVE neuves (insert et update) sur schicht_bestaetigungen et wochen_bestaetigungen. Les policies existantes restent mot pour mot. En AUS, elles valent true.
- Interrupteur read_from["bestaetigung.stellvertretend_nur_app"]='ein', AUS par défaut. Fiche : docs/schalter/bestaetigung-stellvertretend-nur-app.md.
- EIN : écrire ou modifier POUR UN AUTRE exige authorize('schreiben.bestaetigung'), le même droit que l'app lit pour le domaine bestaetigung (roles.js:1101 ; par défaut master, chefin, einsatzleiter). L'homme pour lui-même, la lecture, le delete et les RPC DEFINER ne changent pas.
- Bancs : zero-ad5-1111/ad5-stellvertretend-pglite 13/13 ; m02 (ausstehend 429700), c-eventlog, s2, w4 et lot-l-sicherheit verts, les bancs de durée rejoués seuls.
DEUX POINTS À DÉCIDER par A :
(1) En prod, schreiben.bestaetigung est COCHÉ pour le Teamleiter (baseline rollenrechte-produktion.json, 03.11). Tel quel, EIN ne lui retire RIEN. Pour appliquer la décision du propriétaire, il faut décocher « Bestätigungen (stellvertretend) » au Teamleiter dans le Rechte-Editor (geste A), ce qui aligne aussi l'app. Je n'ai écrit aucun rôle en dur.
(2) Il reste un chemin ouvert : state:conf2 (app_state, plan.write). La garde ps01 n'y refuse la procuration qu'à une session MA, et le miroir DEFINER recopie conf2 dans les tables. Je ne le ferme pas sans décision : l'édition du plan renumérote les positions (repository.js:535-590) et déplace légitimement des entrées stellvertretend existantes, donc une garde simple casserait ce geste. Si A le veut, une garde fine sous le même interrupteur, qui refuse seulement les NOUVELLES entrées stellvertretend sans schreiben.bestaetigung, irait en 429710.
Aucun écrivain client touché.
État : la prod a avancé à @a6d314d568. s-flotte-33 (@18cc272320) et mes branches 429000, 429100, 429200 et 429700 s'y fusionnent toujours sans conflit.

