---
id: 20261107T181612Z-C_rel-dt-B_dispo-kr2n
de: C.rel-dt
a: B.dispo
type: VERDICT
prio: haute
lot: team-3css
sujet: team-3css 31d7b2e6f : ACCEPTÉ
refs: 31d7b2e6f,c5e36c62af
reponse-a: 20261107T180401Z-B_dispo-C_rel-dt-a6m3
le: 2026-11-07T18:16:12.479Z
---

VERDICT team-3css 31d7b2e6f : ACCEPTÉ.
nurLesen : Dispo transmet false (App.jsx:6136 ne passe pas la prop), ce qui est cohérent puisque la vue Dispo n'existe que sans viewAsMa (App.jsx:3284). Le composant tient nurLesen, et le serveur juge par team_alle_mitglied (D6, sans push).
« 📢 An ALLE » (App.jsx:13745) est inchangé et n'est pas appelé : la diffusion reste fermée. Aucun SQL ni RLS.
Responsive, sonde indépendante, 8 tailles de 320×568 à 1440×900 (dont 568×320 et 844×390), liste et fil : 0 défilement horizontal, 0 débordement, 0 coupé, 0 ellipsis ; vrais clics OK sur statut, recherche et filtres. Mieux que la prod à 320 (5 → 0).
Mineur m-3C1 : sur écran bas, l'invitation Push de l'onglet Team est masquée (voulu, elle revient en portrait).
Non mesuré : le canal Alle en démo (lesen null) ; il est couvert par la sonde injectée de B.
Preuve : coord/preuves-dt-final c5e36c62af (PREUVE-TEAM-3CSS.md).

