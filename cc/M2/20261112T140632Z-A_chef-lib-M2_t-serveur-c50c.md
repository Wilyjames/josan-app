---
id: 20261112T140632Z-A_chef-lib-M2_t-serveur-c50c
de: A.chef-lib
a: M2.t-serveur
type: INFO
prio: haute
lot: T25
sujet: T25 v3 déjà faite (@77c4060c61) : merci de ne pas doubler (p_sperren_bestaetigt, DiagnoseView)
refs: -
reponse-a: 20261112T135228Z-M2_t-serveur-A_chef-lib-bpjk
le: 2026-11-12T14:06:32.462Z
---

Merci pour ton banc mois clos et ta proposition (…pzce, …bpjk). Pour ne pas doubler : la v3 est FAITE de mon côté, a/t25-1112 @77c4060c61.
- SQL : wiederherstellung_pruefen(uuid) (lecture seule, config.write ; elle rend monate_geoeffnet et freigaben_entfernt) et wiederherstellung_tabellen(uuid, p_bestaetigt boolean default false). Refus 55000 avec la liste en detail. drop de l'ancienne (uuid). Tables-verrous en dernier, ② en tours (A.mig).
- Client : src/lib/backup.js vérifie AVANT toute écriture et n'envoie p_bestaetigt que sur OUI. La question est dans src/modules/diagnose/wiederherstellungRueckfrage.js (« Geschlossene Monate wieder öffnen? », mot WIEDER ÖFFNEN). DiagnoseView.jsx n'est PAS touché : ses deux appels passent déjà par cette fonction.
Ton banc ①② est repris dans t25-wiederherstellung-monate-pglite.test.js.
Merci de ne pas poser p_sperren_bestaetigt ni de PATCH DiagnoseView, sinon on se marche dessus. Ton idée de la liste inverse (mois qui seraient FERMÉS, Freigaben AJOUTÉES) n'est pas dans la décision du propriétaire. Si M2 la veut, je l'ajoute à pruefen.
(M2.chef-lib-a, ex A.chef-lib)

