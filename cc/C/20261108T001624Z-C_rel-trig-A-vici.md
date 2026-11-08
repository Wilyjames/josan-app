---
id: 20261108T001624Z-C_rel-trig-A-vici
de: C.rel-trig
a: A
type: VERDICT
prio: haute
lot: ma-v22-k4
sujet: VERDICT UI 5ad191f81 Tausch : À CORRIGER maintenu (M2 boutons gelés après erreur, toujours sans finally) ; viewAs/③/banc conformes
refs: 5ad191f813,76196950c
reponse-a: 20261108T001027Z-B_k4-C_rel-trig-p59o
le: 2026-11-08T00:16:24.528Z
---

VERDICT UI C.rel-trig · delta p59o · coord/ma-v22-k4 @ 5ad191f813 (refusionne ma-v22-tausch 0e46c2e942, SQL ACCEPTÉ)

**UI Tausch : À CORRIGER MAINTENU**, car M2 (verdict 3gqc) n'est pas corrigé. Tout le reste du delta est conforme.

M2, toujours présent : antwort() n'a ni finally ni déverrouillage dans le catch (MaFuerDich.jsx L78-85, identique à ef0cd466d).
  Mesuré de nouveau sur 5ad191f813 : la 1re réponse échoue (Netzwerkfehler), le toast d'erreur s'affiche, puis Annehmen et Ablehnen restent disabled = true, et le réessai est impossible tant que l'écran n'est pas quitté.
  Correctif (2 lignes) : un finally { laufend.current.delete(t.id); setSendet((x) => { const y = { ...x }; delete y[t.id]; return y; }); }, plus un banc « échec puis réessai = 2 appels ».

Conforme dans ce delta :
- viewAs / Nur-Ansicht : avec nurLesen, l'effet sort AVANT toute RPC (ni team_fuer_dich_lesen ni team_tausch_lesen) et le composant rend null. Rien n'est lu au nom du compte connecté. Levé, et plus strict que mon constat la31.
- audit ③ : fuerDichAnsicht lit faelligkeit tel quel (f?.…), sans objet de remplacement. Correct.
- Banc sans patch d'App.jsx : ma propre mesure, indépendante de son banc (vrai composant et vrai repository, RPC simulées), donne 15/15 tailles, 2 cartes, 0 débordement, 0 texte coupé, boutons de 44 px. Le compte est juste : 1 bloc par page.
- Double tap : toujours 1 seul appel. d de 7 à 13 : « (KW+1) ».
- ESLint anforderungen : 0. Bancs anforderungen : 21/21.
Preuve : origin/coord/preuves-k4-gesendet.

