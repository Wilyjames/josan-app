# fix:planspiel_innen_quellen_1220

**Clé** : `read_from["fix:planspiel_innen_quellen_1220"]` = "an". Livrée AUS.
**Profil** : jedes Büro-Profil mit Planspiel, das die Ansicht des geöffneten Inneren hat (Kraftstoff : `fuel`) — „Mein Zwilling“, Reiter „Planspiel“, Inneres eines Elements. Wirkt nur mit `planspiel:innen_quellen_1218` (die Tür der Quellen) und der Tür des Inneren (`planspiel:innen_kraftstoff_1218` …).
**Rückweg** : clé absente, illisible ou différente de "an" → `host/innenQuellenJe.js#innenQuellenJe` ne consulte pas `JE_QUELLEN_1220` : le plan est celui d'avant, l'intérieur est celui d'avant, à l'octet (banc ①, référence calculée dans le même processus, tous les intérieurs × chefin / kraftstoff / einsatzleiter, TZ=UTC et TZ=Europe/Berlin).

**Pourquoi** : ordre n°86 / n°87 (HOTFIX PROD), capture du Chef 20.12. 06:19, Stadt › Kraftstoff : 0 objet, beaucoup de « nicht gelesen ». Cause relevée dans le code de la prod fde5da020d : `docs/plan-1217/compte3/P-INNEN-QUELLEN-CAUSE.md`.

