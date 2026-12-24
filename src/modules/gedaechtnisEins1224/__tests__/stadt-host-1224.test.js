// T6 : le champ « gelerntEins » part avec les données de la ville (host/buehne.js), et l'hôte branche l'écoute et l'arrête au démontage.
// Scène de l'hôte reprise de planspielFassung/host/__tests__/host.test.js (« bühne »). Monde inventé, aucun réseau.
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { START_BRAUCHT, STUECKE } from "../../planspielFassung/host/protokoll.js";
import { buehneNeu, sitzungVergessen } from "../../planspielFassung/host/buehne.js";

const voll = () => new Map([...START_BRAUCHT, ...STUECKE.map((k) => "Z_" + k)].map((n) => [n, { n }]).concat([["D1", { x: 1 }], ["BAU", { geheim: 1 }]]));
const L3 = JSON.stringify({ x: 1, gelerntEins: { an: true, n: 99 }, profil: { liste: [], ich: { k: "gf", darf: ["gf"], geld: true, tank: true } } }), LETZTE = { d1: "a", d2: "b", d3: L3, gelesen: 11000 };
function welt({ gelernt } = {}) {
  sitzungVergessen();
  const W = { bilder: [], post: [], G: null }, A = { wecken: vi.fn(async () => {}), tabellen: async () => ["schichten"], stop: vi.fn() }, H = { zustand: () => ({ netz: "live" }), stop: vi.fn() };
  W.B = buehneNeu({ antrieb: (o) => { W.G = o; return A; }, horcher: () => H, letzte: { holen: async () => LETZTE, ablegen: async () => null }, ursprung: "https://a.de", wer: "konto-1", ...(gelernt ? { gelernt } : {}), ich: { k: "gf", darf: ["gf"] }, mensch: { name: "Geschäftsführung", darf: true }, zeige: (b) => W.bilder.push(b), schliessen: () => {} });
  W.fenster = { PSBUEHNE: {}, postMessage: (d) => W.post.push(d) }; W.B.rahmenSetzen({ contentWindow: W.fenster });
  W.von = (art) => W.B.nachricht({ origin: "https://a.de", source: W.fenster, data: { fragt: 1, von: "josan-planspiel", art } });
  W.d3 = () => JSON.parse(W.post.filter((d) => d.art === "stand").at(-1).d3);
  W.pass = () => { W.G.arbeitet(true); W.G.gib({ gelesen: 50000, werte: voll(), nichtGelesen: [], lesung: { gelesen: 50000, fehlt: [] } }); W.G.arbeitet(false); };
  return W;
}

describe("la ville reçoit « gelerntEins »", () => {
  it("le nombre d'aujourd'hui, dès la ville d'avant ; il suit le lecteur ; jamais celui d'une lecture gardée", async () => {
    let g = { an: true, n: 12 }; const W = welt({ gelernt: () => g });
    await W.B.los(); W.von("bereit"); expect(W.d3().gelerntEins).toEqual({ an: true, n: 12 });
    g = { an: true, n: 11 }; W.pass(); expect(W.d3().gelerntEins).toEqual({ an: true, n: 11 });
    g = null; W.pass(); expect(W.d3()).not.toHaveProperty("gelerntEins");
    W.B.stop();
  });
  it("sans lecteur, clé éteinte (null), valeur abîmée, lecteur qui lève : pas de champ — même si la lecture gardée en portait un", async () => {
    for (const gelernt of [undefined, () => null, () => ({ an: true, n: "12" }), () => ({ an: false, n: 3 }), () => { throw new Error("x"); }]) {
      const W = welt({ gelernt }); await W.B.los(); W.von("bereit"); expect(W.d3()).not.toHaveProperty("gelerntEins"); W.B.stop();
    }
  });
});

describe("Host.jsx : l'écoute est branchée et arrêtée", () => {
  const q = fs.readFileSync(path.join(process.cwd(), "src/modules/planspielFassung/host/Host.jsx"), "utf8");
  it("gelerntAnschliessen à côté de josanAnschliessen, son arrêt au démontage, le champ remis à la scène", () => {
    expect(q).toMatch(/const gelerntAb = gelerntAnschliessen\(\{ rahmen: \(\) => ref\.current && ref\.current\.contentWindow \}\)/);
    expect(q).toMatch(/rechteAb\(\); gelerntAb\(\); gelerntRef\.current = null; X\.stop\(\)/);
    expect(q).toMatch(/gelernt: \(\) => gelerntRef\.current/);
    expect(q).toMatch(/gelerntFuerStadt\(\{ profil \}\)\.then\(\(g\) => \{ gelerntRef\.current = g \}/);
  });
});
