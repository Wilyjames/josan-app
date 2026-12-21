// ============================================================
//  07.11.2026 · TEAM-CHAT ÉTAPE 4 — les réactions côté écran (Team v37).
//  ① la liste est celle du CHECK serveur (20261108203100)
//  ② la clé du fil : chat:konv:<id>, demo:chat:konv:<id> en démo globale
//  ③ regroupement par message, ordre fixe, lignes inconnues ignorées
//  ④ le geste : même emoji = retirer, autre = remplacer ; état optimiste
//  ⑤ le rendu : chips avec compte et noms en title, barre quand ouverte,
//     rien de cliquable quand le fil est fermé
//  ⑥ les deux fils (MA, Dispo) montent les gestes et la ligne, verrouillés
//     comme l'écriture du fil
//  ⑦ responsive (8 tailles, scripts/css-mobil/reaktionen-responsive.mjs) : la barre est
//     une coque fixe au-dessus de la barre du bas, dans l'écran, fermée par un toucher
//     ailleurs ou Échap
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { REAKTIONEN, reaktionSchluessel, reaktionenJeNachricht, meineReaktion, naechsteReaktion, reaktionAnwenden } from "../reaktionen.js";
import ReaktionenUnter from "../components/Reaktionen.jsx";

const tt = (s) => s;
const SQL = readFileSync(new URL("../../../../supabase/migrations/20261108203100_team_reaktionen.sql", import.meta.url), "utf8");
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

describe("réactions · écran", () => {
  it("① la liste est celle du serveur", () => {
    expect(REAKTIONEN).toEqual(["👍", "❤️", "😂", "😮", "😢", "🙏", "✅"]);   // ✅ : 260700 (B.k7-s), décision A 08.11 — KOMM-DESIGN-7
    expect(SQL).toContain("check (emoji in ('👍', '❤️', '😂', '😮', '😢', '🙏'))");
    expect(SQL).toContain("if e not in ('👍', '❤️', '😂', '😮', '😢', '🙏') then");
  });

  it("② la clé du fil, démo comprise", () => {
    expect(reaktionSchluessel("s_w45_b0_t1", { demo: false })).toBe("chat:konv:s_w45_b0_t1");
    expect(reaktionSchluessel("s_w45_b0_t1", { demo: true })).toBe("demo:chat:konv:s_w45_b0_t1");
  });

  it("③ regroupement par message, ordre fixe", () => {
    const m = reaktionenJeNachricht([
      { nachricht_id: "n1", emoji: "🙏", anzahl: 1, meine: false, namen: ["Ben Bauer"] },
      { nachricht_id: "n1", emoji: "👍", anzahl: 2, meine: true, namen: ["Anna Arndt", "Tom Leiter"] },
      { nachricht_id: "n2", emoji: "🔥", anzahl: 9, meine: false, namen: [] },
      null,
    ]);
    expect([...m.keys()]).toEqual(["n1"]);
    expect(m.get("n1").map((r) => r.emoji)).toEqual(["👍", "🙏"]);
    expect(meineReaktion(m.get("n1"))).toBe("👍");
    expect(reaktionenJeNachricht(undefined).size).toBe(0);
  });

  it("④ le geste et l'état optimiste", () => {
    expect(naechsteReaktion(null, "👍")).toBe("👍");
    expect(naechsteReaktion("👍", "👍")).toBe(null);
    expect(naechsteReaktion("👍", "❤️")).toBe("❤️");
    expect(naechsteReaktion("👍", "🔥")).toBe("👍");
    const l = [{ emoji: "👍", anzahl: 2, meine: true, namen: ["Anna Arndt", "Tom Leiter"] }];
    expect(reaktionAnwenden(l, "❤️", "Anna Arndt")).toEqual([
      { emoji: "👍", anzahl: 1, meine: false, namen: ["Tom Leiter"] },
      { emoji: "❤️", anzahl: 1, meine: true, namen: ["Anna Arndt"] },
    ]);
    expect(reaktionAnwenden([{ emoji: "👍", anzahl: 1, meine: true, namen: ["Anna Arndt"] }], null, "Anna Arndt")).toEqual([]);
  });

  it("⑤ le rendu sous la bulle", () => {
    const liste = [{ emoji: "👍", anzahl: 2, meine: true, namen: ["Anna Arndt", "Tom Leiter"] }];
    const rk = (offen) => ({ aus: false, offen, von: () => liste, setOffen() {}, waehlen() {} });
    const h = renderToStaticMarkup(<ReaktionenUnter rk={rk(null)} id="n1" tt={tt} />);
    expect(h).toContain('title="Anna Arndt, Tom Leiter"');
    expect(h).toContain('aria-pressed="true"');
    expect(h).toContain("rk-plus");
    expect(h).not.toContain("rk-leiste");
    const offen = renderToStaticMarkup(<ReaktionenUnter rk={rk("n1")} id="n1" tt={tt} />);
    for (const r of REAKTIONEN) expect(offen).toContain(r);
    expect(offen).toContain('role="toolbar"');
    const zu = renderToStaticMarkup(<ReaktionenUnter rk={rk("n1")} id="n1" tt={tt} gesperrt />);
    expect(zu).not.toContain("rk-leiste");
    expect(zu).not.toContain("rk-plus");
    expect(zu).toContain("disabled");
    expect(renderToStaticMarkup(<ReaktionenUnter rk={{ ...rk(null), von: () => [] }} id="n1" tt={tt} gesperrt />)).toBe("");
    expect(renderToStaticMarkup(<ReaktionenUnter rk={{ ...rk(null), aus: true }} id="n1" tt={tt} />)).toBe("");
  });

  it("⑥ les deux fils montent la réaction, verrouillée comme l'écriture", () => {
    const ma = lies("../components/MaChatSchichten.jsx");
    expect(ma).toContain("{...rkFest.gesten(m.id, nurLesen || archiviert || !!m.zurueckgezogen)}");
    expect(ma).toContain("<ReaktionenUnter rk={rkFest} id={m.id} tt={tt} gesperrt={nurLesen || archiviert || !!m.zurueckgezogen} />");
    const dispo = lies("../components/DispoChatFaeden.jsx");
    expect(dispo).toContain("{...rk.gesten(m.id, !darf || !!m.zurueckgezogen)}");
    expect(dispo).toContain("<ReaktionenUnter rk={rk} id={m.id} tt={tt} gesperrt={!darf || !!m.zurueckgezogen} />");
  });

  it("⑦ la barre est une coque fixe, dans l'écran, qui se ferme ailleurs", async () => {
    const { BAUSTELLEN_CHAT_CSS } = await import("../../../styles/baustellenChat.js");
    expect(BAUSTELLEN_CHAT_CSS).toMatch(/\.rk-leiste\{position:fixed;[^}]*bottom:calc\(84px \+ env\(safe-area-inset-bottom,0px\)\);[^}]*max-width:calc\(100vw - 24px\)/);
    expect(BAUSTELLEN_CHAT_CSS).toContain("@media(max-width:340px){.rk-wahl{min-width:34px}}");
    // rmqa : rien de flottant au-dessus de .modal-bg (z 50, styles.js:878) ; au-dessus du FAB Team (45).
    const z = Number(/\.rk-leiste\{position:fixed;z-index:(\d+)/.exec(BAUSTELLEN_CHAT_CSS)[1]);
    expect(z).toBeGreaterThan(45);
    expect(z).toBeLessThan(50);
    const hook = lies("../useReaktionen.js");
    expect(hook).toContain('document.addEventListener("pointerdown", weg, true);');
    expect(hook).toContain('if (e.key === "Escape") setOffen(null);');
  });
});