**Ce que fait la clé** : un POINT D'ACCROCHE, `JE_QUELLEN_1220` (`src/modules/planspiel1215/host/innenQuellen1220.js`) : domaine → { nom de la source du lecteur → la lecture existante de l'écran }. À l'ouverture d'un intérieur, l'hôte l'ajoute au plan du domaine (l'entrée du même nom est remplacée). Premier domaine, Kraftstoff :
| source | lecture | ce qui change |
|---|---|---|
| leitstand | `kraftstoffRepository.leitstand()` (useLeitstand) | seulement `anfragen`, `rueckzahlungen`, `belegverluste`, `tankbelegPapierkorb` passent au lecteur (jamais `lohnabzuege`, `konten`, `bewegungen`, `chats`) ; une lecture tombée de `state:fuelreq` (`lib/leseFehler.js`, la même règle que l'écran) → « nicht gelesen » au lieu d'un Leitstand vide pris pour vrai (0 objet) |
| fahrzeuge | `kraftstoffRepository.fahrzeuge()` (useFahrzeuge) | pas une liste → « nicht gelesen » |
| baustelle · fahrzeuge | les Schichten de l'hôte × `fuhrparkRepository.uebersicht()` (attribution véhicule ↔ Mitarbeiter, `fahrzeugFuerMitarbeiterAm`, la règle de la FahrzeugAkte) | `[{ baustelle, datum, kasten, fahrzeug }]`, Kennzeichen seul, ni la personne ni un montant ; seulement avec l'écran `fzliste` ; l'hôte passe désormais `basis` (ses sources) aux entrées du point d'accroche |
| mitarbeiter · tankanfragen | la même `kraftstoffRepository.leitstand()`, à plat | `[{ ma, datum, status }]` seulement (ni montant, ni km, ni nom, ni Baustelle) ; seulement avec l'écran `fuel` |

**Lecteurs sans `ANSICHTEN` (Mitarbeiter, Baustelle)** : `innenQuellenJe` ne leur passait JAMAIS rien (porte `darfInnen` sur `mod.ANSICHTEN` absent). Clé AN, le point d'accroche seul y passe ; chaque entrée vérifie elle-même son écran dans `rechte`.
Lecture refusée, tombée ou illisible → source non posée → « <source>: nicht gelesen » (jamais 0). Liste vide réelle → « 0 » réel.

**« Keine Einträge. » (règle n°88 de COORD2)** : sans la clé, la vue des intérieurs (`lesen/innen/ansicht/InnenAnsicht.jsx`, avec `fix:planspiel_null_1218`) écrivait « Objekte: nicht gelesen. » dès qu'UNE source quelconque manquait (Stammdaten, Signale …), même quand la source d'où viennent les objets avait été lue et était vide. Clé AN : si la liste des objets est vide et que TOUTES les sources des objets du domaine sont « gelesen » (`src/lib/fixPlanspielInnenQuellen1220.js#OBJEKT_QUELLEN` : Kraftstoff = leitstand ; Fuhrpark = uebersicht ; Unterkunft = unterkuenfte ; Fahrgemeinschaft = fahrgemeinschaften, vorschlaege, probleme), la vue écrit « Keine Einträge. » (compte 0). Lecture absente ou tombée → « Objekte: nicht gelesen. » reste. Domaine hors table : inchangé. Une ligne de la vue complétée, plus son import (sur la ligne d'import déjà existante : nombre de lignes de la vue inchangé, banc `fix-planspiel-laufend-null-1219` ①).

**Ce que la clé ne fait PAS** : aucune écriture (seuls `leitstand()` et `fahrzeuge()` sont appelés — banc ⑥), aucune minuterie, aucune paie (`src/modules/lohn**` jamais importé), aucun Projekte, aucun droit ajouté (sans la vue du lecteur, rien n'est lu — banc ⑤), aucun fichier épinglé touché, `styles.js` inchangé.

**Fichiers** : `src/lib/fixPlanspielInnenQuellen1220.js` (nouveau, règle « Keine Einträge ») ; `src/modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx` (ligne « Objekte » + import) ; `src/modules/planspiel1215/host/innenQuellen1220.js` (nouveau) ; `src/modules/planspiel1215/host/innenQuellenJe.js` (import, paramètre `je1220`, 2 lignes avant `hatZusatz`, la porte des lecteurs sans `ANSICHTEN`). `fichenIndex.json` et `schalterManifest.json` : à régénérer au train (scripts C).

**Bancs** : `src/lib/__tests__/fix-planspiel-innen-quellen-1220.test.jsx` (AUS = l'octet d'avant ; AN : lue et vide → « Keine Einträge. » ; les 3 cas où « nicht gelesen » reste : pas lu, lecture tombée, BESOIN) ; `src/modules/planspiel1215/host/__tests__/innen-quellen-1220.test.js` (① AUS = l'octet d'avant ; ② AN : Anfrage réelle, leitstand et fahrzeuge lus ; ③ `state:fuelreq` tombée → « nicht gelesen » ; ④ jamais la paie ; ⑤ sans vue rien n'est lu ; ⑥ le fichier : lecture seule ; ⑦ Mitarbeiter : tankanfragen à plat, liste blanche, seulement avec `fuel`). Existants relancés : `innen-quellen-je-1218`, `innen-antraege-lesen-1220`, `innen-finanzen-lesen-1220`, `kommunikation-lesen-1220`, `qm-lesen-1220`, `verwaltung-lesen-1220`.

**Valeurs par défaut posées** : aucune (aucune ligne écrite en base ; aucune migration).

## Sources ajoutées (P-INNEN-QUELLEN-A)

| domaine · source | lecture (lecture seule, droit de l'écran) | écart déclaré |
|---|---|---|
| berichte · tbStand | `tagesberichtRepository.standLesen({ von, bis })` (RPC `tagesbericht_stand`, QM / Leitung ; le serveur refuse les autres), seulement avec la vue « berichte » | le point d'accroche ne reçoit que `{ rechte }`, pas la semaine affichée : fenêtre fixe, lundi −28 jours → dimanche de la semaine en cours (Berlin, 35 jours ≤ 62) ; le lecteur filtre lui-même la KW. Une KW plus ancienne que 4 semaines : « nicht gelesen » pour ses jours |
| fuhrpark · fahrten | `fahrtenJeFahrzeug` (pur) sur `fuhrparkRepository.uebersicht()` (fahrzeuge, zuordnungen) et les Anfragen de `kraftstoffRepository.leitstand()` (comme FahrzeugAkte) ; ne sort que `[{ fahrzeug: { id }, summe }]` | ni Mitarbeiter ni Einsätze du Wochenplan ne sont passés (hors du point d'accroche) : seules les Fahrten d'une Anfrage genehmigt comptent, pas celles du plan ; lecture tombée (état ou `state:fuhrpark` / `state:fuelreq`) → « nicht gelesen » |
| mitarbeiter · antraege | `state:sonstige_antraege` (KV, la clé de l'écran Anträge ; 54 lignes en prod) par `sGet`, réduit par `antraegeAufbereiten` (sans paie) puis à `[{ ma, art, status, datum }]` ; seulement avec la vue « antr » (le lecteur Mitarbeiter n'exporte pas ANSICHTEN : l'entrée vérifie elle-même) ; PAS `sonstigeAntraegeRepository.uebersicht()` (écrit) | une absence s'écrit « Abwesenheit » (jamais le motif) ; ni montant, ni nom, ni zielMitarbeiter ; une liste lue vide = « 0 » réel |
| mitarbeiter · tagesberichte, ln, nachrichten | NON branchées | aucune n'est rattachable à un Mitarbeiter sans inventer : Tagesbericht (RPC, clé = compte `profil_id`, pas l'id Stammdaten), `state:ln` (clé de Kasten du Wochenplan, pas de maId), `state:dispomsgs` (adresses e-mail) ; les relier par nom ou e-mail serait deviner une identité. Restent « nicht gelesen » (honnête) ; à rouvrir si COORD fournit la table compte ↔ Mitarbeiter |
`materialRepository.uebersicht()` (qui écrit) n'est jamais appelée. Bancs : `host/__tests__/innen-quellen-a-1220.test.js` (AUS = l'objet, AN = lu, tombé = « nicht gelesen », fichier lecture seule) ; `innen-quellen-1220.test.js` : la ligne « clés du point d'accroche » devient `toEqual(["berichte","fuhrpark","kraftstoff"])` (liste exacte).

## Pose — Empfehlung

**Empfehlung: an** — nach Relecture. Kraftstoff : plus de Leitstand vide pris pour vrai ; la paie ne voyage plus jusqu'au lecteur.
**À allumer avec** : `planspiel:innen_quellen_1218` (à MESURER en prod : son état n'est connu que par les ordres, PLANSPIEL-PROD-1220 § 0 ; sans elle, AUCUNE source d'écran n'arrive dans aucun intérieur) et les clés des intérieurs.
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_innen_quellen_1220' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ne lit aucun montant de paie ; ni projet.

## Sources ajoutées

| domaine | source | lecture de l'écran (droit) | ce qui change |
|---|---|---|---|
| qm | nichtkonformitaeten | `nichtkonformitaetenRepository.liste()` (nurLesen, écran QM ; vue `qmcockpit`/`auditmappe`/`schulungen`) | forme du lecteur : `status = nkStatus(n)`, `bewertung.schwere`, `massnahmen[].frist` (retirées exclues), `herkunft` = l'art ; liste blanche (jamais titel, text, verantwortlich, ni l'id d'une personne visée) ; remplace la liste brute de JE_DOMAENE.qm ; `state:nichtkonformitaeten` tombée → « nicht gelesen » |

**BESOIN (sans lecture d'écran existante, restent « nicht gelesen », rien d'inventé)** :
- qm.einweisungen : aucune lecture d'écran ; ne se dérive que d'un fichier de la paie → BESOIN.
- wochenplan.sperren : aucune lecture pure rend la liste complète (ArbZG, Pflicht…) ; `schulungsSperren` n'en est qu'une part dérivée (un « 0 gesperrt » faux pour le reste), son grund n'est jamais lu → BESOIN (si voulu : « gesperrt » seulement, une lecture dédiée à créer).
- signale.meldungen : `notificationsRepository.list(who)` exige l'identité de l'appareil → BESOIN.
**Bancs** : `host/__tests__/innen-quellen-b-1220.test.js` (AUS = même objet ; AN = forme ; tombée = nicht gelesen ; liste blanche ; sans vue rien n'est lu ; fichier lecture seule).

## Sources ajoutées (P-INNEN-LIEN-MA, ordre n°91 — le lien compte ↔ Mitarbeiter)

Le lien existe déjà, sans migration : `profiles.mitarbeiter_id` (l'id KV de la fiche, posé à l'invitation ; la règle de l'app `lib/profil-laden.js#eigeneAkte`). Il remplace la ligne « mitarbeiter · tagesberichte, ln, nachrichten : NON branchées » ci-dessus pour deux des trois sources.

| domaine · source | lecture (lecture seule, droit de l'écran) | écart déclaré |
|---|---|---|
| mitarbeiter · tagesberichte | `tagesberichtRepository.team(standFenster())` (RPC `tagesbericht_team`, Leitung seulement : le serveur refuse les autres) × `admin-accounts` « list » (l'écran Konten prüfen des Stammdaten), réduit à `{ id, mitarbeiter_id }`, par `profiles.mitarbeiter_id` → `[{ ma, datum, status }]` ; seulement avec les vues « berichte » ET « stamm » et les fiches de l'hôte | fenêtre fixe de 35 jours (comme tbStand : le point d'accroche ne reçoit pas la KW) ; sans le repli par e-mail d'`eigeneAkte` (les fiches de l'hôte n'ont pas d'adresse) ; une fiche visée par deux comptes ne sort pas ; la vue « tagesberichte_team » n'est pas dans `ansichtenVon` : « berichte » sert de garde, comme pour tbStand |
| mitarbeiter · nachrichten | `state:msgs` (le fil MA ↔ Disposition, l'écran « Mitteilungen » ; chaque message porte déjà `maId`, l'id de la fiche) par `sGet` → `[{ ma, profil, datum, richtung }]` ; seulement avec la vue « msgs » et les sujets du profil qui regarde (`roles.js#themenVon`) | `profil` = le profil du sujet (`ln` → `lnb`, sinon le nom du sujet : `allgemein`, `problem`, `kraftstoff`…), pas un compte ; le sujet de la paie ne sort JAMAIS, même pour un profil qui le lit ; ni texte, ni nom, ni auteur ; l'hôte passe désormais `profil` aux entrées (`innen.js` → `innenQuellenJe` → `f({ rechte, basis, profil })`) |
| mitarbeiter · ln | NON branchée → BESOIN | le rec de `state:ln` (l'écran LN-Management) porte une clé de Kasten et un NOM (`wer`), jamais un id de fiche ni un compte : le lien compte ↔ Mitarbeiter n'y sert pas. Besoin écrit : `docs/plan-1217/compte3/P-INNEN-LIEN-MA.md` |

**Bancs** : `host/__tests__/innen-lien-ma-1220.test.js` (liste exacte des sources en `toEqual` ; lien ; AUS = même objet ; AN = lu ; sans vue rien n'est lu ; tombé = « nicht gelesen » ; jamais le texte, l'adresse ni le sujet de la paie ; le lecteur Mitarbeiter reçoit les deux sources, ln reste « nicht gelesen ») ; `innen-quellen-1220.test.js` : la liste exacte des sources Mitarbeiter mise à jour.
