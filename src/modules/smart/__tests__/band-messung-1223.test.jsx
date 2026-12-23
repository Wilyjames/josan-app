// S5-LAGE · 23.12.2026 — la mesure du §12 : des gestes comptés une fois, un paquet, jamais une personne ; éteinte, rien.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { bandMessungNeu, messungSaetze } from "../bandMessung.js";
import { HilfeZahlen } from "../components/LageHilfe.jsx";
import LageHilfe from "../components/LageHilfe.jsx";

const T0 = Date.parse("2030-01-09T09:00:00Z");
function welt({ an = true, fehler = null } = {}) {
  const m = new Map(), rufe = [], w = { t: T0, an, fehler, rufe, m };
  w.neu = () => bandMessungNeu({ rpc: async (n, a) => { rufe.push([n, a]); if (w.fehler) throw w.fehler; return 1; }, speicher: () => ({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }), an: () => w.an, uhr: () => w.t });
  return w;
}
const satz = (id, mehr = {}) => ({ id, dimension: "kompass", eintrag: { id, ids: [id], art: "meldung", tag: null, ...mehr } });
const liste = (...ids) => ({ gelesen: true, eintraege: ids.map((id) => ({ id, ids: [id] })), danach: [], vertagt: [] });

describe("compter", () => {
  it("une phrase vue compte une fois par jour, aussi sur un autre écran et après un rechargement ; le lendemain, de nouveau", () => {
    const w = welt(), a = w.neu(); a.gesehen("lnb", "ln", [satz("x")]); a.gesehen("lnb", "ln", [satz("x")]); a.gesehen("lnb", "plan", [satz("x")]);
    expect(a._paket()).toEqual({ "ln|kompass|gezeigt": 1 });
    const b = w.neu(); b.gesehen("lnb", "ln", [satz("x")]); expect(b._paket()).toEqual({ "ln|kompass|gezeigt": 1 });   // fermé sans envoi : le compte est resté
    w.t += 864e5; b.gesehen("lnb", "ln", [satz("x")]); expect(b._paket()).toEqual({ "ln|kompass|gezeigt": 2 });
  });
  it("ouverte puis partie de la liste : réglée, une seule fois, même deux jours plus tard", () => {
    const w = welt(), a = w.neu(); a.geste("lnb", "ln", satz("x"), "geoeffnet"); a.geste("lnb", "ln", satz("x"), "geoeffnet"); a.abgleichen("lnb", liste("x"));
    expect(a._paket()).toEqual({ "ln|kompass|gezeigt": 1, "ln|kompass|geoeffnet": 1 });
    w.t += 2 * 864e5; const b = w.neu(); b.abgleichen("lnb", liste("y")); b.abgleichen("lnb", liste("y")); expect(b._paket()).toEqual({ ...a._paket(), "ln|kompass|geloest": 1 });
  });
  it("pas « réglé » : liste non lue, remise à plus tard, seulement vue, cas du Planspiel, jour passé entre-temps, autre profil", () => {
    const w = welt(), a = w.neu(), n = () => a._paket()["ln|kompass|geloest"];
    a.gesehen("lnb", "ln", [satz("nur-gesehen")]); a.geste("lnb", "ln", satz("x"), "geoeffnet"); a.geste("lnb", "ln", satz("f", { art: "fall" }), "geoeffnet"); a.geste("lnb", "ln", satz("s", { tag: "2030-01-09" }), "geoeffnet");
    a.abgleichen("lnb", { ...liste(), gelesen: false }); a.abgleichen("qm", liste()); a.abgleichen("lnb", { ...liste("s"), vertagt: [{ id: "x", ids: ["x"] }] }); expect(n()).toBe(undefined);
    w.t += 864e5; a.abgleichen("lnb", liste("x")); expect(n()).toBe(undefined);
  });
  it("un écran où Josan se tait compte une fois ; pas lu, ou la Lage elle-même : rien", () => {
    const a = welt().neu(); a.schirm("lnb", "ln", { gelesen: true, grund: "nichts", saetze: [] }); a.schirm("lnb", "ln", { gelesen: true, saetze: [satz("x")] }); a.schirm("lnb", "plan", { gelesen: true, saetze: [satz("x")] });
    a.schirm("lnb", "kosten", { gelesen: false, saetze: [] }); a.schirm("lnb", "lage", { gelesen: true, grund: "kompass_hier", saetze: [] });
    expect(a._paket()).toEqual({ "ln|-|still": 1, "plan|-|sprach": 1 });
  });
});
describe("envoyer", () => {
  it("un seul paquet, sans profil, sans numéro ; rien à dire : aucun appel", async () => {
    const w = welt(), a = w.neu(); expect(await a.senden()).toBe(false); expect(w.rufe).toEqual([]);
    a.gesehen("lnb", "ln", [satz("ln_fehlt:geheim"), satz("b")]); a.schirm("lnb", "ln", { gelesen: true, saetze: [satz("b")] }); expect(await a.senden()).toBe(true);
    expect(w.rufe).toEqual([["josan_band_zaehlen", { p_liste: [{ ort: "ln", dimension: "kompass", geste: "gezeigt", n: 2 }, { ort: "ln", dimension: "-", geste: "sprach", n: 1 }] }]]);
    expect(JSON.stringify(w.rufe)).not.toMatch(/geheim|lnb/); await a.senden(); expect(w.rufe).toHaveLength(1); await w.neu().senden(); expect(w.rufe).toHaveLength(1);
  });
  it("coupure : le paquet repart au passage suivant ; fonction absente : on se tait pour de bon", async () => {
    const w = welt({ fehler: { code: "" } }), a = w.neu(); a.gesehen("lnb", "ln", [satz("x")]); await a.senden(); w.fehler = null; expect(await a.senden()).toBe(true); expect(w.rufe[1]).toEqual(w.rufe[0]);
    const v = welt({ fehler: { code: "PGRST202" } }), b = v.neu(); b.gesehen("lnb", "ln", [satz("x")]); await b.senden(); b.gesehen("lnb", "ln", [satz("y")]); await b.senden(); expect(v.rufe).toHaveLength(1);
  });
  it("clé éteinte : rien n'est compté, rien n'est gardé, rien ne part", async () => {
    const w = welt({ an: false }), a = w.neu(); a.gesehen("lnb", "ln", [satz("x")]); a.geste("lnb", "ln", satz("x"), "geoeffnet"); a.schirm("lnb", "ln", { gelesen: true, saetze: [] }); await a.senden();
    expect([a._paket(), w.rufe, w.m.size]).toEqual([{}, [], 0]);
  });
});
describe("montrer", () => {
  const html = (m) => renderToStaticMarkup(<HilfeZahlen m={m} />);
  it("la phrase et les nombres du serveur ; pas lu n'est jamais 0 ; vide se dit", () => {
    const m = messungSaetze({ tage: 28, seit: "2030-01-02", summe: { gezeigt: 40, geoeffnet: 12, geloest: 9, spaeter: 3, sprach: 70, still: 30 } });
    expect(m).toMatchObject({ stillProzent: 30, schirme: 100, abgelehnt: 0 }); expect(html(m)).toContain("<b>40</b>"); expect(html(m)).toContain("<b>9</b>"); expect(html(m)).toContain("02.01.2030");
    expect(messungSaetze(null)).toBe(null); expect(html(null)).toContain("nicht gelesen"); expect(html(null)).not.toContain("0"); expect(html(messungSaetze({ summe: {} }))).toContain("Noch nichts gezählt.");
  });
  it("sans droit : le bloc n'existe pas ; fermé, il ne calcule rien", () => {
    expect(renderToStaticMarkup(<LageHilfe />)).toBe(""); let n = 0; renderToStaticMarkup(<LageHilfe zahlen bilanz={() => { n += 1; return null; }} />); expect(n).toBe(0);
  });
});
