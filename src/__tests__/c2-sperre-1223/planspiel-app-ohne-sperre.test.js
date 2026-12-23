// ============================================================
//  23.12.2026 — OHNE SPERRE KEIN BLOCKIEREN, lot 4 : le même papier échu, Sperre éteinte puis activée, dans le Planspiel,
//  le départ, les remplaçants, la réserve de crise et l'app Mitarbeiter. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { stand, gelesen, PERSONEN } from "../../modules/planspiel1215/host/plan1222/ville-entscheidungen/__tests__/_woche.js";
import { dienstModell } from "../../modules/planspiel1215/host/plan1222/ville-entscheidungen/dienst.js";
import { weltMitNachweis, basisRechnen, startPruefen } from "../../modules/planspiel1215/host/plan1222/ville-entscheidungen/auftrag.js";
import { befundeAus, BEFUND_DOMAENEN } from "../../modules/planspiel1215/host/plan1222/motor/befunde.js";
import { abfahrtPruefen } from "../../modules/planspielFassung/direkt/bauer/bew.js";
import { dokumenteAus } from "../../modules/planspielFassung/direkt/dokumente.js";
import { maKette } from "../../modules/maHeute/maKette.js";
import { echteQuellen } from "../../modules/v2/ansicht/inverse/kriseReserve1222.js";

const typen = (an) => [{ id: "t", name: "Prüfungsschein SiPo", kategorie: "schein", pflicht: false, voraussetzungFuerFunktionen: an ? ["100"] : [] }];
const echu = (i) => ({ id: `d${i}`, mitarbeiterId: PERSONEN[i].id, typId: "t", createdAt: "2026-01-10T08:00:00Z", ablaufAm: "2026-12-10", pruefung: { status: "geprueft" } });
const quali = (i, ablauf = "2026-12-10") => ({ maId: PERSONEN[i].id, name: "Prüfungsschein 100 SI Sicherungsposten", ablauf });
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(null); });

