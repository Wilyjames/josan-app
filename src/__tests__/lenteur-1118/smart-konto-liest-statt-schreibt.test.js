// 18.11.2026 · LENTEUR (M3.lent) — au repos, le compte SMART se LIT, il ne se réécrit plus (modules/smart/auftragRepository.js).
// ROUGE avant : chaque `laden()` (espacé de 60 s par onglet ouvert) réécrivait les deux listes, même inchangées.
import { describe, it, expect } from "vitest";
import { kontoSpeicher, KONTO_LISTEN, SCHALTER_SMART_RUHE } from "../../modules/smart/auftragRepository.js";

function welt(ruhe = true) {
  const m = new Map(); const rufe = []; const srv = { auftraege: { wert: [], stand: 0 }, aufschuebe: { wert: [], stand: 0 } };
  const lokal = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  const rpc = async (name, a) => { rufe.push(name + ":" + a.p_art);
    if (name === "smart_konto_lesen") return { wert: srv[a.p_art].wert, stand: srv[a.p_art].stand };
    if (a.p_stand !== srv[a.p_art].stand) { const e = new Error("konflikt"); e.code = "PT409"; throw e; }
    srv[a.p_art] = { wert: a.p_wert, stand: srv[a.p_art].stand + 1 }; return { stand: srv[a.p_art].stand }; };
  let gemeldet = 0;
  const sp = kontoSpeicher({ lokal, rpc, konto: async () => "konto-a", melden: () => { gemeldet++; }, ruheLesen: () => ruhe });
  return { sp, srv, rufe, lokal, m, nimm: () => rufe.splice(0), gemeldet: () => gemeldet };
}
const schreibt = (l) => l.filter((x) => x.startsWith("smart_konto_schreiben")).length;
const [KEY_A] = Object.keys(KONTO_LISTEN);

describe("hf-lenteur-2-7 · clé perf:smart_ruhe_lesen_1119", () => {
  it("⓪ AUS (clé absente) : exactement la prod d'avant — le compte se réécrit à chaque passage", async () => {
    const w = welt(false);
    expect(await w.sp.laden()).toBe(true); w.nimm();
    for (let i = 0; i < 3; i++) expect(await w.sp.laden()).toBe(true);
    const l = w.nimm();
    expect(schreibt(l)).toBeGreaterThan(0);
    expect(l.filter((x) => x.startsWith("smart_konto_lesen")).length).toBe(0);
  });
  it("⓪b carte illisible ou clé non lue : AUS", async () => {
    const m = new Map(); const rufe = [];
    const lokal = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
    const rpc = async (name, a) => { rufe.push(name); return name === "smart_konto_lesen" ? { wert: [], stand: 0 } : { stand: (a.p_stand || 0) + 1 }; };
    const sp = kontoSpeicher({ lokal, rpc, konto: async () => "k", ruheLesen: () => { throw new Error("carte"); } });
    await sp.laden(); rufe.length = 0; await sp.laden();
    expect(rufe.filter((x) => x === "smart_konto_lesen").length).toBe(0);
  });
  it("⓪c la clé se lit par défaut sur la carte (aucune option) — nom exact", () => {
    expect(SCHALTER_SMART_RUHE).toBe("perf:smart_ruhe_lesen_1119");
  });
});

describe("lenteur-1118 · le compte SMART au repos (clé AN)", () => {
  it("① trois rechargements sans rien changer : AUCUNE écriture après l'alignement, le `stand` ne monte plus", async () => {
    const w = welt();
    expect(await w.sp.laden()).toBe(true); w.nimm();
    const stand0 = { a: w.srv.auftraege.stand, b: w.srv.aufschuebe.stand };
    for (let i = 0; i < 3; i++) expect(await w.sp.laden()).toBe(true);
    const l = w.nimm();
    expect(schreibt(l)).toBe(0);
    expect(l.filter((x) => x.startsWith("smart_konto_lesen")).length).toBe(6);   // deux listes × trois passages : une lecture chacune
    expect({ a: w.srv.auftraege.stand, b: w.srv.aufschuebe.stand }).toEqual(stand0);
  });
  it("② une saisie sur l'appareil part toujours au compte, tout de suite", async () => {
    const w = welt();
    await w.sp.laden(); w.nimm();
    const vorher = JSON.parse(w.sp.getItem(KEY_A) || "[]");
    w.sp.setItem(KEY_A, JSON.stringify([...vorher, { id: "lent-1", text: "x", ts: 1 }]));
    await w.sp.warten();
    expect(schreibt(w.nimm())).toBe(1);
    expect(JSON.stringify(w.srv.auftraege.wert)).toContain("lent-1");
  });
  it("③ un changement fait sur un AUTRE appareil arrive au rechargement suivant (par la lecture)", async () => {
    const w = welt();
    await w.sp.laden(); w.nimm();
    w.srv.auftraege = { wert: [{ id: "ailleurs-1", text: "y", ts: 2 }], stand: w.srv.auftraege.stand + 1 };
    expect(await w.sp.laden()).toBe(true);
    expect(JSON.stringify(JSON.parse(w.sp.getItem(KEY_A)))).toContain("ailleurs-1");
    expect(w.gemeldet()).toBeGreaterThan(0);
  });
});
