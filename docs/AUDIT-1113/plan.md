# AUDIT 1113 — lot PLAN (M2.a2-plan, 2e tour)

- Code audité : `a/train36-1112` **@ee18deeb2c** (tête du 36). Branche : `m2/a2-plan-1113`, partie de cette tête.
- Lecture seule de `src/` : seuls ce rapport et des bancs `src/__tests__/audit-a2-plan-1113/*.rouge.test.js` sont ajoutés. Aucune migration.
- Bancs lancés sous le piège (`m2/piege-proxys-1112` @fe84f2af50, `lanceur-sur.sh`), `env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY`, `node node_modules/vitest/vitest.mjs run` : **7 rouges sur 7 attendus, « tentatives sortantes : 0 »**. Rejoués sur la prod **a5949920d9** (worktree temporaire, mêmes bancs) : **les 7 sont rouges aussi**.
- Cas inventés, noms fictifs (« Person Alpha »). Aucune donnée de prod lue.

## 1. Périmètre lu

Lus en entier, ligne par ligne (15 fichiers lib, 3 895 lignes ; 7 hooks, 302 lignes) :
`arbzg.js`, `arbzgSchreiben.js`, `stammdaten.js`, `stammdatenZeilen.js`, `sollBesetzung.js`, `planungsAssistent.js`, `planungsErklaerung.js`, `planungsVorschlaege.js`, `planungsstil.js`, `planWocheArchiv.js`, `planMitteilung.js`, `planAntwortUebernehmen.js`, `tagDuplizieren.js`, `duplikationSchreiben.js`, `duplikationFrisch.js` ; `src/hooks/*` (7 fichiers).

Lus en plus, aux points nécessaires pour juger : `modules/assistent/arbzgZelle.js`, `data/repositories/planung.js:830-870` (appel de la porte ArbZG), migrations `20261112402110_t37_arbzg_streng.sql` (juge serveur) et `20261112402100_t21_plan_woche_archivieren.sql` (archive), `lib/lohn.js` (`netMinutes`, `PAUSENREGEL`), `legacy/App.jsx` (`dupB` 8506-8640, `uebAusfuehren` / `dupAusfuehren` 8150-8300, `meldeEntfernt` 9497-9530, `vorschlagAnwenden` 8017), `modules/stammdaten/StammdatenSchirm.jsx:440-470`.

## 2. Fiches

Bancs : `src/__tests__/audit-a2-plan-1113/`. Gravité MAJEUR = règle fausse ou geste promis puis refusé ; « latent » = derrière un interrupteur AUS par défaut (ici `planung:arbzg_streng` et/ou `josan.arbzg_tor`).

| id | gravité | fichier:ligne | banc | rouge sur ee18deeb2c | rouge aussi sur a5949920d9 (prod) ? |
|---|---|---|---|---|---|
| FAUTE-A2-plan-01 | **MAJEUR** (latent) | `src/lib/arbzgSchreiben.js:84`, `:105` + `src/modules/assistent/arbzgZelle.js:71` | `arbzg-client.rouge.test.js` (2 tests) | oui | oui |
| FAUTE-A2-plan-02 | **MAJEUR** (latent) | `supabase/migrations/20261112402110_t37_arbzg_streng.sql:78` contre `src/lib/arbzg.js:306` | `arbzg-client-serveur-pglite.rouge.test.js` | oui | oui |
| FAUTE-A2-plan-03 | **MAJEUR** (latent) | `src/lib/arbzgSchreiben.js:68`, `:72` (et `src/data/repositories/planung.js:847`) | `arbzg-client-serveur-pglite.rouge.test.js` | oui | oui |
| FAUTE-A2-plan-04 | **MAJEUR** (latent) | `src/lib/arbzg.js:350-358` (+ `planungsAssistent.js:178-188`, migration `:80-84`) | `arbzg-client.rouge.test.js` | oui | oui |
| FAUTE-A2-plan-05 | **MAJEUR** (latent) | `src/lib/planungsAssistent.js:397` (`az`), `:403` | `arbzg-client.rouge.test.js` | oui | oui |
| FAUTE-A2-plan-06 | **MAJEUR** | `src/lib/tagDuplizieren.js:157-169` (+ `src/legacy/App.jsx:8245`, `:8278`) | `tag-duplizieren.rouge.test.js` | oui | oui |
| FAUTE-A2-plan-07 | mineur | `src/lib/arbzgSchreiben.js:87`, `:116-122` | — | — | — |
| FAUTE-A2-plan-08 | mineur | `src/lib/arbzg.js:402-419` | — | — | — |
| FAUTE-A2-plan-09 | mineur | `src/lib/arbzg.js:557-560` | — | — | — |
| FAUTE-A2-plan-10 | mineur | `src/lib/tagDuplizieren.js:175` | — | — | — |
| FAUTE-A2-plan-11 | mineur | `src/lib/planungsVorschlaege.js` (`belegt`, dans `vorschlaege`) | — | — | — |
| FAUTE-A2-plan-12 | mineur | `src/lib/planungsstil.js` (`tagBesetzt`, boucle de `planungsstil`) | — | — | — |
| FAUTE-A2-plan-13 | mineur | `src/lib/stammdatenZeilen.js:227-262` | — | — | — |
| FAUTE-A2-plan-14 | mineur | `src/lib/duplikationFrisch.js:155-160` + `App.jsx:8538` | — | — | — |

