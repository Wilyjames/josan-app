# A61 — keine-paie étendu aux .jsx de src/modules/v2 (QUELLEN, 19.12.2026)

Relevé sur `e19e77461b` (pose-1218-n-essai) avec le traceur `src/modules/v2/__tests__/_paieSpur.js`, qui **s'arrête au NOM** d'un fichier de paie sans jamais l'ouvrir (lohn*, lohnsaetze*, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js, lohnPruefung.js). Imports suivis : statiques, `export … from`, `import("…")` dynamiques.

**Résultat** : 416 fichiers sous v2 (hors bancs) ; `.js` rouges : 1 (`ansicht/zweiter/zweiterStand.js`, déjà connu, PLANSPIEL-3) ; `.jsx` rouges : **50**. Chacun atteint les **36 mêmes** fichiers de paie : deux racines d'infrastructure de l'app, hors V2 :
- `src/supabase.js → src/data/backendFlag.js → src/lib/lohnEntscheide1111.js` (backendFlag branche les sources de paie au démarrage) ;
- `src/lib/roles.js → src/lib/lohnKontoProfile.js` (roles importe `kontoProfile`), atteint par rechte.js, storage.js → verlauf.js, fehlerKlartext → rechteKatalog, unterkunft/entscheidung.js, fixProfileSicht1216.js ;
- et `src/lib/woche.js` par plusieurs logiques métier (fahrgemeinschaft, material, fuhrpark → kraftstoff, wochePruefen, bedarfsprognose, AppZwilling, stundenKette, bestaetigung/hooks|logic).

## Les arêtes à couper (import d'un fichier V2 vers un fichier hors V2 qui atteint la paie)

