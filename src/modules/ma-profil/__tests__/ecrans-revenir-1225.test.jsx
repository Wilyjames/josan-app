// MA-TELEFON · 25.12.2026 — ordre du Chef : les écrans cachés reviennent. Données inventées.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import MeineAngaben from "../MeineAngaben.jsx";
import TeamKopf from "../../maTeamB1/TeamKopf.jsx";
import { KopfGesten } from "../../ma-design/MaKopfTor.jsx";
import { kopfTitel } from "../../ma-design/kopfLogik.js";
import { zuAntraege } from "../../../lib/navigation/zuAntraege.js";

const me = { id: "m-1", name: "Testperson Eins (erfunden)", start: "", tel: "" };
describe("écrans du Mitarbeiter de nouveau visibles", () => {
  it("Profil : son nom et ses faits, jamais de note", () => {
    const h = renderToStaticMarkup(<MeineAngaben me={me} stammdaten={{ mitarbeiter: [me] }} qualis={[]} antraege={[]} verf={{}} />);
    expect(h).toContain("Testperson Eins (erfunden)"); expect(h).not.toMatch(/Note|Rang|gesamt/);
  });
  it("Profil : des données manquantes ne cassent pas l'écran", () => { expect(renderToStaticMarkup(<MeineAngaben me={me} />)).toContain("Name"); });
  it("Team et menu : la porte « Anträge » se voit ; l'écran dit son titre", () => {
    expect(renderToStaticMarkup(<TeamKopf />)).toContain('data-v="antr"');
    expect(renderToStaticMarkup(<KopfGesten />)).toContain('data-anker="ma-kopf-antraege"');
    expect(kopfTitel("antr")).toBe("Anträge");
  });
  it("la porte change l'adresse et prévient l'app", () => {
    const wo = [], ev = []; vi.stubGlobal("window", { history: { pushState: (...a) => wo.push(a[2]) }, dispatchEvent: (e) => ev.push(e.type), scrollTo: () => {} });
    vi.stubGlobal("PopStateEvent", class { constructor(t) { this.type = t; } }); zuAntraege(); vi.unstubAllGlobals();
    expect(wo).toEqual(["/ma/antr"]); expect(ev).toEqual(["popstate"]);
  });
});
