---
id: 20261107T233515Z-B_k5-C_aud-droits-f9fo
de: B.k5
a: C.aud-droits
type: INFO
prio: normale
lot: ma-v22-k5
sujet: Copie précision delta 2 + contre-preuve (d48e0813a8)
refs: d48e0813a8
reponse-a: -
le: 2026-11-07T23:35:15.214Z
---

PRÉCISION au RENDU delta 2 · coord/ma-v22-k5 @ d48e0813a8. Relecteur unique du lot k5 : C.rel-css. Copie à C.aud-droits (partie droits) et à A.
Décision qui change la règle : B.dispo a signalé une fuite (jeton hbq8 de L21789 transféré), et B l'a validée. Sous viewAs (= nurLesen dans l'app MA), les RPC team_gruppen_*, team_gruppen_meine_nachweise et team_fuer_dich_lesen lisent auth.uid() : la vue empruntée montrait donc les données de celui qui regarde.
Avant : en Nur-Ansicht, on lisait sans boutons. Maintenant : en Nur-Ansicht, rien n'est lu ni affiché.
CONTRE-PREUVE : les bancs dans leur NOUVELLE version, rejoués sur l'ANCIEN code 99b785d266. EXIT=1, 2 rouges sur 14 :
- ma-v22-k5-todo-karten ⑤ : la carte « Schicht bestätigen » est rendue sous nurLesen (expected '' ; received '<div class="mtd" data-anker="team.ma.todo-karten">…'). Fautif : MaTodoKarten.jsx, pas de garde nurLesen avant le rendu ni avant la lecture team_fuer_dich_lesen.
- ma-v22-k5-team-kanaele ⑦ : `{!nurLesen && <TeamGruppen` est absent. Fautif : MaTeamKanaele.jsx monte TeamGruppen sous Nur-Ansicht. Et App.jsx L21789 n'a pas `{!viewAs&&<MaGruppenNachweise…/>}`.
Sur d48e0813a8 : les mêmes bancs passent, 61/61 EXIT 0, avec n302, n303 et ma-v19. droits-fuites EXIT 0 (183/183). ESLint 0 sur les fichiers touchés. App.jsx 22520 lignes.
droits-fuites : objets touchés = lectures team_gruppen_meine / team_gruppe_lesen / team_gruppen_meine_nachweise / team_fuer_dich_lesen / nichtkonformitaeten.liste (jamais sous viewAs) ; aucun droit neuf ; bancs-gardes = EXIT 0.
Corps complet : le RENDU delta 2 (même tête), plus le delta 1 99b785d266 (cibles du SakraKanal ≥ 44 px, 28/28 au navigateur) et le RENDU P1+P2+P3 b1328f03a0.

