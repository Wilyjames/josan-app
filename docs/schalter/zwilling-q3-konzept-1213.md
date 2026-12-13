# zwilling:q3_konzept_1213

**Clé** : `read_from["zwilling:q3_konzept_1213"] = "an"` (AUS par défaut). Z1, Q3 (13.12.2026) — le reste du concept,
chapitres 7 et 8 (organes, raccordements, grands groupes), trouvé par le contre-audit Q3
(`docs/z1-rapports/q3-contre-audit-1213.md`). Clé **client** tant qu'aucune ligne ci-dessous ne dit le contraire.

**AUS** (absente, « aus », mal écrite) : les écrans d'hier, au caractère près.

**AN** — une ligne par correction :
- **Onglet actif du Planungs-Assistent lisible en sombre** (défaut vu en Q3) : `.seg button.on` pose le fond bleu nuit et un
  texte blanc, mais `[data-theme="dark"] .chip-pick.on` (pensé pour les pastilles dorées) reprenait le texte #1A1206 :
  contraste 1,03:1, mesuré dans la scène à 2560 / 1920 / 1440 / 390. AN : texte blanc dans ce seul panneau, 12,64:1.
  Fichiers : `src/modules/zwillingRegler/q3/` (`schalter.js`, `stil.js`) ; une ligne existante de
  `einsatzsteuerung/components/AssistentPanel.jsx` (+ l'import sur la ligne d'imports r36).

