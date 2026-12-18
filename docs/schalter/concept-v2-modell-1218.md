# concept:v2_modell_1218 — V2 · le modèle complété (Lot F de LISTE-RESTE §3.F ; plan 1217, fenêtre V2)

**Clé** : `read_from["concept:v2_modell_1218"] = "an"` — AUS par défaut. Lue par `src/modules/v2/modell/schalter.js` (`v2ModellAn`).
Les moteurs de `src/modules/v2/modell/` sont PURS et ne lisent aucune clé. Aujourd'hui, aucun lecteur ni écran ne les appelle :
clé AUS, absente ou autre chose que « an » → app identique à l'octet. Un lecteur réel (anschluss) ou un écran qui s'en servira
devra passer par `v2ModellAn()`.

**Rückweg** : clé absente ou ≠ "an" → les formes du kern (`kern/vertrag.js`, non modifié) seules, comme avant.

**Profil** : aucun écran ; ce qui sera montré passera par le filtre des droits de la V2 (`anschluss/sicht.js`).

## F1 — la demande, le chantier, la version du besoin (`modell/auftrag.js`)
Concept 2 (question 1), 5.1, 7.6, 7.7, 15 ; étude V2·1 E1-041, 163, 164, 276 ; étude V2·2 E2-298.
- **Nature de la demande** : feste Bestellung · Vertragsrahmen · angefragt · Hypothese. Une nature absente reste « Art unbekannt » :
  ni protégée ni inventée, elle devient une hypothèse visible et une question (`mandatAusAuftraegen`, forme lue par `ziel/mandat.js`).
- **Source**, **priorité contractuelle** (1 = la plus haute ; absente → « Priorität nicht angegeben »), **état commercial** tel que la
  source le dit (absent → « nicht gelesen »), **créneaux alternatifs admis** (`zulaessigeSegmente` : le créneau demandé d'abord).
- **Volumes fermes et exploratoires séparés** par unité (`volumenGetrennt`) : fest · im Vertragsrahmen · erkundend · Art unbekannt ;
  aucune somme ne mélange deux classes.
- **Chantier** : lieu (absent → « Ort nicht bekannt – Fahrten nicht berechenbar »), horaires d'accès par jour de la semaine en heure de
  Berlin, fenêtres qui traversent minuit, changement d'heure compris (`zugangPruefen` : ja / nein + morceaux hors accès / unbekannt si
  non lus — jamais « toujours ouvert »).
- **Vacation** : pauses dans la vacation, sans recouvrement ; minutes travaillées (pauses invalides → « nicht gemessen ») ; **version du
  besoin** (`bedarfVersion`, empreinte FNV du contenu utile, ordre indifférent ; `bedarfGeaendert`).

## Pas encore (sous-lots suivants)
F2 un seul solveur (banc d'équivalence) ; F3 LV et projet ; F4 ressources (inventaire, trajet, nuits, préférences) ; F5 le reste de §3.F.
Les lecteurs réels (anschluss) qui rempliront ces formes depuis les données de l'app ne sont pas dans ce lot : aucune source de l'app
ne porte aujourd'hui la nature de la demande ni les horaires d'accès.

Rien n'est écrit, envoyé ni affecté. Aucune migration. Paie : rien lu.
