// C2-KONZEPT-RESTE P12 · 22.12.2026 — banc de planspiel:fahrt_analyse_1222 (concept V2, R58). Semaine INVENTÉE, rien n'est lu ni écrit.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { berlinTag, dayDate } from "../../../../lib/dates.js";
import { weekEinsaetze } from "../../../../lib/woche.js";
import { DI, MI, voll } from "../plan1222/simkern/__tests__/_woche.js";
import { PIEDS, piedFuer } from "../innenPied1221.js";
import * as PIED from "../pied1221/fahrtAnalyse.js";
import ZUORDNUNG from "../../lesen/innen/zuordnung.gen.json";
import { fahrtRechnen, fahrtTage, tagEintraege } from "../fahrtAnalyse1222.js";
import { FAHRT_ORTE, FAHRT_SCHALTER, fahrtAnalyseAn } from "../fahrtAnalyseOrt1222.js";
import { FahrtAnalyse, FahrtBild, FahrtOrtKarte } from "../FahrtAnalyse1222.jsx";

const HOST = resolve(__dirname, "..");
const text = (x) => renderToStaticMarkup(x).replace(/<style>.*?<\/style>/s, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const regeln = { weekEinsaetze, tagIso: (m, t) => { const x = dayDate(m, t); return x ? berlinTag(x) : ""; }, sperre: () => null };
const basis = voll(), ORT = "Süd";
const team = [...new Set(tagEintraege(basis.weeks, MI, regeln).filter((e) => e.baustelle === ORT).map((e) => e.name))];
const id = (n) => `id-${n}`, schein = { nummer: "N", klassen: ["B"], gueltigBis: "2030-01-01" };
const daten = (mehr = {}) => ({ fehlt: [], regeln, weeks: basis.weeks, mitarbeiter: team.map((n) => ({ id: id(n), name: n, start: "Weg 1, 11111 Musterstadt" })), baustellenAdr: {}, wert: {}, fahrgemeinschaften: [], fahrten: [], fgRegeln: null, unterkuenfte: [], verlauf: [],
  fahrzeuge: team.map((n, i) => ({ id: `F${i}`, kennzeichen: `XX-${i}`, status: "verfuegbar", sitze: 5 - i })), zuordnungen: team.map((n, i) => ({ id: `z${i}`, fahrzeugId: `F${i}`, mitarbeiterId: id(n), von: "2026-01-01", bis: null })),
  fuehrerscheine: Object.fromEntries(team.map((n) => [id(n), schein])), dist: () => null, ...mehr });
const alsWert = (r, zeit) => ({ vorschlaege: r.neu.map((a) => ({ datum: MI, baustelle: ORT, status: "Vorschlag", fahrer: { maId: a.fahrer.id, name: a.fahrer.name }, mitfahrer: a.mitfahrer.map((m) => ({ maId: m.id, name: m.name })), fahrzeugId: a.fahrzeugId })), staende: { [`${MI}|süd`]: zeit } });
const rechne = (d, o = {}) => fahrtRechnen(d, MI, ORT, { regeln, ...o });
const gerechnet = { zeit: "2026-12-22T09:00:00Z", grund: "oeffnen" };

describe("clé, lieux et droit", () => {
  it("AUS : aucun pied ; AN : les lieux de Fahrgemeinschaft ; sans droit rien n'est lu ; la fiche dit le retour", () => {
    expect(fahrtAnalyseAn(() => "an")).toBe(false); expect(PIEDS).toContain(PIED);
    for (const o of FAHRT_ORTE) { expect(ZUORDNUNG.elemente[o], o).toBeTruthy(); expect(piedFuer(o, { an: () => false })).toBeNull(); expect(piedFuer(o, { an: (k) => k === FAHRT_SCHALTER }).pied).toBe(PIED); }
    expect(renderToStaticMarkup(<FahrtAnalyse rechte={["plan"]} lesen={() => { throw new Error("lu"); }} />)).toBe("");
    expect(readFileSync(resolve(HOST, "../../../../docs/schalter/planspiel-fahrt-analyse-1222.md"), "utf8")).toMatch(/\*\*Rückweg\*\*[^\n]*identique/);
  });
});

describe("R58", () => {
  it("la semaine du banc : deux personnes, demain en premier", () => {
    expect(team).toHaveLength(2); const t = fahrtTage(daten(), DI); expect(t.start).toBe(MI); expect(t.tage.find((x) => x.tag === MI).orte).toContain(ORT);
  });
  it("jamais calculé, puis enregistré et inchangé", () => {
    const r = rechne(daten()); expect(r.stand).toBe("nie"); expect(r.neu).toHaveLength(1); expect(r.neu[0].mitfahrer).toHaveLength(1);
    const s = rechne(daten({ wert: alsWert(r, "2026-12-21T13:03:00Z") })); expect([s.stand, s.anders]).toEqual(["gleich", []]); expect(s.letzte.zeit).toBe("2026-12-21T13:03:00Z");
  });
  it("conducteur changé, même jour et même Baustelle : recalcul, et l'écart est nommé", () => {
    const wert = alsWert(rechne(daten()), "2026-12-21T13:03:00Z"), alt = wert.vorschlaege[0].fahrer.maId, scheine = { ...daten().fuehrerscheine }; delete scheine[alt];
    const r = rechne(daten({ wert, fuehrerscheine: scheine }));
    expect(r.stand).toBe("anders"); expect(r.anders).toEqual(["Fahrer", "Mitfahrer"]); expect(r.neu[0].fahrer.id).not.toBe(alt);
    expect(rechne(daten({ wert }), { ohneFahrer: [alt] }).neu[0].fahrer.id).toBe(r.neu[0].fahrer.id);
  });
  it("la dernière analyse dit qui l'a lancée ; pas trouvé et pas lu ne sont pas la même chose", () => {
    const wert = alsWert(rechne(daten()), "2026-12-21T13:03:00Z"), e = (ts, akteur, baustelle = ORT) => ({ aktion: "vorschlaege_berechnet", ts, akteur, details: { datum: MI, baustelle, anzahl: 1 } });
    expect(rechne(daten({ wert, verlauf: [e("2026-12-20T08:00:00Z", "A"), e("2026-12-21T13:03:00Z", "Einsatzleitung"), e("2026-12-21T20:00:00Z", "B", "Nord")] })).letzte).toEqual({ gab: true, zeit: "2026-12-21T13:03:00Z", ausloeser: "Einsatzleitung" });
    expect(rechne(daten({ wert })).letzte.ausloeser).toBe("nicht gespeichert"); expect(rechne(daten({ wert, verlauf: null })).letzte.ausloeser).toBe("nicht gelesen");
  });
  it("une proposition n'est jamais une confirmation ; seule la liste des trajets confirmés compte", () => {
    const wert = alsWert(rechne(daten()), "2026-12-21T13:03:00Z"); expect(rechne(daten({ wert })).bestaetigt).toBe(0);
    const v = wert.vorschlaege[0], r = rechne(daten({ wert, fahrgemeinschaften: [{ ...v, id: "f1", status: "Bestätigt" }, { ...v, id: "f2", status: "Abgelehnt" }] })); expect(r.bestaetigt).toBe(1); expect([r.schonUnterwegs, r.versorgt]).toEqual([2, true]);
    expect(text(<FahrtOrtKarte d={daten({ wert, fahrgemeinschaften: [{ ...v, id: "f1", status: "Bestätigt" }] })} tag={MI} ort={ORT} gerechnet={gerechnet} />)).toContain("Alle haben schon eine Fahrt");
    const ruhig = text(<FahrtOrtKarte d={daten({ fahrten: [{ datum: MI, baustelle: ORT, fahrerId: id(team[0]), mitfahrer: [{ maId: id(team[1]), name: team[1] }] }] })} tag={MI} ort={ORT} gerechnet={gerechnet} />); expect(ruhig).toContain("Alle haben an diesem Tag schon eine Fahrt. Hier ist kein Vorschlag offen."); expect(ruhig).not.toContain("nur ein Vorschlag");
    expect(text(<FahrtOrtKarte d={daten({ wert, fuehrerscheine: {} })} tag={MI} ort={ORT} gerechnet={gerechnet} />)).toContain("Zurzeit ergibt sich keine gemeinsame Fahrt");
  });
  it("les données lues ne sont jamais changées", () => {
    const d = daten({ wert: alsWert(rechne(daten()), "2026-12-21T13:03:00Z") }), { regeln: r0, dist: x0, ...rest } = d, vor = JSON.stringify(rest); void r0; void x0;
    rechne(d, { ohneFahrer: [id(team[0])] }); fahrtTage(d, DI); const { regeln: r1, dist: x1, ...nach } = d; void r1; void x1; expect(JSON.stringify(nach)).toBe(vor);
  });
});

describe("l'écran", () => {
  it("montre l'enregistré, le nouveau calcul, l'essai, et ne parle jamais de confirmation", () => {
    const d = daten({ wert: alsWert(rechne(daten()), "2026-12-21T13:03:00Z") }), fahrer = d.wert.vorschlaege[0].fahrer;
    const t = text(<FahrtBild d={d} heute={DI} gerechnet={gerechnet} />);
    expect(t).toContain("Letzte Analyse: 21.12.2026 14:03 Uhr. Ausgelöst von: nicht gespeichert."); expect(t).toContain("22.12.2026 10:00 Uhr, beim Öffnen"); expect(t).toContain("Der gespeicherte Vorschlag passt noch"); expect(t).toContain("Nichts davon ist bestätigt");
    expect(text(<FahrtOrtKarte d={d} tag={MI} ort={ORT} gerechnet={gerechnet} start={[fahrer.maId]} />)).toContain(`ohne ${fahrer.name} am Steuer`);
  });
  it("pas de liste déroulante, pas de px sauf 1px, aucune écriture, aucune adresse envoyée", () => {
    const s = ["FahrtAnalyse1222.jsx", "fahrtAnalyse1222.js", "fahrtAnalyseLesen1222.js"].map((f) => readFileSync(resolve(HOST, f), "utf8")).join("\n");
    expect(s).not.toMatch(/<select/); expect((s.match(/\d*\.?\d+px/g) || []).filter((x) => x !== "1px")).toEqual([]);
    expect(s).not.toMatch(/supabase|sSet|\.speichern\(|fetch\(|geocode/);
  });
});
