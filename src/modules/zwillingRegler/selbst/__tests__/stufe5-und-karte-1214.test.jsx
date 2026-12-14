// ============================================================
//  AUTO-1214 · avant l'allumage (DOK 14.12) :
//   ① Stufe 5 « Ich passe auch meine Schwellen an » : proposée seulement si le serveur l'a ouverte (zwilling:stufe5_1213, la porte de
//      zwilling_autonomie_setzen : « Stufe 5 gibt es noch nicht ») ; sinon le bouton 5 est désactivé, avec sa raison, partout
//      (global et chaque Bereich). Les niveaux 1–4 ne bougent pas. Lu de la carte du serveur, jamais codé en dur.
//   ② la carte Autopilot dit « Heute automatisch erledigt » UNE fois (le gros chiffre), plus de tuile en double.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { autopilotLeserSetzen } from "../../../../lib/autopilot/autopilot.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import SelbstWahl from "../SelbstWahl.jsx";
import AutopilotKarte from "../../../tagesbericht/components/AutopilotKarte.jsx";

afterEach(() => { schalterLeserSetzen(null); autopilotLeserSetzen(null); _readFromFuerBank(null); });
const V = (n) => ({ stufe: n, aktionen: 765, allein: n >= 4 ? 661 : 0, bleiben: 104, nach_ja: 0, vorschlag: 104, warum: { lohn: 14, projekte: 52, eigene: 38, zeilen: 0, bereich: 0, stufe: 0 } });
const D = { global: 4, version: 1, lohn: 1, darf: true, vorschau: [1, 2, 3, 4, 5].map(V), jetzt: V(4),
  bereiche: [{ bereich: "planung", stufe: null, wirksam: 4, aktionen: 71 }, { bereich: "projekte", stufe: 2, wirksam: 2, aktionen: 52 }] };
const knoepfe = (h) => [...h.matchAll(/<button type="button" class="zsw-stufe" data-stufe="(\d)"[^>]*>/g)].map((m) => ({ n: Number(m[1]), aus: / disabled=""/.test(m[0]), titel: (/title="([^"]*)"/.exec(m[0]) || [])[1] || "" }));
const zeichnen = (stufe5) => {
  autopilotLeserSetzen((k) => k === "zwilling:autopilot_1214");
  _readFromFuerBank(stufe5 ? { "zwilling:stufe5_1213": "an" } : {});
  return renderToStaticMarkup(<SelbstWahl start={D} porten={{ lesen: vi.fn(), setzen: vi.fn() }} />);
};

describe("Stufe 5 et carte Autopilot", () => {
  it("① porte Stufe 5 fermée : le 5 désactivé avec sa raison (global et Bereich), 1–4 libres", () => {
    const k = knoepfe(zeichnen(false));
    expect(k.filter((x) => x.n === 5).length).toBeGreaterThanOrEqual(1);
    for (const x of k) {
      if (x.n === 5) expect([x.aus, x.titel]).toEqual([true, "Stufe 5 ist noch nicht freigegeben."]);
      else expect([x.aus, x.titel]).toEqual([false, ""]);
    }
  });
  it("① porte Stufe 5 ouverte : rien ne change (le 5 libre)", () => {
    for (const x of knoepfe(zeichnen(true))) expect([x.aus, x.titel]).toEqual([false, ""]);
  });
  it("② la carte Autopilot : « Heute automatisch erledigt » une seule fois", () => {
    const h = renderToStaticMarkup(<AutopilotKarte autopilot={{ automatisch: 12, warten: 3, einspruch: 1, stunden: 24 }} />);
    expect(h.match(/Heute automatisch erledigt/g)).toHaveLength(1);
    expect(h).toContain("Wartet wirklich auf dich");
    expect(h).toContain("Einspruch läuft");
    expect(renderToStaticMarkup(<AutopilotKarte autopilot={null} />)).toBe("");
  });
});
