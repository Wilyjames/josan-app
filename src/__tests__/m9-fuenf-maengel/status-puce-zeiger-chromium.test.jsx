// ============================================================
//  M9 (01.12) · LOT g-2 (1) — la puce Status du WirtschaftCockpit sous le VRAI pointeur (Chromium, réserve M3 (1)).
//  La puce est le vrai <Hinweis> (src/components/Hinweis.jsx), posée comme dans WirtschaftCockpit.jsx : dans une
//  <td> d'une <tr> dont le clic déplie la ligne (setOffenRow). Gestes de Playwright, pointerType réel :
//   ① souris + mausDurch (clé ui:fuenf_maengel_1201 AN) → la ligne se déplie, aucune bulle ;
//   ② tap (écran tactile) + mausDurch → la bulle s'ouvre, la ligne ne se déplie pas ;
//   ③ souris SANS mausDurch (AUS, hier) → le clic s'arrête à la puce : bulle, pas de dépli ;
//   ④ pointerdown souris, pointerup hors de la puce, puis un click() sans pointeur : la bulle (pas de « mouse » resté, réserve (3)).
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromiumOeffnen, buendeln } from "../mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createRoot } from "react-dom/client";
import { useState } from "react";
import Hinweis from "src/components/Hinweis.jsx";
function Zeile({ maus }) {
  const [offen, setOffen] = useState(false);
  return <table><tbody>
    <tr data-zeile onClick={() => setOffen(!offen)} style={{ cursor: "pointer" }}>
      <td>{offen ? "▾ " : "▸ "}Baustelle A</td>
      <td><Hinweis mausDurch={maus} className="wchip" title="Marge unter Ziel · Kosten offen"><span data-puce style={{ display: "inline-block", padding: "6px 14px" }}>Kritisch</span></Hinweis></td>
    </tr>
    {offen && <tr data-dekl><td colSpan={2}>Details</td></tr>}
  </tbody></table>;
}
window.__zeigen = (maus) => { const w = document.getElementById("wurzel"); w.innerHTML = "<div id='w2'></div><div style='height:200px' data-fern>fern</div>"; createRoot(document.getElementById("w2")).render(<Zeile maus={maus} />); };
`;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function buehne(maus, touch) {
  if (!c.browser) throw new Error("[m9-fuenf-maengel] kein Chromium — ce banc ne prouve rien sans navigateur : " + c.grund);
  const page = await c.seite(skript, { touch });
  await page.evaluate((m) => window.__zeigen(m), maus);
  await page.waitForSelector("[data-puce]");
  return page;
}
const zustand = async (page) => (await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))), {   // deux images : React a peint
  dekl: await page.locator("[data-dekl]").count(),
  blase: await page.locator("[role=tooltip]").count(),
});

describe("M9 g-2 · puce Status, vrai pointeur (Chromium)", () => {
  it("① souris + mausDurch : la ligne se déplie, pas de bulle", async () => {
    const page = await buehne(true, false);
    await page.click("[data-puce]");
    expect(await zustand(page)).toEqual({ dekl: 1, blase: 0 });
    await page.click("[data-puce]");
    expect(await zustand(page)).toEqual({ dekl: 0, blase: 0 });
    expect(page.fehler).toEqual([]);
  }, 60000);
  it("② tap + mausDurch : la bulle, sans dépli", async () => {
    const page = await buehne(true, true);
    await page.tap("[data-puce]");
    expect(await zustand(page)).toEqual({ dekl: 0, blase: 1 });
    expect(await page.locator("[role=tooltip]").textContent()).toBe("Marge unter Ziel · Kosten offen");
    expect(page.fehler).toEqual([]);
  }, 60000);
  it("③ souris SANS mausDurch (hier) : le clic s'arrête à la puce", async () => {
    const page = await buehne(false, false);
    await page.click("[data-puce]");
    expect(await zustand(page)).toEqual({ dekl: 0, blase: 1 });
    expect(page.fehler).toEqual([]);
  }, 60000);
  it("④ souris pressée sur la puce, relâchée ailleurs, puis une activation sans pointeur (lecteur d'écran) : la bulle, pas de dépli", async () => {
    const page = await buehne(true, false);
    const b = await page.locator("[data-puce]").boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + 150);
    await page.mouse.up();
    expect((await zustand(page)).dekl).toBe(0);
    await page.evaluate(() => document.querySelector("[data-hinweis]").click());   // hier : « mouse » restait → le clic traversait
    expect(await zustand(page)).toEqual({ dekl: 0, blase: 1 });
    expect(page.fehler).toEqual([]);
  }, 60000);
});
