// 26.12.2026 — FONCTIONS-2 : ein iPhone vor iOS 16.4 hat auch in der Stadt ein Mikrofon ; der Server hört dort allein. Kein Netz, alles erfunden.
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { SMART_SCHALTER, setSmartSchalterLeser } from "../../modules/smart/schalter.js";
import { stadtNurServer, stadtOhrDa } from "../../modules/planspielFassung/stadtStimme/schalter.js";
import StadtOhrErlaubnis from "../../modules/planspielFassung/stadtStimme/Erlaubnis.jsx";
import { nurServerOhr } from "../../modules/assistent/stimmeGeraet.js";

const alt = (mehr = {}) => ({ Worker() {}, WebAssembly: {}, caches: {}, AudioContext() {}, navigator: { mediaDevices: { getUserMedia() {} } }, ...mehr }), neu = { DecompressionStream() {} };
const an = (...k) => schalterLeserSetzen(() => Object.fromEntries(k.map((x) => [x, "an"]))), G = "josan:stimme_geraet_1224", O = "josan:ohr_server_1225";
afterEach(() => { schalterLeserSetzen(() => ({})); setSmartSchalterLeser(null); vi.unstubAllGlobals(); });

describe("die Stadt auf einem alten iPhone", () => {
  it("Mikrofon da, wenn der Server hören darf ; sonst wie vorher", () => {
    an(G, O); expect([stadtOhrDa(alt()), stadtNurServer(alt())]).toEqual([true, true]); an(G); expect(stadtOhrDa(alt())).toBe(false); an(O); expect(stadtOhrDa(alt())).toBe(false);
    an(G, O); expect(stadtOhrDa(alt({ navigator: {} }))).toBe(false); expect(stadtOhrDa(null)).toBe(false);
  });
  it("ein neues Telefon trägt den Motor selbst, mit und ohne Server", () => { an(G, O); expect([stadtOhrDa(alt(neu)), stadtNurServer(alt(neu))]).toEqual([true, false]); an(); expect(stadtOhrDa(alt(neu))).toBe(true); });
  it("Stadt und Wily urteilen gleich, auch ohne jedes Modell auf dem Server", () => {
    for (const k of [[G, O], [G], [O], []]) for (const w of [alt(), alt(neu), alt({ AudioContext: undefined })]) { an(...k); expect(stadtNurServer(w)).toBe(nurServerOhr(w)); }
    an(G, O); setSmartSchalterLeser(() => ({ [SMART_SCHALTER.KEIN_MODELL]: "ein" })); expect([stadtNurServer(alt()), nurServerOhr(alt())]).toEqual([false, false]);
  });
  it("« Nur auf diesem Gerät » steht nur da, wo das Gerät es kann", () => {
    const html = () => renderToStaticMarkup(<StadtOhrErlaubnis antwort={() => {}} />); an(G, O); vi.stubGlobal("window", alt());
    expect(html()).not.toContain("stadt-ohr-geraet"); expect(html()).toContain("stadt-ohr-ja"); vi.stubGlobal("window", alt(neu)); expect(html()).toContain("stadt-ohr-geraet");
  });
});
