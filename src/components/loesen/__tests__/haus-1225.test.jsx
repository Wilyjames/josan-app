// 25.12.2026 · Das Haus (Plan und Türen) kommt aus dem Fenster « Wily », gleich welches der beiden gezeichnet wird : mit der Plattform war es leer, und jede Plan-Tür sagte « nicht gelesen ».
import { afterAll, beforeAll, expect, it } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react"; import { createRoot } from "react-dom/client"; import { flushSync } from "react-dom";
import JosanTiroir from "src/modules/smart/components/JosanTiroir.jsx"; import { wilyPlattformSetzen } from "src/modules/wilyPlattform1224/schalter.js"; import { hausJetzt } from "src/lib/zwilling/loesen/haus.js";
const Feld = () => null, welt = () => ({ data: { weeks: [1] } }), tueren = { planSchreiben: () => {} };
window.__probe = async (an) => { wilyPlattformSetzen(an); const w = createRoot(document.getElementById("wurzel")); flushSync(() => w.render(h(JosanTiroir, { offen: false, onZu: () => {} }, h(Feld, { welt, tueren })))); await new Promise((r) => setTimeout(r, 50)); const da = !!hausJetzt() && hausJetzt().welt === welt; w.unmount(); return [da, hausJetzt()]; };`;
let c, page; beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) page = await c.seite(await buendeln(BUEHNE)); }, 240000); afterAll(async () => { if (c && c.browser) await c.browser.close(); });
it.each([true, false])("Plattform %s : das Haus ist da, und nach dem Abmelden leer", async (an) => { if (!c.browser) return; expect(await page.evaluate((x) => window.__probe(x), an)).toEqual([true, null]); });
