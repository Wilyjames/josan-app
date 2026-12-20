# fix:planspiel_innen_ma_ln_1220

**Clé** : `read_from["fix:planspiel_innen_ma_ln_1220"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js (comme `fix:planspiel_innen_bau_ln_1220` et `fix:planspiel_innen_lien_ma_1220`).
**Profil** : jedes Büro-Profil mit Planspiel, das das Innere „Mitarbeiter“ öffnet und die Ansicht `ln` hat. Wirkt nur mit `planspiel:innen_quellen_1218` UND `fix:planspiel_innen_quellen_1220`.
**Rückweg** : clé absente, illisible ou différente de "an" → `host/innenMaLn1220.js#jeMaLn1220` rend l'objet reçu lui-même (point d'accroche de af681c95c5, aucune lecture de plus, rendu identique à l'octet ; banc `host/__tests__/innen-ma-ln-1220.test.jsx`, toEqual). SQL : `update public.app_config set value = value - 'fix:planspiel_innen_ma_ln_1220' where key = 'read_from';`

**Pourquoi** : ordre COORD2 n°102 (« Pourquoi les intérieurs ne sont pas bien branchés ? »). Relevé `INNEN-BRANCHEMENT-1220.md` : dans l'intérieur Mitarbeiter, la source `ln` sort « nicht gelesen » (aucune lecture : l'id de fiche manquait).

**Le lien sûr par id** (aucun nom) : la CLÉ d'une fiche de `state:ln` est `<woche>|<bi>|<tag>` = le Kasten n° `bi` de la semaine du Wochenplan, jour `tag`. La semaine de l'hôte (`weeks[].tag` → `monday`) donne la date ; les Schichten de l'hôte (`kasten` = `bi`, `datum`, `ma` = l'id de la fiche Stammdaten, `lesen/innen/_schichten.js`) donnent les Mitarbeiter du Kasten ce jour-là. C'est la règle de l'app : `ln/logic.js#lnEintraege` → `sakraSchichten(data, name, { maId })` (le LN d'un Mitarbeiter = celui du Kasten de sa Schicht). Le lien compte ↔ fiche (`fix:planspiel_innen_lien_ma_1220`, 59323ce01e, déjà dans af681c95c5) n'est pas nécessaire : la fiche `state:ln` ne porte aucun compte. Le nom `wer` du déposant n'est JAMAIS lu.

**La lecture** (existante, aucune écriture, aucune migration) : `sGet("state:ln")` (`src/lib/storage.js`), la lecture de l'écran LN-Management. `ln/repository.js` n'est PAS importé (il tire la paie). Lecture tombée (`lib/leseFehler.js`) → null → « ln: nicht gelesen ». Sortie : `[{ ma, datum, status }]` ; `status` = `st` de la fiche ; JAMAIS `wer`, `baustelle` (texte), `motiv`, `fileId`, `fname`, `dateien`, `zeitraum`, ni montant, taux ou heures.

**Écarts déclarés** : tous les Mitarbeiter du Kasten ce jour-là reçoivent le LN du Kasten (l'hôte ne lit pas `perDay.funktion` : on ne distingue pas le Sakra) ; une Schicht `abwesend` ne reçoit rien ; une semaine que l'hôte n'a pas lue ne sort pas ; une fiche « zeitraum » compte au jour de sa clé ; aucune heure n'est montrée (le lecteur Mitarbeiter ne lit que jour et état).

**Ce que la clé ne fait PAS** : aucune écriture, aucune minuterie, aucune paie, aucun nom de salarié, aucun motif, aucun fichier, aucun montant.

**Fichiers** : `src/modules/planspiel1215/host/innenMaLn1220.js` (`MA_LN_SCHALTER`, `JE_MA_LN_1220`, `lnMitarbeiterFlach`, `jeMaLn1220`) ; `host/innenQuellenJe.js` (une ligne : `jeMaLn1220(jeBau1220(…))`).
**Bancs** : `src/modules/planspiel1215/host/__tests__/innen-ma-ln-1220.test.jsx` (AUS toEqual / octet ; AN lu, vide, tombé, sans vue ; banc PIÈGE : un rec `state:ln` portant `betrag`, `summe`, `satz`, `stundensatz`, `stunden`, `lohn`, `grund`, `motiv`, `name`, `wer` (valeurs FALLE-…-777) → aucune dans le HTML ni les attributs).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an** — nach Relecture.
**Paie/Projekte : manuell, auf Wunsch des Chefs.** Ne lit aucun montant de paie ; ni projet.
