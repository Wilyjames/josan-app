// S5 · 25.12.2026, Auftrag des Chefs : « Wily soll ALLE Aufträge seines Repertoires, mit allen ihren Sätzen ». Rot, sobald ein Satz, den die App zeigt, nicht seine Karte bringt.
// Bis die Liste leer ist, läuft er auf Ruf : WILY_REPERTOIRE=an npx vitest run src/__tests__/wily-1224/repertoire-1225.test.js (LESER=an : mit dem trainierten Leser ; BERICHT=<Datei> : die Liste je Modul).
import fs from "node:fs"; import { it, describe, expect, beforeAll, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import { lies, laden, KARTE } from "./_lies1225.js"; import { repertoire, urteil, fensterVon, gesten, MA } from "./_repertoire1225.js";
const AN = process.env.WILY_REPERTOIRE === "an", K = { ...KARTE, "josan:wissen_voll_1213": "an", ...(process.env.LESER === "an" ? { "josan:wily_trainiert_1225": "an" } : {}) };
beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); if (AN) await laden(); }, 60000); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });
/** Fehlt etwas, darf Wily fragen, wenn einer seiner Knöpfe zur richtigen Karte führt. Ein Satz ohne feste Karte (Knopf, Beispiel) gilt, wenn ein Profil ihn versteht ; sonst muss JEDES Profil mit dem Recht seine Karte bekommen. */
function pruefe(x) {
  const raus = [], irgend = x.quelle === "Knopf" || x.quelle === "Zum Beispiel"; for (const p of x.profile) { let r, u; try { r = lies(x.satz, p); u = urteil(x, r); if (u && x.soll && (r.knoepfe || []).some((k) => !urteil(x, lies(k, p)))) u = null; } catch (e) { u = `Panne: ${e.message}`; } if (!u && irgend) return null; if (u) raus.push([p, u]); }
  if (!raus.length) return null; const g = raus[0][1]; return { ...x, grund: g, wer: raus.length === x.profile.length && x.profile.length > 1 ? "alle" : raus.map(([p]) => p).join(", "), fenster: fensterVon(x.id.includes("/") ? (x.profile.length === 1 ? "ma-" : x.id.split("/").at(-1)) : x.id, x.profile.length === 1 ? x.profile[0] : "") };
}
/** Karten, für die nirgends ein eigener Satz steht : hier prüft der Versuch nur, was « Zum Beispiel » zeigt ; ihre Sätze kommen aus den 20 Redeweisen. */
const ohneSatz = (l) => { const da = new Set(l.flatMap((x) => x.soll || []).map((s) => s.replace(/^g:/u, ""))), je = new Map(); for (const g of gesten()) if (!da.has(g.id)) { const f = fensterVon(g.id); je.set(f, [...(je.get(f) || []), g.id]); } return [...je].sort(); };
describe.runIf(AN)("das ganze Repertoire", () => {
  it("jeder Satz, den die App zeigt, bringt seine Karte oder seine Antwort", async () => {
    const R = await repertoire(), rot = R.saetze.map(pruefe).filter(Boolean), je = new Map(); for (const x of rot) je.set(x.fenster, [...(je.get(x.fenster) || []), x]);
    if (process.env.BERICHT) { const q = new Map(); for (const x of R.saetze) { const z = q.get(x.quelle) || [0, 0]; z[0] += 1; q.set(x.quelle, z); } for (const x of rot) q.get(x.quelle)[1] += 1; const t = (s) => String(s).replace(/\|/gu, "/");
      fs.writeFileSync(process.env.BERICHT, `Sätze: ${R.saetze.length}, richtig: ${R.saetze.length - rot.length}, falsch: ${rot.length}. Nicht aus dem Code lesbar: ${R.unlesbar.length}.\n\n| Quelle | Sätze | falsch |\n|---|---|---|\n${[...q].map(([n, [a, b]]) => `| ${n} | ${a} | ${b} |`).join("\n")}\n\n${[...je].sort().map(([f, l]) => `## ${f}: ${l.length}\n\n| Auftrag | Satz | was Wily tut | Profil | Quelle |\n|---|---|---|---|---|\n${l.map((x) => `| ${t(x.id)} | ${t(x.satz)} | ${t(x.grund)} | ${t(x.wer)} | ${x.quelle} |`).join("\n")}`).join("\n\n")}\n\n## Aufträge ohne eigenen Satz in der App\n\n${ohneSatz(R.saetze).map(([f, l]) => `- ${f} (${l.length}): ${l.join(", ")}`).join("\n")}\n\n## Nicht lesbar\n\n${R.unlesbar.map((x) => `- ${t(x)}`).join("\n")}\n`); }
    expect(rot.map((x) => `${x.fenster.split(" ")[0]} ${x.id} : ${x.satz} → ${x.grund}`)).toEqual([]);
  }, 1200000);
});
it("die Quellen werden gefunden (sonst prüft der Versuch nichts)", async () => { const q = (await repertoire()).saetze.map((x) => x.quelle); for (const n of ["Katalog", "Bereich", "Hilfe", "Erste Fragen", "Sauberer Satz", "Tafel", "Tafel Mitarbeiter", "Zum Beispiel", "Knopf"]) expect(q.filter((y) => y === n).length, n).toBeGreaterThan(3); expect(MA).toBe("mitarbeiter"); }, 120000);
