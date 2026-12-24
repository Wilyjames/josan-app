// 24.12.2026 · Lohn-Lektüre, Fehler 7 : der Kraftstoff-Manager darf state:lohnfreigabe nicht lesen ; der Server antwortet leer,
// und die Lohnzeile fiel in einen schon freigegebenen Lohn. Er behält seinen Knopf (COORD4) : die App fragt den Server ja oder nein.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
let antwort; const gefragt = [];
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async (n, p) => {
  if (n === "app_state_lesbar") return { data: false, error: null };
  if (n !== "lohn_freigegeben_frage") return { data: null, error: null };
  gefragt.push(p); if (antwort instanceof Error) throw antwort; return antwort; } } }));
let verdeckt = false;
vi.mock("../lohnFreigabeStand1224.js", async (orig) => { const m = await orig();
  // Demo-Welt (und ihr Speicher) für alles andere ; nur die Lesung der Freigabe läuft wie am Server für ein Konto ohne Leserecht
  const imTeam = (fn) => async (...x) => { if (!verdeckt) return fn(...x); const alt = globalThis.window, mem = { ...MEM }; setDemo(false); globalThis.window = { storage: { get: async () => null, set: async () => ({}), delete: async () => ({}) } };
    try { return await fn(...x); } finally { setDemo(true); Object.assign(MEM, mem); if (alt === undefined) delete globalThis.window; else globalThis.window = alt; } };
  return { ...m, lohnzeileNeuSperre: imTeam(m.lohnzeileNeuSperre), lohnzeileZurueckSperre: imTeam(m.lohnzeileZurueckSperre) }; });
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { kraftstoffRepository: ks } = await import("../repository.js");
const { KF, MONAT, S, fordern, lohnFrei, lohnSumme, monatPlus, monatZu, saldo, vorschuss, weltNeu } = await import("./paie-1224-helfer.js");

const JA = { data: true, error: null, status: 200 }, NEIN = { data: false, error: null, status: 200 }, KEINE = { data: null, error: null, status: 200 };
const FEHLT = { data: null, error: { code: "PGRST202", message: "Could not find the function" }, status: 404 }, PANNE = { data: null, error: { message: "TypeError: Failed to fetch" }, status: 0 };
beforeEach(() => { weltNeu(); verdeckt = false; antwort = NEIN; gefragt.length = 0; });
afterEach(() => { verdeckt = false; });
const rechnen = (id) => ks.rueckzahlungErledigen({ id, art: "mit Lohn aufgerechnet", mitLohn: true, ...KF });
const forderung = async () => { const { a, tx } = await vorschuss(); return { tx, id: (await fordern(a)).id }; };
const gleich = async (fn, text) => { const v = JSON.stringify(await S()); await expect(fn()).rejects.toThrow(text); expect(JSON.stringify(await S())).toBe(v); };

