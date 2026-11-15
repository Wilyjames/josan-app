// 09.11.2026 · FIX-TEAM · ORDRE DE PROPRIETAIRE (A 00:17Z / 00:31Z) — la carte verte du haut de Team, TOUJOURS :
//  ① sans Einsatz aujourd'hui : « Heute kein Einsatz », le prochain Einsatz (« Nächster Einsatz: Mi., 11.11. · 07:00 · BS-014 ») ou « Kein Einsatz geplant »,
//     le bouton « Chat Disposition », pas de « Ich bin da » ; ② le pied toujours là : offene Punkte, sinon Anträge en attente, sinon « Keine offenen Punkte » ;
//  ③ le bandeau Benachrichtigungen vient SOUS la carte ; ④ useTeamMaHeld ne rend plus jamais null.
//  Navigateur 412 : dorian (Einsatz) / sverre-morgental et linus-tannreich (sans planning) — carte verte présente pour les trois.
//  MUTANT : `const held = !s && !offen.n ? null : …` remis → ④ ROUGE ; pied conditionné à offen > 0 → ② ROUGE.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { heldOhneEinsatz, naechsteSchicht, heldFuss } from "../heldImmer.js";
import TeamChats from "../TeamChats.jsx";

const HEUTE = new Date("2026-11-09T08:00:00Z");
const S = (d, b, u = "07:00") => ({ datum: new Date(d), baustelle: b, uhrzeit: u, status: "geplant" });

describe("Team MA · carte verte toujours", () => {
  it("① sans Einsatz : le prochain, sinon « Kein Einsatz geplant »", () => {
    const n = naechsteSchicht([S("2026-11-08T07:00:00Z", "Alt"), S("2026-11-13T07:00:00Z", "BS-021"), S("2026-11-11T07:00:00Z", "BS-014")], HEUTE);
    expect(n.baustelle).toBe("BS-014");
    expect(heldOhneEinsatz(n, HEUTE)).toMatchObject({ keinEinsatz: true, titel: "Heute kein Einsatz", ort: "Nächster Einsatz: Mi., 11.11. · 07:00 · BS-014" });
    expect(heldOhneEinsatz(null, HEUTE).ort).toBe("Kein Einsatz geplant");
  });
  it("① rendu : Chat Disposition, pas de Ich bin da", () => {
    const h = renderToStaticMarkup(<TeamChats zeilen={[]} held={{ ...heldOhneEinsatz(null, HEUTE), offen: 0, ueberfaellig: 0 }} />);
    expect(h).toContain("Heute kein Einsatz"); expect(h).toContain("Chat Disposition"); expect(h).not.toContain("Ich bin da");
  });
  it("② le pied toujours là", () => {
    expect(heldFuss({ offen: 13, ueberfaellig: 4 })).toEqual({ zahl: 13, text: "offene Punkte", ueberfaellig: 4 });
    expect(heldFuss({ antraegeOffen: 1 }).text).toBe("Antrag wartet auf Antwort");
    expect(heldFuss({}).text).toBe("Keine offenen Punkte");
    const h = renderToStaticMarkup(<TeamChats zeilen={[]} held={{ ...heldOhneEinsatz(null, HEUTE), offen: 0, ueberfaellig: 0 }} />);
    expect(h).toContain("ma-team-b1.held-fuss"); expect(h).toContain("Keine offenen Punkte");
  });
  it("③ le bandeau Benachrichtigungen sous la carte", () => {
    const h = renderToStaticMarkup(<TeamChats zeilen={[]} pushAus held={{ ...heldOhneEinsatz(null, HEUTE), offen: 0, ueberfaellig: 0 }} />);
    expect(h.indexOf("mx-team-held")).toBeGreaterThan(-1);
    expect(h.indexOf("mx-team-push")).toBeGreaterThan(h.indexOf("mx-team-held"));
  });
  it("④ useTeamMaHeld ne rend plus null", () => {
    const src = fs.readFileSync(path.resolve(import.meta.dirname, "../useTeamMaChats.js"), "utf8");
    expect(src).not.toMatch(/const held = !s && !offen\.n \? null/);
    expect(src).toMatch(/: \{ \.\.\.heldOhneEinsatz\(naechsteSchicht\(alleSchichten\)\)/);
  });
});
