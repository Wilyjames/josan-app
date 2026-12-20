// V2 · T-C vague 2 · Rejeu du retrait de chaque véhicule, logement, titulaire (8.3, 8.4) sur les moteurs R-C ;
// classement « points de rupture » en données ; un repli qui dépend de la même ressource n'est pas un repli ;
// heure d'été / d'hiver. Données INVENTÉES de la forme des lecteurs (aucun nom réel).
import { describe, it, expect } from "vitest";
import { bruchstellen, wegMitGemeinsamen, fristMinute } from "../index.js";
import { schichtSegment, berlinMinuten, berlinTeile } from "../../kern/index.js";

const MISSION = schichtSegment("2026-12-14", "22:00", "06:00");
const OFFEN = [{ von: 0, bis: 9e12 }];
const fz = (id, e = {}) => ({ typ: "fahrzeug", id, verfuegbar: OFFEN, eigenschaften: { kennzeichen: id, status: "verfuegbar", sitze: 2, ...e } });
const bedarf = (e, extra = {}) => ({ engagementId: e, baustelle: e, segment: MISSION, personen: 2, fahrer: [{ personId: `R-${e}`, fuehrerschein: "gueltig" }], ...extra });
const Q = { fuehrerscheine: "gelesen" };

describe("véhicules — crise du ch. 09 sur le moteur R-C", () => {
  const fahrzeug = { quellen: Q, bedarfe: [bedarf("A", { geschuetzt: true }), bedarf("B", { geschuetzt: true }), bedarf("C")],
    fahrzeuge: [fz("V-A", { zulaessigFuer: ["A"] }), fz("V-B", { status: "werkstatt" }), fz("V-R", { zulaessigFuer: ["B", "C"] }), fz("V-L", { zulaessigFuer: ["C"], extern: true })] };
  const r = bruchstellen({ fahrzeug });
  const z = (id) => r.zeilen.find((x) => x.ref === id);
  it("chaque véhicule est rejoué ; V-B en panne ne touche rien", () => {
    expect(r.zeilen.map((x) => x.ref)).toEqual(["V-A", "V-B", "V-R", "V-L"]);
    expect(z("V-B").anzahlBetroffen).toBe(0);
  });
  it("V-R retiré : B sans repli (V-L admis seulement sur C) ; V-L retiré : C sans repli, V-R reste à B", () => {
    expect(z("V-R").betroffen).toMatchObject([{ engagementId: "B", nachher: "nicht_moeglich", ersatz: null, unabhaengig: false }]);
    expect(z("V-L").betroffen).toMatchObject([{ engagementId: "C", nachher: "nicht_moeglich" }]);
    expect(z("V-L").umgestellt).toEqual([]);
  });
  it("classement des points de rupture en données (8.3) : 3 ruptures uniques, heures-personnes de l'équipe", () => {
    expect(r.rangliste.map((x) => [x.rang, x.typ, x.ref, x.ohneErsatz])).toEqual([[1, "fahrzeug", "V-A", 1], [2, "fahrzeug", "V-L", 1], [3, "fahrzeug", "V-R", 1]]);
    expect(r.rangliste[0]).toMatchObject({ einheit: "Personenstunden", stundenOhneErsatz: "16 Std.", einzelpunkt: true, mehrere: false });
    expect(r.quellen).toMatchObject({ fahrzeuge: "gelesen", unterkuenfte: "nicht gelesen", vertretung: "nicht gelesen" });
    expect(r.vollstaendig).toBe(false);
  });
});

describe("un repli qui dépend de la même ressource n'est pas un repli", () => {
  const base = [fz("V-1", { haengtAn: ["Fahrer-1"] }), fz("V-2", { haengtAn: ["Fahrer-1"] })];
  it("V-1 et V-2 n'ont qu'un conducteur commun : retirer V-1 ne laisse AUCUN repli ; V-2 est listé, jamais compté", () => {
    const r = bruchstellen({ fahrzeug: { quellen: Q, bedarfe: [bedarf("A")], fahrzeuge: base } });
    const v1 = r.zeilen.find((x) => x.ref === "V-1");
    expect(v1.gemeinsam).toEqual(["V-2"]);
    expect(v1.betroffen[0]).toMatchObject({ ersatz: null, unabhaengig: false, nurAbhaengigerErsatz: ["V-2"], gemeinsam: ["Fahrer-1"] });
    expect(r.rangliste[0]).toMatchObject({ ref: "V-1", einzelpunkt: true });
  });
  it("avec un troisième véhicule indépendant, le repli est V-3", () => {
    const r = bruchstellen({ fahrzeug: { quellen: Q, bedarfe: [bedarf("A")], fahrzeuge: [...base, fz("V-3")] } });
    expect(r.zeilen.find((x) => x.ref === "V-1").betroffen[0]).toMatchObject({ ersatz: "V-3", unabhaengig: true });
  });
  it("la ressource commune elle-même : tout ce qui en dépend tombe (cascade)", () => {
    const { weg } = wegMitGemeinsamen([...base, { typ: "person", id: "Fahrer-1", eigenschaften: {} }], "Fahrer-1");
    expect([...weg.keys()].sort()).toEqual(["Fahrer-1", "V-1", "V-2"]);
  });
});