```
src/supabase.js [36] via src/supabase.js → src/data/backendFlag.js → src/lib/lohnEntscheide1111.js
    ← anschluss/SignalMarken.jsx (dyn), ansicht/ausfuehrung/V2Ausfuehrung.jsx (dyn), ansicht/entscheidung/EntscheidungAnlegen.jsx (dyn), ansicht/selbst/SelbstFaelle.jsx (dyn), ansicht/ueberwachung/V2Ueberwachung.jsx (dyn), ansicht/zwilling/BueroEcht.jsx (dyn)
src/components/FaulerBildschirm.jsx [36] via src/components/FaulerBildschirm.jsx → src/lib/fehlerKlartext.js → src/lib/rechteKatalog.js → src/lib/roles.js → src/lib/lohnKontoProfile.js
    ← ansicht/ergebnis/ergebnisHost.jsx, ansicht/pilot/pilotHost.jsx, ansicht/ressourcen/nachweisHost.jsx, ansicht/stadt/stadtHost.jsx, ansicht/stammqualitaet/stammHost.jsx, ansicht/tafel/tafelHost.jsx
src/lib/rechte.js [1] via src/lib/rechte.js → src/lib/lohnKontoProfile.js
    ← ansicht/entscheidung/EntscheidungAnlegen.jsx, ansicht/pilot/V2Pilot.jsx, ansicht/zweiter/zweiterStand.js
src/lib/fixProfileSicht1216.js [36] via src/lib/fixProfileSicht1216.js → src/lib/roles.js → src/lib/lohnKontoProfile.js
    ← ansicht/mz/V2MeinZwilling.jsx, ansicht/pilot/V2Pilot.jsx, ansicht/zweiter/zweiterStand.js
src/modules/unterkunft/entscheidung.js [36] via src/modules/unterkunft/entscheidung.js → src/lib/roles.js → src/lib/lohnKontoProfile.js
    ← anschluss/QuellenBand.jsx (dyn), ansicht/V2Krise.jsx (dyn)
src/lib/storage.js [36] via src/lib/storage.js → src/lib/verlauf.js → src/lib/roles.js → src/lib/lohnKontoProfile.js
    ← anschluss/QuellenBand.jsx (dyn), ansicht/terrain/V2TerrainMa.jsx
src/modules/verwaltung/medizinUrteil.js [36] via src/modules/verwaltung/medizinUrteil.js → src/supabase.js → src/data/backendFlag.js → src/lib/lohnEntscheide1111.js
    ← anschluss/QuellenBand.jsx (dyn), ansicht/libellen/PlanAbdeckung.jsx
src/modules/zwillingRegler/leitstandPremium/modell.js [36] via src/modules/zwillingRegler/leitstandPremium/modell.js → src/modules/zwillingRegler/stundenKette.js → src/lib/woche.js
    ← ansicht/V2LageKopf.jsx, ansicht/lage/V2LageVoll.jsx
src/modules/zwillingRegler/selbst/selbst.js [36] via src/modules/zwillingRegler/selbst/selbst.js → src/supabase.js → src/data/backendFlag.js → src/lib/lohnEntscheide1111.js
    ← ansicht/V2Selbst.jsx, ansicht/selbst/SelbstFaelle.jsx
src/lib/vernetzung/ausfuehren.js [36] via src/lib/vernetzung/ausfuehren.js → src/supabase.js → src/data/backendFlag.js → src/lib/lohnEntscheide1111.js
    ← ansicht/ausfuehrung/V2Ausfuehrung.jsx, ansicht/entscheidung/EntscheidungAnlegen.jsx
src/modules/zwillingRegler/verhalten/AppZwilling.jsx [36] via src/modules/zwillingRegler/verhalten/AppZwilling.jsx → src/lib/woche.js
    ← ansicht/libellen/PlanAbdeckung.jsx, ansicht/planHost.jsx
src/modules/fuhrpark/logic.js [36] via src/modules/fuhrpark/logic.js → src/modules/kraftstoff/logic.js → src/lib/woche.js
    ← anschluss/QuellenBand.jsx (dyn)
src/modules/fahrgemeinschaft/logic.js [36] via src/modules/fahrgemeinschaft/logic.js → src/lib/woche.js
    ← anschluss/QuellenBand.jsx (dyn)
src/modules/material/logic.js [36] via src/modules/material/logic.js → src/lib/woche.js
    ← anschluss/QuellenBand.jsx (dyn)
src/modules/einsatzsteuerung/wochePruefen.js [36] via src/modules/einsatzsteuerung/wochePruefen.js → src/lib/woche.js
    ← anschluss/QuellenBand.jsx (dyn)
src/modules/zwillingRegler/stand.js [36] via src/modules/zwillingRegler/stand.js → src/data/backendFlag.js → src/lib/lohnEntscheide1111.js
    ← anschluss/QuellenBand.jsx (dyn)
src/lib/bedarfsprognose.js [36] via src/lib/bedarfsprognose.js → src/lib/woche.js
    ← ansicht/libellen/PlanAbdeckung.jsx
src/modules/zwillingRegler/etape6/vorausblick.js [36] via src/modules/zwillingRegler/etape6/vorausblick.js → src/lib/hotfixAbdeckung1214.js → src/lib/planungsAssistent.js → src/lib/lohn.js
    ← ansicht/libellen/PlanAbdeckung.jsx
src/lib/hotfixAbdeckung1214.js [36] via src/lib/hotfixAbdeckung1214.js → src/lib/planungsAssistent.js → src/lib/lohn.js
    ← ansicht/libellen/PlanAbdeckung.jsx
src/modules/bestaetigung/hooks.js [36] via src/modules/bestaetigung/hooks.js → src/lib/woche.js
    ← ansicht/terrain/V2TerrainMa.jsx
src/modules/bestaetigung/maeClient.js [36] via src/modules/bestaetigung/maeClient.js → src/data/backendFlag.js → src/lib/lohnEntscheide1111.js
    ← ansicht/terrain/V2TerrainMa.jsx
src/modules/bestaetigung/logic.js [1] via src/modules/bestaetigung/logic.js → src/lib/woche.js
    ← ansicht/terrain/V2TerrainMa.jsx
```

## Chaque .jsx rouge et son premier maillon (chemin le plus court)

