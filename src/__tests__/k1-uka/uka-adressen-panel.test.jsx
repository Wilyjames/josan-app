// ============================================================
//  K1-UNTERKUNFT-ADRESSEN · 30.10.2026 — das zentrale Panel « Baustellen-Adressen »:
//  das Recht steuert das Bearbeiten, eine Änderung landet an der EINEN Stelle.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import BaustellenAdressenPanel from "../../modules/stammdaten/BaustellenAdressenPanel.jsx";
import { adressZeilen, adressStand, darfBaustellenAdresseBearbeiten, BAUSTELLEN_ADRESSE_RECHT } from "../../modules/stammdaten/baustellenAdressen.js";
import { standardRollen } from "../../lib/rechteKatalog.js";
import { SCHREIB_BEREICHE } from "../../lib/roles.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { baustellenAdresse, mitBaustellenAdresse } from "../../lib/baustellen-adresse.js";

afterEach(() => { setRechteZeilen(null); });
const html = (props) => renderToStaticMarkup(createElement(BaustellenAdressenPanel, props));

const MONTAG = new Date("2026-10-26T00:00:00.000Z").toISOString();
const leer = { kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" };
const block = (titel, personen) => ({ addr: "", titles: [titel, titel, "", "", "", "", ""],
  days: Array(7).fill({ ...leer, uhrzeit: "07:00-15:00" }),
  pers: personen.map((n) => ({ perDay: [{ funktion: "100 SI", gemeldet: n }, { funktion: "100 SI", gemeldet: n }, ...Array(5).fill({ funktion: "", gemeldet: "" })] })), mat: [] });
const WEEKS = [{ tag: "26.10-01.11.26", monday: MONTAG, blocks: [block("Hbf Speyer", ["Anna"]), block("Gleis Nord", ["Bilal"])] }];
const SD = () => ({ firma: "Josan", baustellenAdr: { "Hbf Speyer": "Bahnhofplatz 1, 67346 Speyer", "Altbau": "Altweg 2, 67346 Speyer" } });

describe("K1 · Panel Baustellen-Adressen", () => {
  it("① das Recht steht im Katalog: Standard = wer heute Baustellen schreibt + Unterkunft", () => {
    const heute = new Set([...SCHREIB_BEREICHE.plan.standard, ...SCHREIB_BEREICHE.verwaltung.standard, ...SCHREIB_BEREICHE.stammdaten_import.standard]);
    expect([...standardRollen(BAUSTELLEN_ADRESSE_RECHT)].sort()).toEqual([...heute, "unterkunft"].sort());
    expect(darfBaustellenAdresseBearbeiten("unterkunft")).toBe(true);
    expect(darfBaustellenAdresseBearbeiten("material")).toBe(false);
    expect(darfBaustellenAdresseBearbeiten("")).toBe(false);
  });

  it("② die Tabelle der Rechte entscheidet, nicht die Rolle: entzogen → nur lesen", () => {
    setRechteZeilen([{ rolle: "administrator", permission: BAUSTELLEN_ADRESSE_RECHT }]);
    expect(darfBaustellenAdresseBearbeiten("unterkunft")).toBe(false);
    setRechteZeilen([{ rolle: "materialwirtschaft", permission: BAUSTELLEN_ADRESSE_RECHT }]);
    expect(darfBaustellenAdresseBearbeiten("material")).toBe(true);
  });

  it("③ die Zeilen: Plan + Carnet, ein Rang je Baustelle, Einsätze gezählt, Stand", () => {
    const z = adressZeilen({ weeks: WEEKS, stammdaten: SD() });
    expect(z.map((x) => [x.name, x.einsaetze, x.status])).toEqual([
      ["Altbau", 0, "vollstaendig"], ["Gleis Nord", 2, "fehlt"], ["Hbf Speyer", 2, "vollstaendig"]]);
    expect(adressStand(z)).toEqual({ gesamt: 3, vollstaendig: 2, unvollstaendig: 0, fehlt: 1 });
  });

  it("④ mit Recht: Felder offen; die Schreibung des Panels (mitBaustellenAdresse) landet an EINER Stelle, alle Leser sehen sie", () => {
    const h = html({ weeks: WEEKS, stammdaten: SD(), mutiereStammdaten: async () => {}, drole: "unterkunft" });
    expect(h).not.toMatch(/Nur lesen/);
    const nord = h.match(/<input[^>]*aria-label="Gleis Nord · Straße Nr\."[^>]*>/)[0];
    expect(nord).not.toMatch(/disabled/);
    expect(h).toMatch(/2\/3 Adressen vollständig · 1 ohne Adresse/);
    const sd = mitBaustellenAdresse(SD(), "gleis nord ", { strasse: "Nordweg 3", plz: "67346", ort: "Speyer" });
    expect(baustellenAdresse(sd.baustellenAdr, "Gleis Nord")).toBe("Nordweg 3, 67346 Speyer");
    expect(sd.baustellenAdrFelder["gleis nord"]).toMatchObject({ strasse: "Nordweg 3", plz: "67346", ort: "Speyer", land: "Deutschland" });
    expect(sd.baustellenAdr["Hbf Speyer"]).toBe("Bahnhofplatz 1, 67346 Speyer");
    expect(adressZeilen({ weeks: WEEKS, stammdaten: sd }).find((z) => z.name === "Gleis Nord").status).toBe("vollstaendig");
  });

  it("⑤ ohne Recht: Felder gesperrt, das Panel sagt warum; ohne Schreibweg ebenso", () => {
    const h = html({ weeks: WEEKS, stammdaten: SD(), mutiereStammdaten: async () => {}, drole: "material" });
    expect(h).toMatch(/Nur lesen — das Recht „Baustellen-Adressen bearbeiten“ fehlt/);
    const hbf = h.match(/<input[^>]*aria-label="Hbf Speyer · Straße Nr\."[^>]*>/)[0];
    expect(hbf).toMatch(/disabled/);
    expect(hbf).toMatch(/value="Bahnhofplatz 1"/);
    expect(html({ weeks: WEEKS, stammdaten: SD(), mutiereStammdaten: null, drole: "unterkunft" })).toMatch(/Nur lesen/);
  });
});