### FAUTE-A2-plan-01 — MAJEUR (latent) — l'exception ArbZG de la GF est inatteignable

- **Code** : `arbzgSchreibTor` n'accepte une infraction que si une exception a été posée avant par `arbzgAusnahmeVormerken` (`arbzgSchreiben.js:105`). **Aucun fichier de l'app n'appelle `arbzgAusnahmeVormerken`** (seuls des bancs). En même temps l'écran laisse passer qui a le droit `sonder.arbzg_ausnahme` : « l'exception se pose à la porte de T37 » (`arbzgZelle.js:71`). La porte client ne lit pas non plus la table serveur `arbzg_ausnahmen` (posée par `arbzg_ausnahme_setzen`).
- **Devrait** : la GF peut poser l'exception (motif, base légale) depuis l'écran, puis écrire. Exigence : en-tête `arbzgSchreiben.js:10-13` (« L'EXCEPTION est celle de la Geschäftsführung … vormerkt AVANT le geste ») et `arbzgZelle.js:11-14`.
- **Scénario** : les deux interrupteurs allumés, la GF pose une personne mercredi 05:00-18:00. L'écran dit oui ; la cellule change ; le dépôt refuse « ArbZG: Speichern verweigert — … ». Aucun bouton ne permet de poser l'exception : la GF est bloquée comme tout le monde, et l'écran l'a trompée.
- **Banc** : `arbzg-client.rouge.test.js` « FAUTE-A2-plan-01 » (porte ≠ écran ; 0 appelant hors bancs).

### FAUTE-A2-plan-02 — MAJEUR (latent) — client « net », serveur « brut » : la pause compte d'un côté seulement

- **Code** : le client mesure les minutes **nettes** (`arbzg.js:306` somme `net`, pause de `PAUSENREGEL` déduite, `woche.js:837` → `lohn.js` `netMinutes`). Le serveur somme la durée **brute** `ende - beginn` (`20261112402110…sql:78`).
- **Devrait** : un seul juge (`arbzgZelle.js:9` « Il n'y a pas de seconde porte : un seul juge » ; `arbzgSchreiben.js:17-18` « Le serveur porte le même contrôle »). La durée du travail se compte sans les pauses (c'est ce que fait le client) ; le serveur doit compter pareil.
- **Scénario** : mardi 06:00-17:00 avec 60 min de pause = 10 h de travail. Client : rien. Serveur : `tag_plafond`. Interrupteur allumé : l'écran laisse écrire, la base refuse — pour une journée de 10 h que le client juge légale.
- **Banc** : `arbzg-client-serveur-pglite.rouge.test.js` (PGlite, toutes les migrations ; serveur `['tag_plafond']`, client `[]`).

### FAUTE-A2-plan-03 — MAJEUR (latent) — le repos du dimanche au lundi n'est jamais jugé côté client

- **Code** : `arbzgSchreibPruefung` appelle `arbzgMessung(neu, name)` et `arbzgPruefung` **sans semaine précédente** (`arbzgSchreiben.js:68`, `:72` ; `planung.js:847` ne la passe pas). `arbzgMessung` sait pourtant la lire (`arbzg.js:325`, défaut S032-3). Le serveur lit ±2 jours (migration `:71`).
- **Devrait** : même verdict que le serveur ; la mesure elle-même dit que le repos du lundi « n'était JAMAIS mesuré » sans `vorwoche` (`arbzg.js:312-318`).
- **Scénario** : dimanche 14:00-23:00, lundi 06:00-14:00 (7 h de repos). Client : rien ; serveur : `ruhe`. Écran oui, base non.
- **Banc** : `arbzg-client-serveur-pglite.rouge.test.js`.

### FAUTE-A2-plan-04 — MAJEUR (latent) — un service coupé est refusé comme « repos < 11 h »

- **Code** : chaque intervalle entre deux services, même le même jour, est un « repos » (`arbzg.js:350-358`) ; idem `arbzgMap` (`planungsAssistent.js:178-188`) et le serveur (`lag`, migration `:80-84`). Avec la porte allumée, `ruhe` → refus.
- **Devrait** : le repos journalier se compte après la fin de la journée de travail ; une interruption de 1 h entre deux services du même jour est une pause, pas un repos. La journée est alors jugée par son total (plafond de 10 h), ce qui est déjà fait. Exigence : le texte même de la maison, « Ruhe zwischen zwei **Schichten** » (`arbzg.js:73`), et la règle légale du repos après la fin du travail journalier. À faire confirmer par le conseil (la maison ne cite pas de paragraphe, `arbzg.js:31-38`).
- **Scénario** : lundi 06:00-10:00 chantier A, 11:00-15:00 chantier B (8 h en tout) : refusé « ruhe ». Le plan affiche aussi « ⚠ <11h Ruhe » sur cette journée légale.
- **Banc** : `arbzg-client.rouge.test.js` « FAUTE-A2-plan-04 ».

### FAUTE-A2-plan-05 — MAJEUR (latent) — l'assistant classe premier quelqu'un que la porte refusera

- **Code** : le score ne compte que les avertissements ArbZG **déjà posés** sur le jour (`az`, `planungsAssistent.js:397`, poids -20) ; le jour visé n'étant pas encore planifié pour le candidat, son repos manquant n'existe pas encore → 0. Aucune projection de la cellule.
- **Devrait** : ne pas proposer en tête un geste que l'écriture refuse ; la maison l'a déjà dit pour la Plansperre : « il classait donc n° 1 quelqu'un que `setP` refuse aussitôt … La machine se contredisait » (`planungsAssistent.js`, commentaire JOSAN-P1-022 au-dessus de `tuerLage`).
- **Scénario** : A finit lundi 22:00 ; pour mardi 06:00-14:00 l'assistant le propose n° 1 ; « 1-Klick einplanen » → refus ArbZG (repos 8 h).
- **Banc** : `arbzg-client.rouge.test.js` « FAUTE-A2-plan-05 ».

### FAUTE-A2-plan-06 — MAJEUR — « Tag duplizieren » (écraser) retire une personne sans la prévenir

- **Code** : en mode « überschreiben », `tagUebertragen` remplace ou vide la ligne du jour cible (`tagDuplizieren.js:157-169`) et ne rend que `kopiert` (aucune liste des retirés). `dupAusfuehren` (`App.jsx:8245`, et le lundi suivant `:8278`) n'appelle donc jamais `meldeEntfernt`.
- **Devrait** : nommer les retirés et prévenir ceux qui avaient confirmé, comme le geste jumeau `aenderungUebertragen` (`bericht.entfernt`, `aenderungUebertragen.js:39`, `:239` ; prévenus à `App.jsx:8218`) et comme `delP` / `setP` / la suppression d'un jour. Règle écrite à `App.jsx` au-dessus de `meldeEntfernt` : « Un MA CONFIRMÉ retiré/remplacé doit être PRÉVENU — sinon il se présente au chantier ».
- **Scénario** : mardi, une personne a confirmé. Le planificateur duplique lundi → mardi en « überschreiben ». Elle disparaît du mardi : pas d'avis « Aus Schicht entfernt », sa cloche « bitte bestätigen » éventuelle reste active ; elle se présente au chantier. (La nouvelle personne, elle, reçoit son avis.)
- **Banc** : `tag-duplizieren.rouge.test.js`.

### Mineurs (sans banc)

- **FAUTE-A2-plan-07** — `arbzgSchreiben.js:87`, `:116-122`. L'exception vormerkt est liée au nom et au jour de semaine (0-6), **pas à la semaine** : posée pour mercredi KW50, elle peut être consommée par une écriture du mercredi KW51. Elle est aussi tracée au Verlauf (« arbzg_ausnahme ») **avant** l'écriture (`planung.js:847`) : si le serveur refuse ensuite (conflit), la trace dit qu'une exception a servi alors que rien n'est écrit. (Latent derrière FAUTE-01.)
- **FAUTE-A2-plan-08** — `arbzg.js:402-419`. La fenêtre « 6 mois » va du même jour six mois avant jusqu'à `bis`, bornes incluses : 6 mois **+ 1 jour** (la fenêtre 24 semaines, elle, retire ce jour : `-(24*7)+1`). Le diviseur change d'un jour. Aucun appelant ne choisit la période aujourd'hui.
- **FAUTE-A2-plan-09** — `arbzg.js:557-560`. Poser `nachtRegel: true` ne fait rien juger : aucune règle de nuit n'existe (le texte `ARBZG_TEXT.nacht` n'est jamais utilisé) ; le constat « nicht bewertet » disparaît et la journée devient « frei ». Inversement, réglage absent : **chaque** journée travaillée, même de jour, sort « nicht bewertet », et `arbzgAusnahme` refuse alors toute exception tant que la porte n'est pas posée. Sans appelant hors T37 aujourd'hui.
- **FAUTE-A2-plan-10** — `tagDuplizieren.js:175`. « überschreiben » avec la part Material retire **toutes** les lignes de matériel du jour cible, y compris celles déjà sorties ou scannées (leur `status` est du vécu, ligne 179). Même famille que S086-1 (corrigé pour le statut du jour, pas pour le matériel). Le bandeau « Rückgängig » (10 s) rattrape seulement si on clique à temps.
- **FAUTE-A2-plan-11** — `planungsVorschlaege.js`, `vorschlaege` : `belegt` ne regarde que le Kasten courant. « Person wie sonst » / « Stammteam übernehmen » proposent quelqu'un déjà planifié ailleurs le même jour (aux mêmes heures possibles) ; `darfEingeplantWerden` ne le refuse pas. L'assistant, lui, l'exclut (`tuerLage`, « on ne suggère pas quelqu'un qui travaille déjà »).
- **FAUTE-A2-plan-12** — `planungsstil.js` : `tagBesetzt` ne regarde pas l'état « storniert » ; un jour annulé compte dans l'habitude (Stammteam, Sakra « wie sonst »), alors que la maison exclut les Schichten annulées partout ailleurs (n°177).
- **FAUTE-A2-plan-13** — `stammdatenZeilen.js:227-262`. Les lignes partent une par une ; au premier échec la fonction jette, mais les lignes **déjà écrites** restent. Le commentaire (`:193-196`, « L'appelant ne doit alors RIEN poser ») est faux : avec `read_from.verwaltung = tables`, l'écran relit un état à moitié posé jusqu'au nouvel essai. (Lignes retirées de la paie jamais effacées des tables : déjà connu S085-3, non recompté.)
- **FAUTE-A2-plan-14** — `duplikationFrisch.js:155-160` + `App.jsx:8538`. Cas « anders » (copie écrite, mais la semaine relue n'est pas celle annoncée) : la copie reste au magasin, les magasins des Kästen suivants (LN, Durchführung, conf2 …) ne glissent pas. L'écran le dit (`DUPLIKAT_NICHT_NACHGEZOGEN`, « bitte neu laden und prüfen ») mais aucun geste ne répare : un LN reste accroché au Kasten voisin jusqu'à reprise à la main.

## 3. Vu, juste

- `arbzg.js` `arbzgMessung` : réunion par cellule / `sid` (pas par horaires), chevauchement = 0 min, repos depuis la DERNIÈRE fin (défaut 29), minutes au jour de début (Q3), changement d'heure (`minutenSeitBasis`), semaine non lue = `gemessen:false` — vu, juste.
- `arbzg.js` `ruheLueckenAmTag` (jour entier 0-6 seulement), `arbzgDurchschnitt` (midi local, dimanches exclus, diviseur rendu), `arbzgAusnahme` (motif, base légale, auteur obligatoires ; pas d'exception sur « nicht bewertet ») — vu, juste.
- `arbzgMap` et `arbzgMessung` donnent le même verdict sur les mêmes cas (même réunion, même `maxEn`) — vu, juste (hors FAUTE-04, commune aux deux).
- `arbzgSchreiben.js` : AUS → `null` sans rien lire ; seules les journées CHANGÉES par le geste sont jugées (`spur`) ; une infraction ancienne non touchée ne bloque pas un autre Kasten — vu, juste.
- `planungsAssistent.js` : Schein en deux étages (personne ne disparaît, n°409), registre non lu = « ungelesen » poids 0, porte appelée directement avec `tuerKontext`, motifs comptés et triés — vu, juste.
- `planungsErklaerung.js` : termes = ceux du score (`scoreBeitraege`), Sperren d'abord, inconnus dits — vu, juste.
- `sollBesetzung.js` : normalisation par `normFunktion`, une personne compte une fois par fonction (S085-1), Zweitfunktion comptée — vu, juste.
- `stammdaten.js` : retrait par id (`StammdatenSchirm.jsx:454`), `loehne[id]` copié au registre `austritte` avant d'être retiré, date nue gardée telle quelle, « qui revient n'est plus parti » — vu, juste.
- `stammdatenZeilen.js` : diff par JSON stable, `null` (« pas lu ») ≠ `[]`, fiche disparue → `aktiv=false` seulement si le registre la nomme, sinon nommée dans `verschwunden` — vu, juste (hors FAUTE-13).
- `planAntwortUebernehmen.js` : rebasage à trois voies de la saisie en attente, conflits gardés jusqu'au choix, l'écran ne prend la réponse que s'il montre encore l'objet envoyé — vu, juste (fenêtres restantes déjà nommées dans le fichier, l.67-76).
- `duplikationFrisch.js` : `wocheNochFrisch` (identités des Kästen avant/après la question, attente d'une écriture du même poste), `duplikatAnlegen` (copie construite sur la semaine RELUE, CAS `struktur_geaendert`, refus → rien) ; `App.jsx:8538` : échec → `return` avant tout glissement de magasin — **pas de double copie ni de glissement à côté** — vu, juste (hors FAUTE-14).
- `duplikationSchreiben.js` : les entrées retirées d'une clé gardée sont annoncées (`entfernen`), file par clé — vu, juste.
- `tagDuplizieren.js` : le vécu n'est pas copié ; S086-1 (Material seul ne remet pas le jour à zéro) ; pas de trou dans `pers` ; `sid` de la cible gardé ; « ergänzen » ne touche que le vide — vu, juste (hors FAUTE-06, FAUTE-10).
- `planWocheArchiv.js` + migration T21 : interrupteur AUS → rien ; droit serveur `sonder.vollzugriff` ; **aucun DELETE** : `deleted_at`, retrait de `plan:index`, valeur `plan:week:<tag>` gardée à l'octet, dépôt au Papierkorb avec sa place dans l'index, restauration à la même place — vu, juste.
- `planMitteilung.js` : seuls les envois de plan NON LUS du même MA et de la même semaine sont remplacés, rendus dans `ersetzt` — vu, juste.
- `src/hooks/*` : `useEntwurfSicherung` envoie le brouillon au démontage / arrière-plan / pause par le même jugement que le blur ; `GemerkterTeil`, `MinutenTakt`, `useMinutenTakt`, `useAnkerUnterkante`, `useAppStil`, `useQmQuellen` : affichage seulement, aucune écriture — vu, juste.

## 4. Non couvert / à suivre

- **`planWocheArchiv.js` et `planMitteilung.js` n'ont aucun appelant dans l'app** (grep hors bancs) : l'archivage d'une semaine n'existe que côté serveur, le remplacement des envois de plan n'est pas branché (`planSenden.js` ne l'appelle pas). Ni faute ni geste : à savoir.
- **Piste SQL (hors périmètre lib)** : le noyau `plan_woche_schreiben` (`20261103120600…:155-163`) cherche la semaine par `tag` sans regarder `deleted_at`. Un onglet resté ouvert sur une semaine archivée (T21) y écrirait toujours ; les lignes iraient dans une semaine que plus aucune lecture ne montre (perte silencieuse côté écran). Non prouvé par banc ici : à confier à l'audit SQL.
- `planungsAssistent.js` `kandidatScore` : le tarif (`rateFor`) et la note (`notenBeitrag`) ne sont pas re-vérifiés ici (domaine paie / notation).
- Les écrans (`AssistentPanel.jsx`, partie Wochenplan d'`App.jsx`) ne sont lus qu'aux points cités.
- Interrupteurs : je n'ai pas lu en prod si `planung:arbzg_streng` / `josan.arbzg_tor` sont allumés (lecture prod non indispensable : les fautes 01-05 sont latentes tant qu'ils sont AUS, actives dès qu'on les allume).
