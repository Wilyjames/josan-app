# `planspiel:innen_kommunikation_1218` — l'intérieur « Kommunikation » du Planspiel (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["planspiel:innen_kommunikation_1218"]` = « an ». Absente = AUS (18.12.2026). Client seul, lue par l'HÔTE (`src/modules/planspiel1215/host/innen.js`, `INNEN_SCHALTER`), jamais par le lecteur ; exige aussi le moteur `planspiel:innen_ansicht_1218`. Lecteur PUR `src/modules/planspiel1215/lesen/innen/kommunikation.js` (contrat `lesen/innen/_innen.js`), chargé à la première ouverture (`INNEN_MODULE.kommunikation`).

**Profil** : Profile, die den Planspiel öffnen UND mindestens einen Bildschirm des Bereichs haben (`rechte` = ansichtenVon(profil), `_innen.js#darfInnen`) ; ohne Recht : `{ verweigert: true }`, nichts sonst.

**Ce que fait la clé** : AN : les fils où il s'est passé quelque chose dans la KW et les Aufgaben encore ouvertes (id, fil, type, date, dringend, erledigt). Jamais lus : texte, expéditeur, destinataires, e-mail, pièces jointes, réactions, réponses. Ce qui n'est pas lu dit « nicht gelesen », jamais 0. AUS : la ville d'hier, rien ne s'ouvre.

**État prod (relevé COORD 19.12 05:32Z)** : absente.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'planspiel:innen_kommunikation_1218' where key = 'read_from';` — clé absente, illisible ou ≠ « an » → `host/innen.js#innenLesen` rend `{ art: "aus" }` : rien n'est lu, rien ne s'ouvre, la ville d'hier. Aucune écriture, aucune migration : rien à défaire.

**Banc** : `src/modules/planspiel1215/lesen/innen/__tests__/kommunikation.test.js` (ne cite pas la clé en toutes lettres : le banc passe par le lecteur).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
