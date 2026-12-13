# zwilling:modul_verhalten_1213

**Clé** : `read_from["zwilling:modul_verhalten_1213"] = "an"` (AUS par défaut). Z1, fix 5 du Josan Zwilling (Audit A,
point 7). Lue par `schalterAn` (`src/modules/zwillingRegler/verhalten/schalter.js`).

**Pourquoi** : la bande de l'étape 5 affichait sur chaque écran la phrase du chapitre 6 du concept, mais aucun
comportement promis n'était codé. La correction immédiate (même clé que la bande, `zwilling:modul_band_1213`) marque
ces phrases « geplant ». Cette clé-ci porte les comportements eux-mêmes, codés module par module dans l'ordre de la
chaîne ; quand un comportement est codé, monté et sa clé allumée, sa phrase repasse de « geplant » à fait
(`verhalten/register.js`, `satzStand`).

**AN — ce qui est codé (tranche 1, ordre de la chaîne)**
1. **Bestätigung** (`unbest`, board « Wer hat nicht bestätigt ») — `verhalten/bestaetigungRisiko.js`,
   `verhalten/BestaetigungRisiko.jsx` :
   - chaque ligne reçoit un risque (hoch / mittel) par des règles écrites en clair : refus de la semaine (+3), Frist
     échue (+2), Schicht dans moins de 3 jours sans Zusage (+2), habitude des 8 semaines passées (`state:conf2` +
     heure d'envoi `state:wa`) : ≥ 25 % de refus sur ≥ 4 réponses (+2), ≥ la moitié des réponses après plus de 24 h
     (+1), ≥ 2 « unsicher » (+1), ≥ 2 relances cette semaine (+1). hoch ≥ 3, mittel ≥ 1. Sans passé connu : aucun
     point, et la ligne le dit ;
   - les lignes du board sont triées risque d'abord (l'ordre d'hier ensuite) ; « Warum? » sur la pastille déplie les
     règles qui ont compté ;
   - « Vor Montag gemeldet » : les Schichten qui ne tiendront pas (refusées, ou en attente chez une personne à risque
     haut), par jour. Le motif d'un refus n'est jamais lu (santé).
2. **Durchführung** (`durchfuehrung`, board) — `verhalten/planIstAbgleich.js`, `verhalten/PlanIstAbgleich.jsx` :
   les lignes ouvertes rapprochées par le Zeitbefund (`zeitbefund/leser.js#befundKarte` : présence, Ist-Zeit,
   promesse, absence accordée) ; seules les contradictions sont listées ; « Übereinstimmende gesammelt feststellen »
   appelle le MÊME geste de masse (`df.alleDurchgefuehrt`, boîte qui nomme les personnes, mois clos exclu) sur les
   seules lignes qui concordent (au moins une preuve, aucune contradiction). Sans preuve : rien proposé.
3. **Zeitbefund** (onglet Zeiterfassung de la `durchfuehrung`, vue Durchführung seulement) : les écarts seuls ;
   « Übereinstimmende Ist-Zeiten freigeben » appelle le MÊME geste unitaire (`istFreigeben`, sa porte, son motif
   tardif) ligne après ligne, pour les heures qui concordent et ne sont pas encore libérées. Aucun montant lu.

**AUS** : aucun nœud rendu, `state:conf2` pas lu, les lignes du board dans le même tableau et le même ordre ; la phrase
du chapitre 6 reste « geplant ». Écrans hôtes (changement minimal, aucune ligne ajoutée — des ajouts sur des lignes
existantes) : `UnbestaetigtBoard.jsx` (l. 47, 74, 578, 603, 608), `DurchfuehrungBoard.jsx` (l. 13, 512),
`Zeiterfassung.jsx` (l. 83, 846). `App.jsx` : aucune ligne touchée. `AbwesenheitenView.jsx`, `src/modules/lohn/**` :
non touchés.

**Bancs** : `src/modules/zwillingRegler/__tests__/modul-verhalten-1213.test.jsx` (AUS = hier ; risque ; lot ;
Freigabe ; registre), `modul-band-1213.test.jsx` ⑧ (« geplant »). Scène : `__tests__/browser/modul-verhalten.html`
(?an=0, ?dark=1).

**Reste (geplant, à coder dans cet ordre)** : Bestätigung « relance au bon moment » (écran `wa`) ; check-in du
téléphone et LN dans le rapprochement ; Kraftstoff (montant proposé d'après le trajet — à trancher : la règle « aucun
montant » de la mission) ; LN (préparé, contrôle avant envoi, Rücklauf) ; Fuhrpark (véhicule proposé) ; Unterkunft
(lit payé vide, réservations qui suivent le plan) ; Fahrgemeinschaft (recalcul à chaque changement de plan) ; Material
(besoin, Mindestbestand prévu) ; Projekte (enveloppe LV) ; Abwesenheit « Einsatz freigeben » (bloqué :
`AbwesenheitenView.jsx` sous garde de paie) ; puis les autres modules du chapitre 6 (`docs/zwilling/MODULE-ETAPE5-1213.md`,
lignes « geplant »).

**Retour** : `read_from` sans la clé (ou ≠ "an"). Aucune migration.
