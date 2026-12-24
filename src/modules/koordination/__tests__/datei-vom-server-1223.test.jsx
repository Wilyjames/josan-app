// « 5 ou 104 décisions selon ce qui est déjà chargé » (MA-2, 23.12) : la file du serveur change sans que le monde change. L'écran la suit, et dit ce qui
// est encore en route. Le repeint se mesure dans l'app montée (scripts/josan-handeln-1223/liste-gleich.mjs) ; ici : la phrase, et la dépendance. Faits inventés.
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k) }));
import Entscheidungsfeld from "../components/Entscheidungsfeld.jsx";
import { entscheidungenFuer, fileUnterwegs } from "../../../lib/entscheidungen.js";
import { zustandSetzen, zustandTorSetzen, _zustandZuruecksetzen } from "../../zwillingZustand/zustand.js";
import { nachMelden } from "../../zwillingZustand/laden.js";

const welt = () => ({
  jetzt: "2026-09-20T08:00:00.000Z", akten: [],
  einweisungFehlt: ["a", "b", "c"].map((k) => ({ sid: `s-${k}`, baustelle: "Erfunden", titel: `X${k}`, tag: "2026-09-21", beginn: "2026-09-21T06:00:00.000Z", person: "Kira Vorlage" })),
});
const schirm = (w) => renderToStaticMarkup(<Entscheidungsfeld profil="chefin" akteur="chefin" welt={w} todos={[]} />);
let server;
beforeEach(() => {
  vi.useFakeTimers(); _zustandZuruecksetzen(); server = []; KARTE.an = new Set(["zwilling:ein_zustand_1213", "zwilling:q2_konzept_1213"]);
  zustandTorSetzen(nachMelden({ an: () => true, rpc: async (n, a) => { if (n === "zwilling_fakten_melden") { server = a.p_fakten.map((f) => ({ ...f, id: `kompass:${f.id}`, quelle: "kompass" })); return null; } return { fakten: server, ich: ["chefin"] }; } }));
  zustandSetzen({ fakten: [], ich: ["chefin"] });
});
afterEach(() => { _zustandZuruecksetzen(); vi.useRealTimers(); });

describe("Entscheidungen : la file du serveur", () => {
  it("mesuré ici, pas encore chez le serveur : la phrase le dit ; relu : les faits sont là, la phrase est partie", async () => {
    const w = welt(); const vor = schirm(w);
    expect(entscheidungenFuer("chefin", w)).toHaveLength(0); expect(fileUnterwegs("chefin", w)).toBe("unterwegs"); expect(vor).toContain("Die Zahlen oben ändern sich noch.");
    await vi.advanceTimersByTimeAsync(61000);
    expect(entscheidungenFuer("chefin", w).filter((e) => !e.nichtGemessen)).toHaveLength(3); expect(fileUnterwegs("chefin", w)).toBe(false); expect(schirm(w)).not.toContain("Die Zahlen oben ändern sich noch.");
  });
  it("sans l'état commun : l'écran d'hier, aucune phrase", () => {
    KARTE.an = new Set(); const w = welt(); expect(fileUnterwegs("chefin", w)).toBe(false); expect(schirm(w)).not.toContain("entscheidungen-unterwegs");
  });
  it("chaque écran qui garde cette file en mémoire suit la version de l'état commun", () => {
    for (const f of ["koordination/components/Entscheidungsfeld.jsx", "tagesbericht/components/WochenVorrat.jsx", "tagesbericht/components/Signale.jsx"]) {
      const memo = fs.readFileSync(`src/modules/${f}`, "utf8").split("\n").filter((z) => /useMemo\(.*entscheidungenFuer\(/.test(z));
      expect(memo, f).toHaveLength(1); expect(memo[0], f).toMatch(/, stand\]\)/);
    }
  });
});
