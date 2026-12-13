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

**AN — tranche 2 (lot F5b, 13.12, branche z1/f5b-module-1213)** — un panneau commun (`verhalten/ZwillingBefund.jsx`) :
règle pure `rechne(daten)`, ligne calme, ligne de panne ; AUS = `null`, rien lu. Montés sur des lignes existantes
(nombre de lignes de chaque hôte = base) ; App.jsx : couche F5B (`docs/tagesbericht/F5B-APP-PATCH.md`, l. 79, 5723,
5731, 5732, 13065). Registre et liste : `verhalten/register.js`, `docs/zwilling/MODULE-ETAPE5-1213.md` (engendrée).
- `wa` relance au bon moment ; Zeitbefund avec check-in et LN ; LN (contrôle avant envoi, Rücklauf, Postfach) ;
  Fuhrpark (véhicule proposé, TÜV/Führerschein/Versicherung, Schaden ; fzpostfach, fzfahrten, fzkosten) ; Unterkunft ;
  Fahrgemeinschaft ; Material (Mindestbestand prévu, retours) ; Projekte (Projektierung : comportement monté, pas de
  fiche de bande) ; Kraftstoff (montant du trajet planifié SEULEMENT au Leitstand du profil principal « kraftstoff » et
  dans la propre demande du Mitarbeiter ; jamais bande, file, Josan, autre profil ; aucun lien avec la paie) ;
  Monat/Quartal (heures, aucun montant) ; QM (abweichungen, auditmappe, qmcockpit, ueberwachung, koord, todosall) ;
  gfcockpit ; Personal (bestaetigungen, urlaubverw, stamm, dokumente, schulungen, psakleidung, medizinisch — date seule,
  rôles autorisés) ; Geld (statzuord, statkosten, kosten, rentab, defizit — aucun montant de paie).
- Moniteur 21:9 (2560 × 1080) : au-delà de 1800 px les lignes passent en deux colonnes. Captures 2560/1920/1440/390.

**AN — tour 2 (lot F5b, 13.12)** — invalidation ciblée ; todos, msgs (message → tâche), berichte (Tagesbericht
prérempli) ; verlauf rückgängig ; diagnose (prévision enregistrée, fermée au serveur par 20261213710000) ; ziele (Ist
mesuré) ; dokumentation/datencenter (document → objet) ; Krankmeldung → remplacement, Arbeitsunfall → GF ; plan
(Abdeckung, Ersatz nach Wirkung HF3), antr, finanzen, bilanz, cockpit par la couche App F5B (relais
`src/modules/zwillingRegler/f5bAppHosts.js`) ; WaErinnerung HF3 en tête de WhatsAppExport. gfcockpit rendu à HF3.

**AN — tour 3 (lot F5b, 13.12)** — Unterkunft : lits vides et réservations sans poste (`leerstaende`). Tagesbericht
prérempli avec les Ist-Zeiten et le check-in. Aushang vor Schicht, avec les Unterweisungen du team-chat mesurées par la
RPC `team_unterweisung_offen_buero()` (migration 20261213730800, sans clé propre, inverse sans DELETE). Listes rangées par
heures en jeu (UnbestaetigtBoard l. 603, LnPostfach l. 954). Ersatz avec l'effet d'une absence (heures, LN, Fahrt, Bett ;
aucun contenu d'absence). Plan : Ablauf ①–④ et Auffälligkeiten. Clés à part, toutes AUS : `zwilling:band_handeln_1213`
(capacité 9, 0 action reliée à ce sha) et `zwilling:was_waere_ueberall_1213` (« Was wäre wenn? » sur 56/63 écrans).
Matrice des capacités : `docs/zwilling/FAEHIGKEITEN-1213.md` (engendrée, `--check` au banc).

**Reste geplant (honnêtement non fait)** : dokumentation (Leitfäden). plan (Wirkung vor dem Speichern), abwesenheiten,
notation, speicher et gfcockpit sont tenus par t2 (ligne 202). La part manquante est inscrite `codiert: false`.

**Retour** : `read_from` sans la clé (ou ≠ "an"). Une migration additive (20261213710000, inverse
`supabase/rollback/20261213710000_zwilling_vorhersage_schliessen_inverse.sql`, sans DELETE) : elle ne dépend pas de la
clé et reste en place.
