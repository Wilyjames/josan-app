# ZF01-SUITE — ZF-03, ZF-04, ZF-05 (Zeiterfassung, paie)

Branche coord/zf01-suite, partie de coord/zf01 (ZF-01 fusionné). Alertes C.aud-zeit : 4lob (ZF-03), o2gb (ZF-04), x7ow (ZF-05).

## ZF-03 — Ist corrigé après le décompte
- `doppelwert` : `vorschlagGeaendert` + `vorschlagSeitAbrechnung` (proposition actuelle − proposition enregistrée au décompte).
- `ungeseheneAbrechnungen` : un décompte vu par les trois regards redevient à voir si l'Ist a été corrigé APRÈS lui (`zb.ist.quelle.wann > abrechnung.ts`) et que la proposition a bougé.
- `istSetzen` : cloche `dispo:lohn` (`ist-nach-abrechnung:<id>`) quand la case porte déjà un décompte.
- Décision : la date de l'Ist est exigée pour rouvrir la clôture, car `vorschlagMinuten` vient du client et peut différer du plan sans aucun Ist (banc E4).

## ZF-04 — Ist du Sakra ni décidé ni compté
- `abgleichBeimSpeichern(ist, von, bis, plan)` : des heures nouvelles ≠ plan (ou plan inconnu) → « offen » ; égales au plan → rien ; inchangées → marque d'avant. Zeiterfassung.jsx passe `z.plan`.
- `wasFehlt` : motif `ist_entscheidung` (`istUnentschieden` : deux bornes, pas « ok », et « offen » ou ≠ plan — couvre les anciennes cases sans marque). Le LN n'en a pas de phrase : il n'est pas bloqué (Wortlaut : l'Ist n'a rien à voir avec le LN).
- `istSetzen` : cloche `dispo:einsatzleiter` `ist_abweichung` (même id que `saveIst`) pour un Ist « offen ».
- Décision : le banc R3.3 (r33-geaenderte-ist-zeit-verliert-freigabe) attendait `null` pour des heures changées ; son sens (perdre « ok », la paie revient au plan) est gardé, la lettre passe à « offen » ; son 3e test (paie au plan) reste inchangé et vert.

## ZF-05 — Krank du bureau
- `krankGeplantWirkung` (abwesenheit/wirkung.js) : Krank accordé sur des Schichten planifiées → `dispo:einsatzleiter` « kritisch », id `antrag:<id>` (celui de la Krankmeldung du MA : remplace, ne double pas).

## Bancs
- Rouges de C (zf03, zf04, zf05) : 4 rouges → verts.
- Bords : zf03-schluss-und-glocke, zf03-glocke-ist-nach-abrechnung (+ZF-04 cloche), zf04-marke-und-schluss-raender.
- Mutants : 8/8 tués.
