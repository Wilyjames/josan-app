# MESURE (Z1, 13.12.2026) — tout objectif du concept est mesuré

Branche `z1/mesure-1213` (base : fusion `z1/zwilling-fusion-1213` @ 095a96c556). Clé neuve **`zwilling:messung_alles_1213`**
(AUS = rendu d'hier à l'octet ; serveur : `read_from ->> 'zwilling:messung_alles_1213' = 'an'`).
Entrée : liste de C (tableau ab94505b2b sur `z1/c-reste-1213`, `TABLEAU-FINAL-CONCEPT-1213.md`, audit B ch. 11) : les 10 lignes
« MESURE en cours », les parts partielles Arbeitsunfall (276, 300, 324) et Vorschuss (241), l'AU (268).

Principe : une seule lecture serveur `zwilling_messung_lesen()` (SECURITY DEFINER, compte du bureau, **profil principal
seulement** : chaque compte ne reçoit que les mesures de son profil principal, `zwilling_hp_hauptprofil`). Une fonction par
objectif (`zwilling_messung_q_<objectif>`), appelée par la lecture seule, chacune revérifie le droit. Agrégats seulement : ni
nom, ni montant, ni contenu médical. Le Leitstand (« Mein Regelkreis », `ProfilZieleVoll`) affiche la mesure avec sa
**source nommée** ; donnée vide → « Noch keine Messung seit <Datum> » (jamais « erreicht ») ; `seit` = premier jour où la clé
a lu cette source (`zwilling_messung_beginn`).

