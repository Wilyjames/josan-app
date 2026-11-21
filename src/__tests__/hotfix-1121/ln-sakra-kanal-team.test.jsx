// 21.11.2026 · HOTFIX (propriétaire : « le sakra canal est maintenant dans Team ») — l'onglet « kanal » du LN
// ne monte plus SakraKanal : un renvoi vers le fil Sakra du Team bureau (KommTeam, FIX.sakra). Noms inventés.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dtZielFaden, dispoTeamOeffnen, dtAusstehendNehmen, OEFFNEN_EREIGNIS } from "../../modules/dispoteam/logic.js";
import { FIX } from "../../modules/dispoteam/komm/kommAnsicht.js";

const lies = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
const V = lies("modules/ln/components/LnManagementView.jsx");
const block = V.slice(V.indexOf('{seg === "kanal" &&'), V.indexOf("{/* ---------- Qualité par Sakra"));

describe("HOTFIX 21.11 · LN Sakra-Kanal → Team", () => {
  it("l'onglet kanal ne monte plus SakraKanal (ni import) ; le renvoi Team est là, sous les mêmes ancres", () => {
    expect(block.length).toBeGreaterThan(50);
    expect(block).not.toMatch(/<SakraKanal\b/);
    expect(V).not.toMatch(/import SakraKanal\b/);
    expect(block).toContain('data-anker={(drole || "lnb") === "teamleiter" ? "teamleiter-sakra-kanal" : "lnb-sakra-kanal"}');
    expect(block).toContain('tt("Der SAKRA-Kanal ist jetzt im Team")');
    expect(block).toContain('tt("Im Team öffnen")');
    expect(block).toContain('onClick={() => dispoTeamOeffnen("sakra-kanal")}');
  });
  it("sans le fil dans Team : le texte le dit, pas de bouton", () => {
    expect(block).toMatch(/\{sakraTeamDa \? <>[\s\S]*Im Team öffnen[\s\S]*<\/> : <div className="fns">\{tt\("Für Ihre Rolle ist der Sakra-Kanal im Team nicht freigegeben\."\)\}<\/div>\}/);
    expect(V).toContain("const sakraTeamDa = sakraImTeam({");
  });
  it("le libellé de l'onglet garde « Sakra-Kanal » et indique Team", () => {
    expect(V).toContain('onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")} → {tt("Team")}</button>');
  });
  it("la cible « sakra-kanal » ouvre le fil FIX.sakra de KommTeam (pas une conversation dm:)", () => {
    expect(FIX.sakra).toBe("sakra-kanal");
    expect(dtZielFaden("sakra-kanal")).toBe(FIX.sakra);
    expect(dtZielFaden("alle")).toBe("alle");
    expect(dtZielFaden("Olaf.Ost@Beispiel.test")).toBe("dm:olaf.ost@beispiel.test");
  });
  it("dispoTeamOeffnen pose la cible et lance l'événement que la Kopfleiste écoute", () => {
    let gehoert = null;
    const vorher = globalThis.window; const fenster = new EventTarget(); globalThis.window = fenster;   // banc node : un window minimal (EventTarget + CustomEvent de Node)
    try {
      fenster.addEventListener(OEFFNEN_EREIGNIS, (e) => { gehoert = e.detail; });
      dispoTeamOeffnen("sakra-kanal");
    } finally { globalThis.window = vorher; }
    expect(gehoert).toEqual({ email: "sakra-kanal" });
    expect(dtZielFaden(dtAusstehendNehmen())).toBe(FIX.sakra);
  });
  it("SakraKanal.jsx reste (côté MA)", () => {
    expect(lies("modules/ln/components/SakraKanal.jsx")).toMatch(/export default/);
  });
});
