process.env.TZ = "Europe/Berlin";
import { describe, it, expect } from "vitest";
globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const { wKey } = await import("../../modules/bestaetigung/logic.js");
const { planNachricht, planEmpfaenger } = await import("../../lib/planNachricht.js");
const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, ...(maId ? { maId } : {}) });
const T = "2026-11-05T10:00:00Z";
const DAYS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const W = (TAG, MON, zeilen) => ({ tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "B", "B", "B", "", ""], days: [tp(), tp(), tp(), tp(), tp(), {}, {}], pers: zeilen.map((p) => ({ perDay: p })) }] });
// l'écran WhatsApp du tour 5 : eins = personenKanon(...).eins ; texte = planNachricht(cur) ; clés = waSchluesselImText(cur)
function wa(week, sd, cur) {
  const eins = PS.personenKanon(PS.planSendenEinsaetze(week), sd).eins;
  const msg = planNachricht(cur, week, eins, 0, {}, sd, {});
  const keys = PS.waSchluesselImText(week, eins, cur);
  const ws = Object.fromEntries(keys.map((k) => [k, T]));
  const tage = DAYS.filter((d) => msg.includes(d + ","));
  return { names: planEmpfaenger(eins), tage, keys: keys.map((k) => k.split("_")[1]), ws, eins };
}
const log = (...a) => console.log("PROBE5", ...a);
for (const [TAG, MON] of [["09.11-15.11.26", "2026-11-08T23:00:00.000Z"], ["30.11-06.12.26", "2026-11-29T23:00:00.000Z"]]) {
  describe(`T5 ${TAG}`, () => {
    it("MA à deux noms (ma-7)", () => {
      const week = W(TAG, MON, [[z("Jon Doe", "ma-7"), z("John Doe", "ma-7"), {}, {}, {}, {}, {}]]);
      const SD = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
      const r = wa(week, SD, "John Doe");
      const lage = PS.planSendenLage({ week, waState: r.ws, stammdaten: SD });
      log(TAG, "deux-noms", JSON.stringify({ names: r.names, tage: r.tage, keys: r.keys, zuSenden: lage.zuSenden, marken: PS.nichtGesendeteSchichten({ week, waState: r.ws, stammdaten: SD }).size }));
    });
    it("homonyme ma-2 « Max Muster » + ma-1 « Max Muster »/« Maxi Muster » (fiche ma-1 = Maxi)", () => {
      const week = W(TAG, MON, [[{}, {}, z("Max Muster", "ma-1"), z("Maxi Muster", "ma-1"), {}, {}, {}], [{}, {}, {}, {}, z("Max Muster", "ma-2"), {}, {}]]);
      const SD = { mitarbeiter: [{ id: "ma-1", name: "Maxi Muster", tel: "491" }, { id: "ma-2", name: "Max Muster", tel: "492" }] };
      const r = wa(week, SD, "Maxi Muster");
      const marken = [...PS.nichtGesendeteSchichten({ week, waState: r.ws, stammdaten: SD }).keys()];
      const lage = PS.planSendenLage({ week, waState: r.ws, stammdaten: SD });
      log(TAG, "homonyme", JSON.stringify({ names: r.names, texteMaxi: r.tage, keys: r.keys, zuSenden: lage.zuSenden, marken }));
    });
    it("cellule SANS maId sous un nom de cellule de ma-7", () => {
      const week = W(TAG, MON, [[z("Jon Doe", "ma-7"), z("John Doe", "ma-7"), z("Jon Doe"), {}, {}, {}, {}]]);
      const SD = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
      const r = wa(week, SD, "John Doe");
      const marken = [...PS.nichtGesendeteSchichten({ week, waState: r.ws, stammdaten: SD }).keys()];
      const lage = PS.planSendenLage({ week, waState: r.ws, stammdaten: SD });
      log(TAG, "sans-maId", JSON.stringify({ names: r.names, texteJohn: r.tage, keys: r.keys, zuSenden: lage.zuSenden, marken }));
    });
    it("sous-chaîne Jon / Jonas ; accents et espaces", () => {
      const week = W(TAG, MON, [[z("Jon", "ma-3"), z("Jonas", "ma-4"), z("José  Díaz", "ma-8"), z("Jose Diaz", "ma-8"), z("Jon Doe", "ma-9"), {}, {}]]);
      const SD = { mitarbeiter: [{ id: "ma-3", name: "Jon" }, { id: "ma-4", name: "Jonas" }, { id: "ma-8", name: "Jose Diaz" }, { id: "ma-9", name: "Jon Doe" }] };
      const a = wa(week, SD, "Jon"), b = wa(week, SD, "Jose Diaz"), c = wa(week, SD, "Jon Doe");
      log(TAG, "substr/accents", JSON.stringify({ names: a.names, jon: [a.tage, a.keys], jose: [b.tage, b.keys], nbsp: [c.tage, c.keys] }));
    });
  });
}
describe("T5 longueur", () => {
  it("texte d'une semaine pleine", () => {
    const voll = { uhrzeit: "07:00-15:00", kunde: "Kunde mit langem Namen GmbH & Co. KG", anr: "A-123456", status: "", addr: "Hauptstraße 1, 12345 Musterstadt", treffpunkt: "Bahnhof Süd, Gleis 4 – bitte pünktlich", route: "über die B1", ap: "Herr Müller +49 170 0000000", art: "Sicherung Gleisbau mit sehr langer Beschreibung ".repeat(4) };
    const week = { tag: "09.11-15.11.26", monday: "2026-11-08T23:00:00.000Z", blocks: [0, 1, 2].map(() => ({ addr: "Baustelle Nord", titles: Array(7).fill("Baustelle"), days: Array(7).fill(0).map(() => ({ ...voll })), pers: [{ perDay: Array(7).fill(0).map(() => z("Jon Doe", "ma-7")) }] })) };
    const SD = { mitarbeiter: [{ id: "ma-7", name: "Jon Doe" }] };
    const r = wa(week, SD, "Jon Doe");
    const msg = planNachricht("Jon Doe", week, r.eins, 0, {}, SD, {});
    log("longueur", "zeichen=", msg.length, "url=", encodeURIComponent(msg).length);
  });
});