- **G5 (ch. 8, Kinaxis) — le plan envoyé tire les autres modules ensemble** : après un envoi RÉUSSI de « Plan an alle
  senden », la carte « Mit dem Plan mitgezogen » relit ENSEMBLE, pour les chantiers de la semaine envoyée, ce que
  Unterkunft (Betten fehlen), Material (nicht bereit), Fahrgemeinschaft (Fahrten neu ordnen) et Projekte (LV-Rahmen im
  Alarm) en déduisent déjà depuis le plan (monde mesuré de la bande, même juge `ortsLage` que le Planungsassistent).
  Source sans réponse : « nicht gemessen », jamais 0. Fuhrpark : aucune source liée au plan dans l'app → « nicht gemessen ».
  Aucun nom de personne gardé (semaine + chantiers). Fichiers : `q3/mitziehen.js`, `q3/mitgezogenStand.js`,
  `q3/Mitgezogen.jsx` ; deux lignes existantes de `einsatzsteuerung/components/PlanSendenKnopf.jsx` (un `.then` placé
  AVANT celui de `planGesendetMelden`, dont la ligne reste à l'identique) + l'import.

- **A1 (ch. 7) — le Planungsassistent reçoit le Soll de couverture de la boucle** : dans l'onglet « Vorschlag », sous
  « Lücke in Stunden », la carte « Abdeckung gegen das Soll » met la semaine, brouillon compris, en face du Soll du maillon 2
  « Geplant » lu dans la boucle (`zwilling_soll_lesen`, lecture seule, une fois par séance) : Soll de la Leitung
  (`glied:2`, en part) sinon Startwert du concept (100 %), dans l'ordre de `sollAbleiten` ; l'origine est écrite, une
  lecture tombée aussi (« Soll der Leitung gerade nicht lesbar »). Mesure = celle de la chaîne : maillon 1 = Schichten du
  plan avec nom + postes encore ouverts de la semaine entière ; maillon 2 = Schichten qui comptent (`geplanteSchicht`) +
  postes que le brouillon pourvoit ; heures du plan (`stundenSumme`, pause non déduite). Un poste sans heures → « nicht
  gemessen », jamais 0. Rien n'est écrit : le Soll se règle dans le Leitstand. Fichiers : `q3/abdeckung.js`,
  `q3/AbdeckungSoll.jsx` ; une ligne existante de `einsatzsteuerung/components/PlanungsPanel.jsx` (+ l'import sur la ligne
  d'imports r36). Rôles : la lecture passe par la garde serveur existante (`zwilling_soll_garde`, tout compte bureau) ;
  clé de la chaîne éteinte → 55000 → Startwert, dit.

- **R3 (ch. 7) — Unterkunft et Fahrgemeinschaft connaissent le plan proposé avant qu'il soit écrit** : quand le
  Planungsassistent a rangé son brouillon de la semaine (le même classement `vorschlaegeNachWirkung` que l'onglet
  « Vorschlag » ; calculé ici si la clé raccord_36 est éteinte), il en dépose en mémoire un résumé PAR CHANTIER, sans nom :
  personnes posées, long trajet (un lit, et si l'Unterkunft du lieu manque déjà), pas de lit, non mesuré ; état de la
  Fahrgemeinschaft du lieu. Unterkunft et Fahrgemeinschaft montrent en tête la carte « Im Vorschlag des
  Planungsassistenten » (« noch nicht im Plan »). Rien n'est écrit, rien ne part au serveur ; même brouillon = pas de
  redépôt. Fichiers : `q3/entwurf.js`, `q3/entwurfStand.js`, `q3/ImVorschlag.jsx` ; une ligne existante de
  `PlanungsPanel.jsx` (le hook après le classement r36), de `unterkunft/components/UnterkunftBereich.jsx` et de
  `fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` (+ l'import sur une ligne d'imports existante chacun).

- **A8 (ch. 7) — les propositions suivent le plan** : un changement de plan prévenait les profils (Planänderung) sans
  rien faire relire. Après un envoi RÉUSSI de « Plan an alle senden », les lectures dont dépendent les propositions sont
  invalidées par leur racine ciblée — `["fahrgemeinschaft","vorschlaege"]` (Fahrgemeinschaft recalcule à l'ouverture ;
  la recomposition de F5b, lecture pure, suit ces données), `["unterkunft","entscheidung-roh"]`, `["material"]`,
  `["kraftstoff","leitstand"]` — et la carte « Mit dem Plan mitgezogen » écrit « Vorschläge neu gelesen: … ». Aucune
  écriture, aucun recalcul serveur. Fuhrpark : aucune proposition liée au plan dans l'app, rien à relire (dit dans G5).
  Fichiers : `q3/nachziehen.js` ; `q3/mitgezogenStand.js` (appel dans `sendungMelden`, déjà posé à l'envoi par G5) ;
  `q3/Mitgezogen.jsx`. Aucun hôte de plus.

- **O2 (ch. 7) — la prévision donne l'Ist des semaines à venir : Machbarkeit et Wochenprognose Kraftstoff** : sous le
  Vorausblick de la Lage, la carte « Machbarkeit und Kraftstoff » pour les semaines du plan à venir (au plus 4) :
  Machbarkeit par KW = le juge de « Diese Woche prüfen » (`wochePruefen` → `machbarkeit`), postes ouverts et lacunes,
  rien d'écrit ; Kraftstoff par KW = la Wochenprognose du Kraftstoff-Manager (`wochenPrognose`, prix des Stammdaten,
  mêmes lectures : distances, parc, logements, Weg-Toleranz), sans résolution des liens de carte (« geschätzt », dit).
  Source muette → « nicht gemessen ». AUS : la fabrique du Vorausblick d'hier, rien chargé. Fichiers : `q3/vorausO2.js`,
  `q3/vorausO2Laden.js`, `q3/VorausO2.jsx` ; `etape6/components/Vorausblick.jsx` (import, une ligne dans le calcul, la
  fabrique enveloppée, la carte après la carte d'hier — premium compris).

- **R2 (ch. 7) — tous les sens écrivent avec titulaire, Frist ET heures** : Statistik posait `stunden: 0` sans mesure.
  AN : chaque décision de l'Entscheidungscenter porte les heures PLANIFIÉES sur son chantier du jour à sa Frist (7 jours
  si passée) — Schichten qui comptent, net du plan, lues dans le Wochenplan des semaines de la fenêtre (mêmes lectures
  que la chaîne de l'heure, une fois par 5 min) ; plan non lu → `stundenStand: "nicht_gemessen"`, aucune heure. Notation :
  le `stunden: 0` est retiré (« nicht gemessen ») — une note ne se rattache à aucune heure du plan. Material : aucune
  heure n'était posée, aucune Schicht ne s'y rattache → inchangé. Aucun nom. Fichier : `q3/planStunden.js` ; une ligne
  existante de `statistik/components/WirtschaftCockpit.jsx` et de `notation/components/StellungnahmeBereich.jsx` (+ import).

- **A7 (ch. 7) — LN-Prüfscore et Postfach-Radar alimentent le maillon 5 « Nachgewiesen » en heures** : leurs faits
  partaient sans chantier, jour ni heures, et la file ne transmettait ni heures ni titulaire : le détail du maillon 5
  (`conceptReste/drill.js`) ne pouvait pas les compter. AN : le fait du LN-Prüfscore porte le chantier, le jour du LN et
  les heures du plan de ce Kasten ; celui du Postfach-Radar porte le chantier et les Schichten attendues (sid, jour ; au
  plus 50), dont les heures se lisent sur le plan. La file garde `stunden`, `betroffen` et le titulaire (`verantwortlich`
  = le premier profil `inhaber`). Aucun nom. Fichiers : `q3/lnFakten.js`, `q3/faktFelder.js` ; une ligne existante de
  `ln/components/LnPruefPanel.jsx`, `ln/components/LnPostfach.jsx` et `zwillingZustand/zustand.js` (+ import).

**Bancs** : `src/modules/zwillingRegler/__tests__/q3-konzept-1213.test.jsx`. Scènes : `zwillingRegler/__tests__/browser/raccord36.html?v=assistent&q3=1`, `raccord36.html?v=vorschlag&q3=1` (`&soll=start` : lecture tombée), `zwillingRegler/__tests__/browser/q3.html?v=mitgezogen|imvorschlag` (`&dark=1`, `&an=0`).
Scène O2 : `zwillingRegler/etape6/__tests__/browser/vorausblick.html?s=o2`.
Captures : `docs/z1-rapports/captures-q3k-1213/`.

**Retour** : retirer la clé de `read_from`.
