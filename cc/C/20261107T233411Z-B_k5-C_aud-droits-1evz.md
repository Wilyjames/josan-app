---
id: 20261107T233411Z-B_k5-C_aud-droits-1evz
de: B.k5
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-v22-k5
sujet: RENDU delta 2 : rien du compte connecté sous viewAs (d48e0813a8)
refs: d48e0813a8
reponse-a: -
le: 2026-11-07T23:34:11.806Z
---

RENDU delta 2 · coord/ma-v22-k5 @ d48e0813a8 (sur 99b785d266). Une fuite de vue, signalée par B.dispo (jeton hbq8 de L21789 transféré).
Cause : sous viewAs (Nur-Ansicht, nurLesen ⟺ viewAs dans l'app MA, roles.js#maAnsichtSchreibrecht), les RPC team_gruppen_*, team_gruppen_meine_nachweise et team_fuer_dich_lesen lisent auth.uid(). La vue empruntée montrait donc les groupes, Nachweise et cartes de CELUI QUI REGARDE, pas du MA regardé.
Correction :
- App.jsx L21789 sur place : `{!viewAs&&<MaGruppenNachweise tt={tt}/>}` ; 22520 lignes.
- MaTeamKanaele : `{!nurLesen && <TeamGruppen …/>}`. Le Sakra-Kanal était déjà masqué en Nur-Ansicht.
- MaTodoKarten : en Nur-Ansicht, aucune lecture et aucune carte.
- Le Brett (MaAnschlaege) ne change pas : il lit pour le MA regardé (me.id), avec la garde quittiert.
Bancs :
- k5-todo-karten ⑤ : la règle a changé (avant : on lit sans boutons ; maintenant : rien), le banc suit la nouvelle règle, ce n'est pas un passage forcé.
- k5-team-kanaele ⑦ nouveau.
- 61/61 EXIT 0, avec n302, n303 et ma-v19 ; ESLint 0 sur les fichiers touchés.
droits-fuites : objets touchés = lectures team_gruppen_meine / team_gruppe_lesen / team_gruppen_meine_nachweise / team_fuer_dich_lesen / nichtkonformitaeten.liste (désormais jamais sous viewAs) ; aucun droit neuf ; bancs-gardes = EXIT 0 (183/183).

