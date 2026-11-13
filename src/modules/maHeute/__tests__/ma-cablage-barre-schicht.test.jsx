// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — barre (pastilles), FG de la Schicht, en-tête.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { Pastille } from "../components/TabBadges.jsx";
import { fgDerSchicht } from "../logic.js";
import { quelle, appAllein } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

describe("barre · pastilles", () => {
  it("rien à zéro, le nombre sinon, 99+ au-delà", () => {
    expect(renderToStaticMarkup(<Pastille n={0} />)).toBe("");
    expect(renderToStaticMarkup(<Pastille n={3} anker="x" />)).toBe('<i class="tab-badge" data-anker="x">3</i>');
    expect(renderToStaticMarkup(<Pastille n={120} />)).toContain("99+");
  });
});

describe("Schicht · Fahrgemeinschaft", () => {
  const L = [{ id: "f1", status: "Bestätigt", datum: "2026-11-10", baustelle: "BS-014", fahrer: { maId: "ma-2", name: "Max" }, mitfahrer: [{ maId: "ma-1" }] },
    { id: "f2", status: "Storniert", datum: "2026-11-10", fahrer: { maId: "ma-1" } }];
  it("trouve la voiture du jour, et sa réponse", () => {
    expect(fgDerSchicht(L, { maId: "ma-1", datum: "2026-11-10", baustelle: "BS-014" })).toMatchObject({ binFahrer: false, zugesagt: false, abgesagt: false });
    expect(fgDerSchicht(L, { maId: "ma-1", datum: "2026-11-11" })).toBe(null);
    const z = [{ ...L[0], empfangen: { "ma-1": "2026-11-09" } }];
    expect(fgDerSchicht(z, { maId: "ma-1", datum: "2026-11-10" }).zugesagt).toBe(true);
    const a = [{ ...L[0], absagen: { "ma-1": { grund: "krank" } } }];
    expect(fgDerSchicht(a, { maId: "ma-1", datum: "2026-11-10" }).abgesagt).toBe(true);
  });
  it("les portes sont celles du Profil, et le motif est obligatoire", () => {
    const s = lies("../components/SchichtFahrgemeinschaft.jsx");
    expect(s).toContain("fahrgemeinschaftenRepository.empfangBestaetigen(");
    expect(s).toContain("fahrgemeinschaftenRepository.mitfahrtAbsagen(");
    expect(s).toContain("fgProblemRepository.melden(");
    expect((s.match(/pflicht: true/g) || []).length).toBe(2);
    expect((s.match(/if \(nurLesen\) return sperre\(\);/g) || []).length).toBe(3);
  });
});

describe("App.jsx · câblage sur place (jetons L718, L19795, L19915-19917, L20914)", () => {
  const app = quelle();
  it("un seul import, rien de plus ; 22520 lignes", () => {
    expect(appAllein().split("\n").length - 1).toBe(22520);   // T36 MaPlan : le compte de lignes lit App.jsx SEUL
    expect((app.match(/import \* as MaCab from "\.\.\/modules\/maHeute\/cablage\.js";/g) || []).length).toBe(1);
  });
  it("barre : maison pour Heute, pastilles Plan / Team / Tank ; en-tête ; FG dans la Schicht", () => {
    expect(app).toContain('[["heute",tt("Heute"),<Ic key="haus"');
    expect(app).toContain("<MaCab.TeamPastille data={data} name={name} me={me} dispo={dispoUnread}/>");
    expect(app).toContain("<MaCab.PlanPastille data={data} name={name}");
    expect(app).toContain("<MaCab.TankPastille me={me}/>");
    expect(app).toContain("<MaCab.KopfZeile nurLesen={nurLesen}/>"); // 08.11 kopfzeile-viewas (jeton A cbsy)
    expect(app).toContain("<MaCab.SchichtFahrgemeinschaft me={me} name={name} toast={toast} nurLesen={nurLesen}");
  });
});

describe("Heute · « Für dich » (MaFuerDich de B.k4)", () => {
  it("l'emplacement monte MaFuerDich et LageMitarbeiter le place sous la liste à faire", () => {
    expect(lies("../components/FuerDichPlatz.jsx")).toContain('import MaFuerDich from "../../anforderungen/components/MaFuerDich.jsx";');
    const l = lies("../../smart/components/LageMitarbeiter.jsx");
    expect(l).toContain("<FuerDichPlatz onZiel={q.onTab} toast={q.toast} nurLesen={q.nurLesen} />");
  });
});
