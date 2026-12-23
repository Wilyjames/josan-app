PRÊT · à poser seul et vite · `c4/fix-urlaubsgrund-1223` @ 41ef008b71b · base 630a1ddafe2 (h96e) · **3 migrations** · aucune clé neuve

# Le motif d'une absence n'arrive plus chez qui n'a pas le droit de le lire

**À poser dans cet ordre, avant ou après l'app :**
- `20261223520000_antraege_motiv_restfelder_1223.sql` : la liste des demandes ;
- `20261223520100_verlauf_antrag_motiv_1223.sql` : le Verlauf ;
- `20261223520200_verlauf_antrag_motiv_rest_1223.sql` : deux lignes du Verlauf rangées sous un autre domaine (congé annulé, absence saisie en Zeiterfassung).

Leur retour est dans `supabase/rollback/`, même nom avec `_inverse`. Elles cachent, rien d'autre : aucune donnée changée, aucun droit changé. Elles agissent sous la clé `antraege:motiv_nur_entscheider`, déjà allumée en production.

## Qui recevait quoi (PGlite, toutes les migrations, droits et clés de production, monde inventé)

| Profil | Liste des demandes, avant | Verlauf, avant | Après |
|---|---|---|---|
| Einsatzleiter | motif de congé, d'entretien, de demande privée | les mêmes | plus rien, sauf Krank : il en a le droit |
| Lohn | texte d'une Krankmeldung refusée, entretien, demande privée | les mêmes | congé seulement : il en a le droit |
| Verwaltung | entretien, demande privée | les mêmes | congé et Krank : elle en a le droit |
| LN-Manager | tout | rien | plus rien |
| Admin, GF, Teamleiter | tout | tout | pareil : ils en ont le droit |
| QM et les huit autres | rien | rien | rien |

QM ne reçoit rien par la liste. Au Verlauf, rien non plus si le réglage serveur `e21_02` vaut 1 ; s'il vaut 0, il lit tous les motifs. Je ne connais pas son état en production : la lecture de contrôle le dit. Les migrations protègent dans les deux cas.
Tout le monde garde ses propres demandes et ses propres gestes. Restent lisibles : qui, quand, quel type, quel statut.

## Les autres chemins

| Chemin | Résultat |
|---|---|
| Cloche et push d'une nouvelle demande | Le motif y était. Corrigé dans l'app (`antragGlockenMotiv`). Les cloches déjà parties restent |
| Écran des changements de congé | Le motif et les boutons seulement pour qui décide. Corrigé dans l'app |
| Copies en base (`kv_zeilen`, segments, Papierkorb) | Mot secret cherché dans toutes les tables : aucun de ces profils ne lit ces copies |
| Recherche, export, Zwilling | Ils partent de la même liste, donc masqués avec elle. Lu dans le code, pas joué un par un |
| **Chat** | **Reste.** Le refus écrit au Mitarbeiter porte le motif, et les 15 profils du bureau peuvent lire le chat. C'est ce qu'ils voient aujourd'hui : au Chef de dire s'il faut changer |
| Vieux journal en archive (`state:eventlog_archiv_tag_*`) | **Reste.** QM peut l'ouvrir. Il peut contenir d'anciens motifs. Je n'ai pas regardé la vraie base |

## Tests

Essai complet avec l'app d'aujourd'hui, et lecture de contrôle : en tête de `A3-PERSONAL.md`.

- Les deux migrations : 10 verts sur 10. Fuite montrée avant, masque après pour les 15 profils et les 3 portes du Verlauf, aucun champ caché perdu à l'écriture, rejouées sans effet, retour à l'octet. La lecture et l'écriture passent par le code d'aujourd'hui, inchangé dans cette branche.
- App : 155 fichiers autour des absences, des demandes et des gardes, tous verts à la fin.
- Migrations et Verlauf : 57 fichiers, 709 verts, 1 rouge, `ueberwachung-r8`, déjà rouge sur la base.
- **Pas joué :** TZ=UTC, la suite entière sur cette branche, la vraie base, un vrai téléphone.

**Contrôle après la pose :** en Einsatzleiter, ouvrir Abwesenheiten avec une demande de changement en attente : le nom et les dates, pas de motif, pas de bouton. En Verwaltung : le motif et les deux boutons.

## Compter les anciens motifs dans les archives (lecture seule, pour COORD2)

`A3-ARCHIV-ZAHL.sql`, dans ce dossier. Elle rend un seul nombre : les lignes du vieux journal qui portent encore le motif d'une absence. Aucun nom, aucun texte.

- **0** : rien à cacher.
- **Plus de 0** : QM peut encore ouvrir ces motifs dans les vieilles archives. J'écris alors une migration qui les cache à la lecture, sans rien effacer.

Essayée sur une base inventée, 11 cas justes. Jamais jouée sur la vraie base.
