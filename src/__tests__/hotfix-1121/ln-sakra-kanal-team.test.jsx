// 21.11.2026 · HOTFIX (propriétaire : « le sakra canal est maintenant dans Team ») — l'onglet « kanal » du LN
// renvoie au fil Sakra du Team bureau (KommTeam, FIX.sakra) ; un rôle sans fil Team (sakraImTeam faux) garde l'ancien
// canal SakraKanal (correctif M3 : aucun accès retiré sans interrupteur AUS). Noms inventés.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dtZielFaden, dispoTeamOeffnen, dtAusstehendNehmen, OEFFNEN_EREIGNIS } from "../../modules/dispoteam/logic.js";
import { FIX } from "../../modules/dispoteam/komm/kommAnsicht.js";
import { sakraImTeam } from "../../modules/dispoteam/komm/sakraFaden.js";

const lies = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
const V = lies("modules/ln/components/LnManagementView.jsx");
const block = V.slice(V.indexOf('{seg === "kanal" &&'), V.indexOf("{/* ---------- Qualité par Sakra"));

describe("HOTFIX 21.11 · LN Sakra-Kanal → Team", () => {
  it("SakraKanal seulement dans le cas sans droit ; le renvoi Team dans le cas avec droit, sous les mêmes ancres", () => {
    expect(block.length).toBeGreaterThan(50);
    expect((block.match(/<SakraKanal\b/g) || []).length).toBe(1);
    expect(block).toMatch(/\{sakraTeamDa \? <div className="ln-panel" data-anker="ln\.sakra-kanal\.team">[\s\S]*Im Team öffnen[\s\S]*<\/div> : <SakraKanal data=\{data\} mich=\{\{ name: akteur, drole: drole \|\| "lnb" \}\} toast=\{toast\} \/>\}/);
    expect(V).toContain('import SakraKanal from "./SakraKanal.jsx";');
    expect(block).toContain('data-anker={(drole || "lnb") === "teamleiter" ? "teamleiter-sakra-kanal" : "lnb-sakra-kanal"}');
    expect(block).toContain('tt("Der SAKRA-Kanal ist jetzt im Team")');
    expect(block).toContain('tt("Im Team öffnen")');
    expect(block).toContain('onClick={() => dispoTeamOeffnen("sakra-kanal")}');
  });
  it("rôle LN sans droit sakra → SakraKanal monté, pas de renvoi ; rôle avec droit → renvoi", () => {
    expect(V).toContain("const sakraTeamDa = sakraImTeam({");
    expect(sakraImTeam({ drole: "dispo" })).toBe(false);   // sans droit : la branche FAUX = l'ancien canal
    expect(sakraImTeam({ drole: "lnb" })).toBe(true);      // avec droit : renvoi + bouton
    const faux = block.slice(block.indexOf(" : <SakraKanal"));
    expect(faux).not.toContain("Im Team öffnen"); expect(faux).not.toContain("ln.sakra-kanal.team");
    expect(V).not.toContain("nicht freigegeben.");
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