describe("« Mit Lohn aufgerechnet » ohne Leserecht", () => {
  it("nein : die Lohnzeile kommt wie bisher", async () => {
    const { id } = await forderung(); verdeckt = true; await rechnen(id);
    expect(gefragt).toEqual([{ p_monat: MONAT, p_ma_id: "ma-x" }]);
    expect((await S()).lohnabzuege).toMatchObject([{ betrag: 50, monat: MONAT, status: "bestaetigt" }]);
  });
  it("Funktion fehlt noch : wie heute in Produktion", async () => {
    const { id } = await forderung(); verdeckt = true; antwort = FEHLT; await rechnen(id); expect(await lohnSumme()).toBe(50);
  });
  it("ja : nichts geschrieben, der Satz nennt den Weg, und der Weg endet beim Lohn", async () => {
    const { tx, id } = await forderung(); verdeckt = true; antwort = JA;
    await gleich(() => rechnen(id), new RegExp(`Der Lohn ${MONAT} ist schon freigegeben.*fehlendes Geld`));
    expect((await rechnen(id).catch((e) => e)).code).toBe("LOHN_FREIGEGEBEN");
    await ks.vorschussFehlend({ transaktionId: tx, grund: "nicht gezahlt" }, "Test-Manager", "kraftstoff");
    await ks.rueckzahlungErledigen({ id, art: "fehlendes Geld gebucht", ...KF });
    verdeckt = false; const v = await ks.lohnabzugVorschlagen({ maId: "ma-x", maName: "Test Person", ...KF });
    await ks.lohnabzugBestaetigen({ id: v.id, bearbeiter: "Lohn" });
    expect([await saldo(), await lohnSumme()]).toEqual([0, 50]);
  });
  it("Panne, Ausnahme oder keine Auskunft : « nicht gelesen », nichts geschrieben", async () => {
    const { id } = await forderung(); verdeckt = true;
    for (const a of [PANNE, KEINE, new Error("weg")]) { antwort = a; await gleich(() => rechnen(id), /konnte nicht gelesen werden/); }
  });
  it("laufender Monat zu : gefragt wird der Monat, in den die Zeile wirklich kommt", async () => {
    const { id } = await forderung(); await monatZu(MONAT); verdeckt = true; await rechnen(id);
    expect(gefragt).toEqual([{ p_monat: monatPlus(MONAT, 1), p_ma_id: "ma-x" }]);
  });
  it("mit Leserecht : keine Frage, freigegeben heißt nächster Monat", async () => {
    const { id } = await forderung(); await lohnFrei(MONAT); await rechnen(id);
    expect(gefragt).toEqual([]); expect((await S()).lohnabzuege[0].monat).toBe(monatPlus(MONAT, 1));
  });
  it("der Schirm bietet danach « fehlendes Geld » an, nur wer es buchen darf", () => {
    const s = fs.readFileSync("src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx", "utf8");
    expect(s).toMatch(/e\.code === "LOHN_FREIGEGEBEN" && darfFehlendesGeldBuchen\(drole, schreibRechte\)/);
  });
});
describe("Lohnabzug bestätigen und zurücknehmen ohne Leserecht", () => {
  const abzug = async () => { const { tx } = await vorschuss(); await ks.belegEinreichen({ maId: "ma-x", transaktionId: tx, dateiId: "f1", belegBetrag: 40 });
    return (await ks.lohnabzugVorschlagen({ maId: "ma-x", maName: "Test Person", ...KF })).id; };
  it("bestätigen : ja und Panne sagen ab, nein und fehlend gehen", async () => {
    for (const [a, text] of [[JA, /schon freigegeben/], [PANNE, /nicht gelesen/], [NEIN], [FEHLT]]) {
      weltNeu(); verdeckt = false; const id = await abzug(); verdeckt = true; antwort = a;
      const tun = () => ks.lohnabzugBestaetigen({ id, bearbeiter: "Lohn" });
      if (text) await gleich(tun, text); else { await tun(); expect(await lohnSumme()).toBe(10); }
    }
  });
  it("zurücknehmen (Rückzahlung wieder öffnen, Abzug stornieren) : dieselben vier Antworten", async () => {
    for (const [a, text] of [[JA, /schon freigegeben.*Freigabe zurücknehmen/], [PANNE, /nicht gelesen/], [NEIN], [FEHLT]]) {
      weltNeu(); verdeckt = false; antwort = NEIN; const { id } = await forderung(); await rechnen(id);
      const auf = () => ks.rueckzahlungWiederOeffnen({ id, grund: "Irrtum", ...KF });
      verdeckt = true; antwort = a; if (text) await gleich(auf, text); else expect((await auf()).status).toBe("offen");
      weltNeu(); verdeckt = false; const l = await abzug(); await ks.lohnabzugBestaetigen({ id: l, bearbeiter: "Lohn" });
      const sto = () => ks.lohnabzugStornieren({ id: l, grund: "falsch", bearbeiter: "Lohn", rolle: "lohn" });
      verdeckt = true; if (text) await gleich(sto, text); else { await sto(); expect(await lohnSumme()).toBe(0); }
    }
  });
});
