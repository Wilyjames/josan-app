# Interrupteur `zeit:zf_mineurs` (T41 · P1 P17 · ZF-mineurs)

Lu par `read_from["zeit:zf_mineurs"]` (`src/modules/zeitbefund/zfMineurs.js`). **AUS par défaut** : tout reste comme aujourd'hui.

AN :
- **ZF-m1** — `abwesenheitUeberschneidung` reconnaît la personne par `maId` quand les deux demandes le portent (homonymes séparés, nom abîmé reconnu) ; sinon le nom. **Depuis le 24.12.2026 sans clé** : la règle vaut toujours.
- **ZF-m2 (effet de paie)** — un Krank accordé qui couvre un samedi/dimanche où la personne était PLANIFIÉE (Einsatz ni storniert ni « Ausfall unbezahlt ») se paie (§ 4 EFZG, Entgeltausfallprinzip) : `kategorienAusDaten` (`src/modules/lohn/nachweis.js` l.1170-1174, `geplantWE` → `jeTag(…, auchAm)`), lecteur `zfMineursAn` (`src/lib/lohnSchalter1114.js:29`). Sens : la ligne Krank MONTE dans le Nachweis ET dans le Lohn-Monat (même `kategorienAusDaten` : `lohnMonatQuelle.js` l.76, `lohnMonatRezept.js` l.80), donc aussi dans DATEV (un jour = `stundenProTag` × Grundlohn de plus), le total aussi. Un Ausfall encore OUVERT (« Entscheidung offen », `wirk.pending`) compte comme planifié. Week-end sans Schicht, jours de semaine : inchangés. Banc : `src/modules/lohn/__tests__/zf-m2-krank-wochenende-geplant.test.js`.
- **ZF-m3 (part Zeiterfassung)** — champ « Pause » (minutes) sur la ligne Ist ; la pause déclarée est enregistrée avec l'Ist. La part LNW (`lib/lnw.js`) n'est pas dans ce lot.
- **ZF-m5** — un Krank accordé qui sort de « genehmigt » sur des Schichten planifiées prévient l'Einsatzleitung (`antrag:<id>`, priorité « wichtig ») que la personne est de nouveau disponible.

Hors de ce lot : ZF-m3 LNW (`lib/lnw.js`, règle `src/lib` de M4), ZF-m4 (migration, non prise).
