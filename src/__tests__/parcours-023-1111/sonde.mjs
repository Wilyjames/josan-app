// PARCOURS 023 (Einsatzleiter · Kraftstoff) — la sonde jouée au build local (pas un banc vitest).
// node src/__tests__/parcours-023-1111/sonde.mjs <dist> [breite hoehe]
// Monde de banc PGlite + PgRest, réseau coupé hors 127.0.0.1. Données Kraftstoff INVENTÉES.
import { buehne } from "./_buehne.mjs";
const [dist, b = "1366", h = "768"] = process.argv.slice(2);
const jetzt = Date.now(); const vor = (std) => new Date(jetzt - std * 3600000).toISOString();
const seed = { "state:fuelreq": {
  anfragen: [
    { id: "p023-a1", maId: "p023-ma1", name: "P023 Fahrer Eins", status: "eingereicht", besonderheit: true, besonderheitGrund: "Materialfahrt P023",
      startAdresse: "Teststraße 1, Testdorf", zielAdresse: "Testbahnhof", hinRueck: true, kmEinfach: 20, kmBerechnet: 40, betragVorschlag: 12.8, createdAt: vor(3), clientRequestId: "p023-1" },
    { id: "p023-a2", maId: "p023-ma2", name: "P023 Fahrer Zwei", status: "angenommen", besonderheit: true, besonderheitGrund: "Fahrt P023",
      startAdresse: "Teststraße 2, Testdorf", zielAdresse: "Testlager", hinRueck: false, kmEinfach: 30, kmBerechnet: 30, betragVorschlag: 9.6, betragFreigegeben: 10, createdAt: vor(50), clientRequestId: "p023-2" } ],
  transaktionen: [{ id: "p023-t2", anfrageId: "p023-a2", betrag: 10, gesendetAm: vor(49) }],
  belege: [{ id: "p023-b2", transaktionId: "p023-t2", status: "fehlt", erinnerungsStufe: 1, createdAt: vor(49), verbuchtDifferenz: 0 }],
  bewegungen: [], konten: {}, chats: [] } };
const T = process.env.SONDE_WOCHE || "08.11-14.11.26";   // la semaine courante du monde de banc (lundis décalés, voir parcours 013 F6)
if (process.env.SONDE_SCHICHT) {
  seed["state:fuelreq"].anfragen.push({ id: "p023-a3", maId: "dorian-hellmann", name: "Dorian Hellmann", status: "beleg_erhalten", schichtId: T + "_0_0_0",
    schichtInfo: { baustelle: "Güterbahnhof Karlsruhe", tagLabel: "Montag", uhrzeit: "07:00-19:00" }, fahrzeugTyp: "auto",
    startAdresse: "Teststraße 3, Testdorf", zielAdresse: "Güterbahnhof Karlsruhe", hinRueck: true, kmEinfach: 31, kmBerechnet: 62, betragVorschlag: 19.84, betragFreigegeben: 20, createdAt: vor(30), clientRequestId: "p023-3" });
  seed["state:fuelreq"].transaktionen.push({ id: "p023-t3", anfrageId: "p023-a3", betrag: 20, gesendetAm: vor(29) });
  seed["state:fuelreq"].belege.push({ id: "p023-b3", transaktionId: "p023-t3", dateiId: "p023-d3", belegBetrag: 20.5, betragGesendet: 20, status: "geprueft", erinnerungsStufe: 1, createdAt: vor(28), geprueftAm: vor(27), verbuchtDifferenz: 0 });
  seed["state:tankbelegzuordnung"] = { "p023-b3": { ziele: (process.env.SONDE_BI || "0").split(",").map((bi) => ({ baustelleKey: T + "|" + bi })), baustelleKey: T + "|" + (process.env.SONDE_BI || "0").split(",")[0], baustelle: "Güterbahnhof Karlsruhe", note: "P023 Testnotiz", von: "Kraftstoff-Manager", ts: vor(26) } };
}
const B = await buehne({ dist, seed });
const ctx = await B.kontext({ breite: +b, hoehe: +h });
const page = await ctx.newPage();
const fehler = []; const antworten = [];
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") fehler.push(m.type() + ": " + m.text().slice(0, 300)); });
page.on("pageerror", (e) => fehler.push("PAGEERROR " + String(e).slice(0, 300)));
page.on("response", (r) => { if (r.url().startsWith("https://bank") && r.status() >= 400) antworten.push(r.status() + " " + r.request().method() + " " + r.url().replace("https://bank.supabase.co", "").slice(0, 200)); });
await B.anmelden(page, "p-rolle-einsatzleiter@bank.test");
await page.waitForTimeout(8000);
const menu = await page.evaluate(() => [...document.querySelectorAll(".side button")].map((x) => x.innerText.trim().split("\n")[0]));
console.log("MENU", JSON.stringify(menu));
const text = await page.evaluate(() => document.body.innerText);
console.log("KRAFT-IM-TEXT", (text.match(/[^\n]*(Kraftstoff|Tank|Sprit)[^\n]*/gi) || []).slice(0, 20));
globalThis.B = B; globalThis.page = page; globalThis.ctx = ctx;
const extra = process.env.SONDE_SCHRITTE ? (await import(process.env.SONDE_SCHRITTE)).default : null;
if (extra) await extra({ B, page, ctx, fehler, antworten });
console.log("FEHLER", JSON.stringify(fehler, null, 1));
console.log("4XX", JSON.stringify([...new Set(antworten)], null, 1));
console.log("SCHREIB", JSON.stringify(B.schreib.map((s) => s.slice(0, 160)), null, 1));
await B.schliessen(); process.exit(0);
