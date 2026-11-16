// 09.11.2026 · KOMM-11 — APRÈS-A (ordre d'A) : dans Team › Anträge, (1) un clic ouvre L'Antrag cliqué (écran Anträge, sa ligne amenée
// et marquée : scripts/maquette/komm-antraege-team.mjs) ; (2) chaque Antrag est rangé chez son décideur — « Du entscheidest » d'abord,
// puis un groupe par service (Krankmeldung → Einsatzleitung, Vorschuss → Lohnbuchhaltung, Urlaub → GF quand elle seule décide) ; le
// compteur du rail ne compte que ce que CE profil décide.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { antraegeNachDienst, antragFuerMich } from "../komm/kommRubriken.js";
import { AntraegePanel } from "../komm/KommRubriken.jsx";

const RECHTE = { urlaub: ["chefin", "master"], krank: ["einsatzleiter", "chefin"], tausch: ["einsatzleiter", "chefin"], vorschuss: ["lohn", "chefin", "master"], gespraech: ["chefin", "master"], sonstige: ["chefin", "master"] };
const R = { entscheidet: (d, k) => (RECHTE[k] || []).includes(d), entscheider: (k) => RECHTE[k] || [], label: (d) => ({ chefin: "Geschäftsführung", lohn: "Lohnbuchhaltung", einsatzleiter: "Einsatzleitung" }[d] || d) };
const A = [{ id: "a1", typ: "krank", status: "eingereicht", name: "MA-1" }, { id: "a2", typ: "vorschuss", status: "eingereicht", name: "MA-2" },
  { id: "a3", typ: "urlaub", status: "eingereicht", name: "MA-3" }, { id: "a4", typ: "tausch", status: "eingereicht", name: "MA-4" }];

describe("KOMM-11 · Anträge rangés chez leur décideur", () => {
  it("Einsatzleitung : Krank + Tausch chez moi, Vorschuss chez Lohn, Urlaub chez la GF", () => {
    const g = antraegeNachDienst(A, "einsatzleiter", R);
    expect(g.map((x) => [x.id, x.antraege.map((a) => a.id)])).toEqual([["ich", ["a1", "a4"]], ["chefin", ["a3"]], ["lohn", ["a2"]]]);
    expect(g[0].label).toBe("Du entscheidest");
    expect(g.find((x) => x.id === "lohn").ik.label).toBe("Lohnbuchhaltung");
  });
  it("GF : tout chez moi, un seul groupe (pas d'intertitre)", () => {
    expect(antraegeNachDienst(A, "chefin", R).map((x) => x.id)).toEqual(["ich"]);
  });
  it("le compteur ne compte que ce que je décide", () => {
    expect(A.filter((a) => antragFuerMich(a, "einsatzleiter", RECHTE)).map((a) => a.id)).toEqual(["a1", "a4"]);
    expect(A.filter((a) => antragFuerMich(a, "lohn", RECHTE)).map((a) => a.id)).toEqual(["a2"]);
    const t = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    expect(t).toContain("antragZuEntscheiden(a) && antragFuerMich(a, ich.drole,");
    expect(t).toContain('onOeffnen={(z) => { nach("antr"); antragFokus(z.id); }}');
  });
  it("le rendu : un intertitre par service (rond du service), « Du entscheidest » en tête", () => {
    const html = renderToStaticMarkup(<AntraegePanel antraege={A} drole="einsatzleiter" jetzt={Date.parse("2026-11-12T10:00:00Z")} onOeffnen={() => {}} rechte={RECHTE} />);
    const titel = [...html.matchAll(/data-anker="team\.antr\.dienst\.([a-z]+)"/g)].map((m) => m[1]);
    expect(titel).toEqual(["ich", "chefin", "lohn"]);
    expect(html.indexOf('team.antr.a1"')).toBeLessThan(html.indexOf("team.antr.dienst.chefin"));
    expect(html).toMatch(/team\.antr\.dienst\.lohn"><span class="av km-abt xs"/);
  });
});
