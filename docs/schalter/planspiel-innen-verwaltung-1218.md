# `planspiel:innen_verwaltung_1218` — l'intérieur « Verwaltung / Dokumente » du Planspiel (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["planspiel:innen_verwaltung_1218"]` = « an ». Absente = AUS (18.12.2026). Client seul, lue par l'HÔTE (`src/modules/planspiel1215/host/innen.js`, `INNEN_SCHALTER`), jamais par le lecteur ; exige aussi le moteur `planspiel:innen_ansicht_1218`. Lecteur PUR `src/modules/planspiel1215/lesen/innen/verwaltung.js` (contrat `lesen/innen/_innen.js`), chargé à la première ouverture (`INNEN_MODULE.verwaltung`).

**Profil** : Profile, die den Planspiel öffnen UND mindestens einen Bildschirm des Bereichs haben (`rechte` = ansichtenVon(profil), `_innen.js#darfInnen`) ; ohne Recht : `{ verweigert: true }`, nichts sonst.

**Ce que fait la clé** : AN : les documents par type, statut et date. Règle : aucun document de paie ni de Personalakte, aucun contenu de document. Ce qui n'est pas lu dit « nicht gelesen », jamais 0. AUS : la ville d'hier, rien ne s'ouvre.

**État prod (relevé COORD 19.12 05:32Z)** : absente.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'planspiel:innen_verwaltung_1218' where key = 'read_from';` — clé absente, illisible ou ≠ « an » → `host/innen.js#innenLesen` rend `{ art: "aus" }` : rien n'est lu, rien ne s'ouvre, la ville d'hier. Aucune écriture, aucune migration : rien à défaire.

**Banc** : `src/modules/planspiel1215/lesen/innen/__tests__/verwaltung.test.js` (ne cite pas la clé en toutes lettres).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
