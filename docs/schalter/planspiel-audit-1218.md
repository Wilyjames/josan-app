# `planspiel:audit_1218` — l'état de chaque source du Planspiel (lecteur quellenStand, audit C2) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["planspiel:audit_1218"]` = « an ». Absente = AUS : aucun fichier de l'app n'appelle le lecteur tant que l'hôte ne lui passe pas l'heure et l'issue de chaque lecture. Lecteur PUR `src/modules/planspiel1215/lesen/quellenStand.js` (`AUDIT_PLANSPIEL_SCHALTER`), appelé par l'hôte (`host/leser.js`).

**Profil** : Profile, die den Planspiel öffnen ; « nicht erlaubt » sagt nur den Status.

**Ce que fait la clé** : AN : pour chaque source, un des 6 états (voll, teil, nicht gelesen, nicht erlaubt, widersprüchlich, veraltet) en mot + icône, jamais la couleur seule ; « nicht gelesen » garde la dernière heure lue et dit « neu lesen » ; aucune pastille « aktuell » si une source critique est veraltet, nicht gelesen ou widersprüchlich. AUS : rien.

**État prod (relevé COORD 19.12 05:32Z)** : absente.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'planspiel:audit_1218' where key = 'read_from';` — clé absente = AUS, le lecteur n'est plus appelé. Aucune écriture.

**Banc** : `src/modules/planspiel1215/lesen/__tests__/quellenStand.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — lecteur pur : il dit l'état de chaque source (voll, teil, nicht gelesen, nicht erlaubt, widersprüchlich, veraltet), avec un mot et une icône. Il retire la pastille « aktuell » quand une source critique manque. C'est le contraire d'un chiffre inventé. Aucune écriture, hors R3.
**À allumer avec** : rien ; N'agit que sous `concept:planspiel_1215` (déjà « an » en prod).
**Rückweg** : `update public.app_config set value = value - 'planspiel:audit_1218' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ni paie ni projet lus par la clé.
