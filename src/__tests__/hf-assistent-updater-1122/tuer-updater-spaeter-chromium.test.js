// ============================================================
//  22.11.2026 — LA PORTE « planSchreiben » ET L'UPDATER QUE REACT APPELLE PLUS TARD.
//
//  La porte (lib/assistent/planTuer.js) lit `gesetzt` juste après
//  `h.updateWeek(…)`. Dans App.jsx, `updateWeek` est `setData(d => { … })` :
//  le mutateur tourne DANS l'updater de React. React ne l'appelle tout de
//  suite que si le composant n'a aucune mise à jour en attente ; sinon il
//  l'appelle au rendu suivant. La porte lit alors `gesetzt === false`, dit
//  « Die Zeile ist seitdem belegt; es wurde nichts geschrieben. » — et
//  l'écriture part quand même au rendu.
//
//  VRAI React, VRAI Chromium, la VRAIE porte ; l'hôte est la forme exacte de
//  `updateWeek` d'App.jsx (setData + wocheAendern + la file dans l'updater).
//  Vert sous read_from["josan:plan_updater_warten_1122"] = "an" : la porte
//  attend que l'updater ait tourné avant de lire `gesetzt`. ÉTEINT : comme avant.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createRoot } from "react-dom/client";
import { useState, useCallback, useRef } from "react";
import { planSchreibenTuer, PLAN_REFUS } from "src/lib/assistent/planTuer.js";
import { wocheAendern } from "src/lib/wocheEntwurf.js";
import { emptyBlock } from "src/lib/woche.js";
import { _readFromFuerBank } from "src/data/backendFlag.js";
window.__karte = (o) => { _readFromFuerBank(o); };

const MONTAG = "2026-11-23";
function woche() {
  const b = { ...emptyBlock(), titles: Array(7).fill("Baustelle Upd") };
  b.days = b.days.map((d, i) => ({ ...d, uhrzeit: "07:00 - 15:00", sid: "upd-" + i }));
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, i) => (i === 2 ? { funktion: "100 SI", gemeldet: "", abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return { tag: MONTAG, monday: MONTAG + "T00:00:00.000Z", blocks: [b] };
}
const SD = { mitarbeiter: [{ id: "m1", name: "Berta Muster" }] };
const ARGS = { was: "plane", person: "Berta Muster", ort: "Baustelle Upd", zeit: { iso: "2026-11-25" }, funktion: "100 SI", von: "Anton Beispiel" };
window.__geplant = [];
function App() {
  const [data, setData] = useState(() => ({ weeks: [woche()] }));
  const [n, setN] = useState(0);
  const ref = useRef(data); ref.current = data;
  //  La forme d'App.jsx l.2409 : le mutateur ET la remise à la file sont DANS l'updater.
  const updateWeek = useCallback((i, mut) => { setData((d) => { const weeks = d.weeks.slice(); const w = wocheAendern(weeks[i], mut); weeks[i] = w;
    window.__geplant.push(w.blocks[0].pers[0].perDay[2].gemeldet); return { ...d, weeks }; }); }, []);
  window.__lauf = async (vorher) => {
    window.__geplant = [];
    const tuer = planSchreibenTuer({ weeks: () => ref.current.weeks, anzeige: () => 0, stammdaten: () => SD,
      darf: () => ({ erlaubt: true, gruende: [] }), logEreignis: async () => {}, istGeschlossen: async () => false,
      updateWeek: (i, mut) => { if (vorher === "anderes-setState") setN((x) => x + 1); updateWeek(i, mut); } });
    let r;
    try { const e = await tuer(ARGS); r = { ok: e && e.ok === true, code: null }; }
    catch (e) { r = { ok: false, code: e.code || String(e.message) }; }
    await new Promise((f) => setTimeout(f, 50));
    return { ...r, belegt: PLAN_REFUS.zeile_belegt.code, schirm: document.getElementById("zelle").textContent, geplant: window.__geplant.slice() };
  };
  window.__zurueck = async () => { setData({ weeks: [woche()] }); await new Promise((f) => setTimeout(f, 50)); };
  window.__n = async () => { setN((x) => x + 1); await new Promise((f) => setTimeout(f, 50)); };
  return <div><span id="zelle">{data.weeks[0].blocks[0].pers[0].perDay[2].gemeldet}</span><span id="n">{n}</span></div>;
}
createRoot(document.getElementById("wurzel")).render(<App />);
`;

let c, page;
const KLE = "josan:plan_updater_warten_1122";
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) { page = await c.seite(await buendeln(BUEHNE)); await page.evaluate((k) => window.__karte({ [k]: "an" }), KLE); } }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const braucht = () => { if (!page) throw new Error("kein Chromium — ce banc ne prouve rien sans navigateur : " + (c && c.grund)); };

/** Ce qui est VRAI à la fin : la porte dit « écrit » si et seulement si l'écran (et la file) portent la personne. */
function ehrlich(r) {
  const geschrieben = r.schirm === "Berta Muster";
  expect(r.geplant.includes("Berta Muster"), "la file a reçu ce que l'écran montre").toBe(geschrieben);
  expect(r.ok, `la porte dit ok=${r.ok} (code ${r.code}) alors que l'écran porte « ${r.schirm} »`).toBe(geschrieben);
}

describe("ALLUMÉ · la porte planSchreiben et l'updater différé de React (Chromium)", () => {
  it("① témoin : composant au repos — la porte écrit et le dit", async () => {
    braucht();
    const r = await page.evaluate(() => window.__lauf(null));
    expect(r.schirm).toBe("Berta Muster");
    ehrlich(r);
  }, 60000);

  it("② juste après un autre rendu du même composant — la porte dit ce qui est", async () => {
    braucht();
    await page.evaluate(() => window.__zurueck());
    await page.evaluate(() => window.__n());
    const r = await page.evaluate(() => window.__lauf(null));
    expect(r.schirm).toBe("Berta Muster");
    ehrlich(r);
  }, 60000);

  it("③ une autre mise à jour du même composant attend déjà — la porte dit ce qui est", async () => {
    braucht();
    await page.evaluate(() => window.__zurueck());
    const r = await page.evaluate(() => window.__lauf("anderes-setState"));
    expect(r.schirm).toBe("Berta Muster");
    ehrlich(r);
  }, 60000);

  it("④ ÉTEINT · exactement comme avant : après un autre rendu, la porte dit « Zeile belegt » et l'écriture part", async () => {
    braucht();
    await page.evaluate(() => window.__karte({}));
    try {
      await page.evaluate(() => window.__zurueck());
      await page.evaluate(() => window.__n());
      const r = await page.evaluate(() => window.__lauf(null));
      expect(r).toMatchObject({ ok: false, code: "zeile_belegt", schirm: "Berta Muster" });
    } finally { await page.evaluate((k) => window.__karte({ [k]: "an" }), KLE); }
  }, 60000);

  it("la page n'a levé aucune erreur", () => { braucht(); expect(page.fehler).toEqual([]); });
});
