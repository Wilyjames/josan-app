// ============================================================
//  TAGESBERICHT · M9 — Design TB.2 n° 17 (Weitergabe, clés tagesbericht:design ET tagesbericht:dialog).
//  MONDE INVENTÉ. Rendu réel (react-dom/server) de TagEditor avec un bloc reçu (zusatzBloecke, la forme de
//  logic.weitergabeBloecke : weitergabe true, von_name = le prénom que rend le serveur).
//   ① design + dialog : « Angeboten von {Funktion} · angenommen » — la FONCTION seule : ni le prénom, ni la notiz, ni
//     un statut de la personne ; la feuille met la bordure ENTIÈRE en pointillé, sous .tb-modul[data-design] seulement ;
//   ② dialog seule (design AUS) : la mention d'hier « Übernommen · von … », au même octet ;
//   ③ design seule (dialog AUS) : la mention d'hier aussi (la Weitergabe vit sous dialog).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { TAGESBERICHT_CSS } from "../../../styles/tagesbericht.js";

vi.mock("../../../lib/frage.js", () => ({ frage: () => Promise.resolve(false) }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../hooks.js", () => ({
  useTagSpeichern: () => ({ speichern: () => Promise.resolve({}), laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  tagesberichtNeuLaden: () => {},
}));
import TagEditor from "../components/TagEditor.jsx";

const MO = "2026-11-23";
const T1 = "00000000-0000-4000-8000-000000000001", T9 = "00000000-0000-4000-8000-000000000009";
const BERICHT = {
  profil_id: "00000000-0000-4000-8000-0000000000aa", standard: { von: "09:00", bis: "17:30" }, person: {},
  funktionen: [{ id: "tank", name: "Tank", position: 1 }],
  zuordnungen: [{ funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }],
  themen: [{ id: T1, funktion_id: "tank", titel: "Tankkarten prüfen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null }],
  tage: [],
};
const VORNAME = "Vornamex";
const ZUSATZ = [{ funktion: { id: "abrechnung", name: "Abrechnung", position: null }, vertretung: false, weitergabe: true, von_name: VORNAME,
  themen: [{ id: T9, funktion_id: "abrechnung", titel: "Belege buchen", position: 1 }] }];
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const MODUL = { "tagesbericht:modul": "an" };
const html = () => renderToStaticMarkup(<TagEditor bericht={BERICHT} datum={MO} onGespeichert={() => {}} zusatzBloecke={ZUSATZ} />);
const kopf = (h) => (h.match(/<section class="tb-funktion tb-funktion--weitergabe"[\s\S]*?<\/header>/) || [""])[0];
afterEach(() => karte(undefined));

describe("M9 · Design n° 17 — la tâche reçue (Weitergabe)", () => {
  it("① design + dialog : « Angeboten von Abrechnung · angenommen », jamais le prénom de la personne", () => {
    karte({ ...MODUL, "tagesbericht:dialog": "an", "tagesbericht:design": "an" });
    const k = kopf(html());
    expect(k).toContain("Angeboten von Abrechnung · angenommen");
    expect(k).toContain('class="tb-hinweis tb-weitergabe-marke"');
    expect(k).not.toContain(VORNAME);
    expect(k).not.toContain("Übernommen");
  });
  it("① la feuille : bordure entière en pointillé et la pastille, sous .tb-modul[data-design] seulement", () => {
    const regeln = TAGESBERICHT_CSS.replace(/\/\*[\s\S]*?\*\//g, "").split("}").map((x) => x.trim()).filter((x) => /weitergabe/.test(x.split("{")[0] || ""));
    const design = regeln.filter((x) => x.startsWith(".tb-modul[data-design]"));
    expect(design.some((x) => /tb-funktion--weitergabe\{border-style:dashed;border-inline-start-style:dashed/.test(x))).toBe(true);
    expect(design.some((x) => /tb-weitergabe-marke\{/.test(x))).toBe(true);
    for (const r of regeln) if (/tb-weitergabe-marke|border-inline-start-style:dashed/.test(r)) expect(r.startsWith(".tb-modul[data-design]"), r).toBe(true);
  });
  it.each([
    ["dialog seule (design AUS)", { ...MODUL, "tagesbericht:dialog": "an" }],
    ["design seule (dialog AUS)", { ...MODUL, "tagesbericht:design": "an" }],
  ])("②③ %s : la mention d'hier, au même octet", (_n, k) => {
    karte({ ...MODUL, "tagesbericht:dialog": "an" });
    const hier = kopf(html());
    karte(k);
    expect(kopf(html())).toBe(hier);
    expect(hier).toContain("Übernommen · von " + VORNAME);
    expect(hier).not.toContain("Angeboten von");
  });
});
