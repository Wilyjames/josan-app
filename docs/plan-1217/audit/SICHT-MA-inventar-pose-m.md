Inventaire C2-SICHT-MA · ref `origin/reprise/pose-1218-m` · base `origin/reprise/pose-1217-l` · 173 fichiers · fermeture MA 1398 fichiers

| Fichier | Classe | Gardes | RPC | Champs sensibles | Chaîne depuis l'app MA |
|---|---|---|---|---|---|
| `src/data/repositories/planung.js` | MA-erreichbar | nurLesen | plan_woche_lesen, plan_woche_schreiben, plan_woche_schreiben_zeile, plan_wochen_lesen | motif | MaPlan.jsx → archivAbruf.js → planung.js |
| `src/lib/befehle.js` | MA-erreichbar | — | — | — | MaPlan.jsx → hooks.js → befehle.js → befehle.js |
| `src/lib/checkliste.js` | MA-erreichbar | selbst | — | — | MaHeute.jsx → sakra-mappe.js → checkliste.js |
| `src/lib/demoWeltOktober.js` | hors MA | — | — | — | — |
| `src/lib/demoWeltRest.js` | hors MA | — | — | montant | — |
| `src/lib/planung/satzPost.js` | hors MA | — | — | — | — |
| `src/lib/vernetzung/pont.gen.js` | MA-erreichbar | — | — | — | MaPlan.jsx → verlauf.js → pontHoerer.js → pont.js → pont.gen.js |
| `src/lib/vernetzung/pont.js` | MA-erreichbar | — | — | — | MaPlan.jsx → verlauf.js → pontHoerer.js → pont.js |
| `src/lib/vernetzung/pontDomaenen/index.js` | MA-erreichbar | — | — | — | MaPlan.jsx → verlauf.js → pontHoerer.js → pont.js → index.js |
| `src/lib/vernetzung/pontDomaenen/netz.js` | MA-erreichbar | — | — | — | MaPlan.jsx → verlauf.js → pontHoerer.js → pont.js → index.js → netz.js |
| `src/lib/vernetzung/pontDomaenen/plan.js` | MA-erreichbar | — | — | — | MaPlan.jsx → verlauf.js → pontHoerer.js → pont.js → index.js → plan.js |
| `src/lib/vernetzung/pontDomaenen/projekte.js` | MA-erreichbar | — | — | motif | MaPlan.jsx → verlauf.js → pontHoerer.js → pont.js → index.js → projekte.js |
| `src/lib/vernetzung/pontDomaenen/res.js` | MA-erreichbar | selbst | — | — | MaPlan.jsx → verlauf.js → pontHoerer.js → pont.js → index.js → res.js |
| `src/lib/vernetzung/pontHoerer.js` | MA-erreichbar | — | — | — | MaPlan.jsx → verlauf.js → pontHoerer.js |
| `src/lib/vorschauAblauf.js` | MA-erreichbar | — | — | motif | TeamMaB1.jsx → beifahrerMitarbeiter.js → vorschauAblauf.js |
| `src/lib/zeitBerlinMa1218.js` | MA-erreichbar | — | — | — | MaHeute.jsx → zeitBerlinMa1218.js |
| `src/lib/zwilling/anker.js` | hors MA | — | — | — | — |
| `src/modules/anschlaege/hooks.js` | MA-erreichbar | — | — | — | MaHeute.jsx → aufgabenQuellen.js → hooks.js |
| `src/modules/datencenter/deckungLage.js` | hors MA | — | — | — | — |
| `src/modules/durchfuehrung/logic.js` | MA-erreichbar | — | — | motif | MaPlan.jsx → repository.js → logic.js |
| `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx` | gardé | nurLesen | — | motif | — |
| `src/modules/einsatzsteuerung/planSenden.js` | MA-erreichbar | refusMa, nurLesen | — | — | MaPlan.jsx → repository.js → planSenden.js |
| `src/modules/einsatzsteuerung/planungsPanel1218.js` | hors MA | — | — | — | — |
| `src/modules/einsatzsteuerung/saat.js` | hors MA | — | — | — | — |
| `src/modules/ma-design/MaHeute.jsx` | MA-erreichbar | nurLesen | — | motif | MaHeute.jsx |
| `src/modules/ma-suche/mq.js` | hors MA | — | — | — | — |
| `src/modules/maHeute/logic.js` | MA-erreichbar | — | — | — | MaHeute.jsx → logic.js |
| `src/modules/planspiel1215/host/appDaten.jsx` | lecteur selbst | selbst | — | — | — |
| `src/modules/planspiel1215/host/baustellenQuelle.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/host/design.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/host/innen.js` | lecteur selbst | selbst | — | — | — |
| `src/modules/planspiel1215/host/innenAnsichten.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/host/innenMotor.jsx` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/host/innenSchicht.jsx` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/host/planspiel.gen.js` | lecteur selbst | refusMa, selbst | zwilling_fristen_wirksam | motif, ville | — |
| `src/modules/planspiel1215/host/puls.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/host/pupitre/lesenPur.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/host/schalter.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/baustellen.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/fiche.js` | gardé | nurLesen | — | — | — |
| `src/modules/planspiel1215/lesen/fil.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/_innen.js` | lecteur selbst | selbst, darfSehen | — | — | — |
| `src/modules/planspiel1215/lesen/innen/_schichten.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx` | gardé | refusMa | — | — | — |
| `src/modules/planspiel1215/lesen/innen/ansicht/QuartiereAnsicht.jsx` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/ansicht/ZentraleAnsicht.jsx` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/ansicht/_spezial.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/ansicht/baustelle.jsx` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/ansicht/mitarbeiter.jsx` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/ansicht/profil.jsx` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/ansicht/stil.js` | hors MA | — | — | motif | — |
| `src/modules/planspiel1215/lesen/innen/ansicht/wochenplan.jsx` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/antraege.js` | lecteur selbst | selbst, darfSehen | — | — | — |
| `src/modules/planspiel1215/lesen/innen/baustelle.js` | lecteur selbst | selbst | — | — | — |
| `src/modules/planspiel1215/lesen/innen/berichte.js` | gardé | darfSehen | — | — | — |
| `src/modules/planspiel1215/lesen/innen/fahrgemeinschaft.js` | lecteur selbst | selbst, darfSehen | — | — | — |
| `src/modules/planspiel1215/lesen/innen/finanzen.js` | gardé | darfSehen | — | montant | — |
| `src/modules/planspiel1215/lesen/innen/fuhrpark.js` | lecteur selbst | selbst, darfSehen | — | — | — |
| `src/modules/planspiel1215/lesen/innen/kommunikation.js` | gardé | darfSehen | — | — | — |
| `src/modules/planspiel1215/lesen/innen/kraftstoff.js` | lecteur selbst | selbst, darfSehen | — | — | — |
| `src/modules/planspiel1215/lesen/innen/kw.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/material.js` | lecteur selbst | selbst, darfSehen | — | — | — |
| `src/modules/planspiel1215/lesen/innen/mitarbeiter.js` | lecteur selbst | nichtBuero, selbst | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/buchhaltung.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/chefin.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/einsatzleiter.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/fahrgemeinschaft.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/fuhrpark.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/index.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/kern.js` | gardé | profilListe | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/kraftstoff.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/lnb.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/master.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/material.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/mitarbeiter.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/projektmanager.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/qm.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/statistiker.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/teamleiter.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/unterkunft.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/profil/verwaltung.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/innen/projekte.js` | gardé | darfSehen | — | — | — |
| `src/modules/planspiel1215/lesen/innen/qm.js` | lecteur selbst | selbst, darfSehen | — | — | — |
| `src/modules/planspiel1215/lesen/innen/signale.js` | lecteur selbst | selbst, darfSehen | — | — | — |
| `src/modules/planspiel1215/lesen/innen/unterkunft.js` | lecteur selbst | selbst, darfSehen | — | — | — |
| `src/modules/planspiel1215/lesen/innen/verwaltung.js` | lecteur selbst | selbst, darfSehen | — | — | — |
| `src/modules/planspiel1215/lesen/innen/wochenplan.js` | lecteur selbst | selbst, darfSehen | — | — | — |
| `src/modules/planspiel1215/lesen/innen/zwilling.js` | gardé | darfSehen | — | — | — |
| `src/modules/planspiel1215/lesen/katalog1217.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/quartiere.js` | lecteur selbst | selbst, darfSehen | — | motif | — |
| `src/modules/planspiel1215/lesen/quellenStand.js` | hors MA | — | — | — | — |
| `src/modules/planspiel1215/lesen/zentrale.js` | hors MA | — | — | — | — |
| `src/modules/projektierung/components/PlanungAusSipla.jsx` | hors MA | — | — | — | — |
| `src/modules/projektierung/components/ProjektierungBereich.jsx` | gardé | nurLesen | — | — | — |
| `src/modules/signale1216/anbindung.js` | MA-erreichbar | — | — | — | MaPlan.jsx → repository.js → anbindung.js |
| `src/modules/signale1216/signalPlan.js` | MA-erreichbar | profilListe | — | — | MaPlan.jsx → repository.js → anbindung.js → signalPlan.js |
| `src/modules/stammdaten/MaNameFeld.jsx` | hors MA | — | — | — | — |
| `src/modules/tagesbericht/components/TagesberichteTeam.jsx` | hors MA | — | — | — | — |
| `src/modules/unterkunft/planBedarf.js` | gardé | nurLesen | — | — | — |
| `src/modules/unterkunft/repository.js` | MA-erreichbar | nurLesen | — | motif | MaHeute.jsx → DeinStand.jsx → repository.js |
| `src/modules/v2/anschluss/EchtAnsicht.jsx` | hors MA | — | — | motif | — |
| `src/modules/v2/anschluss/Fortschritt.jsx` | hors MA | — | — | — | — |
| `src/modules/v2/anschluss/QuellenBand.jsx` | MA-erreichbar | — | — | — | MaHeute.jsx → V2TerrainMa.jsx → Teile.jsx → QuellenBand.jsx |
| `src/modules/v2/anschluss/SeitSimulation.jsx` | hors MA | — | — | — | — |
| `src/modules/v2/anschluss/audit16.js` | hors MA | — | — | — | — |
| `src/modules/v2/anschluss/echt.js` | MA-erreichbar | — | — | motif | MaHeute.jsx → V2TerrainMa.jsx → Teile.jsx → QuellenBand.jsx → echt.js |
| `src/modules/v2/anschluss/l1.js` | MA-erreichbar | — | — | — | MaPlan.jsx → repository.js → anbindung.js → signaleTor.js → l1.js |
| `src/modules/v2/anschluss/laufHintergrund.js` | MA-erreichbar | — | — | — | MaHeute.jsx → V2TerrainMa.jsx → Teile.jsx → QuellenBand.jsx → laufHintergrund.js |
| `src/modules/v2/anschluss/laufWorker.js` | hors MA | — | — | — | — |
| `src/modules/v2/anschluss/rechnen.js` | hors MA | — | — | — | — |
| `src/modules/v2/anschluss/seitSimulation.js` | hors MA | — | — | — | — |
| `src/modules/v2/anschluss/sicht.js` | MA-erreichbar | — | — | motif | MaHeute.jsx → V2TerrainMa.jsx → Teile.jsx → QuellenBand.jsx → sicht.js |
| `src/modules/v2/anschluss/signale.js` | MA-erreichbar | — | — | — | MaPlan.jsx → repository.js → anbindung.js → signaleTor.js → signale.js |
| `src/modules/v2/anschluss/signaleTor.js` | MA-erreichbar | — | — | — | MaPlan.jsx → repository.js → anbindung.js → signaleTor.js |
| `src/modules/v2/ansicht/Teile.jsx` | MA-erreichbar | — | — | — | MaHeute.jsx → V2TerrainMa.jsx → Teile.jsx |
| `src/modules/v2/ansicht/V2Krise.jsx` | hors MA | — | — | motif | — |
| `src/modules/v2/ansicht/V2Vergleich.jsx` | hors MA | — | — | motif | — |
| `src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx` | hors MA | — | — | motif | — |
| `src/modules/v2/ansicht/ausfuehrung/schalter.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/ausfuehrung/stand.js` | hors MA | — | — | motif | — |
| `src/modules/v2/ansicht/bedingungen/BedingungenLibell.jsx` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/bedingungen/modell.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/bedingungen/schalter.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/krise/Krise1640.jsx` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/krise/KriseBelastung.jsx` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/krise/KriseChronik.jsx` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/lage/V2LageVoll.jsx` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/lagegesten/LageGesten.jsx` | hors MA | — | — | motif | — |
| `src/modules/v2/ansicht/lagegesten/modell.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/lagegesten/schalter.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/lagekopf/LageKopfDetails.jsx` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/lagekopf/modell.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/lagekopf/schalter.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/mz/ModulKnopf.jsx` | gardé | nurLesen | — | — | — |
| `src/modules/v2/ansicht/mz/V2MeinZwilling.jsx` | hors MA | — | — | motif | — |
| `src/modules/v2/ansicht/mz/modell.js` | hors MA | — | — | motif | — |
| `src/modules/v2/ansicht/mz/modulWeg.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/selbst/SelbstFaelle.jsx` | gardé | nurLesen | — | — | — |
| `src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx` | hors MA | — | — | ville | — |
| `src/modules/v2/ansicht/terrain/V2TerrainLeitung.jsx` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` | MA-erreichbar | nurLesen | — | — | MaHeute.jsx → V2TerrainMa.jsx |
| `src/modules/v2/ansicht/tranchevgl/TrancheVergleich.jsx` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/tranchevgl/modell.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/tranchevgl/schalter.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/ueberwachung/modell.js` | hors MA | — | zwilling_ueberwachung_stand | — | — |
| `src/modules/v2/ansicht/ueberwachung/register.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/warum/FahrzeugFahrten.jsx` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/warum/fahrten.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/warum/kachelWeg.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/zwilling/BueroEcht.jsx` | hors MA | — | — | motif | — |
| `src/modules/v2/ansicht/zwilling/V2Zwilling.jsx` | hors MA | — | — | motif | — |
| `src/modules/v2/ansicht/zwilling/echt.js` | gardé | nichtBuero | zwilling_buero_offen_lesen | — | — |
| `src/modules/v2/ansicht/zwilling/kriseFinition.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/zwilling/kriseFinition.jsx` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/zwilling/modell.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/zwilling/schalter.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/zwilling/stil.js` | hors MA | — | — | — | — |
| `src/modules/v2/ansicht/zwilling/zielUebung.js` | hors MA | — | — | — | — |
| `src/modules/v2/dossier/speicher.js` | hors MA | — | zwilling_entscheidung_entscheiden, zwilling_entscheidung_messen, zwilling_entscheidung_messungen_lesen, zwilling_entscheidung_speichern, zwilling_entscheidung_verwerfen, zwilling_entscheidungen_lesen | motif | — |
| `src/modules/v2/pilot/pilot1218.js` | hors MA | — | — | motif | — |
| `src/modules/v2/propagation/audit1218.js` | MA-erreichbar | — | — | — | MaPlan.jsx → repository.js → anbindung.js → signaleTor.js → signale.js → audit1218.js |
| `src/modules/v2/propagation/dossier.js` | MA-erreichbar | — | — | — | MaPlan.jsx → repository.js → anbindung.js → signaleTor.js → signale.js → dossier.js |
| `src/modules/v2/propagation/ereignisse.js` | MA-erreichbar | — | — | — | MaPlan.jsx → repository.js → anbindung.js → signaleTor.js → signale.js → ereignisse.js |
| `src/modules/v2/propagation/l2.js` | MA-erreichbar | — | — | — | MaPlan.jsx → repository.js → anbindung.js → signaleTor.js → signale.js → ereignisse.js → l2.js |
| `src/modules/v2/propagation/r10.js` | MA-erreichbar | — | — | — | MaPlan.jsx → repository.js → anbindung.js → signaleTor.js → signale.js → ereignisse.js → r10.js |
| `src/modules/v2/quellen/QuellStempel.jsx` | MA-erreichbar | — | — | — | MaHeute.jsx → V2TerrainMa.jsx → montage.jsx → QuellStempel.jsx |
| `src/modules/v2/quellen/montage.jsx` | MA-erreichbar | — | — | — | MaHeute.jsx → V2TerrainMa.jsx → montage.jsx |
| `src/modules/v2/quellen/stempel.js` | MA-erreichbar | — | — | — | MaHeute.jsx → V2TerrainMa.jsx → montage.jsx → stempel.js |
| `src/modules/v2/zeit/glossar.js` | hors MA | — | — | — | — |
| `src/modules/zwillingRegler/etape7/ReglerSeite.jsx` | gardé | profilListe, nurLesen | — | motif | — |
| `src/modules/zwillingRegler/leitstand/Leitstand.jsx` | hors MA | — | — | — | — |
| `src/modules/zwillingRegler/premium/MeinZwillingD1.jsx` | hors MA | — | — | — | — |
| `src/styles.js` | MA-erreichbar | — | — | — | MaPlan.jsx → styles.js |
