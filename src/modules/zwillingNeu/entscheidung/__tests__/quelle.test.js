import { describe, it, expect, beforeEach } from "vitest";
import { alleTeile } from "../../../planspielFassung/direkt/lauf.js";
import { kontextNeu } from "../../../planspielFassung/direkt/kontext.js";
import { quelleNeu, sitzungVergessen, teileLaden, ZIELE, TEILE } from "../quelle.js";

it("les Teile nommés sont exactement ceux que l'écran demande dans le graphe de la ville", async () => {
  const { teile } = await alleTeile(), von = new Map(teile.flatMap((t) => t.liefert.map((w) => [w, t]))), s = new Set();
  const geh = (w) => { const t = von.get(w); if (!t || s.has(t.name)) return; s.add(t.name); (t.braucht || []).forEach(geh); };
  [...ZIELE, "ABSAGEMSG", "STUNDE"].forEach(geh);   // les deux « gern » qui changent l'écran : l'Absage par message et l'issue mesurée
  expect(TEILE.map(([n]) => n).sort()).toEqual([...s].sort());
  expect((await teileLaden()).map((t) => t.name)).toEqual(TEILE.map(([n]) => n));
}, 60000);

const F = (n) => ({ faelle: [{ id: "f" + n, titel: "Kosten 120,00 €" }], nichtGelesen: [] });
function bank({ konto = () => "k1", geld = () => true } = {}) {
  const w = { faelle: async () => ({ FAELLE: F(1) }) }; let wecken = null;
  const teile = [{ name: "faelle", braucht: [], liefert: ["FAELLE"], tabellen: ["app_state#plan:x"], rechne: () => w.faelle() }, { name: "entschieden", braucht: [], liefert: ["ENTSCHIEDEN"], tabellen: ["event_log"], rechne: async () => ({ ENTSCHIEDEN: { wahlen: [] } }) }, { name: "dran", braucht: [], liefert: ["DRAN"], tabellen: ["uhr"], rechne: async () => ({ DRAN: { vorgaenge: [] } }) }];
  const bilder = [], auf = () => quelleNeu({ profil: "einsatzleiter", zeige: (b) => bilder.push(b), dauer: { ruheMs: 0, wiederMs: [], zeuge: null, atmen: null }, porten: { teile: async () => teile, konto, geld, kontext: async (profil, alt) => kontextNeu({ sb: null, profil, alt }), horcher: async (o) => { wecken = o.wecken; return { stop() {} }; } } });
  return { w, bilder, auf, letztes: () => bilder[bilder.length - 1], klingel: (t) => wecken(new Set([t])) };
}
const bis = async (f) => { for (let i = 0; i < 200 && !f(); i++) await new Promise((r) => setTimeout(r, 5)); expect(f()).toBeTruthy(); };
describe("la lecture", () => {
  beforeEach(sitzungVergessen);
  it("une clé changée ailleurs se voit ici sans recharger", async () => {
    const b = bank(), q = b.auf(); await q.fertig; expect(b.letztes().FAELLE.faelle[0].id).toBe("f1");
    b.w.faelle = async () => ({ FAELLE: F(2) }); b.klingel("app_state#plan:x"); await bis(() => b.letztes().FAELLE.faelle[0].id === "f2"); q.stop();
  });
  it("jamais lu : null ; lu puis tombé : l'ancienne valeur, marquée", async () => {
    const b = bank(); b.w.faelle = async () => { throw new Error("weg"); }; let q = b.auf(); await q.fertig; expect(b.letztes().FAELLE).toBeNull(); expect(b.letztes().ENTSCHIEDEN).toEqual({ wahlen: [] });
    b.w.faelle = async () => ({ FAELLE: F(1) }); await q.neu(); expect(b.letztes().alt.FAELLE).toBe(false); const um = b.letztes().gelesen.FAELLE;
    b.w.faelle = async () => { throw new Error("weg"); }; await q.neu(); expect(b.letztes().FAELLE.faelle[0].id).toBe("f1"); expect(b.letztes().alt.FAELLE).toBe(true); expect(b.letztes().gelesen.FAELLE).toBe(um); q.stop();
  });
  it("le droit retiré emporte l'ancienne valeur", async () => {
    const b = bank(), q = b.auf(); await q.fertig; b.w.faelle = async () => { throw Object.assign(new Error("zu"), { gesperrt: true }); }; await q.neu(); expect(b.letztes().FAELLE).toBeNull(); q.stop();
  });
  it("sans le droit aux montants, aucun euro", async () => { const b = bank({ geld: () => false }), q = b.auf(); await q.fertig; expect(JSON.stringify(b.bilder)).not.toMatch(/120/); q.stop(); });
  it("rouvrir montre la dernière lecture ; un autre compte ne la voit pas", async () => {
    let k = "k1"; const b = bank({ konto: () => k }), q = b.auf(); await q.fertig; q.stop();
    let n = b.bilder.length; b.auf().stop(); expect(b.bilder[n].FAELLE.faelle[0].id).toBe("f1"); expect(b.bilder[n].alt.FAELLE).toBe(true);
    k = "k2"; n = b.bilder.length; b.auf().stop(); expect(b.bilder.length).toBe(n);
  });
  it("ce qui est gardé se montre avant le calcul, avec son heure ; puis le calcul le remplace et se range", async () => {
    const lager = (alter, x = {}) => { const l = { abgelegt: [], holen: async () => ({ FAELLE: F(9), DRAN: { x: 1 }, gelesen: Date.now() - alter, ...x }), ablegen: async (y) => { l.abgelegt.push(y); } }; return l; };
    const auf = (l, geld = true) => { const bilder = [], tor = {}; const q = quelleNeu({ profil: "einsatzleiter", zeige: (b) => bilder.push(b), dauer: { ruheMs: 0, wiederMs: [], zeuge: null, atmen: null }, porten: {
      teile: async () => [{ name: "alles", braucht: [], liefert: ["FAELLE", "DRAN", "ENTSCHIEDEN"], tabellen: ["schichten"], rechne: async () => ({ FAELLE: F(1), DRAN: { x: 2 }, ENTSCHIEDEN: { wahlen: [] } }) }],
      konto: () => "k1", geld: () => geld, kontext: async (profil, alt) => kontextNeu({ sb: null, profil, alt }), horcher: async () => null, ablage: async () => l, ruhe: (f) => { tor.auf = f; return () => {}; } } }); return { q, bilder, tor }; };
    let l = lager(60000), a = auf(l, false); await bis(() => a.bilder.length); expect(a.bilder[0].FAELLE.faelle[0].id).toBe("f9"); expect(a.bilder[0].alt.FAELLE).toBe(true); expect(a.bilder[0].ENTSCHIEDEN).toBeUndefined(); expect(l.abgelegt).toEqual([]);
    a.tor.auf(); await a.q.fertig; const z = a.bilder[a.bilder.length - 1]; expect(z.FAELLE.faelle[0].id).toBe("f1"); expect(z.alt.FAELLE).toBe(false); expect(l.abgelegt.length).toBe(1); expect(JSON.stringify([a.bilder, l.abgelegt])).not.toMatch(/120/); a.q.stop();
    sitzungVergessen(); l = lager(25 * 3600000); a = auf(l); await new Promise((r) => setTimeout(r, 20)); expect(a.bilder).toEqual([]); a.q.stop();   // plus vieux qu'un jour : pas montré
  });
});