describe("logements — retrait de chaque maison (moteur bettenPruefen de R-C)", () => {
  const haus = (id, plaetze, belegungen = [], e = {}) => ({ id, name: id, status: "Aktiv", baustelle: "C", plaetze, belegungen, ...e });
  const bedarfe = [{ engagementId: "C", baustelle: "C", ort: "Musterstadt", anreise: "2026-12-15", abreise: "2026-12-16", personen: [{ personId: "P1" }, { personId: "P2" }] }];
  const H1 = haus("H1", 2, [{ id: "b1", maId: "P1", von: "2026-12-15", bis: "2026-12-15", bett: "B1" }]);
  it("retirer H1 : la nuitée prouvée tombe, H2 n'offre qu'une capacité → 1 Personennacht sans lit, nicht_moeglich", () => {
    const r = bruchstellen({ betten: { bedarfe, unterkuenfte: [H1, haus("H2", 1)], quellen: {} } });
    const h1 = r.zeilen.find((x) => x.ref === "H1");
    expect(h1.betroffen[0]).toMatchObject({ verlorenNaechte: 1, ohneBettNaechte: 1, nachher: "nicht_moeglich", unabhaengig: false });
    expect(h1.einheit).toBe("Personennächte");
    expect(h1.betroffen[0].moment.entscheidungBis).toBe(berlinMinuten("2026-12-15", "18:00"));
    expect(r.zeilen.find((x) => x.ref === "H2").anzahlBetroffen).toBe(0);
  });
  it("assez de capacité ailleurs : repli = capacité, verdict « zu_bestaetigen » (jamais une preuve)", () => {
    const r = bruchstellen({ betten: { bedarfe, unterkuenfte: [H1, haus("H2", 3)], quellen: {} } });
    expect(r.zeilen.find((x) => x.ref === "H1").betroffen[0]).toMatchObject({ ohneBettNaechte: 0, ersatz: "kapazitaet", nachher: "zu_bestaetigen", unabhaengig: true });
  });
  it("même bailleur (dépendance commune) : la capacité de H2 n'est pas un repli", () => {
    const r = bruchstellen({ betten: { bedarfe, unterkuenfte: [{ ...H1, eigenschaften: { haengtAn: ["Vermieter-X"] } }, haus("H2", 3, [], { eigenschaften: { haengtAn: ["Vermieter-X"] } })], quellen: {} } });
    const b = r.zeilen.find((x) => x.ref === "H1").betroffen[0];
    expect(b).toMatchObject({ ohneBettNaechte: 2, unabhaengig: false, nurAbhaengigerErsatz: ["2 Personennächte"] });
  });
});