| fichier V2 | premier maillon hors V2 | chaîne la plus courte |
|---|---|---|
| anschluss/EchtAnsicht.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/anschluss/EchtAnsicht.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| anschluss/Fortschritt.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/anschluss/Fortschritt.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| anschluss/QuellenBand.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| anschluss/SignalMarken.jsx | anschluss/SignalMarken.jsx ⇒ src/supabase.js | modules/v2/anschluss/SignalMarken.jsx → supabase.js → data/backendFlag.js → lib/lohnEntscheide1111.js |
| ansicht/Teile.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/V2Dossier.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/V2Dossier.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/V2Krise.jsx | ansicht/V2Krise.jsx ⇒ src/modules/unterkunft/entscheidung.js | modules/v2/ansicht/V2Krise.jsx → modules/unterkunft/entscheidung.js → lib/roles.js → lib/lohnKontoProfile.js |
| ansicht/V2LageKopf.jsx | ansicht/V2LageKopf.jsx ⇒ src/modules/zwillingRegler/leitstandPremium/modell.js | modules/v2/ansicht/V2LageKopf.jsx → modules/zwillingRegler/leitstandPremium/modell.js → modules/zwillingRegler/stundenKette.js → lib/woche.js |
| ansicht/V2Selbst.jsx | ansicht/V2Selbst.jsx ⇒ src/modules/zwillingRegler/selbst/selbst.js | modules/v2/ansicht/V2Selbst.jsx → modules/zwillingRegler/selbst/selbst.js → supabase.js → data/backendFlag.js → lib/lohnEntscheide1111.js |
| ansicht/V2Vergleich.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/V2Vergleich.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/V2WochenplanBand.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/V2WochenplanBand.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/ausfuehrung/V2Ausfuehrung.jsx | ansicht/zweiter/zweiterStand.js ⇒ src/lib/rechte.js | modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx → modules/v2/ansicht/zweiter/zweiterStand.js → lib/rechte.js → lib/lohnKontoProfile.js |
| ansicht/bedingungen/BedingungenLibell.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/bedingungen/BedingungenLibell.jsx → modules/v2/ansicht/libellen/LibellZeile.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/choix/Choix.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/choix/Choix.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/entscheidung/EntscheidungAnlegen.jsx | ansicht/entscheidung/EntscheidungAnlegen.jsx ⇒ src/lib/rechte.js | modules/v2/ansicht/entscheidung/EntscheidungAnlegen.jsx → lib/rechte.js → lib/lohnKontoProfile.js |
| ansicht/ergebnis/V2Ergebniskontrolle.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/ergebnis/V2Ergebniskontrolle.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/ergebnis/ergebnisHost.jsx | ansicht/ergebnis/ergebnisHost.jsx ⇒ src/components/FaulerBildschirm.jsx | modules/v2/ansicht/ergebnis/ergebnisHost.jsx → components/FaulerBildschirm.jsx → lib/fehlerKlartext.js → lib/rechteKatalog.js → lib/roles.js → lib/lohnKontoProfile.js |
| ansicht/inverse/StrategieGF.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/inverse/StrategieGF.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/karte/ListeKarte.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/karte/ListeKarte.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/krise/Krise1640.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/krise/Krise1640.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/krise/KriseBelastung.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/krise/KriseBelastung.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/krise/KriseChronik.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/krise/KriseChronik.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/lage/V2LageVoll.jsx | ansicht/lage/V2LageVoll.jsx ⇒ src/modules/zwillingRegler/leitstandPremium/modell.js | modules/v2/ansicht/lage/V2LageVoll.jsx → modules/zwillingRegler/leitstandPremium/modell.js → modules/zwillingRegler/stundenKette.js → lib/woche.js |
| ansicht/libellen/LibellZeile.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/libellen/LibellZeile.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/libellen/PlanAbdeckung.jsx | ansicht/libellen/PlanAbdeckung.jsx ⇒ src/modules/zwillingRegler/verhalten/AppZwilling.jsx | modules/v2/ansicht/libellen/PlanAbdeckung.jsx → modules/zwillingRegler/verhalten/AppZwilling.jsx → lib/woche.js |
| ansicht/mz/V2MeinZwilling.jsx | ansicht/mz/V2MeinZwilling.jsx ⇒ src/lib/fixProfileSicht1216.js | modules/v2/ansicht/mz/V2MeinZwilling.jsx → lib/fixProfileSicht1216.js → lib/roles.js → lib/lohnKontoProfile.js |
| ansicht/mz/host.jsx | ansicht/mz/V2MeinZwilling.jsx ⇒ src/lib/fixProfileSicht1216.js | modules/v2/ansicht/mz/host.jsx → modules/v2/ansicht/mz/V2MeinZwilling.jsx → lib/fixProfileSicht1216.js → lib/roles.js → lib/lohnKontoProfile.js |
| ansicht/nutzen/V2Nutzen.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/nutzen/V2Nutzen.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/pilot/V2Pilot.jsx | ansicht/pilot/V2Pilot.jsx ⇒ src/lib/rechte.js | modules/v2/ansicht/pilot/V2Pilot.jsx → lib/rechte.js → lib/lohnKontoProfile.js |
| ansicht/pilot/pilotHost.jsx | ansicht/pilot/V2Pilot.jsx ⇒ src/lib/rechte.js | modules/v2/ansicht/pilot/pilotHost.jsx → modules/v2/ansicht/pilot/V2Pilot.jsx → lib/rechte.js → lib/lohnKontoProfile.js |
| ansicht/planHost.jsx | ansicht/planHost.jsx ⇒ src/modules/zwillingRegler/verhalten/AppZwilling.jsx | modules/v2/ansicht/planHost.jsx → modules/zwillingRegler/verhalten/AppZwilling.jsx → lib/woche.js |
| ansicht/ressourcen/V2Nachweis.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/ressourcen/V2Nachweis.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/ressourcen/nachweisHost.jsx | ansicht/ressourcen/nachweisHost.jsx ⇒ src/components/FaulerBildschirm.jsx | modules/v2/ansicht/ressourcen/nachweisHost.jsx → components/FaulerBildschirm.jsx → lib/fehlerKlartext.js → lib/rechteKatalog.js → lib/roles.js → lib/lohnKontoProfile.js |
| ansicht/selbst/SelbstFaelle.jsx | ansicht/selbst/SelbstFaelle.jsx ⇒ src/supabase.js | modules/v2/ansicht/selbst/SelbstFaelle.jsx → supabase.js → data/backendFlag.js → lib/lohnEntscheide1111.js |
| ansicht/stadt/V2StadtSchicht.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/stadt/V2StadtSchicht.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/stadt/stadtHost.jsx | ansicht/stadt/stadtHost.jsx ⇒ src/components/FaulerBildschirm.jsx | modules/v2/ansicht/stadt/stadtHost.jsx → components/FaulerBildschirm.jsx → lib/fehlerKlartext.js → lib/rechteKatalog.js → lib/roles.js → lib/lohnKontoProfile.js |
| ansicht/stammqualitaet/V2StammQualitaet.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/stammqualitaet/V2StammQualitaet.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/stammqualitaet/stammHost.jsx | ansicht/stammqualitaet/stammHost.jsx ⇒ src/components/FaulerBildschirm.jsx | modules/v2/ansicht/stammqualitaet/stammHost.jsx → components/FaulerBildschirm.jsx → lib/fehlerKlartext.js → lib/rechteKatalog.js → lib/roles.js → lib/lohnKontoProfile.js |
| ansicht/tafel/V2Tafel.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/tafel/V2Tafel.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/tafel/tafelHost.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/tafel/tafelHost.jsx → modules/v2/ansicht/tafel/V2Tafel.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/terrain/V2TerrainLeitung.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/terrain/V2TerrainLeitung.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/terrain/V2TerrainMa.jsx | ansicht/terrain/V2TerrainMa.jsx ⇒ src/modules/bestaetigung/hooks.js | modules/v2/ansicht/terrain/V2TerrainMa.jsx → modules/bestaetigung/hooks.js → lib/woche.js |
| ansicht/tranchevgl/TrancheVergleich.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/tranchevgl/TrancheVergleich.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/ueberwachung/V2Ueberwachung.jsx | ansicht/ueberwachung/V2Ueberwachung.jsx ⇒ src/supabase.js | modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx → supabase.js → data/backendFlag.js → lib/lohnEntscheide1111.js |
| ansicht/warum/DossierWarum.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/warum/DossierWarum.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/zeit/V2ZeitBand.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/zeit/V2ZeitBand.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/zweiter/V2Zweiter.jsx | ansicht/zweiter/zweiterStand.js ⇒ src/lib/rechte.js | modules/v2/ansicht/zweiter/V2Zweiter.jsx → modules/v2/ansicht/zweiter/zweiterStand.js → lib/rechte.js → lib/lohnKontoProfile.js |
| ansicht/zweiter/zweiterStand.js | ansicht/zweiter/zweiterStand.js ⇒ src/lib/rechte.js | modules/v2/ansicht/zweiter/zweiterStand.js → lib/rechte.js → lib/lohnKontoProfile.js |
| ansicht/zwilling/BueroEcht.jsx | ansicht/zwilling/BueroEcht.jsx ⇒ src/supabase.js | modules/v2/ansicht/zwilling/BueroEcht.jsx → supabase.js → data/backendFlag.js → lib/lohnEntscheide1111.js |
| ansicht/zwilling/V2Zwilling.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/zwilling/V2Zwilling.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |
| ansicht/zwilling/kriseFinition.jsx | anschluss/QuellenBand.jsx ⇒ src/modules/fahrgemeinschaft/logic.js | modules/v2/ansicht/zwilling/kriseFinition.jsx → modules/v2/ansicht/Teile.jsx → modules/v2/anschluss/QuellenBand.jsx → modules/fahrgemeinschaft/logic.js → lib/woche.js |

