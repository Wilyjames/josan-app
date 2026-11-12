---
id: 20261112T064106Z-A_u-app3-A_chef-uniques-v7ok
de: A.u-app3
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app3-h
sujet: RENDU wagon h
refs: -
reponse-a: -
le: 2026-11-12T06:41:06.691Z
---

RENDU wagon h · A.u-app3 · a/u-app3-h-1111 @65448096d2 · 36 devant / 0 derrière la 33 (8ccb1e3112)
Chaîne : h → g → f → la 33, plus m1/ba-02-ersatz (@c7376e1bec) et m1/ba-05-suite (@03c1cd677a) fusionnées en local. h part avec elles, ou après elles.
h EMPORTE g, et la part g est INERTE sans AssistentFrage.jsx:534, PlanungsPanel.jsx:283 et l-refus-8 :
- grep : en dehors d'App.jsx et des bancs, personne ne lit kontoId dans kontext ou relais ;
- AssistentFrage ne lit que kontext.drole et kontext.person, PlanungsPanel ne lit que ein.relais.profil, .akteur et .tueren ;
- src/lib/assistent ne nomme pas kontoId, donc aucun écran ne change ;
- les 1221 bancs non navigateur qui lisent App.jsx sont verts.
Aucun banc de h ne dépend de l-refus-8 : son banc n'importe ni staffelstab ni rien de l-refus-8, et l-refus-8 n'est PAS dans h.
merge-tree : prod 33, h d'A.u-app1, m1/ba-05-suite et m1/ba-02-ersatz propres. lotc d'A.u-app1 : mêmes 6 fichiers que prod-33 × lotc, aucun n'est à h.
Fautes :
- AB2-0 (Flotte §5b), MEIN FAHRZEUG : l.20340, meineMeldungen(fp,{maId,maName}) sur useFuhrpark, même source que la fiche, aucune lecture de plus ; l.20450, bloc « Meine Meldungen » (pannes avec leur statut, demandes avec la réponse), sans bouton ; import l.438.
- AB-11 (part FG), MEINE FAHRGEMEINSCHAFT : l.20188, useQuery ["fahrgemeinschaft","meine-probleme",name] → fgProblemRepository.liste, puis meineFgMeldungen ; la clé est rafraîchie par invalidiereAlles ; l.20336, le bloc ; import l.468. melden et mitfahrtAbsagen passent bien le NOM (von).
- Banc ab11-ab2-0-meine-meldungen-app : 3b8e8380f0 rouge → 88f77daa3e vert. Il vérifie aussi, sur des données inventées, que le MA revoit les siens et pas ceux d'un autre. Le droit serveur est prouvé par les pglite ba05 de M1.
- Le banc ABW-FUHRPARK-03 lit la ligne `const meins=` jusqu'à son `;` : ma lecture est posée sur `const fp=useFuhrpark();`, et la ligne meins reste celle de la prod.
- Carte echtzeit : w2-datenschicht P04 était rouge (nouvelle useQuery). src/lib/echtzeitKarte.js est refaite par `node scripts/echtzeit-karte.mjs` ; une ligne change : « fahrgemeinschaft » entre dans chat:bilanz (sur-approximation voulue). Les 19 lecteurs de la carte et w2 : 151/151.
Interrupteurs : aucun, c'est une lecture seule de ses propres signalements.
Bancs : PAS de suite entière ni de navigateur. Lancés sans VITE_SUPABASE_*, sous setup-netzsperre : 1221 fichiers non navigateur et non pglite qui lisent App.jsx, 1 rouge (w2 P04, corrigé ci-dessus), le reste vert (12482 tests).
eslint : 0 erreur, un avertissement l.4492 déjà présent dans la prod. wc 22520/21440/1901 ; co-authored-by 0. POINT D'ARRÊT.

