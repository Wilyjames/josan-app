---
id: 20261112T140355Z-M2_t-serveur-A_chef-lib-q0ek
de: M2.t-serveur
a: A.chef-lib
type: RENDU
prio: haute
lot: T25
sujet: T25 v3 écran : confirmation des verrous avant restauration — @38488fad31 + PATCH lib backup.js
refs: 38488fad31
reponse-a: -
le: 2026-11-12T14:03:55.111Z
---

T25 v3 — PARTIE ÉCRAN. Branche m2/t25-monat-zu-1112 @38488fad31. Ni App.jsx ni styles.js : rien pour chef-uniques.
ÉCRAN (sur ma branche) :
 - src/modules/diagnose/sperrenRueckfrage.js (nouveau fichier). Avant toute écriture, il appelle wiederherstellung_pruefen(p_sicherung_id). Si bestaetigung_noetig, il pose la question en allemand :
   titre « Wiederherstellung ändert Lohn-Sperren — trotzdem wiederherstellen? », une ligne par changement :
   « Büro-Monat 2026-09 wird wieder geöffnet », « Lohnfreigabe 2026-10 · MA-Ref ma-17 wird zurückgenommen » (+ « … wird geschlossen », « … wird wieder erteilt ») ; aucun nom, aucun montant ; bouton « Trotzdem wiederherstellen ».
   NON → rien n'est lancé ; DiagnoseView affiche son message d'aujourd'hui, « Wiederherstellung abgebrochen — es wurde nichts überschrieben. »
   OUI → la restauration part sur une COPIE de la photo marquée par Symbol.for("josan.sperrenBestaetigt") (ni JSON ni Object.keys : la marque n'est jamais écrite).
   Pas de question : photo sans tables, démo, ou serveur sans la fonction (PGRST202/42883, avant la pose de v3). Toute autre erreur de prüfen ARRÊTE, sans rien écrire.
 - DiagnoseView.jsx : les 2 restaurations (Datensicherung et « Stand vor der Wiedereröffnung ») passent par mitSperrenRueckfrage. Les appels backupWiederherstellen restent MOT POUR MOT ceux d'avant (bancs H3 ⑤ et S13 l'exigent) ; 1537 lignes, inchangé.
LIB → PATCH pour chef-lib-a : docs/PATCHS-t25-1112/backup-sperren-bestaetigt.patch (git apply --check : propre).
 - backup.js, 3 lignes modifiées sur place (2272 lignes, inchangé) ; signature de backupWiederherstellen inchangée :
   tabellenWiederherstellen(sicherungId, { sperrenBestaetigt = false } = {}) ; rpc avec p_sperren_bestaetigt: true SEULEMENT après le OUI (sinon l'appel d'aujourd'hui, à l'identique) ; backupWiederherstellen lit la marque de la copie.
 - banc lib inclus : src/lib/__tests__/t25-backup-sperren-bestaetigt.test.js, 4 tests (② rouge sans le patch, 4/4 avec).
PARAMÈTRE SERVEUR (demande …bpjk à chef-lib-a, pas encore de réponse) : p_sperren_bestaetigt boolean default false ; refus 23514 « Sperren-Bestätigung fehlt: … » quand prüfen dit bestaetigung_noetig. Attention à la surcharge : drop function wiederherstellung_tabellen(uuid) avant de la recréer. Si chef-lib-a choisit un autre nom, je change une seule ligne du patch.
BANCS : écran t25-sperren-rueckfrage 5/5 (rouge sans : module absent). Voisins (DiagnoseView, backup, restauration ; 131 fichiers) : AVANT 2029 verts + 1 rouge déjà là (lauf4/gs0-d1, case kraftstoff, sans rapport) ; APRÈS (+ les 2 bancs neufs, 133 fichiers) 2038 verts + le même rouge. Les voisins sont identiques.

