// Z0 · 24.12.2026 — Recht 8 (Chef, 18:44) : der Teamleiter fragt « Welche Entscheidung wartet auf die Geschäftsführung? » und bekommt Zahl und Titel (vom Server begrenzt). Erfundene Welt.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { darfFrage, fragenStellen } from "../../lib/assistent/wissen/fragen/index.js";
import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
const K = (drole) => ({ drole, person: { name: "Muster" } });
const mit = (wert) => { const w = welt(), alt = w.fragen; w.fragen = new Proxy({}, { get: (_, k) => (String(k).split("|")[0] === "gfWartet" ? (wert === undefined ? undefined : { wert, stand: new Date("2026-12-16T09:59:50").toISOString() }) : alt[k]) }); return w; };
const frag = (w) => fragenStellen("Welche Entscheidung wartet auf die Geschäftsführung?", K("teamleiter"), w).antwort;
describe("Recht 8 : Teamleiter, was auf die Geschäftsführung wartet", () => {
  it("erlaubt für den Teamleiter ; die anderen Profile ohne die Ansicht bleiben draußen", () => {
    expect(darfFrage("koo-f4", K("teamleiter"))).toBe(true);
    for (const p of ["einsatzleiter", "fuhrpark", "kraftstoff", "material", "unterkunft", "lohn", "verwaltung", "projektmanager"]) expect([p, darfFrage("koo-f4", K(p))]).toEqual([p, false]);
  });
  it("Zahl und Titel, die Grenze steht dabei ; nichts : gesagt ; nicht gelesen : keine Null", () => {
    const a = frag(mit([{ titel: "Rechnung fehlt", anzahl: 2, frist: "" }, { titel: "Angebot wartet auf Freigabe", anzahl: 1, frist: "2026-12-18" }]));
    expect(a.kopf).toBe("3 Entscheidungen warten auf die Geschäftsführung."); expect(a.zeilen.map((z) => z.text)).toEqual(["Rechnung fehlt (2)", "Angebot wartet auf Freigabe, Frist 18.12.2026"]); expect(a.grenze).toContain("Lohn und Gesundheit sieht nur die Geschäftsführung");
    expect(frag(mit([])).kopf).toBe("Auf die Geschäftsführung wartet gerade keine Entscheidung."); const n = frag(mit(null)); expect(n.gemessen).toBe(false); expect(JSON.stringify(n)).toContain("keine Null");
  });
  it("die Quelle liest für die vier Profile, die der Server erlaubt (eine Zahl für alle, Z0 24.12), und nur die Funktion des Servers", () => {
    const q = fs.readFileSync("src/modules/assistent/wissen/fragen-quellen/koordination.js", "utf8"); expect(q).toContain('if (!ctx || !["teamleiter", "chefin", "master", "qm"].includes(ctx.drole)) return null;'); expect(q).toContain('supabase.rpc("zwilling_wartet_auf_gf_1224")');
  });
});