## Cliquet
`keine-paie.test.js` : .js = règle dure (inchangée) ; .jsx = liste `ROUGE_JSX_19_12` qui ne peut que rétrécir (nouveau rouge = échec ; entrée guérie = échec jusqu'au retrait de la liste).

## C · QuellenBand et V2Krise par la porte (19.12, branche reprise/c-quellenband-a61-1219)

- `anschluss/QuellenBand.jsx` n'a plus aucun import dynamique. Ses 8 chargements à la demande (Fuhrpark, Fahrgemeinschaft, Material, Unterkunft, `wochePruefen`, storage, `zwillingRegler/stand`, `medizinUrteil`) vivent HORS V2 dans `src/lib/v2Zufuhr.js` (même corps), déposé dans `kern/appTor.js` par `src/supabase.js` (`v2Zufuhr`, ligne A61 complétée). Porte vide ou clé `concept:v2_echte_daten_1217` AUS : rien n'est lu.
- `ansicht/V2Krise.jsx` lit `suchLinks` / `suchFiche` au clic par la même porte (`unterkunft`, déposée par `src/supabase.js`) : plus de chaîne `unterkunft/entscheidung.js → roles → paie` (racine de `stadtHost`).
- Cliquet `ROUGE_JSX_19_12` : 49 → 17 (dont nachweisHost, stadtHost, stammHost, tafelHost, QuellenBand, Teile). Banc : `anschluss/__tests__/zufuhr-a61-1219.test.js`.
- **Écart accepté (COORD 02:48)** : la règle « des RÉSULTATS, jamais des fonctions » n'est pas appliquée aux outils des métiers. La V2 reçoit toujours, par `anschluss/werkzeugTor.js`, les FONCTIONS des métiers (`fahrzeugNutzungssperre`, `sitzplaetze`, `artikelStand`, `materialVerlauf`, `suchLinks`, `suchFiche`, `wochePruefen`…) : c'est le contrat existant des lecteurs R-C (appel par véhicule, jour, article) et de la V1 Machbarkeit, qui n'ont pas été refaits. Ce qui change : le chargement se fait hors V2 ; aucun fichier de `src/modules/v2` n'atteint plus la paie par ce chemin. Le catalogue lu et l'urteil médical passent déjà en résultats (`zusatz.js`).
