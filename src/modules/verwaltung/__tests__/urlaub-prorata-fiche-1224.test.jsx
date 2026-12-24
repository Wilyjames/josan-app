// 24.12.2026 — urlaub:prorata_fiche_1224 : la fiche n'écrase plus le prorata ; les comptes déjà écrits se montrent, rien ne les change. Monde inventé.
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { urlaubAnspruchAnzeige } from "../logic.js";
import { urlaubAnspruchAusFiche, urlaubAnspruchStandardFest } from "../urlaubSaisieFest.js";
import UrlaubProrataPruefen from "../components/UrlaubProrataPruefen.jsx";

const schalte = (an) => _readFromFuerBank({ "verwaltung:urlaub_saisie_fest": "ein", "verwaltung:ad4_urlaub_anteilig": "ein", "lohn:urlaub_regel": "an", ...(an ? { "urlaub:prorata_fiche_1224": "an" } : {}) });
const neu = { id: "a", name: "Emil Neu", eintritt: "2026-10-01", urlaubTage: 24 }, alt = { id: "b", name: "Frida Alt", eintritt: "2020-01-01", urlaubTage: 30 }, geht = { id: "c", name: "Gero Geht", eintritt: "2020-01-01", austritt: "2026-03-31", urlaubTage: 24 };
const konten = async () => ((await sGet("state:verwaltung", null)) || {}).urlaubKonto || {};
const setze = (urlaubKonto) => sSet("state:verwaltung", { urlaubKonto });
beforeEach(async () => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-28T10:00:00Z")); await sSet("app:stammdaten", { mitarbeiter: [neu, alt, geht] }); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank({}); setDemo(false); });

describe("enregistrer « Urlaub/J. » dans l'année d'une entrée ou d'une sortie", () => {
  it("AUS : 24 au compte ; AN : rien au compte, l'écran montre 6 et 6", async () => {
    schalte(false); await urlaubAnspruchAusFiche("a", 24); expect((await konten()).a.anspruch).toBe(24);
    await setze({}); schalte(true); await urlaubAnspruchAusFiche("a", 24); await urlaubAnspruchAusFiche("c", 24); expect(await konten()).toEqual({});
    for (const m of [neu, geht]) expect(urlaubAnspruchAnzeige({}, urlaubAnspruchStandardFest(m, 2026)).wert).toBe(6);
  });
  it("AN : une année entière s'écrit comme avant", async () => { schalte(true); await urlaubAnspruchAusFiche("b", 30); expect((await konten()).b.anspruch).toBe(30); });
  it("AN : un compte déjà écrit ne bouge pas, ni 24 ni un nombre convenu", async () => {
    schalte(true); await setze({ a: { jahr: 2026, anspruch: 24 }, c: { jahr: 2026, anspruch: 10 } }); const vor = await konten();
    await urlaubAnspruchAusFiche("a", 28); await urlaubAnspruchAusFiche("c", 28); expect(await konten()).toEqual(vor);
  });
  it("AN : fiche introuvable → une erreur dite, rien d'écrit", async () => { schalte(true); await expect(urlaubAnspruchAusFiche("x", 24)).rejects.toThrow("Akte nicht gelesen"); expect(await konten()).toEqual({}); });
});

describe("la liste de la Verwaltung", () => {
  const html = (k, mehr = {}) => renderToStaticMarkup(<UrlaubProrataPruefen mitarbeiter={[neu, alt, geht]} urlaubKonto={k} {...mehr} />);
  const k = { a: { jahr: 2026, anspruch: 24 }, b: { jahr: 2026, anspruch: 24 }, c: { jahr: 2026, anspruch: 6 } };
  it("AUS : rien", () => { schalte(false); expect(html(k)).toBe(""); });
  it("AN : la personne, l'année, les deux nombres et le chemin ; ni année entière, ni prorata juste, ni compte vide", () => {
    schalte(true); const h = html(k, { onOeffnen: () => {} });
    expect(h).toContain("Emil Neu · 2026 · im Konto 24 · anteilig 6"); expect(h).toContain("bitte prüfen"); expect(h.match(/<button/g)).toHaveLength(1);
    expect(h).not.toContain("Frida"); expect(h).not.toContain("Gero"); expect(html({ a: { jahr: 2026, anspruch: "" } })).toBe("");
  });
});
