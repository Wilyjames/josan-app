# concept:v2_bedingungen_libell_1218 — V2 · Libellé „Bedingungen“ der Lage (concept 10.2 ; audit QUELLEN, lot L4)

**Clé** : `read_from["concept:v2_bedingungen_libell_1218"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/v2/ansicht/bedingungen/schalter.js`. Aucune migration, aucune écriture, aucun réseau, aucun signal.

**Profil** : wer die Lage sieht (Geschäftsführung, Administrator — Rechte der Lage, unverändert); keine Namen, kein Lohn, kein Abwesenheitsgrund.

**Montage** : `zwillingRegler/leitstand/Leitstand.jsx`, ligne « Bedingungen » (l.318) complétée par
`{bedingungenLibellDazu(bed)}`, import sur la l.350 (arbitrage COORD 21:55) ; compléments inscrits dans la liste nommée
`src/modules/v2/__tests__/_leitstandErgaenzungen.js` (lot QUELLEN-L4).

**Ce que ça fait (AN)** — au-dessus de la liste « Bedingungen » de la Lage :
- la ligne du concept 10.2 : « **N Std. nach Ursache** · Überschneidungen noch offen » ; dès que le total distinct est
  établi (chaque condition porte sa carte par Schicht : `hotfix:stunden_einmal_1215` AN), la mention est remplacée par
  « M Std. ohne Überschneidung · K Std. mehrfach gezählt » ;
- les conditions comptées en Fälle (Kraftstoff…) : « außerdem Kraftstoff: 3 Fälle » ;
- « Betroffene Schichten » : la réconciliation dépliée (heures par cause, nombre de Schichten, phrase sur le total distinct).

**Valeurs par défaut posées** : aucune : la valeur est celle que la Lage calcule déjà (`stundenKette.js` `bedingungenMessen`,
fenêtre `bedingung_vorlauf`, 28 jours par défaut). File pas lue → « Bedingungen nicht gelesen » ; aucune heure liée →
« nicht gemessen », jamais 0. Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Rückweg** : clé absente ou ≠ "an" → rien rendu, la Lage est identique à l'octet.

**Banc** : `src/modules/v2/ansicht/bedingungen/__tests__/bedingungen-libell-1218.test.jsx`.
