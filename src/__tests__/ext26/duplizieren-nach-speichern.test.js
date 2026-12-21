// ============================================================
//  EXT-26 · 28.10.2026 — 3.5.5 (OFFEN-Liste n°2) · le décalage des magasins
//  de `dupB` n'a lieu qu'APRÈS l'écriture de la semaine, et seulement si le
//  magasin porte l'ancienne suite + UN Kasten neuf à bi+1. Rouge sans le fix.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { emptyBlock } from "../../lib/woche.js";

const kasten = (t, n) => { const b = emptyBlock(); b.titles = Array(7).fill(t); b.days = b.days.map((d, i) => ({ ...d, sid: `s-${n}-${i}` })); return b; };
const woche = (namen, tag = "2026-11-23") => ({ tag, monday: tag + "T00:00:00.000Z", blocks: namen.map(([t, n]) => kasten(t, n)) });
const APP = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

/** Un abonnement joué : `feuer(tag)` simule une écriture de la semaine. */
function bus() { const h = new Set(); return { abonnieren: (f) => { h.add(f); return () => h.delete(f); }, feuer: (t) => [...h].forEach((f) => f(t)), zahl: () => h.size }; }

describe("EXT-26 · 3.5.5 · décaler seulement après l'écriture annoncée", () => {
  const VOR = woche([["Alpha", 0], ["Beta", 1], ["Gamma", 2]]);

  it("écrite comme annoncé (copie à bi+1) → ok, et l'abonnement est rendu", async () => {
    const { duplikatGespeichert, kastenKennungen } = await import("../../lib/duplikationFrisch.js");
    const b = bus(); const NACH = woche([["Alpha", 0], ["Beta", 1], ["Beta", 9], ["Gamma", 2]]);
    const p = duplikatGespeichert(VOR.tag, 1, kastenKennungen(VOR), { abonnieren: b.abonnieren, lesen: async () => NACH, frist: 2000, an: true });
    b.feuer("2026-11-30");   // une autre semaine : ignorée
    b.feuer(VOR.tag);
    expect(await p).toBe("ok");
    expect(b.zahl()).toBe(0);
  });

  it("une écriture d'AVANT la copie est ignorée ; la suivante décide", async () => {
    const { duplikatGespeichert, kastenKennungen } = await import("../../lib/duplikationFrisch.js");
    const b = bus(); let stand = VOR;
    const p = duplikatGespeichert(VOR.tag, 1, kastenKennungen(VOR), { abonnieren: b.abonnieren, lesen: async () => stand, frist: 2000, an: true });
    b.feuer(VOR.tag); await new Promise((r) => setTimeout(r, 5));
    stand = woche([["Alpha", 0], ["Beta", 1], ["Beta", 9], ["Gamma", 2]]); b.feuer(VOR.tag);
    expect(await p).toBe("ok");
  });

  it("le magasin a reçu AUSSI le Kasten d'un autre poste, ou la copie ailleurs → anders ; rien d'écrit → zeit", async () => {
    const { duplikatGespeichert, kastenKennungen } = await import("../../lib/duplikationFrisch.js");
    const b1 = bus();
    const p1 = duplikatGespeichert(VOR.tag, 1, kastenKennungen(VOR), { abonnieren: b1.abonnieren, frist: 2000, an: true,
      lesen: async () => woche([["Eil", 7], ["Alpha", 0], ["Beta", 1], ["Beta", 9], ["Gamma", 2]]) });
    b1.feuer(VOR.tag); expect(await p1).toBe("anders");
    const b2 = bus();
    const p2 = duplikatGespeichert(VOR.tag, 1, kastenKennungen(VOR), { abonnieren: b2.abonnieren, frist: 2000, an: true,
      lesen: async () => woche([["Alpha", 0], ["Beta", 1], ["Gamma", 2], ["Beta", 9]]) });
    b2.feuer(VOR.tag); expect(await p2).toBe("anders");
    const p3 = duplikatGespeichert(VOR.tag, 1, kastenKennungen(VOR), { abonnieren: bus().abonnieren, lesen: async () => VOR, frist: 30, an: true });
    expect(await p3).toBe("zeit");
  });

  // 28.10.2026 · EXT-26 — Schalter (Leitstand 20:00Z) : les trois cas du
  // dessus passent `an: true` ; sans le schalter de build, le comportement
  // d'avant 3.5.5 reste (décalage tout de suite), sans abonnement.
  it("Schalter aus (défaut du build) → ok tout de suite, rien n'est abonné ni lu", async () => {
    const { duplikatGespeichert, duplikatNachSpeichernAn } = await import("../../lib/duplikationFrisch.js");
    expect(duplikatNachSpeichernAn()).toBe(false);
    const b = bus(); let gelesen = 0;
    expect(await duplikatGespeichert("2026-11-23", 1, [], { abonnieren: b.abonnieren, lesen: async () => { gelesen++; return null; } })).toBe("ok");
    expect(b.zahl()).toBe(0); expect(gelesen).toBe(0);
  });

  it("App.jsx `dupB` : chat, conf2 et la réindexation attendent `dupGespeichert` (\"ok\"), sinon le message ; la suite d'avant est prise AVANT mut", () => {
    const f = APP.slice(APP.indexOf("const dupB=async(bi)=>{"), APP.indexOf("const delB=async("));
    expect(f).toMatch(/const dupVorher=kastenKennungen\(week\);/);
    expect(f.indexOf("const dupVorher=kastenKennungen(week);")).toBeLessThan(f.indexOf("await duplikatAnlegen("));   // K4-DUPLIKAT 29.10.2026 : la première écriture de dupB est maintenant duplikatAnlegen (avant : mut(w=>{const cp=…))
    expect(f).toMatch(/const dupGespeichert=dupEnde\?null:duplikatGespeichert\(week\.tag,bi,dupVorher\);/);
    expect(f).toMatch(/dupGespeichert\.then\(g=>g==="ok"\?chatRepository\.bloeckeVerschieben\(week\.tag,bi\+1\)/);
    expect(f).toMatch(/dupGespeichert\.then\(g=>g==="ok"\?bestaetigungRepository\.bloeckeVerschieben\(week\.tag,bi\+1\)/);
    expect(f).toMatch(/\(async\(\)=>\{if\(dupEnde\)return;if\(await dupGespeichert!=="ok"\)\{toast\(tt\(DUPLIKAT_NICHT_NACHGEZOGEN\),"err"\);return;\}/);
    expect(f).not.toMatch(/if\(!dupEnde\)chatRepository\.bloeckeVerschieben/);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
