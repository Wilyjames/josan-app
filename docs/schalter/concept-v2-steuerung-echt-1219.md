# concept:v2_steuerung_echt_1219 — V2 · Zwilling-Steuerung auf echten Daten: vier Wege und „Beste vergleichbare Woche“ (concept 10.6 l.812-814 ; compte 3, lot K-STEUERUNG-ECHT)

**Clé** : `read_from["concept:v2_steuerung_echt_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/v2/ansicht/zwilling/steuerungEcht.jsx` (`steuerungEchtAn`) ; effet seulement si `concept:v2_echte_daten_1217`
est aussi AN. Aucune migration, aucune écriture, aucun signal ; une seule lecture en plus : le RPC existant
`zwilling_kette_woche_lesen` (lecture seule, agrégats montag · glied · stunden, aucun nom, aucune paie).

**Profil** : Geschäftsführung und Administrator (Zwilling-Steuerung, wie bisher); die Zahlen des Plans nur mit dem Recht „plan“ (`anschluss/sicht.js`), sonst nur die Ablehnung; keine Namen, kein Lohn.

**Ce que ça fait (AN)** :
- l'accueil « Was willst du steuern? » à quatre choix (Ziele · Verantwortliche und Vertretung · Handlungsregeln ·
  Ergebniskontrolle) s'affiche même si l'écran d'exercice `concept:v2_ecran_steuerung_1218` reste éteint ; chaque choix
  ouvre les onglets qui existent déjà ;
- « Gleiches Ziel, vier Blickwinkel » sur le plan réel (`anschluss/zielEcht.js`, comme `concept:v2_ziel_echt_1218`) ;
- **Beste vergleichbare Woche** : lue dans l'historique réel de la chaîne des heures (`anschluss/besteWoche.js`) —
  semaines passées avec « Beauftragt » > 0 et « Durchgeführt » mesuré, « vergleichbar » = Beauftragt à ± 20 % des Std.
  visées de la semaine montrée ; la meilleure = le plus de Std. « Durchgeführt » (égalité : la plus récente).
  Historique non lu → « nicht gelesen » ; aucune semaine comparable → « nicht gemessen » ; jamais un 0 inventé ;
- rien de l'exercice (monde du ch. 09) : seulement le plan réel lu.

**LIMITE** : la règle du Regler (`zwillingRegler/reglerPremium/modellVoll.js` `gesamtZiel().erreichbar`) n'est ni importée
(`stundenKette.js` tire la paie) ni recopiée (arbitrage COORD 22:12) : la lecture ci-dessus est plus simple et dite en
clair à l'écran. « Künftig berechnet » reste « nicht gemessen » tant qu'aucune ressource future n'est saisie.

**Standardwerte** : Vergleichsspanne ± 20 % der angestrebten Std. (`SPANNE`), Glied 1 = Beauftragt, Glied 4 = Durchgeführt.

Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Rückweg** : clé absente ou ≠ "an" (ou données réelles AUS) → aucune lecture en plus, App identisch : l'écran d'hier à l'octet
(Steuerung seulement avec `concept:v2_ecran_steuerung_1218`, colonne « Beste vergleichbare Woche » « nicht gelesen »).

**Banc** : `src/modules/v2/anschluss/__tests__/steuerung-echt-1219.test.jsx`.
