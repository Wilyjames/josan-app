# `concept:v2_kontinuitaet_experte_1219` — V2 · Kontinuität und Expertenmodus im Digitalen Zwilling (compte 2, lot F38 = P-D)

**Clé** : `read_from["concept:v2_kontinuitaet_experte_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (l'écran
garde la question et le mode au retour, et le bureau voit d'où vient chaque réponse ; rien n'est écrit).
Lue seulement côté écran par `src/modules/v2/ansicht/zwilling/kontinuitaet.js` (`v2KontinuitaetAn`). Aucune migration,
aucune lecture serveur de plus, aucune écriture, aucun réseau.

**Profil** : alle Büro-Profile, die heute schon die Zwilling-Steuerung, die Szenarien und den Digitalen Zwilling sehen (gleiche Hosts: `ReglerSeite.jsx`, `TagesberichteTeam.jsx`); kein neuer Zugang, kein Mitarbeiter-Konto.

**Audit** : `docs/plan-1217/audit/AUDIT-09-10.md` (branche `reprise/p-audit-09-10-1218`), lot proposé **P-D**.

## Ce que fait la clé (concept, lignes)
- **10.1 (l. 732) · Rückkehr** : la question choisie dans « Szenarien » (`?v2zfrage=<id>`) et le mode du Digitaler Zwilling
  (`?v2zmodus=<id>`) sont posés dans l'adresse (`history.replaceState`, jamais le `#`, aucun rechargement, aucune entrée
  d'historique en plus), même patron que `v2fall` (`warum/adresse.js`). Au retour, l'écran rouvre la même réponse et le même
  mode. Une valeur inconnue est ignorée ; refermer la question retire le paramètre ; les autres paramètres et le `#` restent.
- **10.6 (l. 812) · Suche** : « Alle Einstellungen durchsuchen » sous les quatre choix de la Zwilling-Steuerung : chaque onglet
  présent (avec le choix qui le contient), le pupitre du Planspiel (« nur Geschäftsführung », sans bouton), chaque question
  Szenarien. Une question trouvée ouvre l'onglet Szenarien directement sur elle. Les lignes de la Selbstständigkeit gardent
  leur propre recherche dans l'onglet (dit à l'écran).
- **10.3 (l. 783) + 10.7 (l. 822) · Für Fachleute** : un volet replié sous chaque réponse calculée (et sous les modes Unternehmen
  et Karte de l'exercice ; sous `concept:v2_zwilling_reel_1219` = an, ces deux modes lisent le plan réel et le volet n'est pas montré) : versions (état des 7 clés lues par ces écrans), règles appliquées, lecture et délai de lecture (« Gelesen um
  hh:mm · vor N Min. », heure de Berlin ; l'exercice dit « Keine Lesung »), objets du calcul (exercice : Einsätze, Personen,
  Fahrzeuge, Unterkünfte, Optionen, Pläne ; Büro : compteurs seulement, aucun titre ni nom ; Strategie : semaines lues, postes
  ouverts, fonctions, options), Rechenkern (fichier · fonction).
- **10.7 (l. 820) · Daten haben sich geändert** : Büro compare la lecture à la précédente (neu, nicht mehr offen, Frist
  geändert, unverändert) et, pour l'absence choisie, combien de points gardent leur place (« gelten weiter ») ; Strategie
  compare deux calculs aux mêmes saisies (postes ouverts, semaines lues, résultat de base, chaque option « gilt weiter » ou
  ancienne → nouvelle valeur) ; saisies changées → « kein Vergleich ». Sans la clé de l'audit, Büro reçoit son propre bouton
  « Neu lesen und vergleichen » (avec elle, le « Erneut lesen » de l'audit sert, sans doublon).

## Standardwerte (valeurs par défaut posées, source)
- Paramètres d'adresse `v2zfrage`, `v2zmodus` : les ids existants (`modell.js` FRAGEN, `fragenListe`, `fragenMitAudit`, MODI).
- Mode par défaut sans paramètre : « Unternehmen » (comme aujourd'hui, `V2Zwilling.jsx`).
- Recherche : 12 résultats affichés au plus, puis « weitere: genauer suchen » ; tous les mots doivent être trouvés ; ä/ö/ü/ß
  = ae/oe/ue/ss.
- Délai de lecture : minutes entières depuis la lecture (« gerade eben » sous une minute), fuseau Europe/Berlin.
- Aucun signal créé (aucune entrée `signalPlan.js` nécessaire). Lohn/Projekte : manuell, auf Wunsch des Chefs (rien ici n'y touche).

**Clés dépendantes** : `concept:v2_ecran_steuerung_1218`, `concept:v2_ecran_szenarien_1218`, `concept:v2_ecran_modi_1218`
(les écrans hôtes ; AUS → rien), `concept:v2_zwilling_echt_1218` (Büro, Strategie). `concept:v2_audit_zwilling_1218`
facultative (son bouton « Erneut lesen » est réutilisé).

**Rückweg** : clé absente ou ≠ "an" (« aus », « AN », « true », « », « ein ») → Steuerung, Szenarien, Modi, Strategie et Büro
rendent exactement la même chose qu'avant, à l'octet, même si l'adresse porte `v2zfrage`/`v2zmodus` : l'adresse n'est ni lue
ni écrite (banc ①).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** **Paie** : rien. Aucun fichier de paie importé (banc `src/modules/v2/__tests__/keine-paie.test.js`).

**Bancs** : `src/modules/v2/ansicht/zwilling/__tests__/kontinuitaet-experte-1219.test.jsx` (unitaire) et
`kontinuitaet-c3-1219.test.jsx` (AUS à l'octet contre l'avant calculé, contre-épreuve AN, écran AN, aucune paie, aucun motif
d'absence) et `kontinuitaet-experte-1219-chromium.test.js` (390/1280, clair/sombre, gestes réels), TZ=UTC et Europe/Berlin.

**Reprise C3** (K-KONTINUITAET, 19.12.2026) : posée à la main sur `c3/train-essai-4` (hôtes `BueroEcht.jsx` avec la garde `bueroTor.js`, `V2Zwilling.jsx` avec les modes réels) ; ligne `src/modules/v2/pilot/plan.js`.
