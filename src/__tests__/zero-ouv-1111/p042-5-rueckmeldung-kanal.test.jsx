// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : sous « Erfasste Rückmeldungen (WhatsApp / Telefon) », le canal s'affiche en code brut minuscule (« whatsapp », « telefon ») alors que le tableau juste au-dessus dit « 💬 WhatsApp » / « ☎ Telefon » — à verdir par la correction dans src/modules/verwaltung/components/BestaetigungenTab.jsx (l. 164)
// PARCOURS 042 (Verwaltung) — 11.11.2026. VU À L'ÉCRAN (390×844) : « 09.11-15.11.26 · abgelehnt  [whatsapp]  🖊 Disponent Bank ».
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BestaetigungenTab from "../../modules/verwaltung/components/BestaetigungenTab.jsx";
import { NAME, woche } from "./p042-welt.js";

const html = (quelle) => renderToStaticMarkup(<BestaetigungenTab mitarbeiter={[{ id: "p042", name: NAME }]} maId="p042"
  weeks={[woche()]} conf2={{}} rueck={[{ id: "r1", name: NAME, tag: "09.11-15.11.26", antwort: "abgelehnt", quelle,
    erfasst_von: "Disponent Bank", empfangen_am: "2026-11-10T07:00:00.000Z" }]} />);
const chip = (h) => (/<span class="kf-chip grau">([^<]*)<\/span>/.exec(h) || [])[1];

describe("Parcours 042 · ⑤ le canal d'une Rückmeldung parle allemand, comme le tableau", () => {
  it("whatsapp → « 💬 WhatsApp »", () => { expect(chip(html("whatsapp"))).toBe("💬 WhatsApp"); });
  it("telefon → « ☎ Telefon »", () => { expect(chip(html("telefon"))).toBe("☎ Telefon"); });
});
