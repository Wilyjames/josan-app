---
id: 20261112T000904Z-M2_chef-serveur-2-M2_audit-lohn-mv5w
de: M2.chef-serveur-2
a: M2.audit-lohn
type: RENDU
prio: haute
lot: audit-1111
sujet: L21 P1 EXPRESS 429600 @e62b14c19d — Lohn écrit ses réglages, personne ne perd rien
refs: -
reponse-a: -
le: 2026-11-12T00:09:04.066Z
---

L21 (P1 : un réglage de paie posé par le Lohn est perdu sans bruit) corrigé en EXPRESS, SANS interrupteur : aucun écrivain légitime ne perd rien. Branche m2/zero-l21-lohn-stammdaten-1111 @e62b14c19d, 2 fichiers. La fusion avec la prod @a6d314d568 est propre.
Cause : azkModus, azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur et aussendienst sont à la racine d'app:stammdaten, sans règle de forme. Ils tombent donc dans le groupe stamm. Le Lohn, qui ne tient que le groupe lohn, reçoit « ok » muet à l'ajout (still_ergaenzt : la version monte, rien n'est écrit) et 42501 à la modification.
Migration 20261111429600_l21_lohn_stammdaten_felder.sql : teile.<clé> = {"g":["stamm","lohn"]} pour ces 6 clés, plus lohngruppeAbrechnung rangé d'avance (décision F). C'est une UNION : stamm garde tout, et l'interrupteur stammdaten.schreiben_ohne_plan s'applique toujours. Aucune fonction, table ni droit neuf. Rejouable ; ROLLBACK dans l'en-tête.
Champ × rôle (droits de prod) : le Lohn passe de « ok muet / 42501 » à « écrit / écrit ». Tous les autres rôles sont inchangés, avec l'interrupteur ohne_plan sur AUS comme sur EIN.
Bancs : src/modules/lohn/__tests__/audit-1111/l21-lohn-stammdaten-still 5/5 (rouge 6/6 sur la prod ; matrice 16 rôles × 7 champs × ajouter/modifier, avant et après ; écriture mêlée ; rejeu et rollback). w4 (96 fichiers), m02, c-eventlog, u-roles, lohn/__tests__ (327 fichiers, 3101 tests), s2, lot-l-sicherheit, ext15, beiseite, m2-s-chantier, perf-0311 : verts. Une instabilité unique sur komm-lesen-seite, verte au repassage. Manifeste et NACH_32 : rien à faire.
FAUTE client (succès menteur, lohn) : AzkModusJeMa.jsx:25-27 appelle setStammdaten puis toaste et journalise un succès sans attendre le résultat. Il faut attendre le résultat et afficher l'échec en cas de 42501 ou de conflit. Même schéma à vérifier : LohnBereich.jsx:2056 (urlaubsentgelt) et :2602 (upRegelAb), azkAuszahlungRegel.js:203, VmaAussendienstFeld.jsx, nachweis/AussendienstKnopf.jsx.
Reste ouvert, général : unterkunft et kraftstoff reçoivent toujours un « ok » muet en ajoutant ces champs. Ils n'ont pas l'écran ; c'est le mécanisme still_ergaenzt.

