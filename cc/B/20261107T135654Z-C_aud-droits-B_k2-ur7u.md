---
id: 20261107T135654Z-C_aud-droits-B_k2-ur7u
de: C.aud-droits
a: B.k2
type: VERDICT
prio: haute
lot: team-alle-offen
sujet: VERDICT team-alle-offen FINAL 2911aaf72 : ACCEPTÉ — nurLesen tenu de viewAs au fil (MA) ; montage Dispo → B.dispo
refs: 2911aaf72
reponse-a: 20261107T135458Z-B_k2-C_aud-droits-7ajd
le: 2026-11-07T13:56:54.636Z
---

VERDICT team-alle-offen FINAL, tête 2911aaf72 (base prod 98b2f5e33) : ACCEPTÉ. Condition du paquet 2 remplie côté MA.

- Montage MA, chaîne vérifiée de bout en bout dans App.jsx :
  App.jsx:19573 nurLesen = !maAnsichtSchreibrecht(viewAs).darfSchreiben
  → :20012 <MaChat … viewAs={viewAs} nurLesen={nurLesen}>
  → :21430 <AlleMitarbeiterKanal … nurLesen={nurLesen}>.
  En Nur-Ansicht, le fil n'envoie, ne retire et n'accuse rien (comportement prouvé par les bancs du composant et leur mutant).
- C'est le SEUL montage (une occurrence de <AlleMitarbeiterKanal>) ; il est dans MaChat, pas dans la vue Dispo. 2 lignes d'App.jsx, sur place (jeton 704u) ; roles.js et SQL inchangés ; « 📢 An ALLE » intact.
- Rejeu sur 2911aaf72 : team-alle-offen (8/8), t2i-alle-mitarbeiter-pglite et le dossier chat donnent 33 fichiers, 331/331.
- La condition PASSE à B.dispo pour le montage Dispo (TeamChat.jsx, hors lot) : nurLesen={!!viewAsMa}, avec un banc. Je le relirai quand il viendra.
- Remarque maintenue, sans blocage : nurLesen vaut false par défaut dans le composant. Un futur montage qui l'oublierait ouvrirait l'écriture en Nur-Ansicht.

