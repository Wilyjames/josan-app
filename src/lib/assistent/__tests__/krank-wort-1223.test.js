// S1 · 23.12.2026 — « krank » liest bei Josan nur, wer den Grund schon in der App lesen darf ; alle anderen lesen « abwesend ».
// Und wer krank gemeldet ist, steht nie unter « frei ». Erfundene Welt.
import { describe, it, expect } from "vitest";
import { frageStellen, grundLesbar, tagesAntwort } from "../faktenraum.js";
import { formulieren } from "../formulierung.js";
import { ansichtenVon, DROLE_LABEL } from "../../roles.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../rechteSpeicher.js";

const TAG = "2026-12-23", leer = () => Array.from({ length: 7 }, () => ({}));
const days = leer(); days[2] = { uhrzeit: "06:00-14:00", kunde: "Kunde A" };
const per = leer(); per[2] = { funktion: "300 SAS", gemeldet: "Ada Beispiel" };
const weeks = [{ tag: "21.12-27.12.26", monday: "2026-12-21T00:00:00.000Z", blocks: [{ titles: ["", "", "Musterstadt", "", "", "", ""], mat: [], days, pers: [{ perDay: per }] }] }];
const MA = ["Ada Beispiel", "Bo Muster", "Cem Vorlage", "Dana Probe", "Eli Exempel"].map((name, i) => ({ id: "m" + i, name }));
const antraege = (krank) => [
  { id: "1", typ: krank, name: "Bo Muster", von: TAG, bis: TAG, status: "genehmigt" },
  { id: "2", typ: krank, name: "Cem Vorlage", von: TAG, bis: TAG, status: "eingereicht" },
  { id: "3", typ: "urlaub", name: "Dana Probe", von: TAG, bis: TAG, status: "genehmigt" }];
const welt = (krank) => ({ jetzt: new Date(`${TAG}T09:00:00Z`), data: { weeks, stammdaten: { mitarbeiter: MA } }, antraege: antraege(krank) });
const DARF = ["master", "chefin", "verwaltung", "lohn"];
const PLAN = Object.keys(DROLE_LABEL).filter((d) => ansichtenVon(d).includes("plan"));
const lies = (drole, frage, krank) => { const e = frageStellen(frage, { drole }, welt(krank)); return { a: e.antwort || e.teilantwort, f: formulieren(e, "de") }; };
const alles = (f) => JSON.stringify(f.saetze);

describe("Wer arbeitet heute, wer kann übernehmen", () => {
  it.each(PLAN)("%s : der Grund nur mit dem Recht, auch wenn der Server ihn einmal mitschickt", (d) => {
    for (const frage of ["Wer arbeitet heute?", "Wer am 23.12.2026?"]) {
      const { a, f } = lies(d, frage, "krank");
      expect(a.abwesend.map((x) => x.name)).toEqual(["Bo Muster", "Cem Vorlage", "Dana Probe"]);
      if (DARF.includes(d)) { expect(alles(f)).toContain('"pastille":"Krank"'); expect(alles(f)).toContain('"pastille":"Urlaub"'); }
      else { expect(alles(f)).not.toMatch(/krank|urlaub/i); expect(JSON.stringify(a.abwesend)).not.toMatch(/krank|urlaub/i); expect(alles(f)).toContain('"pastille":"Abwesend"'); }
    }
  });
  it.each(PLAN)("%s : krank gemeldet ist nie « frei », auch wenn nur « abwesend » ankommt ; für alle dieselbe Zahl", (d) => {
    for (const k of ["krank", "abwesend"]) expect(lies(d, "Wer arbeitet heute?", k).a.frei).toEqual(["Eli Exempel"]);
  });
  it("ein nur beantragter Urlaub nimmt niemanden aus « frei » (wie bisher)", () => {
    const w = welt("krank"); w.antraege = [{ id: "9", typ: "urlaub", name: "Eli Exempel", von: TAG, bis: TAG, status: "eingereicht" }];
    expect(tagesAntwort({ datum: TAG }, w, "chefin").frei).toContain("Eli Exempel");
  });
  it("die Rechte-Tabelle entscheidet : wer das Recht dort hat, liest den Grund ; wem es genommen wurde, nicht mehr", () => {
    try {
      setRechteZeilen(["master", "teamleiter", "einsatzleiter"].map((d) => ({ rolle: DROLE_ZU_ROLLE[d], permission: "personal.gesundheit_lesen" })));
      expect(alles(lies("einsatzleiter", "Wer arbeitet heute?", "krank").f)).toContain('"pastille":"Krank"');
      expect(grundLesbar("teamleiter")).toBe(true); expect(grundLesbar("verwaltung")).toBe(false); expect(grundLesbar("fuhrpark")).toBe(false);
      expect(alles(lies("fuhrpark", "Wer arbeitet heute?", "abwesend").f)).not.toMatch(/krank/i);
    } finally { setRechteZeilen(null); }
  });
  it("ohne Profil kein Grund", () => { for (const d of ["", null, undefined, "mitarbeiter"]) expect(grundLesbar(d)).toBe(false); });
});
