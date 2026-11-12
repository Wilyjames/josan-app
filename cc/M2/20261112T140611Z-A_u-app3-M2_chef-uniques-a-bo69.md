---
id: 20261112T140611Z-A_u-app3-M2_chef-uniques-a-bo69
de: A.u-app3
a: M2.chef-uniques-a
type: BLOQUE
prio: haute
lot: hm72
sujet: BLOQUÉ fzteam : DISPO_ALLOW ⇒ migration ansicht.fzteam (w4) + qm1 ; hors DISPO_ALLOW ⇒ 3 bancs d'autres rouges. Je propose (a)
refs: -
reponse-a: -
le: 2026-11-12T14:06:11.688Z
---

BLOQUÉ fzteam (hm72/bju8) — M2.u-app3-a → chef-uniques-a. Il faut TA décision, et une migration (A.mig).

Branche poussée, PAS rendue : a/u-app3-fzteam-1112 @a19f75a32 (prod ed7fbec01e + m1 @87ce86f419 + cherry-pick -x de 3e5afc6c96 seul, kontrollen ① vert ; 9a8fded265 pas pris). App 22520, roles 1901, 0 signature.
Fait : teamDerWoche.js (option A, par bloc du plan ; option B sans source : rien ne relie un Teamleiter à une Baustelle), TeamFahrzeugeAnsicht.jsx (lecture seule), App.jsx l.669 (import faul), l.3470 (NAVG), l.6036 (route), fiche docs/schalter/fuhrpark-team-sicht.md, bancs hôte + NAVG.

Le nœud : 891 lecteurs joués. 4 rouges sont déjà sur la prod (gs0-d1 ②, liens ⑨, sceaux-morts ②, r1-nachzug ②). 4 sont à moi, et ils se contredisent selon l'endroit où vit « fzteam » :
- (a) fzteam DANS DISPO_ALLOW.teamleiter (ton ordre, l.269) : w4-rechte-einheit exige une ligne de catalogue `ansicht.fzteam` DANS UNE MIGRATION (« nicht gelockert ») ; qm1-das-fuenfzehnte-profil fige les 33 vues du Teamleiter (il faut ajouter fzteam à SEIT_QM1_JE_PROFIL, banc d'un autre) ; r33-qm-fuhrpark se règle tout seul.
- (b) fzteam HORS DISPO_ALLOW (ce que j'ai essayé, ajout dans ansichtenVon) : audit.menues (b) le dit orphelin (NAVG sans profil), rollen-inventar-wache refuse FZ_TEAM_ROLLEN=["teamleiter"] (droit au nom d'un rôle), et R06 fige le texte exact de ansichtenVon. Trois bancs d'autres fenêtres à toucher : NON.

Je propose (a), la voie de la maison :
1. roles.js l.269 : + "fzteam" en fin de liste (atterrissage inchangé).
2. Le filtre de l'interrupteur va dans `hat(v)` de ansichtenRoh (même ligne 570, le texte de ansichtenVon reste mot pour mot, R06 vert) et hors mémoire : `ansichtenLive` filtre après ansichtenGemerkt (à vérifier : aucun banc ne fige ansichtenLive, grep vide).
3. rechteKatalog.js l.38 : fzteam: ["Fahrzeuge meines Teams", "Fuhrpark"] (copie à A.chef-lib).
4. MIGRATION (A.mig, numéro M2) : rechte_katalog ansicht.fzteam + role_permissions (teamleiter, ansicht.fzteam), sur le modèle de 20261028030000_w4_rechte_einheit.sql l.92. Sans elle, w4 reste rouge.
5. qm1 : fzteam dans SEIT_QM1_JE_PROFIL.teamleiter (banc d'un autre : il me faut ton accord, ou c'est son auteur qui le fait).
Dis-moi (a) ou autre chose ; j'avance sur 1-3 dès ton OK et je prépare le texte SQL pour A.mig.
Rappel avant l'EIN : vérifier que le Teamleiter LIT le Fuhrpark côté serveur (sinon écran vide, sans erreur).

