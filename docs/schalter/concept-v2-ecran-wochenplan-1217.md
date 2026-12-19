# concept:v2_ecran_wochenplan_1217 — V2 · écran « Wochenplan » : le verdict sous chaque Schicht (plan 1217, fenêtre V2)

**Clé** : `read_from["concept:v2_ecran_wochenplan_1217"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/schalter.js` (`v2WochenplanAn`) ; montée par `src/modules/zwillingRegler/f5bAppHosts.js`
(relais existant d'App.jsx) : `PlanZwilling` passe par `src/modules/v2/ansicht/planHost.jsx`. App.jsx intouché.

**Profil** : Profile mit der Ansicht „plan“ (Wochenplan, `src/legacy/App.jsx:5724` über `PlanZwilling`) — die Profilliste des Menüs (NAVG) ist hier nicht ausgewertet.

**Rückweg** : clé absente ou ≠ "an" → `planHost.jsx` rend exactement l'élément d'hier (`PlanZwilling` d'AppZwilling.jsx,
mêmes props) : le Wochenplan est identique à l'octet.

## Ce que fait la clé (concept 17.2 point 5 ; maquette `#wochenplan`)
- Au-dessus du plan : la semaine de référence (KW 51, données inventées, bandeau « Kopie ») ; sous chaque Schicht à équipe
  obligatoire, la pastille du verdict (icône + mot). Au toucher : la raison, les sources lues / non lues, le MÊME id que
  dans la Lage, et « Im Dossier ansehen » (si `concept:v2_ecran_dossier_1217` est AN).
- Le plan réel n'est pas annoté : la V2 n'a encore que l'état de référence (concept 17.3, phase « Référence »).

Paie : rien lu, rien écrit. Aucun message, aucune affectation.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Liste ALLUMER Nr. 5 (0 Befund, 6 Profile); Tranche 17.2.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
