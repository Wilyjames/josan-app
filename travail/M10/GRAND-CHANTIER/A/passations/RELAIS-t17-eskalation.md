# RELAIS — lot A13 « t17-eskalation » (M10-A13) — passation du 04.12.2026

Branche `m10/a-t17-eskalation-1204`, worktree `/home/user/wt/t17-eskalation`.
Commit WIP poussé : `a54a9d8f62d5270e2e025d52bb0502d3fce78875` (« WIP passation t17-eskalation — pas fini, ne pas relire »).
Base du worktree : merge `4138fecc75` = prod `ecb654f141` + `origin/m10/zw-eskalation-1204` @`70b43c430d` (lot G2 ; contient l'ancien G1 via train13).

**ÉTAT EN UNE PHRASE : le serveur (migration + inverse), les deux jumeaux et le banc gleichlauf sont ÉCRITS mais AUCUN BANC N'A ÉTÉ LANCÉ — rien n'est prouvé, ni rouge ni vert. Le client (clé, dépôt, calcul pur, carte, montage Cockpit), la fiche, ETAT-CIBLE, le manifeste, les autres bancs et le rapport final restent à faire.**

---

## (a) Sources lues (avec les lignes) et ce qui n'a PAS été lu

Lu en entier :
- `/home/user/bus/travail/M10/GRAND-CHANTIER/BRIEF-AGENTS.md` (tout ; §0, §1, §2, §3 ligne A13).
- `/home/user/bus/travail/M10/PROMPT-GRAND-CHANTIER-1204.md` (tout ; règles absolues §1).
- `/home/user/bus/travail/M10/ETAT.md` (tout ; décisions de la propriétaire, questions G2 l.589–592, réponses M3 l.663–666).
- `/home/user/bus/travail/M10/CONCEPT-JUMEAU-INTEGRAL.md` l.1–5016 (parties 0–6) ; la partie 7 (l.5017–5436) est une copie du journal ETAT, lue par ETAT.md (version plus récente).
- `/home/user/bus/travail/M10/VERTEILUNG-ANALYSE-1204.md` l.1–153 et l.686–861 (dont §10, la fonction responsable par Ablauf).
- `/home/user/bus/travail/M10/VERTEILUNG-VORSCHLAG-1204.json` : clés `_quelle`, `regeln`, `schritte` (251 ; champs `ablauf_id, nr, von, nach, lohn, geld` exploités), `ablauf_verantwortung` (53 lignes) ; `aufgaben`, `vertretungen`, `zaehler` NON ouverts.
- `docs/schalter/zwilling-eskalation-1204.md` (fiche G2, tout ; questions à M3 l.110–125).
- `supabase/migrations/20261204100050_netz_eskalation.sql` : l.1–477 (tables, toutes les fonctions `netz_eskalation_*`, début de ticken) et l.800–1031 (ticken ⓕ ⓖ, fin, `netz_zwilling_verlauf`). NON relu : l.478–799 (ticken phases ⓐ–ⓔ).
- `supabase/migrations/20261201001100_netz_motor_lauf.sql` l.60–128 (`netz_motor_leitung`, `netz_motor_traeger`, `netz_motor_empfaenger` — sa SEULE définition).
- `supabase/migrations/20261202000400_netz_perf_lauf.sql` l.195–330 (`netz_motor_ausfuehren` en vigueur, tout le corps).
- `supabase/migrations/20261202000520_netz_echt_alles.sql` : seulement les lignes de `netz_zwilling_verlauf_roh` sur `funktionen` (l.845–863, 913) et `gf_anzahl` (l.914).
- `supabase/migrations/20261124210000_tagesbericht_basis.sql` l.88–97 (`tagesbericht_funktionen` : id, name, position, archiviert_am).
- `supabase/rollback/20261204100050_netz_eskalation_inverse.sql` l.1–40 et la liste de ses `drop function` (l.572–581).
- `src/lib/zwilling/reglerSimulation.js` l.60–160, 355–555, 618–712, 900–960 ; `reglerSimulationSchnell.js` l.29–33, 159, 267–292, 376–384, 547–552 (plus les grep des sites d'appel).
- `src/modules/tagesbericht/eskalationKette.js` l.1–235 ; `components/EskalationKetteTeil.jsx` l.1–240 ; `zwillingEskalation.js` (tout) ; `components/NetzRegelTest.jsx` l.1–349 ; `rejeuReglage.js` : `verlaufAusschnitt` (l.322), `verlaufBasis` (l.341), l.372–392 (clé de cache), `rejeuErgebnis` (l.401) ; `components/NetzCockpit.jsx` : imports l.20–34 et montages l.380, 384.
- `src/lib/zwilling/__tests__/zwilling-eskalation-1204-gleich-pglite.test.js` (tout, 286 lignes : gabarit de mon banc) ; `src/__tests__/m2-s-droits/_welt.js` l.44–62 (DROLES, KONTEN, `weltAufbauen`).

NON LU (à dire dans le rapport final si ça reste vrai) :
- `VERTEILUNG-ANALYSE-1204.md` §6 (l.154–685, le tableau des 251 étapes).
- `docs/ANFORDERUNGEN-WORTLAUT.md` : grep `eskal` = 0 occurrence ; grep `escalad|palier` = 10 lignes sans rapport avec le Netz (planification, couleurs, LN, K2) — aucune section sur l'escalade du Netz, donc aucune section lue en entier.
- `src/modules/tagesbericht/zwillingLernen.js` (seulement grep : l.43, 76, 88, 112–147), `LernKarte.jsx`, `zwillingEntwurf.js` (grep l.15–28), `rejeuReglageDienst.js` (grep des exports), `netz-eskalation-1204-pglite.test.js` (431 lignes, non ouvert), les bancs G2 `-karte`, `-aus`, `-browser` (non ouverts ; je ne sais même pas s'ils existent sous ces noms : `ls` n'a montré que `netz-eskalation-1204-pglite.test.js`).
- `docs/schalter/ETAT-CIBLE.md/.json`, `manifest-abweichungen.json`, les listes de migrations des bancs (netz-motor-2/-3, vertretung-pglite, signal-schwelle-gleich), `tempo-gleich.config.mjs`, `_tempo-gleich-shim.js`, `netz-zwilling-gleichlauf-1201-pglite.test.js` (le banc obligatoire) : NON ouverts.
- Mémoire Claude Code : aucune note (liste vide) ; rien de la mémoire n'a servi.

---

## (b) Ce que j'ai compris du lot, mes décisions et leur raison

### Le lot (ligne A13 du brief §3)
Trois choses : (1) la fonction responsable PAR ABLAUF pour le palier « Leitung » de l'escalade (décision M10 n°6 de l'analyse Verteilung) ; (2) « Eskalationskette » comme choix dans « Was ändern? » (réponse M3 G2-1 : « oui, mais dans un lot suivant, pas dans l'intégration 4 ») ; (3) la carte qui refuse exactement comme le serveur, liste blanche et pas de mots (réponse M3 G2-4 : « le serveur fait foi. La carte doit refuser exactement comme lui : liste blanche, pas de mots »). Paie et argent : rappel et avis seulement. Gleichlauf moteur = jumeau obligatoire. Plage de migrations 20261204201400–20261204201490. Mon exclusivité : `reglerSimulation*.js`.

### Hier (constat)
`netz_motor_empfaenger(p_palier int, p_funktion text, p_tag date)` (20261201001100, jamais redéfinie) : palier 3 = Träger du jour de la fonction GLOBALE `leitung_funktion` (défaut `einsatzleitung`), pour tous les Abläufe, paie et argent compris. La fonction ne reçoit pas l'Ablauf. Ses trois sites d'appel à palier variable : `netz_motor_ticken` ⓕ (mode test, l.874 du fichier 100050), ⓖ (l.932–936), `netz_motor_ausfuehren` (l.288 du fichier 000400). Les autres appels sont à palier fixe 1 ou 4.

### L'obstacle central et la décision
`netz_motor_ticken` est l'exclusivité de A5, `netz_motor_ausfuehren` celle de A14. Je ne les redéfinis PAS.
Décision : je ne redéfinis AUCUNE fonction du moteur. Je pose une fonction NEUVE et explicite
`public.netz_verantwortung_empfaenger(p_ablauf text, p_funktion text, p_tag date, p_gestern uuid[]) returns uuid[]`
et je DEMANDE trois lignes additives « -- lot T17 » à A5 / A14 / A1 (intégrateur), à poser telles quelles :

1. `netz_motor_ticken`, ⓕ, APRÈS la ligne `      v_vorab := public.netz_motor_empfaenger(v_palier, r.funktion_id, v_heute);` :
   `      if v_palier = 3 then v_vorab := public.netz_verantwortung_empfaenger(r.ablauf_id, r.funktion_id, v_heute, v_vorab); end if;   -- lot T17`
2. `netz_motor_ticken`, ⓖ, AVANT la ligne `          v_einheit := case when r.aktion = 'erinnern' and r.palier = 4 then least(1, cardinality(v_vorab)) else cardinality(v_vorab) end;` :
   `          if r.aktion = 'erinnern' and r.palier = 3 then v_vorab := public.netz_verantwortung_empfaenger(r.ablauf_id, (select x.funktion_id from public.netz_motor_vorgaenge x where x.id = r.vorgang_id), v_heute, v_vorab); end if;   -- lot T17`
3. `netz_motor_ausfuehren`, APRÈS la ligne `      v_empf := public.netz_motor_empfaenger(a.palier, v.funktion_id, v_heute);` :
   `      if a.palier = 3 then v_empf := public.netz_verantwortung_empfaenger(a.ablauf_id, v.funktion_id, v_heute, v_empf); end if;   -- lot T17`

Le texte exact (avec leur commentaire complet) est dans `src/lib/zwilling/__tests__/_verantwortung-motor.js` (`MOTOR_ZEILEN`). Les bancs posent ces lignes eux-mêmes sur le corps en vigueur de leur monde (ancre trouvée exactement une fois, sinon erreur).

Raison du choix (contre les autres pistes, voir (g)) : ligne additive après l'appel = méthode « md5 du corps sans les lignes du lot = hier » respectée ; paramètre explicite, aucun état caché ; aucune exclusivité violée.

Sécurité tant que les lignes manquent : `netz_verantwortung_motor()` lit `pg_proc.prosrc` (≥ 2 occurrences de `public.netz_verantwortung_empfaenger(` dans ticken, ≥ 1 dans ausfuehren). Sans elles : `netz_verantwortung_anwenden` et `_zurueck` refusent (55000 « Der Motor liest die verantwortliche Funktion noch nicht — keine Übernahme »), `netz_verantwortung_marken()` rend `'{}'` (le jumeau ne voit rien), `lesen` dit `motor: false`. Donc jamais jumeau ≠ moteur.

### La règle (analyse §10)
Pour une étape de l'Ablauf A portée par la fonction F, palier 3 :
- A sans fonction responsable réglée (ou fonction archivée) → comme hier (`leitung_funktion` globale) ;
- R ≠ F → le Träger du jour de R (`netz_motor_empfaenger(1, R, tag)`) ;
- R = F (l'étape en retard est portée par la fonction responsable elle-même) → la Geschäftsführung (`netz_motor_empfaenger(4, F, tag)`).
Le geste reste « erinnern » (il sonne, ne déplace pas le Träger, n'exécute rien) ; le niveau reste celui de `netz_motor_stufe` (paie / argent ≤ 1) — je ne touche ni `netz_motor_stufe` ni `netz_motor_schutz` (A3).
Plafonds : le palier 3 rendu à la GF compte `cardinality` unités dans ⓖ (la ligne `v_einheit` du moteur ne traite que le palier 4 en « une unité ») — le jumeau fait pareil (gfAnzahl). À dire comme écart dans le rapport.

### La clé
`zwilling:eskalation_verantwortung_1204` (neuve, AUS = absente). Elle ne vaut qu'AVEC `zwilling:eskalation_1204` (G2), parce que le jumeau ne reçoit la répartition que par `verlauf.eskalation`, que `netz_zwilling_verlauf` (A1 seul la redéfinit) ne rend que sous la clé G2. Effectif = clé G2 AN ET clé T17 AN ET lignes du moteur présentes.

### Le transport vers le jumeau (sans toucher `netz_zwilling_verlauf`)
`netz_eskalation_ketten()` (fonction du lot G2, hors de toute exclusivité) reçoit UNE ligne « -- lot T17 » avant son `return v;` : `v := v || public.netz_verantwortung_marken();`. Les marques :
- `"@verantwortung": { "<ablauf>": "<funktion>" , … }` — ce que le jumeau lit (`verantwortungVon`) ;
- `"<ablauf>#verantwortung": "<funktion>"` par Ablauf réglé — redondant, pour la CLÉ DE CACHE du rejeu par Ablauf (`rejeuReglage.js` l.385 et `kettenSchluessel` de `eskalationKette.js` ne gardent en mode « Ausschnitt » que les clés qui commencent par `<ablauf>#` ; sans cette seconde forme, un « avant » en cache resterait périmé après un changement de fonction responsable tant que `verlauf.stand` ne bouge pas).
Pourquoi deux formes et pas une : `verlaufMitKette` (`eskalationKette.js` l.139–143) RETIRE toutes les clés `<ablauf>#…` de l'Ablauf testé dans le verlauf « après » ; si le jumeau lisait `<ablauf>#verantwortung`, la répartition disparaîtrait du rejeu « après » d'une chaîne. Il lit donc `@verantwortung`, qui survit.
Innocuité : ticken lit `v_ketten -> (ablauf || '#' || nr)` (nr entier : jamais mes clés) ; `kettenVon` ignore toute valeur non-tableau ; sans réglage ou clé AUS, `marken()` = `'{}'` et la réponse de `netz_eskalation_ketten()` est celle d'hier à l'octet.

### La liste blanche serveur (« pas de mots »)
`netz_verantwortung_erlaubt(p_ablauf, p_schutz)` où `p_schutz = netz_eskalation_schutz(ablauf, 0)` (le juge en vigueur `netz_reglage_schutz`, première classe non nulle des étapes ; `unbekannt` sans étape) :
- Ablauf « frei » sur toutes ses étapes → toute fonction non archivée de `tagesbericht_funktionen` ;
- sinon (paie, geld, kunde, extra, neu, unbekannt, ohne_freigabe…) → seulement une fonction qui porte déjà une étape 1–8 de CET Ablauf (« ce qui va au Lohn reste au Lohn » : l'avis ne sort pas du cercle de l'Ablauf).
Refus : 22023 « Nicht freigegeben: diese Funktion darf für diesen Ablauf nicht verantwortlich sein — ein Mensch entscheidet ». Appliquée à l'Übernehmen ET au Zurücksetzen. `netz_verantwortung_lesen()` rend la liste par Ablauf (`ablaeufe[].erlaubt`) : la carte n'offrira que ces fonctions et refusera par cette liste, jamais par des mots.
Contrôle sur la proposition validée (`ablauf_verantwortung` du JSON) : 52 des 53 fonctions proposées portent une étape de leur Ablauf ; l'exception est `audit_probe → qm` (qm n'y porte aucune étape) : accepté si le juge classe `audit_probe` « frei », sinon refusé (dans le doute : refusé) — question (h).
À la LECTURE (moteur et jumeau), garde structurelle seulement (fonction existante, non archivée) : PAS de juge par appel, pour ne pas ajouter ~0,4 s par tranche à `netz_eskalation_ketten()` (G2-3, pire cas ≤ 700 ms, est le travail de A1). Si la classe d'un Ablauf change après l'Übernehmen, le réglage reste en vigueur jusqu'au prochain geste de la Leitung — écart à dire dans le rapport.

### « Eskalationskette » dans « Was ändern? » (G2-1)
Le select « Was ändern? » vit dans `NetzRegelTest.jsx` (exclusivité A2) : `wahl("art", form.art, schwelleAn ? [...ARTEN, SCHWELLE_ART] : ARTEN)`, `ARTEN = [frist, traeger, stufe, eskalation]`. Je ne peux pas y ajouter l'option. Décision : une carte NEUVE montée dans `NetzCockpit.jsx` (1 import + 1 montage, autorisé), sous ma clé, avec son propre « Was ändern? » à deux choix :
- « Eskalationskette (Schritt oder Ablauf) » : choisir Ablauf + Schritt, bouton → `entwurfOeffnen(entwurfNeu({ art: "eskalation", ablaufId, nr, wert: [{ palier, nach_werktagen }…], quelle: "hand" }))` → la carte R s'ouvre sur `EskalationKetteTeil` (condition de montage l.261–262 de NetzRegelTest : `form.art === "eskalation"`, `wert` tableau d'objets, clé G2 AN). Brouillon pré-rempli avec l'échelle standard (`werte.paliers`), filtrée par la liste blanche : Ablauf protégé → seulement erinnerung + leitung.
- « Verantwortliche Funktion (Stufe Leitung) » : dans la carte même (liste blanche serveur, Simulieren, Grund, Übernehmen, Versionen, Zurücksetzen).
Et DEMANDER à A2 / A1, dans le rapport, l'option littérale dans `ARTEN` de NetzRegelTest (`{ id: "eskalation_kette", text: "Eskalationskette" }` qui pose `art: "eskalation"` et `wert = PALIER_NAMEN.map((p) => ({ palier: p, nach_werktagen: werte.paliers[p] }))`) — patch décrit, non vérifié sur leur fichier.

### « La carte refuse comme le serveur » (G2-4)
Constat : la carte G2 décide DÉJÀ par le juge du serveur (`ketteAenderung` → `schutzVon(antwort, ablaufId, nr)`, `antwort.schutz` de `netz_eskalation_lesen()` ; absent / illisible → « unbekannt » → refusé ; `EskalationKetteTeil.jsx` l.80–81 `geschuetzt`). Les MOTS restent dans le lot L : `zwillingLernen.js` (`schrittSchutz`, `lohnGeld(schutz)` l.88, `eskalationVorschlaege` l.135–147 : étape paie/argent PAR MOTS → proposition « Erinnerung » seule). Ce fichier est hors de mon périmètre et sûrement modifié par T10 (`m10/zw-lernen-komplett-1204`). Décision : (i) ma carte neuve ne décide QUE par la liste blanche du serveur ; (ii) un banc de PARITÉ carte = serveur (matrice étapes × chaînes pour la carte G2, Abläufe × fonctions pour ma carte : la carte accepte ⇔ le serveur n'oppose pas 22023), y compris les deux désaccords mots / juge ; (iii) dire dans le rapport que les PROPOSITIONS du lot L restent fondées sur des mots et demander à A1 / au porteur de T10 de nourrir `eskalationVorschlaege` du juge serveur. Seule trace de « mot » dans la carte G2 : `ketteFehlerText` teste `/Nicht freigegeben/` sur le message d'erreur du serveur pour choisir le texte affiché — ce n'est pas une décision de protection ; je l'ai laissé.

### Nommage
Le lot G2 a déjà `netz_eskalation_leitung()` (la garde 55000 / 42501). Pour ne pas confondre : tout ce qui est à moi s'appelle `…verantwortung…` (tables `netz_eskalation_verantwortung[_versionen]`, fonctions `netz_verantwortung_*`, clé `zwilling:eskalation_verantwortung_1204`, marques `@verantwortung`).

---

## (c) Fait : commits, fichiers, migrations, clés, fiches

Commits sur la branche (au-dessus du merge `4138fecc75`) :
- `a54a9d8f62d5270e2e025d52bb0502d3fce78875` — WIP passation (auteur M10-A13, sans Co-Authored-By) — poussé sur `origin/m10/a-t17-eskalation-1204`.

Fichiers du commit WIP (6) :
1. `supabase/migrations/20261204201400_netz_verantwortung.sql` (NEUF, complet, JAMAIS JOUÉ) :
   tables `netz_eskalation_verantwortung` (ablauf_id pk, funktion_id null, version, geaendert_am) et `netz_eskalation_verantwortung_versionen` (version pk, art anwenden|zurueck, ablauf_id, alt, neu, zurueck_auf, ergebnis, grund 3–300, geaendert_am, geaendert_von) — RLS, tout révoqué, service_role seul, classe « system » dans `tabellen_klassen` ;
   fonctions internes (service_role seul) : `netz_verantwortung_schalter()`, `_motor()`, `_an()`, `_wer()` (55000 puis 42501), `_erlaubt(text, text)`, `_ziel(text)`, `_empfaenger(text, text, date, uuid[])`, `_marken()` ;
   REDÉFINIE : `netz_eskalation_ketten()` = corps de **20261204100050** (l.204–240) à l'octet + UNE ligne « -- lot T17 » ;
   RPC (authenticated + service_role) : `netz_verantwortung_lesen()` → `{ motor, standard, ablaeufe: [{ ablauf_id, funktion_id, version, schutz, erlaubt }], liste }` ; `netz_verantwortung_anwenden(p_entwurf jsonb, p_grund text, p_stand int, p_ergebnis jsonb)` (ordre : 55000 clé → 42501 → Grund 22023 → 55000 moteur sans ses lignes → forme fermée `{ art: 'eskalation_verantwortung', ablauf_id, funktion_id }` 22023 → 55000 sans simulation (`p_ergebnis.art = 'eskalation_verantwortung'`, `stichtag`, `von` en dates, ≤ 4000) → Ablauf inconnu / archivé 22023 → liste blanche 22023 → PT409 → inchangé 22023) ; `netz_verantwortung_zurueck(p_version int, p_grund text)` (version neuve, liste blanche rejouée, PT409).
2. `supabase/rollback/20261204201400_netz_verantwortung_inverse.sql` (NEUF, JAMAIS JOUÉ) : refuse 55000 tant que la clé T17 est « an » ET tant que ticken / ausfuehren appellent encore `netz_verantwortung_empfaenger(` ; remet `netz_eskalation_ketten()` au corps de 100050 (copié par `sed -n 204,242p` du fichier 100050, avec revoke / grant) ; `drop function` des 11 fonctions neuves ; les tables restent ; 0 DELETE.
3. `src/lib/zwilling/reglerSimulation.js` (MON exclusivité) : exports neufs `verantwortungVon(verlauf)` (Map ablauf → fonction, ou null si absent / vide) et `leitungZiel(vt, ablauf, funktion)` (null | "gf" | id de fonction) ; dans `rejoue` : `const vt = verantwortungVon(verlauf)` ; `empfaengerDa(palier, funktion, tag, ablauf)` (+ une ligne palier 3) ; `empfaengerKey` et `empfaengerZahl` passent `a.ablauf` (+ une ligne : palier 3 rendu à la GF = `hist.gfAnzahl`) ; `rolleVon(p, f, ablauf)` ; `ausfuehren` (`n`) ; ⓕ (plafond simulé) ; `summieren` : `gfTag` compte aussi un palier 3 dont `a.rolle === "gf"`. Chaque ligne marquée `// M10 (04.12) lot T17`.
4. `src/lib/zwilling/reglerSimulationSchnell.js` (MON exclusivité) : import de `verantwortungVon, leitungZiel` (un seul code), mêmes changements aux mêmes endroits (l.~164, 270–295, 385, 555–556).
5. `src/lib/zwilling/__tests__/_verantwortung-motor.js` (NEUF) : `MOTOR_ZEILEN` (les 3 lignes + ancres), `mitMotorZeilen(funktion, prosrc)`, `motorZeilenSetzen(db)` → `{ vorher }`, `motorZeilenNehmen(db, vorher)`.
6. `src/lib/zwilling/__tests__/zwilling-verantwortung-1204-gleich-pglite.test.js` (NEUF, JAMAIS LANCÉ) : trois mondes — ① clés AN moteur réel, ② clés AN mode test, ③ clé T17 absente.

**Le changement de l'agent de remplacement** dans le fichier 6 (le bouchon `await0` remplacé par `const reglages = await E1("select count(*)::int n from public.netz_eskalation_verantwortung where funktion_id is not null")`, rendu dans l'objet du scénario, et `expect(S.reglages.n).toBe(4)` dans ③) : **GARDÉ dans le commit WIP** — c'est exactement ce que j'allais écrire (mon bouchon `await0 = (S) => S.reglages` attendait ce champ). 4 = va_fremd, va_selbst, va_leer, va_schutz. Non vérifié par exécution.

Clé : `zwilling:eskalation_verantwortung_1204` — existe pour l'instant SEULEMENT dans la migration et le banc ; le fichier client de la clé n'existe pas encore.
Fiches : AUCUNE écrite (`docs/schalter/zwilling-eskalation-verantwortung-1204.md` est citée par l'en-tête de la migration mais n'existe pas).
Edges : aucune.

---

## (d) En cours à l'instant de l'arrêt

Je venais d'écrire le banc gleichlauf (fichier 6) et j'allais le LANCER pour la première fois. Rien d'autre n'était ouvert. Aucun banc ne tourne, aucun processus en arrière-plan.

Points du banc que je savais fragiles (à regarder au premier lancement) :
- Monde ② (mode test) : j'ai mis `echt_seit = null` et `letzter_modus = 'test'` dans `netz_motor_uhr` et `testmodus: true` au réglage, en gardant `netz:echtbetrieb_freigabe: an`. Je n'ai PAS vérifié sur le banc obligatoire `netz-zwilling-gleichlauf-1201-pglite` comment il prépare un monde en mode test (colonnes de `netz_motor_uhr`, `v_epoche`). Si ② est rouge pour une raison de décor, copier le décor de ce banc.
- La requête `echt` filtre `simuliert = $1` (false en réel, true en test) et lit `empfaenger::text[]`.
- Attendus chiffrés écrits de tête d'après le banc G2 (échelle d'hier 1 / 2 / 3 / 5 → `1@11-03`, `2@11-04`, `3@11-05`, `4@11-09`) : dans MON monde aucune Vertretung n'est posée, j'ai donc écrit `2@11-04×0` (kein_empfaenger au palier 2). À confirmer.
- `va_leer` : fonction responsable `lager` sans Träger → palier 3 `kein_empfaenger` (×0), puis palier 4. Rôle du jumeau attendu `null`.
- `va_schutz` (non classé « frei ») : j'attends que le refus pour `qm` soit `22023 Nicht freigegeben` et que `einsatzleitung` passe ; et que ses rappels sonnent au niveau 3 comme l'Ablauf `ungeprueft` du banc G2. L'assertion `S.echt.every((a) => a.stufe === 3)` est une hypothèse.
- ③ : `S.verlauf.eskalation` attendu `{}` (clé G2 AN, aucune chaîne, aucune marque).
- `S.alt.bericht.empfaenger.map((e) => e.rolle)` : hypothèse sur la forme du rapport (`glockenBericht`).

---

## (e) La suite, pas à pas, dans l'ordre où je l'aurais faite

1. Lancer le banc gleichlauf (commande en (f)), corriger jusqu'au vert ; PROUVER LE ROUGE AVANT : le même banc avec les deux jumeaux d'hier (`git stash` interdit → `git show 4138fecc75:src/lib/zwilling/reglerSimulation.js` dans un fichier temporaire du scratchpad, ou retirer une ligne « lot T17 » à la main le temps d'un lancement) doit être rouge sur « jumeau = moteur » en ①.
2. Lancer le banc OBLIGATOIRE `src/lib/zwilling/__tests__/netz-zwilling-gleichlauf-1201-pglite.test.js` (UTC + Berlin) : il doit rester vert (mes lignes ne font rien sans la marque).
3. Lancer les bancs G2 (`zwilling-eskalation-1204-gleich-pglite`, `netz-eskalation-1204-pglite`) : ils rejouent toutes les migrations, donc la mienne. Attention : s'ils comparent le `prosrc` de `netz_eskalation_ketten()` au fichier 100050 ou au md5 d'hier, ils seront rouges à cause de ma ligne — alors NE PAS relever l'assertion : c'est un fichier de banc existant hors périmètre → le dire dans le rapport (ou ajouter, si la règle « liste de migrations des bancs : ajout trié » le couvre, seulement mon fichier dans une liste). Idem `tempo-gleich` (ancien = rapide), `netz-regler-simulation.test.js`, `audit-schirm-rendu`, `schnell-ansicht`.
4. Banc serveur NEUF `src/modules/tagesbericht/__tests__/netz-verantwortung-1204-pglite.test.js` (cité par l'en-tête de la migration) : clé absente / « aus » / « AN » → 55000 d'abord ; 42501 (compte non Leitung) ; Grund ; 55000 sans simulation ; forme fermée ; liste blanche (Ablauf frei : toute fonction ; protégé : seulement ses fonctions porteuses ; fonction archivée ; fonction inconnue) ; PT409 ; inchangé ; versions jamais modifiées ; Zurücksetzen = version neuve ; SANS les lignes du moteur : `lesen().motor = false`, `anwenden` 55000, `marken() = '{}'`, `netz_eskalation_ketten()` md5 = hier ; `prosrc` de `netz_eskalation_ketten()` sans la ligne « -- lot T17 » = md5 du corps de 100050 ; l'inverse : refuse 55000 clé AN, refuse 55000 moteur encore câblé, puis remet le corps de 100050 à l'octet (joué dans une transaction annulée) ; droits (anon rien, authenticated les 3 RPC seulement) ; temps de `lesen` (le juge par Ablauf, comme G2 ≈ 0,4 s) ; 0 écriture par `lesen`.
5. Client, fichiers NEUFS :
   - `src/modules/tagesbericht/zwillingEskalationVerantwortung.js` : `VERANTWORTUNG_SCHALTER = "zwilling:eskalation_verantwortung_1204"`, `zwillingVerantwortungAn()` (= `zwillingEskalationAn()` ET `schalterAn(clé) === true`, toute erreur = AUS), `verantwortungRepository { lesen, anwenden, zurueck }` sur les 3 RPC, `_bancVerantwortungClientSetzen` — copier `zwillingEskalation.js` (même `aufruf`, même distinction 55000 « Simulation » / 55000 clé ; ajouter 55000 « Motor »).
   - `src/modules/tagesbericht/eskalationVerantwortung.js` (PUR) : `verantwortungAenderung(entwurf, verlauf, antwort)` (refus par `antwort.ablaeufe[].erlaubt` seulement ; `antwort` illisible → « nicht gelesen », jamais « in Ordnung » ; `motor === false` → non disponible) ; `verlaufMitVerantwortung(verlauf, ablaufId, funktionId|null)` (pose / retire `@verantwortung[ablauf]` et `<ablauf>#verantwortung`) ; `verantwortungPlanSchritte` (générateur, comme `kettePlanSchritte` : `verlaufBasis(verlauf, ablaufId)` → vAlt avec la fonction LUE dans `antwort`, vNeu avec la proposée → `verlaufAusschnitt(v, { ablaufId }).verlauf` ; clé de cache `ablauf:<id>|stand|version|stichtag|takt` + `kettenSchluessel(vAlt, ablaufId)`) ; `verantwortungErgebnis(plan, ra, rn)` = `rejeuErgebnis(plan, ra, rn, { verspaetung: null, last: [], gekappt: false })` + cloches du palier 3 par rôle avant / après, `ergebnis.art = "eskalation_verantwortung"` ; textes allemands au « du », sans nom de personne ; `verantwortungFehlerText` ; `verantwortungVersionZeilen` ; `kettenEntwurfFuer(antwort, werte, ablaufId, nr)` (le brouillon « Eskalationskette » filtré par la liste blanche).
   - `src/modules/tagesbericht/components/EskalationVerantwortungKarte.jsx` : calquée sur `EskalationKetteTeil.jsx` (mêmes classes `tb-feld`, `tb-hinweis`, `tb-fehler`, `tb-knopf(-prim)`, `JosanWahl`, `tt`, `zwillingRechnen` de `../../zwillingRechner/rejeuRechner.js`, `stueckweise`) ; lecture du verlauf par `steuerungRepository.verlauf(28)` (`netzVorschlaege.js`) et de `verantwortungRepository.lesen()` à l'OUVERTURE seulement, jamais au rendu du Cockpit ; `data-verantwortung-*` pour les bancs ; cibles ≥ 44 px ; 390 / 1280 px, clair / sombre.
   - `NetzCockpit.jsx` : 1 import + 1 montage, à côté de la l.384 (`NetzRegelTest`), sous `an.steuerung === true && rejeuReglageDarf(ich && ich.drole) && zwillingVerantwortungAn()`.
6. Bancs client : AUS = paires md5 du rendu SSR du Cockpit contre la base (`4138fecc75`), sorties des deux jumeaux identiques à la base sur les fixtures existantes (md5) ; banc de la carte (rendu, refus, Simulieren, Übernehmen simulé par `_banc…ClientSetzen`) ; banc de PARITÉ carte = serveur (PGlite) ; Chromium si faisable.
7. Fiche `docs/schalter/zwilling-eskalation-verantwortung-1204.md` (AUS / AN / contrôle / retour ; §Motor avec les 3 lignes mot pour mot — un banc doit vérifier que la fiche contient `MOTOR_ZEILEN` à l'identique) ; 1 ligne dans `docs/schalter/ETAT-CIBLE.md` et `.json` ; 1 entrée dans `manifest-abweichungen.json` ; ajout trié de `20261204201400_netz_verantwortung.sql` dans les listes de migrations des bancs qui en tiennent une.
8. `npx vite build` sous flock : 140 assets, MAX_ASSETS inchangé (attention : 3 fichiers client neufs ne doivent pas créer d'asset de plus — importer statiquement depuis NetzCockpit).
9. Commits (M10-A13, sans attribution), `git push -u origin m10/a-t17-eskalation-1204` (4 essais).
10. Rapport dans `/home/user/rapports/A/t17-eskalation.md` : branche @SHA, clé, migration, edges (aucune), fonction redéfinie `netz_eskalation_ketten()` (corps de départ : 20261204100050), bancs avec totaux UTC et Berlin, dépendances d'allumage (clé G2 AN ; les 3 lignes du moteur posées par A5 / A14 / A1 ; puis la clé T17), écarts au concept, questions (h), demandes à A2 (option du select), A5 / A14 / A1 (3 lignes), A1 / T10 (mots du lot L).

---

## (f) Bancs : commandes exactes et résultats

**AUCUN BANC N'A ÉTÉ LANCÉ. Aucun résultat, ni UTC ni Berlin. Aucun rouge connu, aucun vert connu.** La migration n'a jamais été jouée dans PGlite (une faute de syntaxe SQL est possible) ; les deux jumeaux modifiés n'ont jamais été exécutés (une faute de syntaxe JS est possible, bien que les remplacements aient été vérifiés par comptage d'occurrences).

Commandes prévues (depuis `/home/user/wt/t17-eskalation`, chacune en UTC puis en Berlin) :
```
TZ=UTC flock /tmp/m10-banc.lock npx vitest run src/lib/zwilling/__tests__/zwilling-verantwortung-1204-gleich-pglite.test.js --maxWorkers=1
TZ=Europe/Berlin flock /tmp/m10-banc.lock npx vitest run src/lib/zwilling/__tests__/zwilling-verantwortung-1204-gleich-pglite.test.js --maxWorkers=1
TZ=UTC flock /tmp/m10-banc.lock npx vitest run src/lib/zwilling/__tests__/netz-zwilling-gleichlauf-1201-pglite.test.js --maxWorkers=1
TZ=UTC flock /tmp/m10-banc.lock npx vitest run src/lib/zwilling/__tests__/zwilling-eskalation-1204-gleich-pglite.test.js src/modules/tagesbericht/__tests__/netz-eskalation-1204-pglite.test.js --maxWorkers=1
TZ=UTC npx vitest run src/lib/zwilling/__tests__/netz-regler-simulation.test.js --maxWorkers=1
flock /tmp/m10-banc.lock npx vite build
```
(Le chemin exact du banc obligatoire et de `netz-eskalation-1204-pglite` est à confirmer par `ls` : j'ai vu le second sous `src/modules/tagesbericht/__tests__/` et le dossier `src/lib/zwilling/__tests__/` contient des fichiers `netz-*` ; je n'ai pas listé le banc obligatoire lui-même.) Le banc gleichlauf construit trois mondes complets (toutes les migrations chacun) : délai `beforeAll` 900 s par monde.

---

## (g) Pièges trouvés et fausses pistes à ne pas refaire

- NE PAS redéfinir `netz_motor_ticken` / `netz_motor_ausfuehren` (A5 / A14), ni `netz_motor_empfaenger` avec un canal caché : j'ai d'abord envisagé un contexte de transaction (`set_config('josan.netz_eskalation_ablauf', …)`) lu par `netz_motor_empfaenger` redéfinie — abandonné (état caché, fonction du moteur redéfinie pour rien). La fonction explicite appelée APRÈS l'appel d'hier est plus propre et ne redéfinit rien.
- NE PAS chercher l'Ablauf par les verrous de ligne (`xmax` de `netz_motor_aktionen`), ni par un patch dynamique du corps dans une migration, ni par un trigger sur les cloches : contournements d'exclusivité, écartés.
- NE PAS faire lire au jumeau une clé `<ablauf>#…` : `verlaufMitKette` la retire du verlauf « après ». NE PAS n'émettre QUE `@verantwortung` : la clé de cache du rejeu par Ablauf l'ignorerait (« avant » périmé).
- NE PAS appeler le juge (`netz_reglage_schutz`) dans `netz_verantwortung_marken()` ni dans `_empfaenger` : `netz_eskalation_ketten()` est lue à chaque tranche de ⓕ ; G2 mesurait déjà 441 ms au pire cas.
- NE PAS nommer une table ou une fonction `netz_eskalation_leitung…` : `netz_eskalation_leitung()` existe (garde du lot G2).
- La plage 2014xx impose la « minute 14 » dans le NOM du fichier ; la consigne « éviter les minutes %15 ∈ {0, 1, 14} » que j'avais notée concerne l'heure de POSE par M3 (le moteur passe tous les quarts d'heure), pas le nom — je ne l'ai pas retrouvée mot pour mot dans le brief : à ne pas affirmer dans le rapport sans la relire.
- `git diff --stat` avant mes 