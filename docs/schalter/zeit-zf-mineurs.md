# Interrupteur `zeit:zf_mineurs` (T41 · P1 P17 · ZF-mineurs)

Lu par `read_from["zeit:zf_mineurs"]` (`src/modules/zeitbefund/zfMineurs.js`). **AUS par défaut** : tout reste comme aujourd'hui.

AN :
- **ZF-m1** — `abwesenheitUeberschneidung` reconnaît la personne par `maId` quand les deux demandes le portent (homonymes séparés, nom abîmé reconnu) ; sinon le nom, comme aujourd'hui.
- **ZF-m3 (part Zeiterfassung)** — champ « Pause » (minutes) sur la ligne Ist ; la pause déclarée est enregistrée avec l'Ist. La part LNW (`lib/lnw.js`) n'est pas dans ce lot.
- **ZF-m5** — un Krank accordé qui sort de « genehmigt » sur des Schichten planifiées prévient l'Einsatzleitung (`antrag:<id>`, priorité « wichtig ») que la personne est de nouveau disponible.

Hors de ce lot : ZF-m2 (`lohn/nachweis.js`, M3.app37), ZF-m3 LNW (`lib/lnw.js`, règle `src/lib` de M4), ZF-m4 (migration, non prise).
