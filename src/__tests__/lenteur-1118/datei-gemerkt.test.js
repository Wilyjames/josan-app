// 18.11.2026 · LENTEUR (M3.lent) — une pièce AFFICHÉE ne redescend pas à chaque montage (lib/dateiGemerkt.js).
// ROUGE avant : ChatAnhang lisait `getFile(dateiId)` à chaque montage (deux montages = deux pièces entières).
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import { dateiFuerAnsicht, dateiGemerktVergessen, _dateiGemerktStand, DATEI_MERKEN_MS, DATEI_MERKEN_BYTES, DATEI_MERKEN_SCHALTER, dateiMerkenAn } from "../../lib/dateiGemerkt.js";
import { setDemo, sSet } from "../../lib/storage.js";

const stueck = (n = 10) => ({ name: "foto.jpg", type: "image/jpeg", data: "data:image/jpeg;base64," + "A".repeat(n) });
const leser = (wert) => { const l = async (id) => { l.n++; l.ids.push(id); return typeof wert === "function" ? wert(id, l.n) : wert; }; l.n = 0; l.ids = []; return l; };

describe("lenteur-1118 · la mémoire des pièces affichées", () => {
  beforeEach(() => { dateiGemerktVergessen(); });

  it("① éteint (le Standard) : chaque lecture part, rien n'est gardé", async () => {
    expect(dateiMerkenAn()).toBe(false);   // sans carte : AUS
    const l = leser(stueck());
    await dateiFuerAnsicht("a", { lesen: l, an: false, kontoLesen: () => "k1" });
    await dateiFuerAnsicht("a", { lesen: l, an: false, kontoLesen: () => "k1" });
    expect(l.n).toBe(2);
    expect(_dateiGemerktStand().n).toBe(0);
  });

  it("② allumé : deux montages de la même bulle = UNE lecture, la même pièce", async () => {
    const l = leser(stueck());
    const a = await dateiFuerAnsicht("a", { lesen: l, an: true, kontoLesen: () => "k1" });
    const b = await dateiFuerAnsicht("a", { lesen: l, an: true, kontoLesen: () => "k1" });
    expect(l.n).toBe(1);
    expect(b).toBe(a);
  });

  it("③ allumé : deux lecteurs au même instant partagent la lecture en vol", async () => {
    const l = leser(stueck());
    const [a, b] = await Promise.all([dateiFuerAnsicht("a", { lesen: l, an: true, kontoLesen: () => "k1" }), dateiFuerAnsicht("a", { lesen: l, an: true, kontoLesen: () => "k1" })]);
    expect(l.n).toBe(1);
    expect(a).toBe(b);
  });

  it("④ après 5 minutes, la pièce se relit", async () => {
    const l = leser(stueck()); let t = 1000;
    await dateiFuerAnsicht("a", { lesen: l, an: true, kontoLesen: () => "k1", jetzt: () => t });
    t += DATEI_MERKEN_MS - 1; await dateiFuerAnsicht("a", { lesen: l, an: true, kontoLesen: () => "k1", jetzt: () => t });
    expect(l.n).toBe(1);
    t += 2; await dateiFuerAnsicht("a", { lesen: l, an: true, kontoLesen: () => "k1", jetzt: () => t });
    expect(l.n).toBe(2);
  });

  it("⑤ une pièce introuvable ou sans contenu n'est jamais gardée", async () => {
    const l = leser((id, n) => (n === 1 ? null : n === 2 ? { name: "x" } : stueck()));
    expect(await dateiFuerAnsicht("a", { lesen: l, an: true, kontoLesen: () => "k1" })).toBe(null);
    expect((await dateiFuerAnsicht("a", { lesen: l, an: true, kontoLesen: () => "k1" })).data).toBeUndefined();
    expect((await dateiFuerAnsicht("a", { lesen: l, an: true, kontoLesen: () => "k1" })).data).toMatch(/^data:image/);
    expect(l.n).toBe(3);
  });

  it("⑥ une lecture qui lève, lève — et la suivante redemande", async () => {
    let n = 0; const l = async () => { n++; if (n === 1) throw new Error("offline"); return stueck(); };
    await expect(dateiFuerAnsicht("a", { lesen: l, an: true, kontoLesen: () => "k1" })).rejects.toThrow("offline");
    expect((await dateiFuerAnsicht("a", { lesen: l, an: true, kontoLesen: () => "k1" })).name).toBe("foto.jpg");
    expect(n).toBe(2);
  });

  it("⑦ un autre compte ne reçoit jamais la pièce gardée par le précédent", async () => {
    const l = leser(stueck());
    await dateiFuerAnsicht("a", { lesen: l, an: true, kontoLesen: () => "k1" });
    await dateiFuerAnsicht("a", { lesen: l, an: true, kontoLesen: () => "k2" });
    expect(l.n).toBe(2);
  });

  it("⑧ une écriture locale de file:<id> (dépôt, suppression) l'oublie tout de suite", async () => {
    setDemo(true);
    try {
      const l = leser(stueck());
      await dateiFuerAnsicht("lent-x", { lesen: l, an: true, kontoLesen: () => null });
      await sSet("file:lent-x", null);
      await dateiFuerAnsicht("lent-x", { lesen: l, an: true, kontoLesen: () => null });
      expect(l.n).toBe(2);
    } finally { setDemo(false); }
  });

  it("⑨ la borne en octets : les plus anciennes partent d'abord", async () => {
    const gross = Math.floor(DATEI_MERKEN_BYTES / 2.5);
    const l = leser(() => stueck(gross));
    for (const id of ["a", "b", "c"]) await dateiFuerAnsicht(id, { lesen: l, an: true, kontoLesen: () => "k1" });
    const s = _dateiGemerktStand();
    expect(s.bytes).toBeLessThanOrEqual(DATEI_MERKEN_BYTES);
    expect(s.n).toBe(2);
    await dateiFuerAnsicht("c", { lesen: l, an: true, kontoLesen: () => "k1" }); expect(l.n).toBe(3);   // « c » est restée
    await dateiFuerAnsicht("a", { lesen: l, an: true, kontoLesen: () => "k1" }); expect(l.n).toBe(4);   // « a » est partie
  });

  it("⑩ les branchements : ChatAnhang et les deux photos du matériel MA lisent par la mémoire ; la clé a sa fiche", () => {
    const chat = fs.readFileSync("src/modules/chat/components/ChatAnhang.jsx", "utf8");
    expect(chat).toMatch(/dateiFuerAnsicht\(dateiId\)/);
    expect(chat).not.toMatch(/getFile\(dateiId\)/);
    const mat = fs.readFileSync("src/modules/material/components/MaterialMaBereich.jsx", "utf8");
    expect((mat.match(/dateiFuerAnsicht\(fileId\)/g) || []).length).toBe(2);
    expect(DATEI_MERKEN_SCHALTER).toBe("perf:datei_ansicht_merken");
    expect(fs.existsSync("docs/schalter/perf-datei-ansicht-merken.md")).toBe(true);
  });
});
