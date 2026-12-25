// Z2, 25.12.2026 — Gegenprobe : was etwas anderes meint (eine Frage, ein Nein, der Lohn, ein Vorschuss, eine Nachricht), öffnet keine Karte aus Finanzen, Kunden oder Leistungsnachweisen.
import { it, expect, vi, beforeEach } from "vitest"; import fs from "node:fs"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "assistent:handeln_1221": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
beforeEach(() => schalterLeserSetzen(() => KARTE));
const { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { weg, weisen } = await import("./_banc.js");
const MEINE = new Set([...weisen(), ...weisen("weisen-knopf.txt"), ...weisen("weisen-rest.txt"), ...weisen("weisen-befund.txt")].map((x) => x.id)), L = fs.readFileSync("scripts/wily-geld-1225/nicht-gemeint.txt", "utf8").split("\n").filter((z) => z.trim() && !z.startsWith("#"));
it.each(L.flatMap((s) => ["chefin", "lnb"].map((d) => [s, d])))("%s (%s)", (s, d) => { const r = weg(s, d, { unterwegs, bueroBefehl }); expect(MEINE.has(r.id), `${r.id} « ${r.satz} »`).toBe(false); });