describe("titulaires de bureau — règle de suppléance injectée (stub du banc, la vraie atteint la paie)", () => {
  function traeger(fid, tag, w) {
    if (!(w.funktionen || []).some((f) => f.id === fid)) return null;
    const abw = (p) => (w.fenster || []).some((f) => f.profil_id === p && f.von <= tag && tag <= f.bis);
    const z = (w.zuordnungen || []).filter((x) => x.funktion_id === fid);
    const h = z.filter((x) => x.art === "haupt" && !abw(x.profil_id));
    if (h.length) return { art: "haupt", traeger: h[0].profil_id, werktag: true };
    const v = z.filter((x) => x.art === "vertretung" && !abw(x.profil_id)).sort((a, b) => a.rang - b.rang);
    if (v.length) return { art: "vertretung", traeger: v[0].profil_id, rang: v[0].rang, werktag: true };
    return { art: "ungedeckt", werktag: true };
  }
  const welt = { funktionen: [{ id: "einsatzleitung" }, { id: "fuhrpark" }], zuordnungen: [
    { profil_id: "EL-1", funktion_id: "einsatzleitung", art: "haupt", gueltig_ab: "2026-01-01" },
    { profil_id: "V-1", funktion_id: "einsatzleitung", art: "vertretung", rang: 1, gueltig_ab: "2026-01-01" },
    { profil_id: "FP-1", funktion_id: "fuhrpark", art: "haupt", gueltig_ab: "2026-01-01" }] };
  const aufgaben = [
    { id: "t1", titel: "Plan bestätigen", funktion_id: "einsatzleitung", frist: "2026-12-16T10:00", dauerMin: 30 },
    { id: "t5", titel: "Fahrzeug bestätigen", funktion_id: "fuhrpark", frist: "2026-12-15T08:00", dauerMin: 15 }];
  const buero = { aufgaben, welt, traeger, von: "2026-12-14", bis: "2026-12-18", kapazitaet: { "V-1": 120 } };
  const jetzt = berlinMinuten("2026-12-14", "16:00");
  it("chaque titulaire rejoué : EL-1 a un relais (V-1) ; FP-1 n'en a pas → t5, dernière décision 15.12 08:00", () => {
    const r = bruchstellen({ buero, jetzt });
    expect(r.zeilen.map((x) => x.ref)).toEqual(["EL-1", "FP-1"]);
    expect(r.zeilen[0].betroffen).toMatchObject([{ engagementId: "t1", ersatz: "V-1", unabhaengig: true, nachher: "bereit" }]);
    expect(r.zeilen[1].betroffen).toMatchObject([{ engagementId: "t5", ersatz: null, nachher: "nicht_moeglich" }]);
    expect(r.zeilen[1].ersteEntscheidung).toEqual({ engagementId: "t5", bis: berlinMinuten("2026-12-15", "08:00") });
    expect(r.zeilen[1].betroffen[0].moment.margeMin).toBe(16 * 60);
    expect(r.rangliste.map((x) => x.ref)).toEqual(["FP-1", "EL-1"]);
    expect(r.quellen.vertretung).toBe("gelesen");
  });
  it("le relais dépend du titulaire (validation par EL-1) : ce n'est pas un repli", () => {
    const r = bruchstellen({ buero: { ...buero, abhaengig: { "V-1": ["EL-1"] } }, jetzt });
    expect(r.zeilen[0].mitAbwesend).toEqual(["V-1"]);
    expect(r.zeilen[0].betroffen[0]).toMatchObject({ ersatz: null, unabhaengig: false });
  });
  it("sans règle injectée : aucune ligne inventée, « nicht gelesen »", () => {
    const r = bruchstellen({ buero: { ...buero, traeger: null } });
    expect(r.zeilen).toEqual([]);
    expect(r.quellen.vertretung).toBe("nicht gelesen");
  });
});

describe("Fristen et heure d'été / d'hiver (8.4, R05)", () => {
  it("une Frist sans heure = minuit Berlin ; avec heure = cette heure, été comme hiver", () => {
    expect(berlinTeile(fristMinute("2026-03-29T03:30")).uhr).toBe("03:30");
    expect(fristMinute("2026-03-29T03:30") - fristMinute("2026-03-29")).toBe(150);   // 02:00-02:59 n'existe pas
    expect(fristMinute("2026-10-25T03:00") - fristMinute("2026-10-25")).toBe(240);   // 02:00-02:59 deux fois
    expect(fristMinute("n'importe quoi")).toBeNull();
  });
  it("nuit du passage à l'heure d'été : le dernier instant utile tient compte des 7 Std. réelles", () => {
    const s = schichtSegment("2026-03-28", "22:00", "06:00");
    const r = bruchstellen({ fahrzeug: { quellen: Q, bedarfe: [{ ...bedarf("A"), segment: s }], fahrzeuge: [fz("V-1")] },
      vorlauf: { A: [{ name: "Fahrt", art: "fahrt", dauerMin: 60 }] }, fristen: [{ engagementId: "A", name: "Mietangebot", bis: berlinMinuten("2026-03-28", "18:00") }], jetzt: berlinMinuten("2026-03-28", "17:00") });
    const b = r.zeilen[0].betroffen[0];
    expect(b.minuten).toBe(2 * 420);
    expect(b.moment).toMatchObject({ entscheidungBis: berlinMinuten("2026-03-28", "18:00"), margeMin: 60, vorlauf: "gemessen" });
    expect(r.zeilen[0].stundenOhneErsatz).toBe("14 Std.");
  });
  it("nuit du retour à l'heure d'hiver : 9 Std. réelles ; sans durée de trajet, « nicht gemessen »", () => {
    const s = schichtSegment("2026-10-24", "22:00", "06:00");
    const r = bruchstellen({ fahrzeug: { quellen: Q, bedarfe: [{ ...bedarf("A"), segment: s }], fahrzeuge: [fz("V-1")] } });
    expect(r.zeilen[0].betroffen[0].minuten).toBe(2 * 540);
    expect(r.zeilen[0].betroffen[0].moment).toMatchObject({ entscheidungBis: s.von, vorlauf: "nicht gemessen", margeMin: null });
  });
});
