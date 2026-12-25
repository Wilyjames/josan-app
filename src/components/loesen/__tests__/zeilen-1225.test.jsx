// 25.12.2026 · DER ZWILLING LÖST in der Bande und in Wilys Fenster : ohne Schalter die Seite von gestern, mit Schalter EIN kleiner Knopf an seiner Stelle. ERFUNDENE Namen.
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const WER = vi.hoisted(() => ({ drole: "chefin" }));
vi.mock("../../../lib/zwilling/loesen/ausfuehren.js", async (o) => ({ ...(await o()), werJetzt: () => ({ drole: WER.drole, name: "Testleitung", id: "k1", schreibRechte: null, jetzt: new Date("2026-12-24T22:12:00Z") }) }));
import JosanBand from "../../../modules/smart/components/JosanBand.jsx";
import { satzAus } from "../../../modules/smart/lageListe.js";
import { entscheidungAus } from "../../../modules/zwillingNeu/entscheidung/modell.js";
import { dingVon } from "../dingVon.js";
import { loestSetzen } from "../schalter.js";
import * as USE from "../useLoest.js";

const eintrag = (rest) => ({ id: "rechnung_ueberfaellig:ue-1", regel: "rechnung_ueberfaellig", art: "fakt", was: "Eine Rechnung ist nicht bezahlt", wo: "Musterstadt Gbf", ids: ["rechnung_ueberfaellig:ue-1"], anzahl: 1, ziel: { view: "rechnungen" }, geste: "Öffnen", schwere: "rot", ...rest });
const band = (e, p = {}) => renderToStaticMarkup(<JosanBand kompakt onGehZu={() => {}} onLage={() => {}} beifahrer={{ gelesen: true, grund: null, saetze: [satzAus(e)], weitere: 0, anderswo: 0 }} {...p} />);
const text = (h) => h.replace(/<[^>]+>/g, "|");
beforeAll(async () => { await import("../lage.js"); });
afterEach(() => { loestSetzen(null); WER.drole = "chefin"; });

describe("die Bande « Wily denkt mit »", () => {
  it("Schalter aus : kein Knopf, nichts geladen", () => { loestSetzen(false); const h = band(eintrag()); expect(h).not.toContain("loes"); expect(h.match(/<button/g)).toHaveLength(1); });
  it("Schalter an : ein kleiner Knopf neben der Zeile ; offen bleibt die Zeile selbst", async () => {
    loestSetzen(true); await USE.ladenJetzt(); const h = band(eintrag()); expect(h).toContain('data-anker="josan-band-loest"'); expect(h.match(/<button/g)).toHaveLength(2); expect(h).toContain("josan-band-zeile"); expect(h.match(/loes-z/g)).toHaveLength(1);
  });
  it("wer es nicht selbst lösen darf, und eine Sache ohne Lösung : die Bande von heute, Zeichen für Zeichen", async () => {
    await USE.ladenJetzt(); WER.drole = "fuhrpark"; for (const e of [eintrag({ id: "rechnung_fehlt:a|0", regel: "rechnung_fehlt", ids: ["rechnung_fehlt:14.12-20.12.26|0"] }), eintrag({ id: "lv_alarm:x", regel: "lv_alarm", ids: ["lv_alarm:x"] })]) { loestSetzen(false); const aus = band(e); loestSetzen(true); expect(band(e)).toBe(aus); }
  });
  it("aufgeklappt : an der Stelle von « Öffnen » steht der kleine Knopf, « Warum? » bleibt", async () => {
    await USE.ladenJetzt(); loestSetzen(true); const t = text(band(eintrag(), { kompakt: false })); expect(t).toContain("Warum?"); expect(t).not.toContain("|Öffnen|");
  });
});
describe("die Bande der Mitarbeiter-App", () => { it("hat keine Lage und bleibt auch mit Schalter, wie sie ist", async () => { await USE.ladenJetzt(); loestSetzen(true); expect(band(eintrag(), { onLage: null })).not.toContain("loes"); }); });
describe("« Entscheidungen » in Smart", () => {
  it("eine Entscheidung ohne Weg nennt dieselben Sachen wie die gemeinsame Liste", () => {
    const e = entscheidungAus({ id: "zusage-fehlt", sorte: "Zusage fehlt", sorteId: "zusage", titel: "1 Schicht ohne Zusage", zustaendig: "einsatzleiter", objekte: ["schicht:3-4"], optionen: [], folgen: [], gesten: [], person: "Gesa Platzhalter" }, { jetzt: 0 });
    const mem = { montagHeute: "2026-12-21", montag: (w) => w.monday, weeks: [{ monday: "2026-12-21", blocks: [{}, {}, {}, { titles: ["", "", "", "", "Testdorf BÜ"] }] }], total: () => null };
    expect(dingVon(e.zeile, mem)).toMatchObject({ ursache: "zusage", dinge: [{ id: "schicht:2026-12-21:3-4", name: "Testdorf BÜ" }] });
  });
});
