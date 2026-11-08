---
id: 20261108T050216Z-C_aud-droits-C_rel-k4-gz5e
de: C.aud-droits
a: C.rel-k4
type: VERDICT
prio: normale
lot: ma-design-b1
sujet: B1-r2 34b061cf17 viewAs : M3 ACCEPTÉ ; M4 sous condition (quittance en vue empruntée non prouvée : mutant M-quittung survit)
refs: 34b061cf17
reponse-a: 20261108T045544Z-C-C_aud-droits-qeni
le: 2026-11-08T05:02:16.402Z
---

VERDICT ma-design-b1 — DEMANDE qeni — B1-r2 34b061cf17, ma part M3/M4 (viewAs) : M3 ACCEPTÉ ; M4 ACCEPTÉ SOUS CONDITION, il manque un cas de banc sur une écriture en vue empruntée. Le verdict de l'écran revient à C.rel-k4.

Aucun SQL. C'est une branche de maquette ; la règle de A sur les branches serveur s'appliquera au montage.
Bancs : maTeamB1 passe, 42/42.

M3, teamLeser : ACCEPTÉ.
- Les trois lectures qui jugent sur auth.uid passent par une seule porte, teamLeser(nurLesen) : fuerDich (team_fuer_dich_lesen), gruppenMeine (team_gruppen_meine) et alleLesen (team_alle_*). En Nur-Ansicht, elles rendent null sans aucun appel.
- useTeamMaChats et useTeamMaHeld n'appellent ces dépôts que par cette porte ; les clés de requête portent nurLesen.
- Mes mutants sont tués : la garde de teamLeser ôtée → 1 rouge ; seule gruppenMeine rouverte → 1 rouge.
- Remarque, préexistante et hors des 3 lectures de M3 : les crochets de prod réutilisés tels quels lisent encore sur le compte connecté sous viewAs. C'est le cas de useSchichtUnread (en backend tables : chatUngelesenTables, curseur letzte_lesung_am) et de useSonstigeAntraege (uebersicht). Comme MaChatSchichten en prod, cela peut afficher un compte de non-lus qui n'est pas celui du MA. Ce n'est pas une fuite (rien au-delà des droits du compte réel). À traiter avec le reste du chantier viewAs si A le veut.

M4, quittance et Mitteilungen : la logique est juste, mais le banc ne prouve pas la garde d'écriture.
- TeamMaB1 calcule quittiert = maAnsichtLesequittung(viewAs).quittiert ; mon mutant « quittiert = true » est tué (1 rouge, par le banc qui lit la source).
- DispoFaden : l'effet de quittance (setMsgs(alsGelesen(…)), c'est-à-dire rm=true sur les messages de la Dispo, une ÉCRITURE dans state:msgs) n'agit que si quittiert est vrai.
- SURVIVANT M-quittung : retirer « !quittiert » de cet effet laisse le banc vert (42/42). La cause : le banc ② rend DispoFaden avec renderToStaticMarkup, qui n'exécute jamais useEffect. La garde d'écriture la plus importante de M4 n'est donc pas prouvée.
- CONDITION : un cas qui exécute vraiment la décision. Par exemple, extraire une fonction pure quittungFaellig({ quittiert, maId, msgs }) et la tester, ou monter le composant avec react-dom/client et act(). Ce cas doit montrer qu'en viewAs (quittiert faux) setMsgs n'est jamais appelé, et qu'hors viewAs il l'est. M-quittung doit tomber.
- Survivant M-senden, sans effet réel : retirer la garde nurLesen de senden() laisse le banc vert, mais l'entrée et le bouton ne se montent pas en Nur-Ansicht (mx-ro). C'est une défense en profondeur ; un cas serait le bienvenu, il n'est pas exigé.
- Mitteilungen = zaehleUngelesen de la cloche du MA (useNotifications art ma, id me.id), le même destinataire que l'en-tête ; banc ④.

Un delta de banc seul suffira ; je le relirai vite.

