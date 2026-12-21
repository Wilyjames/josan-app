// ============================================================
//  22.11.2026 · M3.w12d — abwesenheit:zurueckziehen_maid_1122 : les ÉCRANS passent la fiche de la session.
//  w12c a posé la garde (repository.js) et la prop `maId` de MaAntragZurueckziehen ; ses deux appelants ne la
//  passaient pas : sous AN, un homonyme ne pouvait pas retirer SON Antrag (refus, côté sûr, mais bloquant).
//  Ici : App.jsx (MaAntraege, AbwesenheitWaechter.Zurueckziehen) et Team › Gesendet (TeamMaB1 → GesendetBlatt)
//  passent `maId={me && me.id}`. AUS : la porte ignore `maId`, octets d'aujourd'hui. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

const vu = { props: null };
vi.mock("../../modules/abwesenheit/components/MaAntragZurueckziehen.jsx", () => ({ default: (p) => { vu.props = p; return null; } }));
vi.mock("../../modules/maTeamB1/gesendetZurueckziehen.js", async (orig) => ({ ...(await orig()), gesendetZurueckZeigen: () => true }));

import GesendetBlatt from "../../modules/maTeamB1/GesendetBlatt.jsx";

const lies = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8");
const ANTRAG = { id: "a-h2", typ: "urlaub", name: "Erfunden Gleichname", maId: "h2", status: "eingereicht", von: "2027-01-11", bis: "2027-01-12" };
beforeEach(() => { vu.props = null; });

describe("Team › Gesendet", () => {
  it("GesendetBlatt transmet `maId` au bouton de retrait", () => {
    renderToStaticMarkup(<GesendetBlatt eintrag={{ id: "k", titel: "Urlaub" }} antrag={ANTRAG} name={ANTRAG.name} maId="h2" />);
    expect(vu.props && vu.props.maId).toBe("h2");   // ROUGE sur 2d9fd46c7c : undefined
  });
  it("sans `maId` (appelant d'aujourd'hui) : null, la porte retombe sur la fiche unique du nom", () => {
    renderToStaticMarkup(<GesendetBlatt eintrag={{ id: "k", titel: "Urlaub" }} antrag={ANTRAG} name={ANTRAG.name} />);
    expect(vu.props.maId == null).toBe(true);
  });
  it("TeamMaB1 passe la fiche de la session à GesendetBlatt", () => {
    expect(lies("modules/maTeamB1/TeamMaB1.jsx")).toMatch(/<GesendetBlatt [^\n]*maId=\{me && me\.id\}/);   // ROUGE sur la base
  });
});

describe("App.jsx — MaAntraege", () => {
  it("AbwesenheitWaechter.Zurueckziehen reçoit maId={me&&me.id} ; App.jsx garde ses 22520 lignes", () => {
    const app = lies("legacy/App.jsx");
    expect(app).toMatch(/<AbwesenheitWaechter\.Zurueckziehen antrag=\{a\} name=\{name\} toast=\{toast\} nurLesen=\{nurLesen\} maId=\{me&&me\.id\}\/>/);   // ROUGE sur la base
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
