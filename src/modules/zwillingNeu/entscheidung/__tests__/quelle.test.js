import { describe, it, expect, beforeEach } from "vitest";
import { alleTeile } from "../../../planspielFassung/direkt/lauf.js";
import { kontextNeu } from "../../../planspielFassung/direkt/kontext.js";
import { ausgangLaden, entschiedenLaden, quelleNeu, sitzungVergessen } from "../quelle.js";

it("les Teile nommés pour l'issue mesurée sont ceux que le graphe de la ville demande", async () => {
  const { teile } = await alleTeile(), von = new Map(teile.flatMap((t) => t.liefert.map((w) => [w, t]))), s = new Set();
  const geh = (w) => { const t = von.get(w); if (!t || s.has(t.name)) return; s.add(t.name); (t.braucht || []).forEach(geh); };
  ["ENTSCHIEDEN", "STUNDE"].forEach(geh); expect((await ausgangLaden()).map((t) => t.name).sort()).toEqual([...s].sort()); expect((await entschiedenLaden()).map((t) => [t.name, t.braucht])).toEqual([["entschieden", []]]);
}, 60000);

const F = (n) => ({ faelle: [{ id: "f" + n, titel: "Kosten 120,00 €" }], nichtGelesen: [] }), WAHL = { wahlen: [{ id: "w1", titel: "gewählt" }] };
/** Un calcul partagé factice, dans la forme de kern/faelle.js#berechnetGeteilt. */
const rechnungNeu = () => { let S = { FAELLE: null, DRAN: null, gelesen: null, frisch: false, rechnet: true }; const h = new Set(); return { zu: 0, setz(x) { S = { ...S, ...x }; for (const f of h) f(); }, stand: () => S, abonnieren(f) { h.add(f); return () => h.delete(f); }, halt() { this.zu++; h.clear(); } }; };
const teil = (name, liefert, rechne, tabellen = ["event_log"]) => ({ name, braucht: [], liefert: [liefert], tabellen, rechne: async () => ({ [liefert]: await rechne() }) });
function bank({ konto = () => "k1", geld = true } = {}) {
  const w = { entschieden: async () => ({ wahlen: [] }), kosten: async () => ({ sicht: true }), gelesen: [] }, R = rechnungNeu(), bilder = [], klingeln = [];
  const lade = (n, l) => async () => { w.gelesen.push(n); return l; };
  const auf = () => quelleNeu({ profil: "einsatzleiter", zeige: (b) => bilder.push(b), dauer: { ruheMs: 0, wiederMs: [], zeuge: null, atmen: null }, porten: { konto, geld: () => geld, rechnung: async () => R, dossiers: async () => { w.dossiers = (w.dossiers || 0) + 1; return w.dossier || null; }, kontext: async (profil, alt) => kontextNeu({ sb: null, profil, alt }),
    entschieden: lade("entschieden", [teil("entschieden", "ENTSCHIEDEN", () => w.entschieden())]), ausgang: lade("ausgang", [teil("entschieden", "ENTSCHIEDEN", async () => ({ ...(await w.entschieden()), ausgang: true }))]),
    kosten: lade("kosten", [teil("kosten", "KOSTENWELT", () => w.kosten()), teil("bettregel", "BETTREGEL", async () => ({ km: 1 }))]), horcher: async (o) => { klingeln.push(o.wecken); return { stop() {} }; } } });
  return { w, R, bilder, auf, letztes: () => bilder[bilder.length - 1], klingel: (t) => klingeln.forEach((f) => f(new Set([t]))) };
}
const bis = async (f) => { for (let i = 0; i < 200 && !f(); i++) await new Promise((r) => setTimeout(r, 5)); expect(f()).toBeTruthy(); };
describe("la lecture", () => {
  beforeEach(sitzungVergessen);
  it("ce qui est gardé se montre avec son heure, puis le calcul partagé le remplace ; fermer le rend", async () => {
    const b = bank(), q = b.auf(); await bis(() => b.letztes()); expect(b.letztes().FAELLE).toBeUndefined();
    b.R.setz({ FAELLE: F(9), DRAN: {}, gelesen: 5 }); expect(b.letztes()).toMatchObject({ gelesen: 5, alt: true }); expect(b.letztes().FAELLE.faelle[0].id).toBe("f9");
    b.R.setz({ FAELLE: F(1), gelesen: 9, frisch: true, rechnet: false }); expect(b.letztes()).toMatchObject({ gelesen: 9, alt: false }); await q.fertig; q.stop(); expect(b.R.zu).toBe(1);
  });
  it("rien lu, plus rien en route : null, pas « on lit encore »", async () => { const b = bank(), q = b.auf(); await bis(() => b.letztes()); b.R.setz({ rechnet: false }); expect(b.letztes().FAELLE).toBeNull(); await q.fertig; q.stop(); });
  it("une décision plus récente que les cas gardés les fait refaire, par son heure ou celle de son retour", async () => {
    const b = bank(), nach = []; b.R.nach = (ms) => nach.push(ms); b.w.entschieden = async () => ({ wahlen: [{ id: "a", titel: "x", um: "2030-01-09T09:00:00Z", zurueck: { um: "2030-01-09T09:05:00Z" } }, { id: "b", titel: "y", um: "kaputt" }] });
    const q = b.auf(); b.R.setz({ FAELLE: F(1), DRAN: {}, gelesen: 1, frisch: true, rechnet: false }); await q.fertig; expect(Math.max(...nach)).toBe(Date.parse("2030-01-09T09:05:00Z")); q.stop();
  });
  it("une décision prise ailleurs arrive sans recharger ; tombée, la dernière valeur reste ; le droit retiré l'emporte", async () => {
    const b = bank(), q = b.auf(); b.R.setz({ FAELLE: F(1), DRAN: {}, gelesen: 1, frisch: true, rechnet: false }); await q.fertig; expect(b.letztes().ENTSCHIEDEN).toEqual({ wahlen: [] });
    b.w.entschieden = async () => WAHL; b.klingel("event_log"); await bis(() => b.letztes().ENTSCHIEDEN.wahlen.length === 1);
    b.w.entschieden = async () => { throw new Error("weg"); }; await q.neu(); expect(b.letztes().ENTSCHIEDEN).toEqual(WAHL);
    b.w.entschieden = async () => { throw Object.assign(new Error("zu"), { gesperrt: true }); }; await q.neu(); expect(b.letztes().ENTSCHIEDEN).toBeNull(); expect(b.w.dossiers).toBe(4); q.stop();
  });
  it("l'issue n'est cherchée que s'il y a une décision ; les Mehrkosten viennent après les cas", async () => {
    const b = bank(); b.w.entschieden = async () => WAHL; const q = b.auf(); await bis(() => b.letztes() && b.letztes().ENTSCHIEDEN); expect(b.w.gelesen).toEqual(["entschieden"]);
    b.R.setz({ FAELLE: F(1), DRAN: {}, gelesen: 1, frisch: true, rechnet: false }); await q.fertig; expect(b.w.gelesen).toEqual(["entschieden", "kosten", "ausgang"]); expect(b.letztes().ENTSCHIEDEN.ausgang).toBe(true); expect(b.letztes().KOSTEN.regel).toEqual({ km: 1 }); q.stop();
  });
  it("sans le droit aux montants : aucun euro, et les coûts ne sont pas lus", async () => {
    const b = bank({ geld: false }), q = b.auf(); b.R.setz({ FAELLE: F(1), DRAN: {}, gelesen: 1, frisch: true, rechnet: false }); await q.fertig; expect(JSON.stringify(b.bilder)).not.toMatch(/120/); expect(b.letztes().KOSTEN).toBe(false); expect(b.w.gelesen).not.toContain("kosten"); q.stop();
  });
  it("rouvrir montre « Entschieden » tout de suite ; un autre compte ne le voit pas", async () => {
    let k = "k1"; const b = bank({ konto: () => k }); b.w.entschieden = async () => WAHL; const q = b.auf(); b.R.setz({ FAELLE: F(1), DRAN: {}, gelesen: 1, frisch: true, rechnet: false }); await q.fertig; q.stop();
    let n = b.bilder.length; b.auf().stop(); expect(b.bilder[n].ENTSCHIEDEN.wahlen).toHaveLength(1); k = "k2"; n = b.bilder.length; b.auf().stop(); expect(b.bilder.length).toBe(n);
  });
});
