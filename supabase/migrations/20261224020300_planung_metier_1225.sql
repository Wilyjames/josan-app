-- =============================================================================
-- 20261224020300_planung_metier_1225 · COORD (25.12.2026) · après 019800 et 019900, même clé planung:nur_einsatzleitung_1225
-- CONSTAT (S1) : remettre du matériel déjà prévu, une location, la fiche d'une maison et les réglages d'un module n'attribuent rien à personne ; 019800 les réservait pourtant à l'Einsatzleitung.
-- ICI : ils passent dans « à côté » : toujours une proposition (limite 3, inchangée), et le Ja revient au métier. Attribuer (personne, véhicule, lit, trajet, matériel au plan) reste à l'Einsatzleitung.
-- INVERSE : supabase/rollback/20261224020300_planung_metier_1225_inverse.sql · BANC : src/__tests__/planung-nur-einsatzleitung-1225/pglite.test.js
-- =============================================================================
create or replace function public.zwilling_planung_ablauf(p_ablauf text)
returns boolean language sql immutable security definer set search_path = '' as $f$
  select coalesce(p_ablauf = any (array[
    'D1.app.abwesenheitAbgleich', 'D1.app.aenderungUebertragen', 'D1.app.assistentPlan', 'D1.app.baustelleLoeschen', 'D1.app.einsatzplanungEntfernen', 'D1.app.ersatzKette', 'D1.app.excelImport',
    'D1.app.kastenAusstatten', 'D1.app.kastenDuplizieren', 'D1.app.kontingentFreigabe', 'D1.app.laufendeWoche', 'D1.app.materialPlanen', 'D1.app.materialWoche', 'D1.app.mitAutoPlanen', 'D1.app.optimierung',
    'D1.app.planKonflikt', 'D1.app.planMitAssistent', 'D1.app.planVersand', 'D1.app.schichtLoeschen', 'D1.app.schichtStornieren', 'D1.app.schichttausch', 'D1.app.tagDuplizieren', 'D1.app.unterkunftBedarf',
    'D1.app.wocheAnlegen', 'D1.app.wocheKopieren', 'D1.app.wochenplanAufbauen', 'D1.befehle.fahrgemeinschaft', 'D1.befehle.schichtAendern',
    'D1.bestaetigung.ablehnungKorrigieren', 'D1.bestaetigung.abwesenheitKonflikt', 'D1.bestaetigung.einsatzleitungNimmtAuf', 'D1.bestaetigung.planUmbau', 'D1.bestaetigung.wocheBestaetigen',
    'D1.bestaetigung.wochenprojektionSetzen', 'D1.bestaetigung.wocheZuruecknehmen', 'D1.durchfuehrung.fahrerAusfallKaskade', 'D1.einsatzsteuerung.planPerWhatsapp',
    'D1.einsatzsteuerung.planungsregelnEinstellen', 'D1.einsatzsteuerung.schichtDetailPflegen', 'D1.einsatzsteuerung.steuerfall', 'D1.einsatzsteuerung.wochePlanenUndSenden', 'D1.stammdaten.wochenkontingentSetzen',
    'D2.projektierung.besetzung', 'D2.projektierung.pflege', 'D2.projektierung.planErneuern', 'D2.projektierung.schichtAusPlan', 'D2.projektierung.wochenplan', 'D4.anforderungen.anforderungStellen',
    'D4.antraege.entfallenKaskade', 'D4.antraege.tauschEntscheiden', 'D4.notifications.schichtAvisEntscheiden', 'D4.stammdaten.planungNachVertrag', 'D5.autopilotPlanung.tauschImPlanEintragen',
    'D5.fahrgemeinschaft.neuZusammensetzen', 'D5.fuhrpark.fahrzeugVorschlagUebernehmen', 'D5.ketten.erneuerungMaterial', 'D5.ketten.ersatzAbgelehnt', 'D5.ketten.ersatzSchichten', 'D5.ketten.ersatzVorbereiten',
    'D5.plan.abgelehntOhneErsatz', 'D5.q2.abwesenheitErsatz', 'D5.verhalten.abwesenheitErsatz', 'D5.zustand.ausfallSchichtOffen', 'D5.zwillingRegler.planGesendetNachziehen',
    'D5.zwillingRegler.szenarioImPlanUebernehmen', 'fahrgemeinschaft.ablauf.austritt', 'fahrgemeinschaft.ablauf.autopilot', 'fahrgemeinschaft.ablauf.fahrerAusfall',
    'fahrgemeinschaft.ablauf.fahrten', 'fahrgemeinschaft.ablauf.pflege', 'fahrgemeinschaft.ablauf.probleme', 'fahrgemeinschaft.ablauf.storno', 'fahrgemeinschaft.ablauf.vorschlag',
    'fuhrpark.ablauf.anfrage', 'fuhrpark.ablauf.austritt', 'fuhrpark.ablauf.flotte', 'unterkunft.ablauf.austritt', 'unterkunft.ablauf.belegung', 'unterkunft.ablauf.entscheidung', 'unterkunft.ablauf.wochenplanBedarf',
    'unterkunft.ablauf.zuordnung']), false);
$f$;
create or replace function public.zwilling_nebenan_ablauf(p_ablauf text)
returns boolean language sql immutable security definer set search_path = '' as $f$
  select coalesce(p_ablauf = any (array[
    'D1.abwesenheit.entscheiden', 'D1.abwesenheit.krankAusDurchfuehrung', 'D1.abwesenheit.urlaubAenderungEntscheiden', 'D1.app.antragEntscheidung', 'D1.app.arbzgAusnahme', 'D1.app.istZeitEntscheiden',
    'D1.app.josanHandeln', 'D1.app.wocheAbrechnen', 'D1.app.zwilling', 'D1.durchfuehrung.feststellen', 'D2.projektierung.tafelAufgaben', 'D4.antraege.vorschussStellen', 'D4.rueckgaengig.schichtAvis',
    'D4.verwaltung.uebertragVerfall', 'D4.verwaltung.urlaubAntragWirkung', 'D4.zeitbefund.abwesenheitZeitraum', 'D4.zeitbefund.durchfuehrungBefund', 'D4.zeitbefund.istErfassung', 'D4.zeitbefund.korrektur',
    'D4.zeitbefund.nachtrag', 'D4.zeitbefund.namenUmhaengen', 'D4.zeitbefund.praesenzQualifizieren', 'D4.zeitMeldung.folge', 'D5.antraege.tauschPruefen', 'D5.durchfuehrung.gesammeltFeststellen',
    'D5.ketten.baustellenende', 'D5.ketten.erneuerungFuehrerschein', 'D5.ketten.erneuerungNachweis', 'D5.ketten.erneuerungTuev', 'D5.ketten.neuerAuftrag', 'D5.leitstand.ausnahmeOption',
    'D5.leitstand.engpassRegelschleife', 'D5.regler.szenarioUebernehmen', 'D5.zustand.baustellenende', 'D5.zustand.neuerAuftrag', 'D5.zwillingRegler.ausfallVertretungRegeln',
    'D5.zwillingRegler.fgSzenarioUebernehmen',
    'D1.befehle.materialAusgabe', 'material.ablauf.ausgabe', 'material.ablauf.austritt', 'material.ablauf.miete', 'unterkunft.ablauf.haus', 'unterkunft.ablauf.einstellungen', 'fuhrpark.ablauf.einstellungen', 'fahrgemeinschaft.ablauf.einstellungen']), false);
$f$;