describe.each([[false], [true]])("titre 100 SI échu, Sperre activée : %s", (an) => {
  const welt = (blocks) => { F._readFromFuerBank({ "plansperre.je_funktion": "ein" });
    return gelesen(stand(blocks, {}, { extra: { qualis: [quali(1)], maDokumente: [echu(1)], dokumentTypen: typen(an) } })); };
  it("Planspiel, poste vide : la personne compte parmi les libres sauf si la Sperre ferme", () => {
    const g = welt([["Nord", 1, "07:00-15:00", [["100 SI", null]]]]), p = dienstModell(g.w, g.verdikte, g).zeilen[0].posten[0];
    expect(p.freiIds).toEqual(an ? [] : [PERSONEN[1].id]);
  });
  it("Planspiel, « Auftrag annehmen » : même règle", () => {
    const g = welt([["Nord", 1, "07:00-15:00", [["100 SI", null]]]]), w = weltMitNachweis(g.w.l.welt);
    const s = startPruefen(g, w, basisRechnen(w), { uhr: "07:00-15:00", posten: { 100: 1 }, tage: 1, fest: null, fahrzeug: false, unterkunft: false, frist: null }, "2026-12-23");
    expect(s.team[0].posten[0].wer).toBe(an ? null : PERSONEN[1].name);
  });
  it("la réserve de crise", () => {
    schalterLeserSetzen(() => ({ "plansperre.je_funktion": "ein", "fix:krise_reserve_echt_1222": "an" }));
    const q = echteQuellen({ qualis: [quali(1)], antraege: [], maDokumente: [echu(1)], dokumentTypen: typen(an), sd: { mitarbeiter: PERSONEN } }, () => true);
    expect(q.richter.qualifikationFuer(q.qualis, PERSONEN[1].name, "100", new Date("2026-12-23T12:00:00"), PERSONEN[1].id)).toBe(an ? "abgelaufen" : "ja");
  });
  it("« Vom Ziel her » : la fonction est sur la fiche, le papier manque → à confirmer, sauf « sperrt auch wenn fehlt »", () => {
    schalterLeserSetzen(() => ({ "plansperre.je_funktion": "ein" })); F._readFromFuerBank({ "plansperre.je_funktion": "ein" });
    const T = typen(true).map((t) => ({ ...t, ...(an ? { fehltSperrtFuerFunktionen: ["100"] } : {}) })), leute = [{ ...PERSONEN[1], funktionen: ["100 SI"] }, { ...PERSONEN[2], funktionen: ["200 HELFER"] }];
    const f = echteQuellen({ qualis: [], antraege: [], maDokumente: [], dokumentTypen: T, sd: { mitarbeiter: leute } }, () => true).richter.qualifikationFuer, am = new Date("2026-12-23T12:00:00");
    expect(f([], leute[0].name, "100", am, leute[0].id)).toBe(an ? "fehlt" : "offen");
    expect(f([], leute[1].name, "100", am, leute[1].id)).toBe("fehlt");   // ni papier ni fonction : reste dehors
  });
  it("les Störungen du Planspiel : rouge et « gesperrt » seulement avec Sperre", () => {
    const innen = Object.fromEntries(BEFUND_DOMAENEN.map((d) => [d, { domaene: d, objekte: [], nichtGelesen: [] }]));
    innen.verwaltung.objekte = [{ id: "d1", art: "dokument", zustand: "abgelaufen", zustandText: "abgelaufen", titel: "Muster", stand: "", werte: { ablaufAm: "2026-12-10", sperrt: an } }];
    const b = befundeAus(innen, { heute: "2026-12-22" }), x = JSON.stringify(b);
    expect(x).toContain("Nachweis abgelaufen: Muster"); expect(x.includes('"schwere":"rot"')).toBe(an);
    expect(x).toContain(an ? "Gesperrt, weil die Sperre" : "Erinnerung, kein Sperrgrund");
  });
  it("l'app Mitarbeiter : « fällt weg » et « dringend » seulement avec Sperre", () => {
    const d = maKette({ schicht: null, fahrt: null, fahrzeug: null, unterkunft: null, material: [], heute: "2026-12-21",
      dokumente: { unterschreiben: 0, aushaenge: 0, ablauf: [{ name: "SiPo", bis: "2026-12-10", schichtTage: ["2026-12-23"], sperrt: an }] } }).glieder.find((g) => g.id === "dokumente");
    expect(d.stand).toBe(an ? "gefahr" : "warn"); expect(d.wert.includes("fällt weg")).toBe(an); expect(d.wert.includes("bleibt geplant")).toBe(!an);
  });
  it("le départ : le rappel va à côté, le refus de la porte arrête", () => {
    const personal = an ? { zustand: "nicht_moeglich", gruende: [{ code: "DOSSIER_GESPERRT", text: "Gesperrt." }] } : { zustand: "zu_bestaetigen", gruende: [{ code: "NACHWEIS_ABGELAUFEN_OFFEN", text: "Nachweis abgelaufen." }] };
    const u = abfahrtPruefen({ fakten: () => ({}), aktionenNachspielen: () => ({ stand: {}, abgelehnt: [] }), kandidatPruefen: () => ({}), entfernungLesen: () => null,
      weltLesen: () => ({ gelesen: true, welt: { personal: { zuteilungen: [{ engagementId: "e", ressourceId: "y" }] }, fahrzeug: {}, betten: {}, material: {} } }),
      gesamtPruefen: () => ({ jeEngagement: [{ engagementId: "e", zustand: personal.zustand, domaene: { personal } }] }) },
    { stand: {}, r: { gerechnetFuer: {}, optionen: [{ aktionen: [] }] }, ereignisse: [], id: "e", montag: "", heute: "", aus: "x" });
    expect(u[an ? "gruende" : "daneben"][0][0]).toBe("Team"); expect(u[an ? "daneben" : "gruende"].some((g) => g[0] === "Team")).toBe(false);
  });
  it("le document du Planspiel : ne tient une Schicht que si la porte la refuse", () => {
    const b = (id, zustand) => ({ id, name: id, zustand }), leer = { m: { achse: { stufen: [] }, objekte: [] } };
    const o = { id: "dokument:a", art: "dokument", name: "SiPo – Alba Test", stufe: "abgelaufen", zustand: "offen", links: ["mitarbeiter:p1"], bedingungen: [b("geprueft", "ok"), b("gueltig", "blockiert"), b("woche", an ? "blockiert" : "ok")] };
    const r = dokumenteAus({ BAU: { kraftstoff: leer, fuhrpark: leer, berichte: leer, verwaltung: { m: { achse: { stufen: [] }, objekte: [o] } } }, sperren: { tor: new Map(), ersatz: new Set() }, heute: "2026-12-21", sonntag: "2026-12-27",
      schichten: [{ datum: "2026-12-23", kasten: 1, ma: "p1", baustelle: "Probeheim" }] });
    expect(r.liste[0].lage).toBe("abgelaufen"); expect(r.liste[0].haelt).toHaveLength(an ? 1 : 0);
  });
});
