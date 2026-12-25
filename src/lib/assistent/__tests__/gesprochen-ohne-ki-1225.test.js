// Der Satz, wie das Mikrofon ihn liefert, durch den ganzen Weg von Wily, ohne KI (Chef, 25.12.2026). Erfundene Namen, heute ist Mittwoch, 16.12.2026.
import { beforeAll, describe, expect, it } from "vitest";
import { frageStellen } from "../faktenraum.js";
import { fragenTuerLaden } from "../wissen/fragen/tuer.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { welt } from "../wissen/fragen/__tests__/welt.js";

const AN = { "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an", "josan:wochentag_1121": "an" };
beforeAll(async () => { _readFromFuerBank({ ...AN }); schalterLeserSetzen(() => AN); await fragenTuerLaden(); });
export const sag = (t, drole = "chefin") => { const e = frageStellen(t, { drole, person: { name: "Muster Büro" } }, welt()); return e.antwort ? `A ${e.antwort.kopf || e.antwort.satz || e.antwort.text || Object.keys(e.antwort)}` : e.laedt ? "L" : e.praezisierung ? `? ${e.praezisierung} ${(e.vorschlaege || []).map((v) => v.text).join(" | ")}` : e.refus ? `N ${e.refus.text}` : JSON.stringify(e).slice(0, 200); };
const SAETZE = ["Am morgen arbeite", "Wer arbeitet morgen?", "wer morgen arbeit", "morgen arbeiten wer", "wer krank heute", "krank heute", "heute krank", "wie viel tankbelege fehle", "tankbelege fehlen", "wer frei morgen", "morgen frei", "wer ist urlaub", "urlaub nächste woche", "wo arbeite morgen", "offene posten morgen", "was fehlt morgen", "wer fahren morgen", "wo schlafe leute", "abweichungen offen", "leistungsnachweis fehle", "umsatz dezember", "gewinn dezember", "kosten diese woche", "zeig mir wochenplan", "wer hat nicht bestätigt", "nicht bestätigt morgen", "wie viele leute morgen", "stunden diese woche", "wer hat keine schicht", "rechnung offen", "lohn fertig", "wer macht sakra morgen", "sakra morgen", "fahrzeuge tüv", "welche auto frei", "unterkunft frei", "bett frei morgen"];
describe("gesprochen, ohne KI", () => { it("jeder Satz bekommt eine Antwort", () => { const l = SAETZE.map((s) => `${s} → ${sag(s)}`); if (process.env.ZEIG) console.log(l.join("\n").slice(0, 9000)); expect(l.filter((x) => !/→ [AL]/.test(x))).toEqual([]); }); });
