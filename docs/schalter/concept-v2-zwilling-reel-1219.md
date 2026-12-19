# concept:v2_zwilling_reel_1219 — V2 · Digitaler Zwilling : « Unternehmen » et « Karte » sur le plan réel (concept 10.3, F28)

**Clé** : `read_from["concept:v2_zwilling_reel_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue seulement côté écran par `src/modules/v2/ansicht/zwilling/schalter.js` (`v2ZwillingReelAn`). Aucune migration.
Audit : `docs/plan-1217/audit/AUDIT-09-10.md`, §10.3, lot P-E (l. 779 et 781 du concept).

**Profil** : jedes Büro-Profil, das den Digitalen Zwilling öffnet und die Ansicht „plan“ hat; Fahrzeuge nur mit „fuhrpark“, Unterkünfte nur mit „unterkunft“ (`anschluss/sicht.js`). Ohne „plan“: nichts, nur der Hinweis „Keine Berechtigung“. Ein Mitarbeiter-Konto sieht diese Ansicht nicht.

**À allumer avec** (sinon l'écran dit « nicht gelesen », jamais l'exercice présenté comme réel) :
- `concept:v2_ecran_modi_1218` (l'écran Digitaler Zwilling en 4 modes) ;
- `concept:v2_echte_daten_1217` (le relais appStand qui dépose le plan déjà chargé) ;
- pour les échéances : `concept:v2_zwilling_echt_1218` (garde serveur de `zwilling_buero_offen_lesen`, migration 20261218510000).

## Ce que fait la clé
- **Unternehmen (l. 779)** : les Schichten du plan réel dans les 24 prochaines Std. (verdict commun `anschluss/echt.js`,
  tous domaines, juges sans paie ; jamais « bereit » sans les sources obligatoires) ; les **einzelne Ausfallpunkte** : une
  personne ou un véhicule de ces Schichten retiré SEUL sur une copie (`szenario/gesamt.js` `variante` + `gesamtPruefen`) rend
  un service pire ; les **options qui expirent** : faits ouverts avec échéance (`zwilling_fakten.frist`, lus par
  `zwilling_buero_offen_lesen`, libellé du catalogue seulement) dans les 48 Std., les échues à part ; **seit deinem letzten
  Besuch** : empreinte des états dans le navigateur (clé `v2:zwilling_besuch_reel_1219:<profil>`, distincte de l'exercice).
- **Karte und Abhängigkeiten (l. 781)** : les lieux de travail de la semaine avec l'adresse de CHANTIER
  (`stammdaten.baustellenAdr` / `baustellenAdrFelder`, `lib/baustellen-adresse.js`) ; adresse manquante → listée, trajets
  « nicht berechenbar » ; les points de départ = Unterkünfte actives rattachées au chantier ; distance = le champ
  `entfernungKm` de l'Unterkunft s'il est saisi, sinon « nicht berechenbar » ; aucune distance estimée, aucun GPS, Fahrzeiten
  « nicht gemessen ». Liste accessible d'abord ; par lieu, « Abhängigkeiten zeigen » ouvre les Schichten, personnes,
  véhicules, points de départ et la **prochaine conséquence** (première Schicht non « bereit ») ; filtre par jour et par service.
- **Jamais** une ville, une adresse ou un point de départ de Mitarbeiter (les fiches personnes ne sont pas lues pour cela) ;
  jamais un montant ; jamais un motif d'absence (le texte des verdicts passe par `sicht.js`).

## Valeurs par défaut posées (sources)
- Horizon des services : **24 Std.** — concept 10.3 l. 779 « prochaines heures » ; un jour et une nuit = les deux Schichten
  types du plan (06–14, 22–06).
- « Bald verfallen » : **48 Std.** — la règle de réponse de la maison, `lib/antwortzeit.js` `ANTWORT_FRIST_WERKSTUNDEN = 48`.
  L'échéance est une date : comptée en jours (aujourd'hui + 2).
- Seuil d'un point unique : tout passage à un état pire (bereit → zu bestätigen → nicht möglich), sans seuil réglable.
- Aucun signal créé, aucun destinataire : lecture seule. Lohn/Projekte : manuell, auf Wunsch des Chefs (rien ici n'y touche).

**Rückweg** : clé absente ou ≠ "an" → les modes Unternehmen et Karte rendent exactement l'exercice d'hier, identique (banc à l'octet,
`src/modules/v2/ansicht/zwilling/__tests__/zwilling-reel-1219.test.jsx` ①). Aucune donnée écrite à défaire.

**Paie** : rien. Rien n'est écrit, réservé ni envoyé ; une seule lecture serveur (la même que Büro).

**Banc** : `src/modules/v2/ansicht/zwilling/__tests__/zwilling-reel-1219.test.jsx` (concept 10.3).
