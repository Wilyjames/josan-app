// CORRECTIFS VERWALTUNG (11.11.2026) — P042-5, repris du parcours (banc .rouge), vert depuis la correction dans src/modules/verwaltung.
// PARCOURS 042 (Verwaltung) — 11.11.2026. VU À L'ÉCRAN (390×844) : « 09.11-15.11.26 · abgelehnt  [whatsapp]  🖊 Disponent Bank ».
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BestaetigungenTab from "../../modules/verwaltung/components/BestaetigungenTab.jsx";
import { NAME, woche } from "./_welt.js";

const html = (quelle) => renderToStaticMarkup(<BestaetigungenTab mitarbeiter={[{ id: "p042", name: NAME }]} maId="p042"
  weeks={[woche()]} conf2={{}} rueck={[{ id: "r1", name: NAME, tag: "09.11-15.11.26", antwort: "abgelehnt", quelle,
    erfasst_von: "Disponent Bank", empfangen_am: "2026-11-10T07:00:00.000Z" }]} />);
const chip = (h) => (/<span class="kf-chip grau">([^<]*)<\/span>/.exec(h) || [])[1];

describe("Parcours 042 · ⑤ le canal d'une Rückmeldung parle allemand, comme le tableau", () => {
  it("whatsapp → « 💬 WhatsApp »", () => { expect(chip(html("whatsapp"))).toBe("💬 WhatsApp"); });
  it("telefon → « ☎ Telefon »", () => { expect(chip(html("telefon"))).toBe("☎ Telefon"); });
});