| Ligne | Profil · objectif (`ziele.js`) | Source choisie | Type | État |
|---|---|---|---|---|
| 254 | Admin · `master:diagnose` « Keine wiederholten Fehler im Diagnose » | `client_fehler_zaehler` (jour, cible, sqlstate, n) des 7 derniers jours : même (cible, sqlstate) ≥ 2 fois → un cas ; aucun message lu | 1 (existe, non lu) | **mesuré** (sous clé) — e6c4811e38 |
| 255 | Admin · `master:schalter_fiche` « Jeder Schalter mit Fiche und Rückweg » | manifeste généré au build (`scripts/messung-schalter-manifest.mjs` → `src/modules/zwillingRegler/messung/schalterManifest.json`) : clés lues par le code (`schalterAn("…")`, `read_from ->> '…'`) × fiche `docs/schalter/<clé>.md` × retour (AUS/inverse nommé dans la fiche) ; lu par l'écran Admin | 1 (dépôt → donnée de l'app) | **mesuré** (sous clé) — 21e0a0aa27 |
| 268 | Lohn · `lohn:au_3t` « Keine fehlende AU nach 3 Tagen » | `state:antraege` lu côté serveur : Krankmeldungen accordées, sans AU (`fileId` vide et `auVorhanden` ≠ true), commencées depuis ≥ 3 jours calendaires (même règle que `_au_fehlt_soll`) → compte ; + faits d'absence agrégés : jours d'arrêt et nombre d'absences des 28 derniers jours. Ni nom, ni motif, ni pièce ; `AbwesenheitenView.jsx` non touché ; aucune clé santé | 1 | **mesuré** (sous clé) — 6247134b7c |
| 287 | PM · `projektmanager:ausser_lv` « Keine Stunde außerhalb des LV ohne Nachtrag » | même règle que N3 (`business:stunden_ohne_lv_position_1213`) : `nachtragKandidaten` de type `funktion_fremd` sur Wochenplan × LV-Soll × Nachträge (déjà lus par le Leitstand du PM) ; un cas par (projet, fonction), avec ses heures | 1 (calcul existant, lu au client du PM, agrégé) | **mesuré** (sous clé) — 6a750774d7 |
| 299 | Fuhrpark · `fuhrpark:schaden` « Jeder Schaden und jeder Arbeitsunfall bearbeitet » | Schaden : `state:fuhrpark.ereignisse` (Schaden/Panne, `panneStatus` ≠ erledigt) ; Arbeitsunfall : `arbeitsunfaelle.bearbeitet_am` (colonne existante, geste « bearbeitet » du Verbandbuch) — compte seul, aucun champ médical | 1 (le statut existe déjà) | **mesuré** (sous clé) — 0a0b253a52 |
| 276 | Verwaltung · Ist « Arbeitsunfall » | `arbeitsunfaelle` non archivées sans `bearbeitet_am` → objectif mesuré « Jeder Arbeitsunfall im Verbandbuch bearbeitet » | 1 | **mesuré** (sous clé) — 5f38f21f63 |
| 300 | Fuhrpark · Ist « Arbeitsunfall » | compris dans 299 (même lecture) | 1 | **mesuré** (sous clé) — 0a0b253a52 |
| 324 | QM · Ist « Arbeitsunfall (Ursache) » | `state:nichtkonformitaeten` : dossiers `herkunft.ref = arbeitsunfall:<id>` sans `bewertung` ni `abschluss` → « Ursache jedes Arbeitsunfalls bewertet » | 1 | **mesuré** (sous clé) — e1c1a1fdc6 |
| 305 | Material · `material:miete` « Kein Mietmaterial verspätet zurückgegeben » | `state:material.miete` : `rueckgabeGeplant` (déjà obligatoire à la saisie) < aujourd'hui sans `rueckgabeIst`, non archivé | 1 (la date existe déjà) | **mesuré** (sous clé) — 20ce0653f0 |
| 310 | Unterkunft · `unterkunft:anpassung` « Buchungen nach jeder Planänderung angepasst » | faits `zwilling_fakten` herkunft `planaenderung` (envoi du plan) × geste neuf **« Belegung angepasst »** (un bouton sur la Planänderung, dans Mein Regelkreis de l'Unterkunft) ; Frist 2 Werktage (réglable) | 2 (un geste) | **mesuré** (sous clé) — aa89af877b |
| 311 | Unterkunft · `unterkunft:leer` « Keine bezahlte Unterkunft ohne Belegung » | `state:unterkunft_vertraege` (contrat actif) × `state:unterkunft` (Belegungen) : nuits sous contrat sans aucun occupant, 28 dernières nuits, un cas par maison et semaine (compte de nuits, sans montant) | 1 | **mesuré** (sous clé) — f52678123a |
| 315 | Fahrgemeinschaft · `fahrgemeinschaft:fahrt_person` « Jede geplante Person mit bestätigter Fahrt » | `state:fahrgemeinschaften` : chaque Mitfahrer d'une Fahrgemeinschaft d'aujourd'hui ou de demain sans « Ich komme » (`empfangen`) ou avec « Kann nicht mitfahren » (`absagen`) → un cas (sans nom) ; base = personnes eingeteilt | 1 | **mesuré** (sous clé) — 7c92687f2c |
| 327 | Statistiker · `statistiker:wirtschaft` « Wirtschaftlichkeit jeder aktiven Baustelle aktuell » | projets actifs (`state:projekte`) × geste neuf **« Wirtschaftlichkeit geprüft »** par chantier (un bouton, dans Mein Regelkreis du Statistiker) ; Frist 7 Tage (réglable) | 2 (un geste) | **mesuré** (sous clé) — c6b967c2b7 |
| 241 | GF · `chefin:entscheidung_2t` (part Vorschuss) + Lohn · `lohn:vorschuss_2t` | `state:sonstige_antraege` lu côté serveur : demandes `typ = vorschuss` en attente, statut et date seuls (jamais le montant) — remplace la lecture navigateur sous la clé | 1 | **mesuré** (sous clé) — f0d6599ec2 |
| 124 | Einsatzleitung + GF · `einsatzleiter:notenpunkte`, `chefin:notenpunkte` « Jeder Notenpunkt aus Fakten binnen 2 Werktagen entschieden » (Notation) | **Une seule source (Z1 + t2, 13.12)** : le bloc « Aus erfassten Fakten » de t2 PROPOSE (`faktVorschlagen` → `state:notation.notenVorschlaege`), la Notation décide ; la mesure COMPTE : ① fait Tankbeleg (`state:fuelreq`, ≥ 7 jours, refTabelle fuelreq, refId = l'Anfrage) pas encore proposé ni décidé → « noch nicht in der Notation » ; ② chaque proposition « vorgeschlagen » (toutes sources) → en attente, âge = createdAt ; « angenommen/abgelehnt » ou point posé (bewertungEreignisse quelle+refId) → décidé. Un même fait jamais compté deux fois. Le geste : « In der Notation entscheiden » (lien vers l'écran, aucune écriture) ; plus de porte qui pose un point | — | **mesuré** (sous clé) — migrations `20261213630950` puis `20261213631200` (une seule source) |

Hors liste (dit, non mesuré ici) : 338 « canal d'alarme direct Arbeitsunfall → GF » reste une décision de routage, pas une mesure ;
« Schichten touchées / couvertes » de l'AU : demande le croisement Wochenplan × absence côté serveur — fait seulement si le
temps le permet, sinon reste nommé ici.

Règles tenues : migrations additives `2026121363xxxx`, RLS sur chaque table neuve avec sa ligne `tabellen_klassen` dans la
même migration, inverse dans `supabase/rollback/` sans rien effacer, chaque migration ajoutée à
`vertretung-pglite.test.js` ; aucune ligne dans `App.jsx` ni `AssistentFrage.jsx` ; rien sous `src/modules/lohn/**`,
`src/lib/lohn*.js`, `lohn.js`, `lohnsaetze.js`, `AbwesenheitenView.jsx` ; aucune clé interdite.

## Avancement (13.12.2026)

Base `d2c3633d10` puis un commit par objectif (shas dans le tableau). Toutes les lignes de la liste de C sont **mesurées sous
la clé `zwilling:messung_alles_1213`** (AUS par défaut) ; rien n'est en prod ni en staging (interdit à cette session) : à poser
par Z1 (migrations `20261213630000` → `631100`, puis la clé).

Constat utile : quatre « manque » du tableau de C étaient faux — la date de retour du Mietmaterial (`rueckgabeGeplant`,
obligatoire), le « bearbeitet » de l'Arbeitsunfall (`bearbeitet_am`, 30.11), le statut des Schäden (`panneStatus`) et les
réponses « Ich komme / Kann nicht mitfahren » existaient déjà. Deux saisies neuves seulement (un bouton chacune) : 310
« Belegung angepasst », 327 « Wirtschaftlichkeit geprüft ».

Écran : « Keine Aktion offen » disait toujours « Einige Ziele sind noch nicht gemessen » ; sous la clé il dit ce qui est vrai
pour ce profil (« Die Abweichungen stehen unter „Meine Ziele“ » / « Alle Ziele sind gemessen »).

Reste nommé (hors liste de C) : AU « Schichten touchées / couvertes » (croisement Wochenplan × absence côté serveur) et le
taux d'absence (il faut l'effectif) ne sont pas mesurés ici ; 315 compte les personnes eingeteilt dans une Fahrgemeinschaft
(le croisement avec le Wochenplan reste la règle `fahrt_nach_planaenderung`, objectif voisin) ; 255 : le manifeste se
régénère par `node scripts/messung-schalter-manifest.mjs` (`--pruefen` dit s'il est périmé) — à mettre dans le build par Z1.

### Lignes reprises de C (« en partie » dont le trou est une mesure)

| Ligne | Trou | Mesure posée (clé `zwilling:messung_alles_1213`) | Sha | Bancs |
|---|---|---|---|---|
| 145 | Material, Statistik, Notation : « nicht gemessen » faute d'heures | chaque constat porte son unité propre et sa quantité (Stück unter Mindestbestand / Tage überfällig · bis zur Frist / Fälle), plus de `stunden: 0` ; AUS à l'octet | `d93ba1b354` | `messung-einheit-145.test.js` |
| 76 | heures en jeu calculées au client, jamais stockées au serveur | migration `20261213631000` : table `zwilling_fakt_stunden` (RLS, tabellen_klassen), dépôt `zwilling_messung_stunden_setzen` (le Träger du fait seulement ; fait invisible ignoré), somme `zwilling_messung_im_spiel(profil)` (summe, gemessen, unbekannt jamais compté zéro, stand, beste) ; le navigateur dépose la mesure du plan qu'il fait déjà (au plus 1×/min, seulement le changé) | `22acd8aed8` | `messung-stunden-76.test.js`, `messung-alles-1213-pglite.test.js` ⑦ |
| 361 | tuiles et maillons sans horodatage par source côté serveur | migration `20261213631100` : `zwilling_messung_stand(ziel)` = dernière écriture de la source (app_state.updated_at, dates des tables, gestes ; null sans donnée) ; `zwilling_messung_lesen(text)` redéfinie depuis son corps le plus récent (630000) + `stand_quelle` par source ; écran : « · Stand 12.12.2026, 14:05 » (heure de Berlin) sur la ligne de source ; captures `captures-mesure-1213/stand/` (24, 0 problème) | `5c6b9d4c7a` | `messung-alles-1213-pglite.test.js` ⑧, `messung-einheit-145.test.js` |
| 183 | M4.1 : signaux et 132 ancres Glocke non comptés au rapport de couverture | `abdeckungSignaleGlocke.js` (pur) + `scripts/zwilling/katalog-abdeckung-signale.mjs` (`--pruefen`) : section engendrée dans `docs/zwilling/KATALOG-ABDECKUNG-1213.md` — signaux 38/38 rattachés, lignes existantes 38/38 ; cloches 132 sûres + 1 incertaine, lignes existantes 133/133 (83 suivent la ligne sous la clé, 18 paie/absence/santé, 31 destinataire de l'acte) ; types nommés par le catalogue 130/130 rattachés ; incertains listés (fahrzeug_bedarf, rechnung_fehlt, chat_nachricht) ; aucun code d'app touché | `bfee20938f` | `katalog-abdeckung-183.test.js` |
| 183-bis | les 3 rattachements incertains (fahrzeug_bedarf, rechnung_fehlt, chat_nachricht) | tranchés avec preuve : `ankerEntscheid.js` + table `zwilling_anker_entscheid` (migration `20261213631300`, jumelles, lecture `zwilling_anker_entscheid_lesen` sous la clé) ; les deux règles : la ligne retenue NOMME la règle dans son déclencheur (« Regel fahrzeug_bedarf, Glocke fz_bedarf », « Regel rechnung_fehlt (C2-Schalter) ») ; chat_nachricht : destinataire nommé par l'acte (ereignisse.js, CHAT_NACHRICHT_TYP) → aucun destinataire déplacé. Couverture : 38/38 signaux sûrs, 133/133 cloches sûres. `zwilling_anker` et ses copies 030000/110000 intacts | `acd514685f` | `katalog-abdeckung-183.test.js`, `messung-alles-1213-pglite.test.js` ⑨ |
| 50 | § 3 « ce qui ne se traduit pas en heures garde sa propre unité » : condition System — qualité des données et Lexoffice non mesurés (les droits : HF2 Q1, `konto_fehlt`, pas de doublon) | migration `20261213631400` (ziele redéfinie depuis 630000 ; inverse = corps 630000 + fonctions muettes) : **datenqualitaet** — `schicht_zeilen` × `schichten`, 28 jours à venir, ligne nommée (abgerechnet prime) sans aucune identité de personne, un cas par semaine ISO, unité **Planzeilen** ; **lexoffice** — `kraftstoff_lexoffice_belege` en fehler / aufgegeben / wartet > 24 h (wartet_freigabe = décision humaine, non compté ; retirés exclus), unité **Belege** ; ni nom, ni montant, ni numéro. Écran Administrator : « Jede geplante Person mit Personen-ID im Plan », « Jeder Tankbeleg in Lexoffice angekommen », unité dans la ligne de source, jamais d'heures ; captures `system50/` (8, 0 problème) | `05b250d0db` | `messung-alles-1213-pglite.test.js` ⑩, `messung-alles-1213.test.jsx` |
| 198 | M4.4 : objectifs des profils de condition = seuils fixes du ch. 11 | sous la clé, un profil de CONDITION (Material, Fuhrpark, Unterkunft, Fahrgemeinschaft, QM, Kraftstoff) juge chaque cas relié au plan sur une Frist DESCENDUE du plan : 1 Werktag avant la première Schicht qu'il bloque (`planFrist`, `leitstand/ziele.js`) ; Schicht déjà passée → en retard ; cas sans Schicht → Frist fixe du concept, compté et dit (« feste Frist des Konzepts (n Fälle ohne Schicht) ») ; l'origine s'affiche (« Frist aus dem Plan … »), `sollQuelle: "plan"` ; profils de chaîne non touchés ; AUS = rendu d'hier. Captures `soll198/` (16, 0 problème). Remarque : « Jetzt zuerst » reste trié par heures et peut montrer un cas encore dans les temps (comportement d'avant, hors ligne) | `7d1e98ea7c` | `messung-soll-198.test.js` |
| 53 | ch. 4 « estimation marquée, remplacée par la mesure » : Durchführung, LN, Freigabe sans source restaient « nicht gemessen », sans estimation (reprise à HF2, décision Z1 13:30) | sous la clé, l'observateur (`messung/schaetzung.js`) : un maillon 4, 5 ou 6 sans mesure reçoit le passage d'ordinaire du maillon précédent (historique hebdomadaire mesuré `zwilling_kette_woche`, semaine par semaine, médiane des 4 dernières, au moins 2) appliqué au maillon précédent du chantier ; marqué `geschaetzt` avec sa base (« Schätzung: üblicher Übergang der letzten n Wochen, x % ») ; sans base : reste « nicht gemessen » ; la mesure présente n'est jamais remplacée ; jamais en aperçu ; jamais comptée « gemessen » (garde du Soll) ; jamais écrite dans l'historique (le chargeur qui l'écrit ne passe pas l'historique à `ketteVoll`). Branché dans Leitstand, Leitstand premium, Mein Regelkreis (semaine en cours). AUS = chaîne d'hier à l'octet (banc). Captures `schaetzung53/` (8, 0 problème). Suite (Z1 13:50) : la perte estimée est dite « (geschätzt) » là où elle entre dans « Gewicht der Profile » (Leitstand, deux Leitstand premium) et à côté de « Gewicht im Gesamtziel » (Mein Regelkreis, classique et premium) ; `profilSollAusGesamt` pose `geschaetzt` seulement si une perte vient d'un maillon estimé — AUS : aucun drapeau (banc) | `10bf0b4133` | `messung-schaetzung-53.test.js` |
| 30 | q1-kapitel-3 #30 : maillon 5 « LN signé, libéré, envoyé, Rücklauf contrôlé » — `schichtWeg` binaire (belegt / offen), sous-étapes freigegeben, versendet, Rücklauf non mesurées | migration `20261213631500_zwilling_messung_ln_stufen` : `zwilling_messung_ln_stufen(p_von, p_bis)` lit les LN eux-mêmes (`ausgangsdokumente`, miroir complet de `state:dokumente` ; vorlage `LNW-*`, version courante de chaque chaîne, hors archiviert, période du LN qui touche la période) et rend par Schicht (sid) l'étape la plus avancée : vorbereitet → Büro unterschrieben → freigegeben (Freigabe de CETTE version) → versendet → Rücklauf da (zu prüfen) → In Korrektur / Abgelehnt → Rücklauf geprüft (angenommen, la décision la plus récente fait foi) ; étapes seules (aucun nom, aucun contenu, aucune signature) ; droit = celui du Postfach (`authorize('dateien.select')`, vérifié dans la fonction), clé AUS 55000 ; inverse = droit retiré. Écran (sous la clé) : `lnStufenMessen` répartit les heures arrivées au maillon 5 (Ist + offen) par étape — aucune heure ajoutée ni retirée, chaîne/Lücke inchangées ; « Ohne LN-Dokument » pour le reste ; « LN-Schritte » + Quelle + Stand dans le détail du maillon 5 (vue d'hier et premium). Lecture tombée : pas de champ. AUS = objet et rendu d'hier (banc). Captures `lnstufen30/` (16, 0 problème) | `8c3edcb250` | `messung-ln-stufen-30.test.jsx`, pglite ⑪ |
| 32 | q1-kapitel-3 #32 : Wirtschaftlichkeit / Bilanz sans source — la « Kette der Stunde » montrait le maillon 7 « nicht gemessen · keine Quelle » alors que les Abrufe du LV existent | sous la clé, `bilanzEinrechnen` (`kettePremium/wahrheit.js`) : le maillon 7 se mesure depuis les Abrufe du LV (`state:projekte`, positions en heures, quantités seules — aucun prix, aucune donnée de paie), sur la période de la chaîne ; les heures appelées d'un projet sont bornées par ses heures nachgewiesen (maillon 5), réparties sur ses Baustellen ; le reste reste « offen » (un Abruf peut encore venir) — aucune perte inventée, la Lücke est inchangée et les pertes se télescopent toujours ; sans projet à positions en heures ou sans LN lus : « nicht gemessen » ; Quelle « LV-Tracker (Abrufe der LN, nur Mengen) ». Lecture : `wahrLesen` lit `state:projekte` seulement sous la clé (lecture tombée : pas de champ). Maillon 6 (Freigabe/paie) inchangé. AUS = objet d'hier (banc). Captures `bilanz32/` (vue d'hier + premium, 16, 0 problème) | `7259958fd2` | `messung-bilanz-32.test.jsx` |
| 198-bis | « Jetzt zuerst » pouvait montrer un cas encore dans les temps (demande Z1 13:45) | sous la clé, les actions se rangent d'abord par urgence — en retard ou Frist du jour par le plan (0), puis par la Frist fixe (1), puis dans les temps (2) —, ensuite seulement par heures ; un cas dans les temps ne passe jamais devant un cas en retard ; AUS = tri d'hier (banc). Captures Material de `soll198/` refaites (8, 0 problème) | `f611679aaf` | `messung-soll-198.test.js` (« Jetzt zuerst ») |

## Bancs

- `src/modules/zwillingRegler/messung/__tests__/messung-alles-1213-pglite.test.js` (arbre entier) : 23/23 UTC · 23/23 Berlin —
  fichiers additifs, aucune fonction existante redéfinie, tables RLS + tabellen_klassen, clé AUS → 55000 et rien écrit, droits
  (anon, Mitarbeiter, sans profil, désactivé, secondaire), chaque objectif au chiffre près sans nom ni montant, source vide,
  « seit » posé une fois, gestes, inverses sans effacement.
- `…/messung-alles-1213.test.jsx` (écran) : 22/22 UTC · 22/22 Berlin — AUS identique au caractère près pour les 15 profils
  (vue d'hier et premium), chaque objectif, Frist réglée, source non lue, gestes, pas de select ni de champ date ni de #000.
- `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js` : 24/24 (liste des migrations complétée).
- Les 48 fichiers de `src/modules/zwillingRegler` : verts avec les changements (AUS).

## Revue Träger (Z1/HF2, 13.12)

Les droits passent par le Träger résolu (`zwilling_verteil_profile`), jamais par le drole seul : `zwilling_messung_darf`,
`zwilling_messung_lesen(p_profil)` (sans argument : profil principal), geste vérifié par le profil de l'objectif ; l'écran lit
le profil affiché. `630000` corrigée sur place (posée nulle part) ; banc transversal HF2 mergé et vert. La ligne 124 a ajouté à
`630000` (même raison) le geste `notenpunkt_abgelehnt` et les objectifs `notenpunkte` (Einsatzleitung, GF).

## Captures

`docs/z1-rapports/captures-mesure-1213/` : 11 profils mesurés × 2560×1080 / 1920 / 1440 / 390 × clair/sombre (88), plus
`leer/` (sources vides : Verwaltung, Lohn, Unterkunft, 24), `notation/` (Einsatzleitung, GF, 16) — relues ; 0 débordement, 0 select, 0 champ date, 0 texte brut
(`bericht.json`). Scène : `src/modules/zwillingRegler/messung/__tests__/browser/messung.html`, script
`scripts/zwilling/messung-captures.mjs`.
