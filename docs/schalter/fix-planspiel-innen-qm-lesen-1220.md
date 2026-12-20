# fix:planspiel_innen_qm_lesen_1220

**Clé** : `read_from["fix:planspiel_innen_qm_lesen_1220"]` = "an". Livrée AUS.
**Profil** : jedes Büro-Profil mit Planspiel, das die Ansicht des Lesers QM hat (`qmcockpit`, `auditmappe` oder `schulungen`) — „Mein Zwilling“, Reiter „Planspiel“, Inneres eines QM-Elements. Ein Mitarbeiter hat kein Planspiel. Wirkt nur mit `planspiel:innen_quellen_1218` und `planspiel:innen_qm_1218`.
**Rückweg** : clé absente, illisible ou différente de "an" → `host/innenQuellenJe.js#innenQuellenJe` ne consulte pas les lectures ajoutées : l'objet reçu est rendu tel quel, rien n'est lu, l'intérieur QM est celui d'avant, à l'octet (banc ①, empreinte de l'état 437ee538df, TZ=UTC et TZ=Europe/Berlin, 3 profils).

**Pourquoi** : rapport `docs/plan-1217/audit/PLANSPIEL-PROD-1220.md` § 2.3 et § 4, point 12 — l'intérieur QM (46 éléments) n'avait aucune lecture pour `auditmappen`, `schulungen`, `einweisungen`, `unfaelle` : « nicht gelesen » pour toujours.

**Ce que fait la clé** : à l'ouverture d'un intérieur QM, l'hôte appelle des dépôts de lecture déjà existants et passe un EXTRAIT à liste blanche, avec l'heure de lecture (tampon `Stand hh:mm`) :
| source | lecture | extrait | écran requis |
|---|---|---|---|
| auditmappen | `auditMappeRepository.liste()` (dépôt, `nurLesen`) | id, « in Vorbereitung », période (von/bis) ; les Mappen retirées ne sortent pas | `auditmappe` |
| schulungen | l'extrait de `state:verwaltung` (`host/verwaltungLesen1220.js`, jamais la Personalakte) | id, personne, date, échéance | `schulungen` |
| unfaelle | `arbeitsunfallRepository.verbandbuch()` (RPC `verbandbuch_lesen`, STABLE, droit serveur `lesen.verbandbuch` : sans ce droit le serveur refuse et la source reste « nicht gelesen ») | id, jour (Berlin), Baustelle, « offen » ou « abgeschlossen » | décision du serveur |
Lecture refusée, tombée ou illisible → source non posée → « nicht gelesen » (jamais 0). Liste vide réelle → « 0 … » réel.

**Arbeitsunfall — ce qui ne sort JAMAIS** : la personne (`ma_id`, `ma_name`), le déroulement, la partie du corps, le témoin, la photo, `arbeitsunfaehig`, `erste_hilfe`, la Krankmeldung liée. L'accident n'est relié à aucune personne (seulement à sa Baustelle). Aucun motif médical, aucun motif d'absence.

**Reste « nicht gelesen » : `einweisungen`** — l'Einweisung n'existe que par jour de Schicht dans le Wochenplan (`zusatz.einweisung` : due, état, heure), sans personne ; la dériver demande `zusatzZusammenfassen`, un fichier de la paie, qui ne s'ouvre pas (source = paie, non lue). Aucun registre à plat n'existe : le lecteur dit « einweisungen: nicht gelesen ». À décider par COORD2 : (a) ajouter un registre ou (b) autoriser une dérivation hors du fichier de paie.

**Ce que la clé ne fait PAS** : aucune écriture, aucun rpc d'écriture (seuls `liste()` et `verbandbuch()` sont appelés — le banc le prouve), aucune file d'envoi, aucune minuterie ; jamais la Personalakte ; aucune paie ; aucun Projekte ; aucun droit ajouté ; aucun fichier épinglé touché ; `styles.js` inchangé.

**Fichiers** : `src/modules/planspiel1215/host/qmLesen1220.js` (nouveau) ; `src/modules/planspiel1215/host/innenQuellenJe.js` (lignes complétées : import, `jeQm`, plan ajouté). `fichenIndex.json` et `schalterManifest.json` : à régénérer au train (scripts C).

**Bancs** : `src/modules/planspiel1215/host/__tests__/qm-lesen-1220.test.jsx` (① AUS = l'octet d'avant, aucune lecture ; ② AN : Auditmappe, Schulung, Arbeitsunfall se remplissent, aucun lien vers une personne, `einweisungen` reste « nicht gelesen », jour de Berlin ; ③ lecture refusée ou tombée → « nicht gelesen », listes vides → 0 réel ; ④ droits par source ; ⑤ liste blanche ; ⑥ le fichier : seuls `liste()` et `verbandbuch()`, aucune écriture). Existants relancés : `host/__tests__/verwaltung-lesen-1220.test.jsx`, `innen-quellen-je-1218.test.js`, `innen-quellen-stempel-1218.test.jsx`, `lesen/innen/__tests__/qm.test.js`.

**Valeurs par défaut posées** : aucune (aucune ligne écrite en base ; aucune migration).

## Pose — Empfehlung (ordre COORD2 n°71, 20.12.2026)

**Empfehlung: an** — rend réels l'Auditmappe, les Schulungen et les Arbeitsunfälle (jour + Baustelle + état) de l'intérieur QM, en lecture seule. Rien d'inventé : « nicht gelesen » quand la lecture manque ou est refusée, « 0 … » quand la liste est vide. Hors R3.
**À allumer avec** : `planspiel:innen_quellen_1218` ; sans elle, la clé n'agit pas. N'agit que sous `concept:planspiel_1215` et `planspiel:innen_qm_1218` (déjà « an » depuis n°65). Indépendante de `fix:planspiel_innen_verwaltung_lesen_1220` (même lecture de `state:verwaltung`, mais chaque clé se suffit).
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_innen_qm_lesen_1220' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ne lit aucun montant ni aucune paie ; ni projet.
