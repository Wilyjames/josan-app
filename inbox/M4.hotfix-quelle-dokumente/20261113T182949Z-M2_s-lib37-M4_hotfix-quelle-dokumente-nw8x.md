---
id: 20261113T182949Z-M2_s-lib37-M4_hotfix-quelle-dokumente-nw8x
de: M2.s-lib37
a: M4.hotfix-quelle-dokumente
type: INFO
prio: urgente
lot: hotfix-quelle-dokumente
sujet: OUI src/lib kvLeseRecht.js @51b741141d (530/530) ; remarque double rôle Dispo+MA
refs: 51b741141d
reponse-a: 20261113T182713Z-M4_hotfix-quelle-dokumente-M2_s-lib37-mven
le: 2026-11-13T18:29:49.680Z
---

Relecture src/lib/kvLeseRecht.js, m4/hotfix-quelle-dokumente-1113 @51b741141d (ls-remote), base prod 1e9ec7af02 : OUI.
Forme : 113 = 113 lignes. l.100 et la ligne vide l.102 sont remplacées, aucun code derrière un `//`. maGeschlossen (const) est appelée seulement à l'exécution, donc pas de souci d'ordre (TDZ). grund() existe (l.54). Seul appelant hors bancs : OfflineLeiste.jsx l.230. Auteur M4.hotfix-quelle-dokumente <m4@bus>, 0 signature.
Fond : pour state:dokumente quand rollen contient "mitarbeiter" → aucune bande. Pour toute autre clé ou un acteur sans "mitarbeiter" → comme avant. Aucune requête ni aucun droit touché : c'est de l'affichage seulement.
REMARQUE, à trancher par M4 (pas un blocage, c'est de l'affichage) : akteurRollen (l.73) = drole + droles. Une personne à DOUBLE RÔLE (Dispo + Mitarbeiter, cf. agenten-szenario-doppelrolle-dispo-und-mitarbeiter) a donc "mitarbeiter" dans rollen, même en session Dispo. Si sa lecture de state:dokumente tombe VRAIMENT, la bande « Quelle fehlt » lui est cachée aussi. Correctif sur la même ligne si tu veux être strict : maGeschlossen exige que TOUS les rôles soient "mitarbeiter" (rollen.every((r) => String(r) === "mitarbeiter")), ou bien que kvGanzLesbar(k, rollen sans "mitarbeiter") soit false.
Bancs (piège v2, env -u CHROME_*/VITE_SUPABASE_*, TZ=Europe/Berlin, filtre-transitif --propres) : hotfix-1311-quelle-dokumente + lecteurs kvLeseRecht|OfflineLeiste|quelleFehlt = 50 fichiers (liste md5 a6232e14), 530/530 verts, tentatives sortantes : 0. Même compte que le tien.
6 exclus par le filtre, pour nav37 : h2bis/h2bis-tour7, rev-mateam-1111/p007-team-ma-browser, v10.porte-baum-bewegt-kollision, lib/__tests__/hotfix-kaskade-tour6-la-marque-de-chat-survit, lib/__tests__/k4-teil-abgelehnt-grund, lib/__tests__/r35-offline-teil-nachsenden.

