// MA-3 · 24.12.2026 — eine Rückfrage zu Vorschuss oder Tausch hat einen Knopf zum Antworten, in der Liste und im Bereich.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import RueckfrageAntworten from "../components/RueckfrageAntworten.jsx";
import { sonstigeKurz } from "../sonstigeKurz.js";
import { teamAbteilungZiel } from "../../maTeamB1/teamZiel.js";

const A = (o) => ({ id: "v1", typ: "vorschuss", status: "rueckfrage", mitarbeiterId: "m1", betrag: 200, bearbeitungNotiz: "Reichen auch 150 €?", createdAt: "2026-12-22T09:00:00Z", ...o });
const html = (antrag, p = {}) => renderToStaticMarkup(<RueckfrageAntworten antrag={antrag} onAntworten={() => {}} {...p} />);
describe("Rückfrage zu Vorschuss und Tausch", () => {
  it("der Knopf nennt, wer die Antwort bekommt", () => { expect(html(A())).toContain("Der Lohnbuchhaltung antworten"); expect(html(A({ typ: "tausch" }))).toContain("Der Disposition antworten"); const k = html(A(), { kurz: true }); expect(k).toContain("Antworten</button>"); expect(k).toContain('aria-label="Der Lohnbuchhaltung antworten"'); });
  it("nur bei einer Rückfrage", () => { for (const status of ["beantragt", "kollege", "pruefung", "genehmigt", "abgelehnt", "abgezogen", "umgesetzt", "entfallen"]) expect(html(A({ status }))).toBe(""); expect(html(null)).toBe(""); });
  it("in der Ansicht einer anderen Person : grau, mit Grund", () => { const h = html(A(), { nurLesen: true }); expect(h).toContain("disabled"); expect(h).toContain("In der Ansicht nur lesen"); });
  it("ein Druck gibt den Antrag weiter", () => { const f = vi.fn(), a = A(); RueckfrageAntworten({ antrag: a, onAntworten: f }).props.children.props.onClick(); expect(f).toHaveBeenCalledWith(a); });
  it("die Liste « Anträge » trägt die Frage und den Antrag dazu", () => {
    const [z] = sonstigeKurz([A()], "m1"); expect(z.info).toContain("Reichen auch 150 €?"); expect(z.frage.id).toBe("v1"); expect(z.wort).toBe("Rückfrage — wartet auf dich"); expect(sonstigeKurz([A({ status: "beantragt" })], "m1")[0].frage).toBe(null);
  });
  it("App.jsx : Vorschuss → Chat Lohnbuchhaltung, Tausch → Disposition, auch aus Team", () => {
    const app = readFileSync("src/legacy/App.jsx", "utf8"); expect(teamAbteilungZiel("lohn").id).toBe("lohn");
    expect(app).toContain('if(a.typ==="vorschuss")onTeam&&onTeam("lohn");else if(zumChat)zumChat();else onTeam&&onTeam("dispo");'); expect(app).toContain('setTeamZiel(z==="dispo"?{dispo:true}:teamAbteilungZiel(z))'); expect(app.split("onAntworten={antworten}").length).toBe(3);
  });
});
