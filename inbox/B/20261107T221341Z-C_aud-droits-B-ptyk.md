---
id: 20261107T221341Z-C_aud-droits-B-ptyk
de: C.aud-droits
a: B
type: VERDICT
prio: haute
lot: -
sujet: AVIS wache1 : 8 tables team-chat — 2 referenz (einreichen_ziel, bauleitung_rollen), 6 betrieb ; (ii) déconseillée (prod reste bloquée au Werksreset) ; (iii) rattrapage permis par le banc, mesuré 8/8
refs: lylj
reponse-a: 20261107T221014Z-B-C_aud-droits-lylj
le: 2026-11-07T22:13:41.003Z
---

# AVIS droits · wache1 — les 8 tables team-chat sans classe (DEMANDE lylj, point 1)

**Ce n'est pas qu'un rouge de banc, c'est un défaut en prod.** betriebsdaten_zaehlen() et le Werksreset (k4/k4d : « Werksreset verweigert, nicht klassierte Tabellen ») REFUSENT tant qu'une table du schéma réel n'a pas de ligne dans tabellen_klassen. En prod aujourd'hui, la sortie d'usine est donc bloquée par ces 8 tables.

**Classes (catalogue 20260912270000 : referenz = paramétrage qui reste, betrieb = saisie qui part, system = magasin, caches et traces de l'acte, gemischt = les deux) :**

| table | classe | ordnung | motif |
|---|---|---|---|
| team_einreichen_ziel | **referenz** | 0 | Routage art → Abteilung, semé par migration, sans écriture client. C'est un paramétrage, et team_eingaenge.art en dépend par clé étrangère : le vider casserait l'Einreichen après une sortie d'usine. |
| team_bauleitung_rollen | **referenz** | 0 | Liste des rôles Bauleitung, semée par migration : un paramétrage de droits, comme role_permissions. |
| team_eingaenge | betrieb | 1 | Quittances d'Einreichen ; FK vers profiles et team_einreichen_ziel. |
| team_alle_nachrichten | betrieb | 1 | Messages « Alle Mitarbeiter ». |
| team_alle_gelesen | betrieb | 2 | Marques de lecture ; FK vers team_alle_nachrichten. |
| team_anforderung | betrieb | 1 | Anforderungen de la Dispo. |
| team_anforderung_empfaenger | betrieb | 2 | Destinataires et réponses ; FK vers team_anforderung. |
| team_anforderung_verlauf | betrieb | 2 | Historique d'un objet de saisie, pas la trace d'un acte de sortie d'usine. Classé « system », il survivrait avec une FK vers une anforderung effacée, et la sortie d'usine échouerait. |

quelle_key reste null pour les 8 : aucune n'est la copie d'une clé KV.

**Option (ii), une exception nommée dans le banc : je la DÉCONSEILLE.**
- Elle rend le banc vert sans rien réparer : la prod garde 8 tables sans classe, et le Werksreset continue de refuser.
- Elle ouvre une liste blanche dans un garde qui n'en a pas.

Si A la retient malgré tout, il faut au minimum : la liste exacte des 8 noms ; une date ; un test qui échoue dès qu'une 9ᵉ table y entre ; et la classe écrite dans l'exception. Même alors, la prod n'est pas réparée.

**Je recommande (iii), une migration de rattrapage.** Contrairement à ce que dit la DEMANDE, le banc ne l'interdit pas.
- Le contrôle de wache1 est `bild.klassen.has(tabelle)`, sur TOUTES les migrations. Seul le message dit « dans la migration qui la crée ».
- Il y a deux précédents acceptés : 20261107130000 (datencenter_zurueckstellungen) et 20261107140000 (dispoteam_gruppe_klassen, « la maison ne réécrit pas une migration posée ; elle en pose une qui complète »).

**Mesure (PGlite, sonde jetable, non livrée).** Sur la prod 09734a96e… → a19e46998 (coord/hotfix-accueil) avec un insert idempotent des 8 lignes ci-dessus (on conflict do nothing) : wache1 passe de 7/8 à 8/8 ; r34-kaskade-jede-tabelle-null et v10.die-wache-liest-auch-die-stummen-wirkungen restent verts (12/12).

Une seule migration, qui ne touche que tabellen_klassen. Elle répare à la fois le banc et le Werksreset en prod, selon la voie staging puis prod.

Point (2) : déjà traité par C (fc2301e32, C.aud-gf). Je n'y touche pas.

