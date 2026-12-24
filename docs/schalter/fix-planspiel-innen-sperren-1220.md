# fix:planspiel_innen_sperren_1220

**Clé** : `read_from["fix:planspiel_innen_sperren_1220"]` = "an". Livrée AUS.
**Profil** : jedes Büro-Profil mit Planspiel und mit der Ansicht „Plan“ (`plan`) — „Mein Zwilling“, Reiter „Planspiel“, Intérieur „Wochenplan“. Der Mitarbeiter hat kein Wochenplan-Inneres (verweigert, Regel des Lecteurs).
**Rückweg** : clé absente, illisible ou différente de "an" → `innenLesen` ne lit rien de plus et rend le modèle d'hier ; l'intérieur Wochenplan dit « Sperren: nicht gelesen », à l'octet (banc ①, rendu comparé à la capture de la prod af681c95c5 faite avant le lot).

**Pourquoi** : ordre n°102 (COORD2), relevé `docs/plan-1217/compte3/INNEN-BRANCHEMENT-1220.md` (branche c3/innen-releve-1220) — Wochenplan · sperren : **nicht gelesen** ; `innen.js#innenQuellen` passait `sperren: null`, aucune lecture des Sperren dans l'hôte.

**Ce que fait la clé** :
- À l'ouverture de l'intérieur Wochenplan (et seulement si le profil a la vue `plan`), l'hôte lit UNE clé de l'app : `state:antraege`, par `sGetStand` — la clé que la porte du planning lit déjà (`einsatzsteuerung/planSenden.js#abwesenheitsLeser`). Aucun dépôt d'écriture n'est importé.
- Règle = celle de la porte (`einsatzsteuerung/logic.js#planungsKontext`) : typ Urlaub, Krank ou Abwesend, **genehmigt et pas archivé** (`abwesenheit/regeln.js#abwesenheitInKraft`) ; l'identifiant d'abord (`mitarbeiterId` / `maId`), le nom seulement s'il n'est porté que par UN Mitarbeiter (homonyme : rien). Jours bornés aux semaines du Wochenplan reçues.
- Sortie : `[{ maId, datum }]` — rien d'autre. **Jamais le typ** (Urlaub / Krank est un motif), jamais `grund`, `art`, `fileId`, aucune note.
- À l'écran : **seulement « Abwesend »** — la section s'appelle « Abwesend », chaque ligne « TT.MM.JJJJ · Name Abwesend », la Sperre « Abwesend am TT.MM.JJJJ », la personne d'une Schicht « Abwesend », le compte de la Schicht « Abwesend ». Les liens portent `data-art="abwesend"` / `"eingeteilt_abwesend"`.
- Lecture qui échoue, valeur absente ou illisible → « Abwesend: nicht gelesen » (jamais 0). Une liste vide LUE est un vrai « niemand abwesend ».
- 24.12.2026 : la même lecture (même vue `plan` exigée) arrive aussi aux Schichten que lisent les intérieurs Fahrgemeinschaft et Unterkunft. Un conducteur absent n'y est plus « Fahrer » : la fahrt dit « … ist an diesem Tag abwesend, die Fahrt braucht einen anderen Fahrer ». Jamais le motif.

**Ce que la clé ne fait PAS** : aucune écriture ; aucun montant ; **aucun motif d'absence** (banc piège ③ : un motif inventé n'est ni dans le DOM, ni dans les attributs, ni dans le modèle) ; aucune Schulung ni Sperre de document (ce ne sont pas des absences) ; aucune autre source (Signale reste « nicht gelesen ») ; ni Mitarbeiter ni Baustelle (leurs `schichten.abwesend` restent comme hier) ; aucune migration, aucun droit nouveau ; aucun fichier épinglé ; styles.js intact.

**Empfehlung: an** — après relecture. Lecture seule, hors paie et hors Projekte.
**À allumer avec** : `planspiel:innen_wochenplan_1218` et `planspiel:innen_ansicht_1218`. Sans eux, la clé n'agit pas.
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_innen_sperren_1220' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ne lit aucun montant ni aucune paie ; ni projet.

**Fichiers** :
- `src/modules/planspiel1215/host/innenSperrenLesen1220.js` (nouveau) : la clé, la lecture pure, le modèle « Abwesend ».
- `src/modules/planspiel1215/host/innen.js` : 1 import, la ligne de lecture de `innenLesen` (lecture avant le lecteur, mots après).
- `src/modules/planspiel1215/lesen/innen/ansicht/wochenplan.jsx` : la section « Abwesend » sous `innen.sperrenWort` (absent AUS).
- `src/modules/planspiel1215/lesen/innen/ansicht/_spezial.js` : la grille reconnaît aussi les liens `abwesend` / `eingeteilt_abwesend`.
- Banc : `src/modules/planspiel1215/host/__tests__/innen-sperren-1220.test.jsx` et sa capture `fixtures/innen-sperren-1220.vorher.txt` (prod af681c95c5).

**Bancs** : `innen-sperren-1220.test.jsx` — ① AUS = rendu identique à l'octet à la capture de la prod (3 profils), rien n'est lu ; ② AN : la source est lue, Sperren au modèle et à l'écran, « Abwesend » seulement ; ③ piège : motif inventé absent partout ; ④ lecture tombée / absente → « nicht gelesen », liste vide → « niemand abwesend » ; ⑤ aucune écriture, imports nommés, règle (accordé, non archivé, homonyme, hors plan).

**Standardwerte** : clé absente = AUS ; aucune ligne dans `app_config` tant que la clé n'est pas allumée.
