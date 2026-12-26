// A4, 25.12.2026 — WAS DIE KARTE VORSAGT, MUSS GEHEN : jeder Satz hinter « Zum Beispiel: » in den Karten von Unterkunft, Fahrgemeinschaft, Projekt, Baustelle und Stammdaten öffnet selbst eine Karte.
import fs from "node:fs"; import { expect, it, vi } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { karteVon } from "./a4-welt-1225.js";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const AN = () => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); AN();
const { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js");
const DIR = new URL("../../modules/assistent/voll1224/", import.meta.url), ORT = { "Pension Linde": "Pension Probe", "Haus Linde": "Haus Muster", "Hotel Linde": "Haus Muster", "Max Muster": "Linus Tannreich", "Erika Beispiel": "Oda Leerstein", "Eva Beispiel": "Oda Leerstein", "Pension Muster": "Pension Probe", "Hanau Nord": "Übung Eins" };
const DATEIEN = { unterkunft: ["haus-unterkunft.js", "haus-a5.js", "haus-a5b.js", "haus-a5c.js", "haus-a5d.js", "haus-a5e.js", "haus1225.js", "umzug1225.js", "haus-a4b.js", "haus-a4c.js"], projektmanager: ["projektAkte.js", "projekt.js", "haus-a4.js"] };
const saetze = Object.entries(DATEIEN).flatMap(([drole, l]) => l.flatMap((f) => [...fs.readFileSync(new URL(f, DIR), "utf8").matchAll(/Zum Beispiel:\s([^"`$]{8,}?)(?=["`]|\. Oder:)/gu)].map((m) => [f, drole, m[1].trim()]))).filter((x) => x[2].split(" ").length > 3);
it("es gibt solche Sätze", () => expect(saetze.length).toBeGreaterThan(40));
it("jeder vorgesagte Satz öffnet eine Karte", () => {
  AN(); const falsch = []; for (const [f, d, s0] of saetze) { const s = Object.entries(ORT).reduce((a, [x, y]) => a.replaceAll(x, y), s0), rolle = /\b(?:Auto|Fahrt|Abfahrt|Treffpunkt|Mitfahrer|mitnimmt|Fahrer|Fahrgemeinschaft|nimmt|Bus|Kombi)\b/u.test(s) ? "fahrgemeinschaft" : /\b(?:Projekt|Soll|Baustelle|Nachtrag)\b/u.test(s) ? "projektmanager" : d; const k = karteVon(s, rolle, { bueroBefehl, unterwegs }); if (k === "nichts" || k === "Antwort") falsch.push(`${f} : ${s} → ${k}`); }
  expect(falsch).toEqual([]);
}, 120000);
