// A2 23.12 : « Rechnung fehlt » nomme la KW ; les vieilles semaines d'une Baustelle tiennent en une ligne ; le nombre reste celui des semaines. Noms inventés.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as F from "../../../data/backendFlag.js";
import { nachWochen, AELTER_STAND, wocheKurz } from "../rechnungWochen1223.js";
import { rechnungFehltQuelle } from "../../../lib/c2Quellen.js";
import { entscheidungenFuer, zaehlerFuerMenue, entscheidungRang, regelVon } from "../../../lib/entscheidungen.js";
import { messungAus } from "../../zwillingZustand/zustand.js";
import { gemeinsamOffen } from "../../zwillingRegler/conceptReste/EinZustand.jsx";
import { startKacheln } from "../../../lib/smart/startseite.js";
import { kompassFuerProfil } from "../../../lib/kompass.js";

const HEUTE = "2026-12-23", x = (key, baustelle, tag, r = {}) => ({ key, baustelle, datum: new Date(`${tag}T12:00:00`), ...r });
const ROH = [x("52|0", "Aort", "2026-12-23"), x("51|0", "Aort", "2026-12-18"), x("50|0", "Aort", "2026-12-11"), x("49|0", "Aort", "2026-12-04"), x("47|0", "Aort", "2026-11-20"), x("50|1", "Behof", "2026-12-11"), x("51|2", "Cetal", "2026-12-18", { grund: "storniert", nr: "R-7" })];
beforeEach(() => F._readFromFuerBank({ "business:rechnung_fehlt_alle_wochen_1213": "an" })); afterEach(() => F._readFromFuerBank({}));
const q = () => rechnungFehltQuelle(ROH, { wochen: HEUTE }), welt = () => ({ rechnungFehlt: q() }), re = (p) => entscheidungenFuer(p, welt()).filter((e) => e.regel === "rechnung_fehlt");

describe("« Rechnung fehlt » par semaine", () => {
  it("cette semaine et la dernière une par une, avec leur KW ; plus ancien : une ligne par Baustelle ; une seule vieille semaine reste elle-même", () => {
    expect(q().map((e) => [e.id, e.woche, e.zaehlt || 1])).toEqual([["52|0", "KW 52", 1], ["51|0", "KW 51", 1], ["51|2", "KW 51", 1], ["aelter|aort", "3 ältere Wochen, KW 47 bis KW 50", 3], ["50|1", "KW 50", 1]]);
  });
  it("la phrase dit la semaine et quoi faire ; jamais « dieser Woche » ; une facture storniert est nommée", () => {
    const s = Object.fromEntries(re("lnb").map((e) => [e.id, e.ursache]));
    expect(s["rechnung_fehlt:51|0"]).toBe("KW 51: Am Kasten steht keine Rechnungsnummer. Gibt es die Rechnung in Lexoffice schon, trag ihre Nummer am Kasten der Woche ein.");
    expect(s["rechnung_fehlt:51|2"]).toMatch(/^KW 51: Die Rechnung R-7 ist storniert, eine neue fehlt\./); expect(s["rechnung_fehlt:aelter|aort"]).toMatch(/^3 ältere Wochen ohne Rechnungsnummer: KW 47, 49, 50\. Gibt es/);
    expect(Object.values(s).join()).not.toMatch(/dieser Woche/);
  });
  it("le même nombre partout : 7 semaines dans la source, au menu et dans la Lage, sur 5 lignes", () => {
    expect(re("lnb")).toHaveLength(5); expect(re("lnb").reduce((n, e) => n + e.anzahl, 0)).toBe(7); expect(zaehlerFuerMenue("lnb", welt()).plan).toBe(7);
    const k = kompassFuerProfil("lnb", { gelesenAm: 1, ...welt() }); if (k.gelesen) expect(startKacheln(k).find((g) => g.regel === "rechnung_fehlt").zahl).toBe(7);
  });
  it("les vieilles semaines réunies passent après cette semaine et la dernière", () => {
    const r = (id) => entscheidungRang(re("lnb").find((e) => e.id === `rechnung_fehlt:${id}`), `${HEUTE}T10:00:00Z`);
    expect(r("aelter|aort")).toBeLessThan(r("52|0")); expect(r("aelter|aort")).toBeLessThan(r("51|0")); expect(re("lnb").find((e) => e.id.includes("aelter")).stand).toBe(AELTER_STAND);
  });
  it("chaque ligne passe la porte du serveur : ni espace ni umlaut dans l'identifiant, et deux Baustellen restent deux", () => {
    const l = ["Übungstal Tunnel", "Übungstal-Tunnel"].flatMap((b, i) => ["2026-11-20", "2026-12-04"].map((t) => ({ id: `${t}|${i}`, baustelle: b, tag: t }))), z = nachWochen(l, HEUTE);
    expect(new Set(z.map((x) => x.id)).size).toBe(2); const m = messungAus(entscheidungenFuer("lnb", { rechnungFehlt: z }), { rechnungFehlt: z }, [regelVon("rechnung_fehlt")], (x) => ({ art: Array.isArray(x) ? "liste" : "stumm" }), () => ["lnb"]);
    expect(m.fakten.map((x) => x.daten.anzahl)).toEqual([2, 2]);
  });
  it("d'avant le 01.11.2026 : sa propre ligne, le menu ne la compte pas ; la Baustelle garde son nom, la semaine courte se lit", () => {
    const z = nachWochen(["2026-10-09", "2026-10-16", "2026-11-13", "2026-11-20"].map((t) => ({ id: t, baustelle: "Aort", tag: t })), HEUTE); expect(z.map((x) => [x.id, x.zaehlt])).toEqual([["aelter|vor|aort", 2], ["aelter|aort", 2]]);
    expect(zaehlerFuerMenue("lnb", { rechnungFehlt: z }, { abStichtag: true }).plan).toBe(2); const e = entscheidungenFuer("lnb", { rechnungFehlt: z }).filter((x) => x.regel === "rechnung_fehlt");
    expect(e.map((x) => [x.objekte, wocheKurz(x.ursache)])).toEqual([[["Aort"], "2 ältere Wochen"], [["Aort"], "2 ältere Wochen"]]); expect(wocheKurz("KW 51: Am Kasten")).toBe("KW 51"); expect(wocheKurz("Etwas")).toBe("");
  });
  it("« Auch in deiner Liste » : les vieilles semaines après cette semaine et la dernière", () => {
    const f = (id, frist, stand) => ({ id, quelle: "kompass", regel: "rechnung_fehlt", schwere: "orange", frist, titel: "Rechnung fehlt", daten: { stand, text: "Rechnung fehlt", tag: frist } });
    expect(gemeinsamOffen({ fakten: [f("a", "2026-09-23", AELTER_STAND), f("b", "2026-12-18", null)] }).map((e) => e.id)).toEqual(["b", "a"]);
  });
  it("le tournant de l'année nomme l'année ; sans jour ou sans liste : rien d'inventé", () => {
    expect(nachWochen([{ id: "a", baustelle: "A", tag: "2026-12-30" }, { id: "b", baustelle: "A", tag: "2027-01-06" }], "2027-02-03")[0].woche).toBe("2 ältere Wochen, KW 53/2026 bis KW 1/2027");
    expect(nachWochen([{ id: "a", baustelle: "A", tag: "" }], HEUTE)[0].satz).toMatch(/^Am Kasten/); expect(nachWochen(null, HEUTE)).toBe(null); expect(rechnungFehltQuelle(undefined, { wochen: HEUTE })).toBe(undefined);
  });
});
